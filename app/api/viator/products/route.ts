import { CatalogueError, createCatalogueReader, sharedDirectory, singleFlight, unitSelection, selectedCode } from "@/lib/viator-transport";
import { DIRECTORY_CAMPAIGN, matchesCampaign } from "@/lib/viator-links.mjs";
import { profilesBySlug, type PortSlug } from "@/lib/shorepath";
import { portIntentGuides, type PortIntentGuide } from "@/lib/port-intent-guides";
import { selectRoatanProducts } from "@/lib/roatan-products";
import { isCozumelDriverOption } from "@/lib/cozumel-transport";
import { isTokyoToYokohamaPortTransfer } from "@/lib/tokyo-yokohama-transfer";
import type { AlaskaViatorProductCard, AlaskaViatorProductsPayload, FeaturedViatorProductCard, FeaturedViatorProductsPayload, ViatorHighlightRecommendation, ViatorPricingPackageType, ViatorProductCard, ViatorProductsPayload } from "@/lib/viator";

const PRODUCTION_API_ROOT = "https://api.viator.com/partner";
const SANDBOX_API_ROOT = "https://api.sandbox.viator.com/partner";
const DESTINATION_CACHE_MS = 7 * 24 * 60 * 60 * 1000;
const PRODUCT_CACHE_MS = 30 * 60 * 1000;

type Destination = {
  destinationId: number;
  name: string;
  type?: string;
  parentDestinationId?: number;
  destinationUrl?: string;
};

type ViatorImage = {
  caption?: string;
  isCover?: boolean;
  variants?: Array<{ width: number; height: number; url: string }>;
};

type ViatorProduct = {
  productCode: string;
  title?: string;
  description?: string;
  images?: ViatorImage[];
  reviews?: { totalReviews?: number; combinedAverageRating?: number };
  duration?: {
    fixedDurationInMinutes?: number;
    variableDurationFromMinutes?: number;
    variableDurationToMinutes?: number;
    unstructuredDuration?: string;
  };
  pricing?: {
    currency?: string;
    summary?: { fromPrice?: number; fromPriceBeforeDiscount?: number };
  };
  pricingPackageType?: string;
  pricingInfo?: { type?: string };
  flags?: string[];
  productUrl?: string;
};

function pricingPackageTypeFromValue(value: unknown): ViatorPricingPackageType | null {
  const packageTypes = new Set<ViatorPricingPackageType>();
  const visit = (value: unknown, depth = 0) => {
    if (depth > 8 || value === null || typeof value !== "object") return;
    if (Array.isArray(value)) {
      value.forEach((item) => visit(item, depth + 1));
      return;
    }
    Object.entries(value as Record<string, unknown>).forEach(([key, nested]) => {
      if (key === "pricingInfo" && nested && typeof nested === "object") {
        const type = (nested as { type?: string }).type;
        if (type === "PER_PERSON" || type === "UNIT") packageTypes.add(type);
      }
      if (key === "pricingPackageType" && (nested === "PER_PERSON" || nested === "UNIT")) packageTypes.add(nested);
      else visit(nested, depth + 1);
    });
  };
  visit(value);
  return packageTypes.size === 1 ? [...packageTypes][0] : null;
}

function pricingPackageTypeFromProduct(product: ViatorProduct): ViatorPricingPackageType | null {
  return pricingPackageTypeFromValue(product);
}

type PortDirectory = Record<string, Destination | undefined>;
let destinationCache: { expiresAt: number; items: PortDirectory } | null = null;
const productCache = new Map<string, { expiresAt: number; payload: ViatorProductsPayload }>();
let featuredCache: { expiresAt: number; payload: FeaturedViatorProductsPayload } | null = null;
let alaskaPillarCache: { expiresAt: number; payload: AlaskaViatorProductsPayload } | null = null;

function configuredViator() {
  const requestedRoot = process.env.VIATOR_API_ROOT?.trim();
  return {
    apiKey: process.env.VIATOR_API_KEY?.trim(),
    apiRoot: requestedRoot === SANDBOX_API_ROOT ? SANDBOX_API_ROOT : PRODUCTION_API_ROOT,
  };
}

const destinationAliases: Record<string, string[]> = {
  philipsburg: ["St Maarten", "Philipsburg"],
  "george-town-grand-cayman": ["Grand Cayman", "George Town"],
  "amber-cove": ["Puerto Plata", "Amber Cove"],
  "oranjestad-aruba": ["Aruba", "Oranjestad"],
  "willemstad-curacao": ["Curacao", "Willemstad"],
  "kralendijk-bonaire": ["Bonaire", "Kralendijk"],
  castries: ["St Lucia", "Castries"],
  "st-johns-antigua": ["Antigua", "St John's"],
  basseterre: ["St Kitts", "Basseterre"],
  "road-town-tortola": ["Tortola", "Road Town"],
  "st-georges-grenada": ["Grenada", "St George's"],
  "roseau-dominica": ["Dominica", "Roseau"],
  "icy-strait-point": ["Hoonah", "Icy Strait Point"],
  "victoria-bc": ["Victoria", "British Columbia"],
  "civitavecchia-rome": ["Civitavecchia", "Rome"],
  "livorno-florence": ["Livorno", "Florence"],
  "piraeus-athens": ["Piraeus", "Athens"],
  "yokohama-tokyo": ["Yokohama", "Tokyo"],
  "keelung-taipei": ["Keelung", "Taipei"],
  "laem-chabang-bangkok": ["Laem Chabang", "Bangkok"],
  "phu-my-ho-chi-minh-city": ["Phu My", "Ho Chi Minh City"],
  "chan-may-hue-da-nang": ["Chan May", "Da Nang", "Hue"],
  "benoa-bali": ["Benoa", "Bali"],
};

function normalize(value: string) {
  return value.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, " ").trim();
}

function apiHeaders(apiKey: string, includeContentType = false) {
  return {
    "Accept-Language": "en-US",
    Accept: "application/json;version=2.0",
    "exp-api-key": apiKey,
    ...(includeContentType ? { "Content-Type": "application/json;version=2.0" } : {}),
  };
}

const readCatalogue = createCatalogueReader((url, options) => fetch(url, options));
const loadDirectoryOnce = singleFlight<PortDirectory>();
const loadProductsOnce = singleFlight<ViatorProductsPayload | null>();

async function getDestinations(apiRoot: string, apiKey: string) {
  if (destinationCache && destinationCache.expiresAt > Date.now()) return destinationCache.items;
  return loadDirectoryOnce(apiRoot, async () => {
    const key = apiRoot === SANDBOX_API_ROOT ? "sandbox" : "production";
    destinationCache = await sharedDirectory(key, async () => {
      const data = await readCatalogue<{ destinations?: Destination[] }>(
        `${apiRoot}/destinations?campaign-value=${encodeURIComponent(DIRECTORY_CAMPAIGN)}`, { headers: apiHeaders(apiKey) });
      const destinations = Array.isArray(data.destinations) ? data.destinations : [];
      if (!destinations.length) throw new Error("Viator returned no destinations");
      const items: PortDirectory = {};
      // Retain only the matching public directory fields, including the Tokyo departure city.
      const profiles = { ...profilesBySlug, tokyo: { name: "Tokyo", country: "Japan" } };
      for (const [slug, profile] of Object.entries(profiles)) {
        const match = destinationForPort(destinations, slug, profile.name, profile.country);
        if (match) items[slug] = { destinationId: match.destinationId, name: match.name, destinationUrl: directoryLink(match) };
      }
      if (!Object.keys(items).length) throw new Error("Unmatched Viator directory");
      return { expiresAt: Date.now() + DESTINATION_CACHE_MS, items };
    });
    return destinationCache.items;
  });
}

function directoryLink(destination: Destination) {
  const href = destination.destinationUrl;
  // Never repair, synthesize or reassign a partner URL.
  return href && matchesCampaign(href, DIRECTORY_CAMPAIGN) ? href : "";
}

function requireResults<T>(results: PromiseSettledResult<T>[], hasMatches: boolean) {
  if (hasMatches) return;
  // A failed lookup cannot confirm that inventory is empty.
  const failed = results.filter(result => result.status === "rejected");
  if (!failed.length) return;
  const retry = failed.find(item => item.reason instanceof CatalogueError && item.reason.retryAfter);
  throw retry?.reason ?? failed[0].reason;
}

function destinationForPort(destinations: Destination[], slug: string, name: string, country: string) {
  const byId = new Map(destinations.map((item) => [item.destinationId, item]));
  const aliases = destinationAliases[slug] || [name.replace(/\s*\(.+\)\s*$/, ""), name];
  const countryName = normalize(country);
  const ancestorNames = (item: Destination) => {
    const names: string[] = [];
    let parent = item.parentDestinationId ? byId.get(item.parentDestinationId) : undefined;
    for (let depth = 0; parent && depth < 8; depth += 1) {
      names.push(normalize(parent.name));
      parent = parent.parentDestinationId ? byId.get(parent.parentDestinationId) : undefined;
    }
    return names;
  };

  const scored = destinations.map((item) => {
    const itemName = normalize(item.name);
    let score = 0;
    aliases.forEach((alias, index) => {
      const candidate = normalize(alias);
      if (itemName === candidate) score = Math.max(score, 1000 - index * 60);
      else if (itemName.startsWith(candidate) || candidate.startsWith(itemName)) score = Math.max(score, 720 - index * 40);
      else if (itemName.includes(candidate) || candidate.includes(itemName)) score = Math.max(score, 520 - index * 30);
    });
    if (!score) return { item, score };
    if (countryName && ancestorNames(item).some((ancestor) => ancestor === countryName || ancestor.includes(countryName))) score += 120;
    if (["CITY", "TOWN", "ISLAND", "VILLAGE"].includes(item.type || "")) score += 15;
    return { item, score };
  }).filter(({ score }) => score >= 500).sort((a, b) => b.score - a.score);

  return scored[0]?.item;
}

function formatMinutes(minutes: number) {
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  return `${hours} hr${hours === 1 ? "" : "s"}${remainder ? ` ${remainder} min` : ""}`;
}

function durationLabel(duration: ViatorProduct["duration"]) {
  if (!duration) return "Duration varies";
  if (duration.fixedDurationInMinutes) return formatMinutes(duration.fixedDurationInMinutes);
  if (duration.variableDurationFromMinutes && duration.variableDurationToMinutes) {
    if (duration.variableDurationFromMinutes === duration.variableDurationToMinutes) return formatMinutes(duration.variableDurationFromMinutes);
    return `${formatMinutes(duration.variableDurationFromMinutes)}–${formatMinutes(duration.variableDurationToMinutes)}`;
  }
  return duration.unstructuredDuration || "Duration varies";
}

function bestImage(images: ViatorImage[] | undefined) {
  const image = images?.find((candidate) => candidate.isCover) || images?.[0];
  const variants = [...(image?.variants || [])].sort((a, b) => Math.abs(a.width - 720) - Math.abs(b.width - 720));
  return { url: variants[0]?.url || "", alt: image?.caption || "Viator shore excursion" };
}

function toCard(product: ViatorProduct, campaign: string): ViatorProductCard | null {
  const summary = product.pricing?.summary;
  const image = bestImage(product.images);
  if (!product.title || !product.productUrl || !image.url || typeof summary?.fromPrice !== "number" || !product.pricing?.currency) return null;
  if (!matchesCampaign(product.productUrl, campaign)) return null;
  const flags = product.flags || [];
  return {
    productCode: product.productCode,
    title: product.title,
    description: product.description || "",
    imageUrl: image.url,
    imageAlt: image.alt,
    duration: durationLabel(product.duration),
    freeCancellation: flags.includes("FREE_CANCELLATION"),
    likelyToSellOut: flags.includes("LIKELY_TO_SELL_OUT"),
    rating: typeof product.reviews?.combinedAverageRating === "number" ? product.reviews.combinedAverageRating : null,
    reviewCount: product.reviews?.totalReviews || 0,
    price: summary.fromPrice,
    priceBeforeDiscount: typeof summary.fromPriceBeforeDiscount === "number" && summary.fromPriceBeforeDiscount > summary.fromPrice ? summary.fromPriceBeforeDiscount : null,
    currency: product.pricing.currency,
    pricingPackageType: pricingPackageTypeFromProduct(product),
    productUrl: product.productUrl,
  };
}

const genericHighlightWords = new Set([
  "and", "bay", "city", "district", "downtown", "garden", "gardens", "historic", "island", "market", "mount", "old", "park", "point", "san", "saint", "st", "the", "town", "viewpoint", "viewpoints", "waterfront",
]);

function attributedCards(products: ViatorProduct[], campaign: string) {
  const cards = products.map(product => toCard(product, campaign)).filter((card): card is ViatorProductCard => Boolean(card));
  // Keep good cards when a sibling has a bad link. Never cache a tracking error as an empty result.
  if (!cards.length && products.some(product => !matchesCampaign(product.productUrl, campaign))) {
    throw new Error("Unattributed Viator products");
  }
  return cards;
}

function highlightRelevance(highlight: string, product: ViatorProductCard, searchPosition = 0) {
  const phrase = normalize(highlight);
  const title = normalize(product.title);
  const description = normalize(product.description);
  const combined = `${title} ${description}`;
  // A shared name or an embarkation point alone does not identify the stop.
  if (phrase === "seven mile beach" && /\b(negril|jamaica|montego bay)\b/.test(combined)) return null;
  if (phrase === "san miguel" && (/\b(boat|snorkel\w*|scuba|catamaran|sailing|reef)\b/.test(title) ||
      !/\b(downtown|town|city|walk\w*|food|tast\w*|plaza|market|shopping)\b/.test(combined))) return null;
  const words = phrase.split(" ").filter((word) => word.length >= 3 && !genericHighlightWords.has(word));
  const phraseInTitle = phrase.length >= 4 && title.includes(phrase);
  const phraseInDescription = phrase.length >= 4 && description.includes(phrase);
  const allWordsInTitle = words.length > 0 && words.every((word) => title.includes(word));
  const allWordsInCombined = words.length > 0 && words.every((word) => combined.includes(word));
  const direct = phraseInTitle || phraseInDescription || allWordsInTitle || allWordsInCombined;
  if (!direct) return null;

  let score = 0;
  if (phraseInTitle) score += 1200;
  else if (phraseInDescription) score += 850;
  if (allWordsInTitle) score += 500;
  else if (allWordsInCombined) score += 300;
  score += Math.max(0, 30 - searchPosition * 2);
  score += (product.rating || 0) * 8 + Math.log10(product.reviewCount + 1) * 10;
  return score;
}

async function searchHighlightProducts(apiRoot: string, apiKey: string, destinationId: number, campaign: string, highlight: string) {
  const data = await readCatalogue<{ products?: { results?: ViatorProduct[]; totalCount?: number } }>(`${apiRoot}/search/freetext?campaign-value=${encodeURIComponent(campaign)}`, {
    method: "POST",
    headers: apiHeaders(apiKey, true),
    body: JSON.stringify({
      searchTerm: highlight,
      productFiltering: {
        destination: String(destinationId),
        durationInMinutes: { from: 30, to: 480 },
        includeAutomaticTranslations: true,
      },
      productSorting: { sort: "DEFAULT" },
      searchTypes: [{ searchType: "PRODUCTS", pagination: { start: 1, count: 12 } }],
      currency: "USD",
    }),
  });
  if (!Array.isArray(data.products?.results) && data.products?.totalCount !== 0) throw new Error("Missing Viator search results");
  return attributedCards(data.products?.results || [], campaign);
}

function chooseHighlightRecommendations(highlights: string[], searched: ViatorProductCard[][], fallbackProducts: ViatorProductCard[]) {
  const pairs = highlights.flatMap((highlight, highlightIndex) => {
    const candidates = [...searched[highlightIndex], ...fallbackProducts.filter((fallback) => !searched[highlightIndex].some((product) => product.productCode === fallback.productCode))];
    return candidates.flatMap((product, searchPosition) => {
      const score = highlightRelevance(highlight, product, searchPosition);
      return score === null ? [] : [{ highlight, highlightIndex, product, score }];
    });
  }).sort((a, b) => b.score - a.score);

  const assignedHighlights = new Set<number>();
  const assignedProducts = new Set<string>();
  const recommendations: ViatorHighlightRecommendation[] = [];
  for (const pair of pairs) {
    if (assignedHighlights.has(pair.highlightIndex) || assignedProducts.has(pair.product.productCode)) continue;
    assignedHighlights.add(pair.highlightIndex);
    assignedProducts.add(pair.product.productCode);
    recommendations.push({ highlight: pair.highlight, kind: "direct", product: pair.product });
  }
  // Timed routes use the first highlight. Reuse the ranked catalogue for shorter
  // options without an extra search, price lookup or change to the full card.
  const stop = recommendations.find(item => item.highlight === highlights[0]);
  if (stop) {
    const durations = new Set([stop.product.duration]);
    const alternatives = [];
    for (const { highlightIndex, product } of pairs) {
      if (highlightIndex !== 0 || assignedProducts.has(product.productCode) || durations.has(product.duration)) continue;
      if (!normalize(product.title + " " + product.description).includes(normalize(stop.highlight))) continue;
      const { productCode, productUrl, imageUrl, title, duration } = product;
      alternatives.push({ productCode, productUrl, imageUrl, title, duration });
      durations.add(duration);
      if (alternatives.length === 5) break;
    }
    if (alternatives.length) stop.itineraryAlternatives = alternatives;
  }
  return recommendations.sort((a, b) => highlights.indexOf(a.highlight) - highlights.indexOf(b.highlight));
}

// A rendered card can resolve an omitted unit using its signed selection.
// Keep catalogue searches and unrendered candidates free of detail lookups.
const loadUnitOnce = singleFlight<ViatorPricingPackageType | null>();
async function selectedUnit(apiRoot: string, apiKey: string, selection: string) {
  const code = selectedCode(apiKey, selection);
  if (!code || ["search", "bulk", "tags", "modified-since", "booking-questions", "recommendations"].includes(code)) {
    return Response.json({ error: "invalid_selection" }, { status: 400, headers: { "Cache-Control": "no-store" } });
  }
  const unit = await loadUnitOnce(apiRoot + ":" + code, async () => {
    const detail = await readCatalogue<ViatorProduct & { status?: string }>(apiRoot + "/products/" + code, {
      method: "GET", headers: apiHeaders(apiKey), redirect: "error",
    });
    if (detail.productCode !== code || detail.status !== "ACTIVE") return null;
    return pricingPackageTypeFromProduct(detail);
  });
  return Response.json({ productCode: code, pricingPackageType: unit }, { headers: {
    "Cache-Control": unit ? "public, max-age=300, s-maxage=900, must-revalidate" : "no-store",
    "Netlify-Vary": "query",
  } });
}

let bulkBlockedUntil = 0;
async function addOfficialPricingUnits(apiRoot: string, apiKey: string, products: ViatorProductCard[]) {
  const uniqueProducts = [...new Map(products.map((product) => [product.productCode, product])).values()];
  const unresolved = uniqueProducts.filter((product) => product.pricingPackageType === null);
  if (!unresolved.length) return uniqueProducts;
  const withSelection = (product: ViatorProductCard) => product.pricingPackageType ? product :
    { ...product, unitSelection: unitSelection(apiKey, product.productCode) };
  // Bulk schedules require separately granted catalogue access.
  if (process.env.VIATOR_BULK_PRICING !== "true" || bulkBlockedUntil > Date.now()) {
    return uniqueProducts.map(withSelection);
  }
  try {
    const data = await readCatalogue<{ availabilitySchedules?: Array<{ productCode?: string } & Record<string, unknown>> }>(`${apiRoot}/availability/schedules/bulk`, {
      method: "POST",
      headers: apiHeaders(apiKey, true),
      body: JSON.stringify({ productCodes: unresolved.map((product) => product.productCode) }),
    });
    const units = new Map((data.availabilitySchedules || []).flatMap((schedule) => {
      if (!schedule.productCode) return [];
      return [[schedule.productCode, pricingPackageTypeFromValue(schedule)] as const];
    }));
    return uniqueProducts.map((product) => withSelection({ ...product, pricingPackageType: product.pricingPackageType ?? units.get(product.productCode) ?? null }));
  } catch (error) {
    // Only log the transport's sanitized category. Basic keys cannot use bulk.
    const reason = error instanceof CatalogueError ? error.message : "invalid response";
    if (reason.endsWith("HTTP 403")) bulkBlockedUntil = Date.now() + PRODUCT_CACHE_MS;
    console.warn("Viator bulk pricing unavailable", reason);
    return uniqueProducts.map(withSelection);
  }
}

function portDayScore(product: ViatorProduct, profile: (typeof profilesBySlug)[PortSlug]) {
  const text = normalize(`${product.title || ""} ${product.description || ""}`);
  const cruiseMatch = /\b(shore|cruise|port|terminal|pier|pickup|pick up)\b/.test(text);
  const highlightMatches = profile.highlights.reduce((total, highlight) => {
    const words = normalize(highlight).split(" ").filter((word) => word.length >= 4);
    return total + (words.some((word) => text.includes(word)) ? 1 : 0);
  }, 0);
  const rating = product.reviews?.combinedAverageRating || 0;
  const reviews = product.reviews?.totalReviews || 0;
  return (cruiseMatch ? 180 : 0) + highlightMatches * 35 + rating * 12 + Math.log10(reviews + 1) * 12 + ((product.flags || []).includes("FREE_CANCELLATION") ? 8 : 0);
}

function loadProducts(apiRoot: string, apiKey: string, slug: string) {
  return loadProductsOnce(`port:${slug}`, () => loadPortProducts(apiRoot, apiKey, slug));
}

async function loadPortProducts(apiRoot: string, apiKey: string, slug: string) {
  const cached = productCache.get(slug);
  if (cached && cached.expiresAt > Date.now()) return cached.payload;
  const profile = profilesBySlug[slug as PortSlug];
  if (!profile) return null;
  const destinations = await getDestinations(apiRoot, apiKey);
  const destination = destinations[slug];
  if (!destination) return null;
  const campaign = `portdayguide-${slug}`.slice(0, 200);
  const responsePromise = readCatalogue<{ products?: ViatorProduct[]; totalCount?: number }>(`${apiRoot}/products/search?campaign-value=${encodeURIComponent(campaign)}`, {
    method: "POST",
    headers: apiHeaders(apiKey, true),
    body: JSON.stringify({
      filtering: { destination: String(destination.destinationId), flags: ["FREE_CANCELLATION"], durationInMinutes: { from: 30, to: 480 } },
      sorting: { sort: "TRAVELER_RATING", order: "DESCENDING" },
      pagination: { start: 1, count: 30 },
      currency: "USD",
    }),
  });
  const highlightSearchesPromise = Promise.allSettled(profile.highlights.map((highlight) => searchHighlightProducts(apiRoot, apiKey, destination.destinationId, campaign, highlight)));
  const data = await responsePromise;
  if (!Array.isArray(data.products) && data.totalCount !== 0) throw new Error("Missing Viator port results");
  const baseProducts = attributedCards([...(data.products || [])]
    .sort((a, b) => portDayScore(b, profile) - portDayScore(a, profile)), campaign)
    .slice(0, 12);
  const highlightSearches = (await highlightSearchesPromise).map((result) => result.status === "fulfilled" ? result.value : []);
  const recommendations = chooseHighlightRecommendations(profile.highlights, highlightSearches, baseProducts);
  const enriched = await addOfficialPricingUnits(apiRoot, apiKey, [...baseProducts, ...recommendations.map((item) => item.product)]);
  const enrichedByCode = new Map(enriched.map((product) => [product.productCode, product]));
  const products = baseProducts.map((product) => enrichedByCode.get(product.productCode) || product);
  const pricedRecommendations = recommendations.map((recommendation) => ({
    ...recommendation,
    product: enrichedByCode.get(recommendation.product.productCode) || recommendation.product,
  }));
  const payload: ViatorProductsPayload = {
    products,
    recommendations: pricedRecommendations,
    destinationName: destination.name,
    destinationUrl: directoryLink(destination),
    campaign,
    updatedAt: new Date().toISOString(),
  };
  if (products.length) productCache.set(slug, { expiresAt: Date.now() + PRODUCT_CACHE_MS, payload });
  return payload;
}

async function loadIntentProducts(apiRoot: string, apiKey: string, guide: PortIntentGuide) {
  const cacheKey = `intent:${guide.urlPortSlug}:${guide.topic}`;
  const cached = productCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) return cached.payload;
  const profile = profilesBySlug[guide.sourcePortSlug as PortSlug];
  if (!profile) return null;
  const destinations = await getDestinations(apiRoot, apiKey);
  const destination = destinations[guide.sourcePortSlug];
  if (!destination) return null;
  const isTokyoTransfer = guide.sourcePortSlug === "yokohama-tokyo" && guide.topic === "tokyo-to-yokohama-cruise-terminal";
  const configuredQueries = guide.viator.searchQueries?.length ? guide.viator.searchQueries : [guide.viator.query];
  const searchQueries = isTokyoTransfer ? configuredQueries.slice(0, 2) : configuredQueries;
  // Hotel departures can be catalogued under Tokyo; retain one Yokohama search.
  const departureDestination = isTokyoTransfer ? destinations.tokyo : null;
  const searchResults = await Promise.allSettled(searchQueries.map((query, index) => searchHighlightProducts(apiRoot, apiKey,
    isTokyoTransfer && index === 0 && departureDestination ? departureDestination.destinationId : destination.destinationId,
    guide.viator.campaign, query)));
  const searched = [...new Map(searchResults
    .flatMap((result) => result.status === "fulfilled" ? result.value : [])
    .map((product) => [product.productCode, product])).values()];
  const queryWords = normalize(searchQueries.join(" ")).split(" ").filter((word) => word.length >= 3 && !genericHighlightWords.has(word));
  const matchTerms = (guide.viator.matchTerms || []).map(normalize);
  const excludeTerms = (guide.viator.excludeTerms || []).map(normalize);
  const urlTerms = (guide.viator.urlTerms || []).map(normalize);
  const intentRelevance = (product: ViatorProductCard) => {
    if (guide.viator.productCodes?.length && !guide.viator.productCodes.includes(product.productCode)) return null;
    if (guide.sourcePortSlug === "cozumel" && guide.topic === "taxi-rates" && !isCozumelDriverOption(product)) return null;
    if (isTokyoTransfer && !isTokyoToYokohamaPortTransfer(product)) return null;
    const title = normalize(product.title);
    const description = normalize(product.description);
    const productUrl = normalize(product.productUrl);
    if (urlTerms.length && !urlTerms.some((term) => productUrl.includes(term))) return null;
    if (excludeTerms.some((term) => title.includes(term))) return null;
    const titleMatches = matchTerms.filter((term) => title.includes(term));
    if (matchTerms.length && !titleMatches.length) return null;
    const queryTitleMatches = queryWords.filter((word) => title.includes(word)).length;
    const queryDescriptionMatches = queryWords.filter((word) => description.includes(word)).length;
    return bestValueScore(product) + titleMatches.length * 45 + queryTitleMatches * 16 + queryDescriptionMatches * 4;
  };
  const ranked = searched
    .flatMap((product) => {
      const score = intentRelevance(product);
      return score === null ? [] : [{ product, score }];
    })
    .sort((a, b) => b.score - a.score);
  const rankedProducts = ranked.map(({ product }) => product);
  const selected = guide.sourcePortSlug === "roatan" && guide.topic === "west-bay-beach-from-cruise-port"
    ? selectRoatanProducts(rankedProducts) : rankedProducts.slice(0, 4);
  requireResults(searchResults, selected.length > 0);
  const products = await addOfficialPricingUnits(apiRoot, apiKey, selected);
  const payload: ViatorProductsPayload = {
    products,
    recommendations: [],
    destinationName: destination.name,
    destinationUrl: directoryLink(destination),
    campaign: guide.viator.campaign,
    updatedAt: new Date().toISOString(),
  };
  if (products.length) productCache.set(cacheKey, { expiresAt: Date.now() + PRODUCT_CACHE_MS, payload });
  return payload;
}

function bestValueScore(product: ViatorProductCard) {
  const rating = product.rating || 0;
  const reviewConfidence = Math.min(4, Math.log10(product.reviewCount + 1));
  const discount = product.priceBeforeDiscount ? Math.min(.5, 1 - product.price / product.priceBeforeDiscount) : 0;
  return rating * 22 + reviewConfidence * 9 + (product.freeCancellation ? 7 : 0) + discount * 25 - Math.log2(product.price + 1) * 4.5;
}

async function loadFeaturedProducts(apiRoot: string, apiKey: string) {
  if (featuredCache && featuredCache.expiresAt > Date.now()) return featuredCache.payload;
  const slugs = ["cozumel", "nassau", "barcelona", "juneau", "singapore", "yokohama-tokyo"];
  await getDestinations(apiRoot, apiKey);
  const results = await Promise.allSettled(slugs.map((slug) => loadProducts(apiRoot, apiKey, slug)));
  const candidates = results.flatMap((result, index) => {
    if (result.status !== "fulfilled" || !result.value) return [];
    const profile = profilesBySlug[slugs[index] as PortSlug];
    return result.value.products.map((product) => ({ ...product, portName: profile.name, portSlug: profile.slug }));
  });
  const eligible = candidates.filter((product) => (product.rating || 0) >= 4.5 && product.reviewCount >= 20 && product.price <= 250);
  const pool = eligible.length >= 4 ? eligible : candidates;
  const bestPerPort = new Map<string, FeaturedViatorProductCard>();
  [...pool].sort((a, b) => bestValueScore(b) - bestValueScore(a)).forEach((product) => {
    if (!bestPerPort.has(product.portSlug)) bestPerPort.set(product.portSlug, product);
  });
  const products = [...bestPerPort.values()].sort((a, b) => bestValueScore(b) - bestValueScore(a)).slice(0, 4);
  requireResults(results, products.length > 0);
  const oldest = Math.min(Date.now(), ...results.flatMap(result =>
    result.status === "fulfilled" && result.value?.products.length ? [Date.parse(result.value.updatedAt)] : []));
  const payload: FeaturedViatorProductsPayload = { products, updatedAt: new Date(oldest).toISOString() };
  if (products.length) featuredCache = { expiresAt: oldest + PRODUCT_CACHE_MS, payload };
  return payload;
}

const alaskaPillarTargets = [
  { portSlug: "juneau", portName: "Juneau", highlight: "Mendenhall Glacier" },
  { portSlug: "ketchikan", portName: "Ketchikan", highlight: "Misty Fjords" },
  { portSlug: "skagway", portName: "Skagway", highlight: "White Pass Railway" },
  { portSlug: "sitka", portName: "Sitka", highlight: "Fortress of the Bear" },
  { portSlug: "icy-strait-point", portName: "Icy Strait Point", highlight: "Whale watching" },
  { portSlug: "ketchikan", portName: "Ketchikan", highlight: "Totem Bight" },
] as const;

async function loadAlaskaPillarProducts(apiRoot: string, apiKey: string) {
  if (alaskaPillarCache && alaskaPillarCache.expiresAt > Date.now()) return alaskaPillarCache.payload;
  const destinations = await getDestinations(apiRoot, apiKey);
  const campaign = "portdayguide-alaska-cruise-ports";
  const searches = await Promise.allSettled(alaskaPillarTargets.map(async (target) => {
    const profile = profilesBySlug[target.portSlug as PortSlug];
    if (!profile) return null;
    const destination = destinations[target.portSlug];
    if (!destination) return null;
    const products = await searchHighlightProducts(apiRoot, apiKey, destination.destinationId, campaign, target.highlight);
    const ranked = products
      .flatMap((product, searchPosition) => {
        const relevance = highlightRelevance(target.highlight, product, searchPosition);
        return relevance === null ? [] : [{ product, score: relevance + bestValueScore(product) }];
      })
      .sort((a, b) => b.score - a.score);
    if (!ranked[0]) return null;
    return { ...target, product: ranked[0].product, score: ranked[0].score };
  }));

  const candidates = searches
    .flatMap((result) => result.status === "fulfilled" && result.value ? [result.value] : [])
    .sort((a, b) => b.score - a.score);
  const uniqueCandidates = [...new Map(candidates.map((candidate) => [candidate.product.productCode, candidate])).values()];
  const selected: typeof uniqueCandidates = [];
  const selectedPorts = new Set<string>();

  for (const candidate of uniqueCandidates) {
    if (selectedPorts.has(candidate.portSlug)) continue;
    selected.push(candidate);
    selectedPorts.add(candidate.portSlug);
    if (selected.length === 4) break;
  }
  for (const candidate of uniqueCandidates) {
    if (selected.length === 4) break;
    if (selected.some((item) => item.product.productCode === candidate.product.productCode)) continue;
    selected.push(candidate);
  }

  const enriched = await addOfficialPricingUnits(apiRoot, apiKey, selected.map(({ product }) => product));
  const enrichedByCode = new Map(enriched.map((product) => [product.productCode, product]));
  const products: AlaskaViatorProductCard[] = selected.map((candidate) => ({
    ...(enrichedByCode.get(candidate.product.productCode) || candidate.product),
    portName: candidate.portName,
    portSlug: candidate.portSlug,
    highlight: candidate.highlight,
  }));
  requireResults(searches, products.length > 0);
  const payload: AlaskaViatorProductsPayload = { products, updatedAt: new Date().toISOString() };
  if (products.length) alaskaPillarCache = { expiresAt: Date.now() + PRODUCT_CACHE_MS, payload };
  return payload;
}

function catalogueResponse(payload: ViatorProductsPayload | FeaturedViatorProductsPayload | AlaskaViatorProductsPayload) {
  // The origin already caches for 30 minutes. Do not let CDN or browser
  // revalidation extend the lifetime of a search result beyond one hour.
  const ttl = Math.min(1500, Math.floor((Date.parse(payload.updatedAt) + 3600000 - Date.now()) / 1000));
  return Response.json(payload, { headers: {
    "Cache-Control": payload.products.length && ttl > 0 ? `public, max-age=${Math.min(ttl, 300)}, s-maxage=${ttl}, must-revalidate` : "no-store",
    "Netlify-Vary": "query",
  } });
}

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const slug = params.get("port") || "";
  const intent = params.get("intent") || "";
  const featured = params.get("featured") || "";
  const selection = params.get("selection");
  if (selection === null && !featured && !Object.hasOwn(profilesBySlug, slug)) return Response.json({ error: "destination_not_found", message: "This port is not supported." }, { status: 404 });
  const { apiKey, apiRoot } = await configuredViator();
  if (!apiKey) return Response.json({ error: "not_configured", message: "Live Viator tours are not configured yet." }, { status: 503, headers: { "Cache-Control": "no-store" } });
  try {
    if (selection !== null) return await selectedUnit(apiRoot, apiKey, selection);
    if (featured === "home") {
      const payload = await loadFeaturedProducts(apiRoot, apiKey);
      return catalogueResponse(payload);
    }
    if (featured === "alaska") {
      const payload = await loadAlaskaPillarProducts(apiRoot, apiKey);
      return catalogueResponse(payload);
    }
    if (featured) return Response.json({ error: "destination_not_found", message: "This featured collection is not supported." }, { status: 404 });
    if (intent) {
      const guide = portIntentGuides.find((candidate) => candidate.sourcePortSlug === slug && candidate.topic === intent);
      if (!guide) return Response.json({ error: "destination_not_found", message: "This intent guide is not supported." }, { status: 404 });
      const payload = await loadProductsOnce(`intent:${slug}:${intent}`, () => loadIntentProducts(apiRoot, apiKey, guide));
      if (!payload) return Response.json({ error: "destination_not_found", message: "Viator has no matching destination for this guide." }, { status: 404 });
      return catalogueResponse(payload);
    }
    const payload = await loadProducts(apiRoot, apiKey, slug);
    if (!payload) return Response.json({ error: "destination_not_found", message: "Viator has no matching destination for this port." }, { status: 404 });
    return catalogueResponse(payload);
  } catch (error) {
    const delay = (error instanceof CatalogueError && error.retryAfter) || 5;
    console.error("Viator product lookup failed", error instanceof CatalogueError ? error.message : "catalogue unavailable");
    return Response.json({ error: "temporarily_unavailable", message: "Live Viator tours are temporarily unavailable." }, { status: 503, headers: { "Cache-Control": "no-store", "Retry-After": String(delay) } });
  }
}
