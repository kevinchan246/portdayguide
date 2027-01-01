import assert from "node:assert/strict";
import test from "node:test";
import { readFile, stat } from "node:fs/promises";
import http from "node:http";

const baseUrl = new URL(process.env.TEST_BASE_URL ?? "http://127.0.0.1:4173");

async function request(path, init = {}) {
  const requested = new URL(path, baseUrl);
  const localUrl = new URL(`${requested.pathname}${requested.search}`, baseUrl);
  return fetch(localUrl, init);
}

async function requestWithHost(path, host) {
  return new Promise((resolve, reject) => {
    const outgoing = http.request(
      {
        hostname: baseUrl.hostname,
        port: baseUrl.port,
        path,
        headers: { accept: "text/html", host },
      },
      (incoming) => {
        const chunks = [];
        incoming.on("data", (chunk) => chunks.push(chunk));
        incoming.on("end", () => resolve(new Response(Buffer.concat(chunks), { status: incoming.statusCode, headers: incoming.headers })));
      },
    );
    outgoing.once("error", reject);
    outgoing.end();
  });
}

async function render(path = "/") {
  const response = await request(path, { headers: { accept: "text/html" } });
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);
  return response.text();
}

function schemasFrom(html) {
  return [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map((match) => JSON.parse(match[1]));
}

function renderedText(html) {
  return html.replace(/<!--.*?-->/gs, "").replace(/<[^>]+>/g, "")
    .replace(/&#x([\da-f]+);/gi, (_, number) => String.fromCodePoint(parseInt(number, 16)))
    .replace(/&#(\d+);/g, (_, number) => String.fromCodePoint(Number(number)))
    .replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
}

test("renders a focused, search-first cruise homepage", async () => {
  const html = await render();
  assert.match(html, /<title>Cruise Port Guides &amp; Shore Excursions \| PortdayGuide<\/title>/i);
  assert.match(html, /Cruise port guides &amp; shore excursions/i);
  assert.match(html, /Search your cruise port/i);
  assert.match(html, /name="q"/i);
  assert.match(html, /Explore destinations/i);
  assert.match(html, /Work out the details before you go/i);
  assert.match(html, /href="\/ports\/osaka\/kaiyukan-from-cruise-port"/i);
  assert.match(html, /href="\/ports\/yokohama-tokyo\/tokyo-to-yokohama-cruise-terminal"/i);
  assert.match(html, /href="\/ports\/cozumel\/taxi-rates"/i);
  assert.doesNotMatch(html, /Recently updated|Updated[\s\S]{0,30}Jul 21, 2026/i);
  assert.match(html, /4 best-value cruise excursions right now/i);
  assert.match(html, /Loading current best-value Viator cruise excursions/i);
  assert.match(html, /min read/i);
  assert.match(html, /\/media\/ports\/cozumel\.jpg/i);
  assert.match(html, /data-photo-source="Wikimedia Commons"/i);
  assert.doesNotMatch(html, /port-map-thumbnail/i);
  assert.match(html, /href="\/ports\/cozumel"/i);
  assert.match(html, /href="\/planner"/i);
  assert.match(html, /href="\/blog\/alaska-cruise-ports"/i);
  assert.match(html, /src="\/media\/ports\/juneau\.jpg"/i);
  assert.doesNotMatch(html, /\/_vinext\/image/i);
  assert.doesNotMatch(html, /What a PortdayGuide page separates/i);
  assert.doesNotMatch(html, /See how the guides are researched/i);
  assert.match(html, /"@type":"WebSite"/i);
  assert.match(html, /"@type":"Organization"/i);
  assert.match(html, /"logo":"https:\/\/portdayguide\.com\/icon-512\.png"/i);
  assert.match(html, /<link rel="shortcut icon" href="(?:https:\/\/portdayguide\.com)?\/favicon\.ico"/i);
  assert.match(html, /<link rel="apple-touch-icon" href="(?:https:\/\/portdayguide\.com)?\/apple-touch-icon\.png"/i);
  assert.match(html, /<link rel="manifest" href="(?:https:\/\/portdayguide\.com)?\/manifest\.webmanifest"/i);
  assert.match(html, /<link rel="canonical" href="https:\/\/portdayguide\.com\/?"/i);
  assert.doesNotMatch(html, /https:\/\/www\.portdayguide\.com/i);
  assert.doesNotMatch(html, /Build my cruise plan/i);
  assert.doesNotMatch(html, /Port date/i);
});

test("renders the planner as a separate page", async () => {
  const html = await render("/planner");
  assert.match(html, /Free Cruise Port Day Planner \| PortdayGuide/i);
  assert.match(html, /Plan every port day/i);
  assert.match(html, /Build my cruise plan/i);
  assert.match(html, /Port date/i);
  assert.match(html, /Ship name/i);
  assert.match(html, /\(optional\)/i);
});

test("serves credited editorial photos independently of Viator", async () => {
  const catalog = JSON.parse(await readFile(new URL("../lib/editorial-photos.json", import.meta.url), "utf8"));
  const photoCredits = await render("/photo-credits");
  for (const [slug, photos] of Object.entries(catalog)) {
    const canonicalSlug = slug === "george-town-grand-cayman" ? "grand-cayman" : slug;
    const html = await render(`/ports/${canonicalSlug}`);
    for (const photo of photos) {
      assert.ok(html.includes(`data-editorial-photo="${photo.slug}"`));
      assert.ok(html.includes(photo.author));
      assert.ok(html.includes(`href="/photo-credits#${photo.slug}"`));
      assert.ok(photoCredits.includes(photo.licenseUrl));
      assert.ok(photoCredits.includes(`id="${photo.slug}"`));
      const response = await request(`/media/editorial/${photo.slug}.webp`);
      assert.equal(response.status, 200);
      assert.match(response.headers.get("content-type"), /image\/webp/);
      assert.ok((await response.arrayBuffer()).byteLength > 10000);
    }
    assert.equal((html.match(/data-editorial-photo=/g) || []).length, photos.length);
  }
});

test("gives Nassau and Grand Cayman distinct editorial structures with preserved anchors", async () => {
  const nassau = await render("/ports/nassau");
  const cayman = await render("/ports/grand-cayman");
  assert.match(nassau, /<caption>Which Nassau outing fits your group\?/);
  assert.match(nassau, /data-local-itinerary="nassau-options"/);
  assert.match(cayman, /data-local-itinerary="cayman-countback"/);
  assert.ok(nassau.indexOf('id="transport"') < nassau.indexOf('id="itineraries"'));
  assert.ok(cayman.indexOf('id="itineraries"') < cayman.indexOf('id="transport"'));
  for (const html of [nassau, cayman]) {
    for (const id of ["overview", "transport", "top-things", "itineraries", "local-tips", "faq"]) {
      assert.equal((html.match(new RegExp(`id="${id}"`, "g")) || []).length, 1);
    }
    assert.doesNotMatch(html, /Three realistic ways to move through/);
    assert.match(html, /"dateModified":"2026-12-30"/);
    assert.match(renderedText(html), /Content revised Dec 30, 2026/);
    assert.match(html, /Loading current review data/);
  }
});

test("differentiates Cozumel area routes from Juneau weather decisions", async () => {
  for (const [slug, marker, photos] of [
    ["cozumel", "area-routes", ["chankanaab-park", "san-gervasio-casa-grande"]],
    ["juneau", "weather-branches", ["mendenhall-glacier", "downtown-juneau-docks"]],
  ]) {
    const html = await render(`/ports/${slug}`);
    assert.ok(html.includes(`data-destination-plan="${marker}"`));
    assert.match(html, /"dateModified":"2026-12-30"/);
    for (const id of ["overview", "transport", "top-things", "itineraries", "local-tips", "faq"]) {
      assert.equal((html.match(new RegExp(`id="${id}"`, "g")) || []).length, 1);
    }
    for (const photo of photos) assert.equal(html.split(`data-editorial-photo="${photo}"`).length - 1, 1);
    assert.ok(html.indexOf(`data-editorial-photo="${photos[0]}"`) < html.indexOf('id="top-things"'));
    assert.ok(html.indexOf(`data-editorial-photo="${photos[1]}"`) > html.indexOf('id="itineraries"'));
    assert.equal((html.match(/data-activity-excursion-card="true"/g) || []).length, 4);
    assert.match(html, /Loading current review data/);
    assert.doesNotMatch(html, /Three realistic ways to move through/);
    if (slug === "juneau") {
      assert.match(html, /Public bus is not a glacier shuttle/);
      assert.match(html, /juneaucapitaltransit.org/);
    } else assert.match(html, /id="terminals"/);
  }
});

test("renders a search-friendly port guide with booking disclosure", async () => {
  const html = await render("/ports/cozumel");
  assert.match(html, /<title>Cozumel Cruise Port Guide: Terminals, Transport &amp; Excursions<\/title>/i);
  assert.match(html, /Cozumel Cruise Port Guide: Terminals, Transport, Map &amp; Top Excursions/i);
  assert.match(html, /Docking in Cozumel\? Find your cruise terminal/i);
  assert.match(html, /Punta Langosta Cruise Terminal/i);
  assert.match(html, /International Pier/i);
  assert.match(html, /Puerta Maya/i);
  assert.match(html, /href="\/ports\/cozumel\/which-cruise-terminal"/i);
  assert.match(html, /href="\/ports\/cozumel\/taxi-rates"/i);
  assert.match(html, /Top Things to Do &amp; Shore Excursions in (?:<!-- -->)?Cozumel/i);
  assert.match(html, /Affiliate disclosure/i);
  assert.match(html, /"@type":"BreadcrumbList"/i);
  assert.match(html, /"@type":"Article"/i);
  assert.match(html, /"@type":"FAQPage"/i);
  assert.match(html, /"articleSection":"Caribbean & Bahamas cruise port guides"/i);
  assert.match(html, /aria-label="Breadcrumb"/i);
  assert.match(html, /Cozumel(?:<!-- -->)? cruise port overview/i);
  assert.match(html, /Quick answer:/i);
  assert.match(html, /How to get around (?:<!-- -->)?Cozumel(?:<!-- -->)? cruise port/i);
  assert.match(html, /Things to do &amp; excursions/i);
  assert.equal((html.match(/data-activity-excursion-card="true"/gi) || []).length, 4);
  assert.match(html, /Loading matched Viator excursion for Chankanaab/i);
  assert.doesNotMatch(html, /Top (?:<!-- -->)?Cozumel(?:<!-- -->)? excursions to compare/i);
  assert.doesNotMatch(html, /href="#excursions"/i);
  assert.match(html, /Related (?:<!-- -->)?Caribbean &amp; Bahamas(?:<!-- -->)? cruise port guides/i);
  assert.match(html, /Plan with current sailing details/i);
  assert.match(html, /href="\/about"/i);
  assert.match(html, /Traveler takeaways/i);
  assert.match(html, /Loading current review data for shortlisted/i);
  assert.doesNotMatch(html, /Choose transport by return risk/i);
  assert.match(html, /OpenStreetMap contributors/i);
  assert.match(html, /Loading matched Viator excursion for/i);
  assert.match(html, /port-hero-photo/i);
  assert.match(html, /data-photo-source="Wikimedia Commons"/i);
  assert.doesNotMatch(html, />On this page</i);
  assert.match(html, /aria-label="Guide sections"/i);
  assert.doesNotMatch(html, /href="https:\/\/www\.viator\.com\/searchResults\/all\?text=/i);
  assert.match(html, /data-destination-plan="area-routes"/);
  assert.match(html, /Heritage route: San Gervasio/);
  assert.match(html, /Return transfer|Terminal-area plan only/i);
  assert.match(html, /Cozumel(?:<!-- -->)? cruise port tips before you go/i);
  assert.match(html, />120 min<\/b> return-to-ship buffer/i);
  assert.match(html, /Is (?:<!-- -->)?Cozumel(?:<!-- -->)? cruise port walkable/i);
  assert.match(html, /href="\/ports\/regions\/caribbean-bahamas"/i);
  assert.match(html, /<link rel="canonical" href="https:\/\/portdayguide\.com\/ports\/cozumel"/i);
});

test("renders the expanded 64-port directory with Alaska and Asia guides", async () => {
  const directory = await render("/ports");
  assert.match(directory, /Find the right shore day in (?:<!-- -->)?64(?:<!-- -->)? ports/i);
  assert.match(directory, /Search port guides/i);
  assert.match(directory, /min read/i);
  assert.match(directory, /class="guide-card-footer"><span>Mexico<\/span>/i);
  assert.doesNotMatch(directory, /Updated[\s\S]{0,30}Jul 21, 2026/i);
  assert.match(directory, /\/media\/ports\/cozumel\.jpg/i);
  assert.match(directory, /data-photo-source="Wikimedia Commons"/i);
  assert.doesNotMatch(directory, /port-map-thumbnail/i);
  assert.match(directory, /All regions/i);
  assert.match(directory, /Caribbean &amp; Bahamas(?:<!-- -->)? cruise ports/i);
  assert.match(directory, /href="\/ports\/regions\/caribbean-bahamas"/i);
  assert.match(directory, /<b>64<\/b>[\s\S]{0,80}port guides[\s\S]{0,80}found/i);
  assert.match(directory, /Alaska &amp; Pacific Northwest/i);
  assert.match(directory, />Asia</i);
  assert.match(directory, /Civitavecchia \(Rome\)/i);
  const searchedDirectory = await render("/ports?q=Japan");
  assert.match(searchedDirectory, /value="Japan"/i);
  assert.match(searchedDirectory, /Yokohama \(Tokyo\)/i);
  const partialRegionSearch = await render("/ports?q=Alask");
  assert.match(partialRegionSearch, /value="Alask"/i);
  assert.match(partialRegionSearch, /<b>6<\/b>[\s\S]{0,80}port guides[\s\S]{0,80}found/i);
  assert.match(partialRegionSearch, /Juneau Cruise Port Guide/i);
  assert.doesNotMatch(partialRegionSearch, /No matching ports/i);
  const multiTermPartialSearch = await render("/ports?q=Alask%20Menden");
  assert.match(multiTermPartialSearch, /<b>1<\/b>[\s\S]{0,80}port guide[\s\S]{0,80}found/i);
  assert.match(multiTermPartialSearch, /Juneau Cruise Port Guide/i);
  const juneau = await render("/ports/juneau");
  assert.match(juneau, /Juneau Cruise Port Guide/i);
  assert.match(juneau, /Mendenhall Glacier/i);
  assert.match(juneau, /data-local-transport="glacier-transfer"/);
  assert.match(juneau, /official glacier transit directions/i);
  assert.match(juneau, /Public bus is not a glacier shuttle/i);
  assert.match(juneau, /Top Things to Do &amp; Shore Excursions in (?:<!-- -->)?Juneau/i);
  assert.match(juneau, /Loading matched Viator excursion for Mendenhall Glacier/i);
  assert.match(juneau, /href="\/blog\/alaska-cruise-ports"/i);
  assert.match(juneau, /data-alaska-pillar-backlink="true"/i);
  const yokohama = await render("/ports/yokohama-tokyo");
  assert.match(yokohama, /Yokohama \(Tokyo\) Cruise Port Guide/i);
  assert.match(yokohama, /Daikoku is not a walk-out city-centre berth/i);
  assert.match(yokohama, /Guided city tour with a stated language/i);
  assert.doesNotMatch(yokohama, /Kamakura nature experience|Tokyo water or coastal experience/i);
  const rome = await render("/ports/civitavecchia-rome");
  assert.match(rome, /Europe port-day fit/i);
  assert.doesNotMatch(rome, /Colosseum water or coastal experience|Americas port-day fit/i);
  const laemChabang = await render("/ports/laem-chabang-bangkok");
  assert.match(laemChabang, /Stay near the terminal/i);
  assert.doesNotMatch(laemChabang, /data-stop="sight"/);
});

test("the unfiltered port directory describes exactly the guides visitors can reach", async () => {
  const html = await render("/ports");
  const collection = schemasFrom(html).find(schema => schema["@type"] === "CollectionPage");
  const list = collection.mainEntity;
  assert.equal(list["@type"], "ItemList");
  assert.equal(list.numberOfItems, 64);
  assert.equal(new Set(list.itemListElement.map(item => item.url)).size, list.numberOfItems);
  for (const item of list.itemListElement) {
    const url = new URL(item.url);
    assert.equal(url.origin, "https://portdayguide.com");
    assert.ok(html.includes('href="' + url.pathname + '"'), item.url);
  }
  const filtered = await render("/ports?q=Pla%C3%A7a%20Reial");
  assert.ok(!schemasFrom(filtered).some(schema => schema["@type"] === "CollectionPage"));
});

test("all 64 port articles include a detailed editorial guide, map, and credited imagery", async () => {
  const directory = await render("/ports");
  const slugs = [...directory.matchAll(/href="\/ports\/([^"#?]+)"/g)].map((match) => match[1]);
  const uniqueSlugs = [...new Set(slugs)].filter((slug) => !slug.includes("/"));
  assert.equal(uniqueSlugs.length, 64);
  const titles = new Set();
  const walks = new Set();
  const advice = new Set();
  for (const slug of uniqueSlugs) {
    const html = await render(`/ports/${slug}`);
    const title = html.match(/<title>(.*?)<\/title>/i)?.[1];
    assert.ok(title, `${slug}: missing title`);
    assert.ok(!titles.has(title), `${slug}: duplicate title ${title}`);
    titles.add(title);
    assert.equal((html.match(/<h1\b/gi) || []).length, 1, `${slug}: expected exactly one h1`);
    assert.match(html, new RegExp(`<link rel="canonical" href="https://portdayguide\\.com/ports/${slug}"`, "i"), `${slug}: wrong canonical`);
    assert.doesNotMatch(html, /https:\/\/www\.portdayguide\.com/i, `${slug}: contains legacy www URL`);
    assert.match(html, /cruise port overview/i, `${slug}: missing overview`);
    assert.match(html, /OpenStreetMap contributors/i, `${slug}: missing credited map`);
    assert.match(html, /Map(?: data)? ©[\s\S]{0,120}OpenStreetMap contributors/i, `${slug}: missing map credit`);
    assert.match(html, /data-photo-source="Wikimedia Commons"/i, `${slug}: missing local photo source`);
    assert.doesNotMatch(html, /port-hero-map/i, `${slug}: hero must not fall back to a map`);
    assert.match(html, /Top Things to Do &amp; Shore Excursions in/i, `${slug}: missing combined activities and excursions section`);
    assert.equal((html.match(/data-activity-excursion-card="true"/gi) || []).length, 4, `${slug}: expected four editorial activity cards`);
    const route = html.match(/<div class="shore-walk" id="walking-route">([\s\S]+?)<\/div>/)?.[1] ?? "";
    assert.match(route, /<h3>.+? on foot<\/h3>/, slug);
    const stops = Array.from(route.matchAll(/<li>(.+?)<\/li>/g), m => renderedText(m[1]));
    assert.equal(stops.length, 3, slug);
    assert.equal(new Set(stops).size, 3, slug);
    walks.add(stops.join("|"));
    const cards = [...html.matchAll(/<div class="activity-editorial"><h3>.+?<\/h3><p>(.+?)<\/p>/g)];
    assert.equal(cards.length, 4, slug);
    for (const [, text] of cards) {
      const tip = renderedText(text);
      assert.ok(tip.split(/\s+/).length >= 15, `${slug}: missing local details`);
      advice.add(tip);
    }
    if (slug === "barcelona") {
      assert.deepEqual(stops, ["Barcelona Cathedral", "Plaça de Sant Jaume", "Plaça Reial"]);
      assert.match(html, /Drassanes[\s\S]{0,125}Paral·lel[\s\S]{0,95}Sagrada Família/);
      assert.match(html, /Carrer de la Marina/);
      assert.match(html, /sagradafamilia\.org\/en\/schedules-how-to-get/);
    }
    assert.equal((html.match(/href="#overview"/gi) || []).length, 1, `${slug}: only the guide navigation should link back to the overview`);
    assert.equal((html.match(/id="itineraries"/g) || []).length, 1, slug);
    assert.match(html, /<details class="guide-note estimates-note"><summary>Time and budget estimates<\/summary>/, slug);
    assert.match(html, /<details class="guide-note guide-about"><summary>About this guide<\/summary>/, slug);
    assert.doesNotMatch(html, /class="(?:guide-meta-bar|overview-facts|activity-kicker)"|offers several very different shore-day directions/, slug);
    if (!["nassau", "grand-cayman", "cozumel", "juneau"].includes(slug)) {
      const breakdown = html.match(/class="return-breakdown"[^>]*>(.*?)<\/div><\/div>/s)?.[1];
      assert.ok(breakdown, `${slug}: missing return calculation`);
      const minutes = [...breakdown.matchAll(/<b>(\d+)(?:<!-- -->)? min<\/b>/g)].map(match => Number(match[1]));
      assert.equal(minutes.length, 3, slug);
      assert.equal(minutes[0] + minutes[1], minutes[2], slug);
      if (slug === "barcelona") assert.deepEqual(minutes, [40, 120, 160]);
      assert.equal((html.match(/id="port-schedule"/g) || []).length, 1, slug);
      assert.equal((html.match(/aria-controls="port-schedule"/g) || []).length, 2, slug);
      assert.equal((html.match(/data-stop="ship"/g) || []).length, 1, slug);
      assert.doesNotMatch(html, /time-plan-grid/);
    }
    assert.match(html, /Loading matched Viator excursion for/i, `${slug}: missing live excursion matching`);
    assert.doesNotMatch(html, /href="#excursions"/i, `${slug}: contains the removed duplicate excursions anchor`);
    assert.match(html, /(?:Traveler|Planning) takeaways/i, `${slug}: missing planning takeaways`);
    assert.match(html, ["nassau", "grand-cayman", "cozumel", "juneau"].includes(slug) ? /data-local-transport=/i : /Three realistic ways to move through/i, `${slug}: missing transport guidance`);
    assert.match(html, /Quick answer:/i, `${slug}: missing answer-first summary`);
    assert.match(html, /Example transfer allowance/i, `${slug}: transfer number must be labeled as an example`);
    assert.match(html, /Example ship-side allowance/i, `${slug}: return number must be labeled as an example`);
    assert.match(html, /Illustrative mid-range budget \(USD\)/i, `${slug}: budget must identify its currency and editorial scope`);
    assert.match(html, /Related [\s\S]{0,80} cruise port guides/i, `${slug}: missing contextual internal links`);
    assert.match(html, /Plan with current sailing details/i, `${slug}: missing current-detail reminder`);
    assert.match(renderedText(html), /Content revised Dec 30, 2026/, `${slug}: missing actual content revision date`);
    assert.match(html, /href="\/photo-credits"/i, `${slug}: missing photographer attribution link`);
    const article = schemasFrom(html).find((schema) => schema["@type"] === "Article");
    assert.ok(article, `${slug}: missing article schema`);
    assert.equal(new URL(article.citation).protocol, "https:", slug);
    assert.ok(html.includes('href="' + article.citation.replaceAll("&", "&amp;") + '"'), slug);
    const description = html.match(/<meta name="description" content="([^"]+)"/i)?.[1] ?? "";
    assert.equal(article.description, renderedText(description), slug);
    const faq = schemasFrom(html).find(schema => schema["@type"] === "FAQPage");
    const section = html.match(/<section class="section guide-faq"[^>]*>.*?<div class="faq-list">(.*?)<\/div>/s)?.[1] ?? "";
    const visible = [...section.matchAll(/<summary>(.*?)<\/summary><p>(.*?)<\/p>/gs)]
      .map(([, question, answer]) => [renderedText(question), renderedText(answer)]);
    assert.ok(visible.length >= 2, slug);
    assert.deepEqual(visible, faq.mainEntity.map(item => [item.name, item.acceptedAnswer.text]), slug);
    assert.equal(article.headline, renderedText(html.match(/<h1\b[^>]*>(.*?)<\/h1>/is)?.[1] ?? ""), `${slug}: schema headline must match the visible title`);
    assert.equal(article.dateModified, "2026-12-30", `${slug}: content revision date must match the schema`);
    assert.equal(article.publisher.logo.url, "https://portdayguide.com/icon-512.png", `${slug}: missing publisher logo`);
  }
  assert.equal(walks.size, uniqueSlugs.length, "each port should have a distinct walking route");
  assert.equal(advice.size, uniqueSlugs.length * 4, "each sight should have its own local advice");
});

test("presents About as a visitor-facing cruise planning introduction", async () => {
  const html = await render("/about");
  assert.match(html, /<title>About PortdayGuide \| PortdayGuide<\/title>/i);
  assert.match(html, /Plan a better day at every cruise port/i);
  assert.match(html, /Why PortdayGuide exists/i);
  assert.match(html, /What you will find on PortdayGuide/i);
  assert.match(html, /How to plan your cruise port day/i);
  assert.match(html, /href="\/ports"/i);
  assert.match(html, /href="\/planner"/i);
  assert.match(html, /href="\/blog"/i);
  assert.match(html, /"@type":"AboutPage"/i);
  assert.match(html, /<link rel="canonical" href="https:\/\/portdayguide\.com\/about"/i);
  assert.doesNotMatch(html, /research method|how (?:PortdayGuide|we) research|how this guide is made/i);
});

test("ships a healthy same-origin photo asset for every port", async () => {
  const directory = await render("/ports");
  const imageSlugs = [...directory.matchAll(/src="\/media\/ports\/([^"/]+)\.jpg"/g)].map((match) => match[1]);
  const uniqueSlugs = [...new Set(imageSlugs)];
  assert.equal(uniqueSlugs.length, 64);
  for (const slug of uniqueSlugs) {
    const file = new URL(`../public/media/ports/${slug}.jpg`, import.meta.url);
    const fileStat = await stat(file);
    assert.ok(fileStat.size > 10_000, `${slug}: missing or suspiciously small cached photo`);
  }
});

test("renders crawlable regional topic hubs with canonical metadata", async () => {
  const html = await render("/ports/regions/caribbean-bahamas");
  assert.match(html, /Caribbean &amp; Bahamas Cruise Port Guides \| PortdayGuide/i);
  assert.match(html, /Regional cruise planning/i);
  assert.match(html, /Choose the berth first/i);
  assert.match(html, /href="\/ports\/cozumel"/i);
  assert.match(html, /"@type":"CollectionPage"/i);
  assert.match(html, /"@type":"ItemList"/i);
  assert.match(html, /<link rel="canonical" href="https:\/\/portdayguide\.com\/ports\/regions\/caribbean-bahamas"/i);
});

test("publishes a crawlable blog hub and SEO article with same-origin images", async () => {
  const blog = await render("/blog");
  assert.match(blog, /Cruise Planning Guides: Transport &amp; Itineraries \| PortdayGuide/i);
  assert.match(blog, /Port transport, costs and days ashore/i);
  assert.match(blog, /href="\/blog\/future-of-cruise-ship-terminals"/i);
  assert.match(blog, /href="\/blog\/future-of-cruise-ship-terminals\/mco-to-port-canaveral"/i);
  assert.match(blog, /href="\/blog\/alaska-cruise-ports"/i);
  assert.match(blog, /Alaska Cruise Ports: Things to Do and Routes to Compare/i);
  assert.match(blog, /Traveling from MCO to Port Canaveral \(Best Transportation Options\)/i);
  assert.match(blog, /"@type":"CollectionPage"/i);
  assert.match(blog, /"@type":"ItemList"/i);
  const collection = schemasFrom(blog).find((schema) => schema["@type"] === "CollectionPage");
  assert.equal(collection.mainEntity.numberOfItems, 19);
  const articleUrls = collection.mainEntity.itemListElement.map((item) => item.url);
  assert.equal(new Set(articleUrls).size, 19, "planning directory must contain one entry per canonical article");
  for (const url of articleUrls) assert.ok(blog.includes(`href="${new URL(url).pathname}"`), `${url}: schema entry must have a visible article link`);
  assert.match(blog, /href="\/ports\/osaka\/kaiyukan-from-cruise-port"/i);
  assert.match(blog, /href="\/ports\/yokohama-tokyo\/tokyo-to-yokohama-cruise-terminal"/i);
  assert.match(blog, /<link rel="canonical" href="https:\/\/portdayguide\.com\/blog"/i);
  assert.doesNotMatch(blog, /\/_vinext\/image/i);

  const alaska = await render("/blog/alaska-cruise-ports");
  assert.match(alaska, /<title>Alaska Cruise Ports: Things to Do &amp; Routes \| PortdayGuide<\/title>/i);
  assert.match(alaska, /<h1[^>]*>Alaska Cruise Ports: Things to Do and Routes to Compare<\/h1>/i);
  assert.equal((alaska.match(/<h1\b/gi) || []).length, 1);
  assert.match(alaska, /large cruise ships, Glacier Bay is a scenic cruising day/i);
  assert.match(alaska, /six to eight hours/i);
  assert.match(alaska, /"dateModified":"2026-12-30"/i);
  assert.match(alaska, /<h2 id="things-to-do">Things to do in five Alaska cruise ports/);
  const alaskaFaq = schemasFrom(alaska).find(item => item["@type"] === "FAQPage");
  const visibleAlaska = renderedText(alaska.replace(/<script.*?<\/script>/gs, ""));
  for (const item of alaskaFaq.mainEntity) {
    assert.ok(visibleAlaska.includes(item.name));
    assert.ok(visibleAlaska.includes(item.acceptedAnswer.text));
  }
  assert.doesNotMatch(alaska, /Northern Pass/i);
  assert.match(alaska, /Where do Alaska cruises leave from\?/i);
  assert.match(alaska, /How do Alaska cruise routes differ\?/i);
  assert.match(alaska, /Inside Passage: The Heart of Alaska Cruise Destinations/i);
  assert.match(alaska, /Glacier Bay National Park: Majestic Glaciers and Wildlife/i);
  assert.match(alaska, /Compare excursions at Alaska(?:&#x27;|')s featured cruise ports/i);
  assert.match(alaska, /Loading direct Viator matches for featured Alaska cruise ports/i);
  assert.match(alaska, /Affiliate disclosure/i);
  assert.doesNotMatch(alaska, /These live cards are direct matches/i);
  assert.ok(
    alaska.indexOf("Compare excursions at Alaska") < alaska.indexOf("Juneau: Alaska"),
    "Alaska Viator matches should appear after the route overview and before the port-by-port sections",
  );
  assert.match(alaska, /"@type":"BlogPosting"/i);
  assert.match(alaska, /"@type":"FAQPage"/i);
  assert.match(alaska, /"@type":"BreadcrumbList"/i);
  assert.match(alaska, /<link rel="canonical" href="https:\/\/portdayguide\.com\/blog\/alaska-cruise-ports"/i);
  assert.equal((alaska.match(/data-alaska-port-card="true"/gi) || []).length, 5);
  for (const slug of ["juneau", "ketchikan", "skagway", "sitka", "icy-strait-point"]) {
    assert.match(alaska, new RegExp(`href="/ports/${slug}"`, "i"));
    assert.match(alaska, new RegExp(`src="/media/ports/${slug}\\.jpg"`, "i"));
  }
  assert.doesNotMatch(alaska, /<img[^>]+src="https:\/\/(?:static\.semrush\.com|images\.unsplash\.com)/i);
  assert.doesNotMatch(alaska, /\/_vinext\/image/i);

  const article = await render("/blog/future-of-cruise-ship-terminals");
  assert.match(article, /<title>Future of Cruise Ship Terminals \| PortdayGuide<\/title>/i);
  assert.match(article, /<h1[^>]*>The Future of Cruise Ship Terminals<\/h1>/i);
  assert.equal((article.match(/<h1\b/gi) || []).length, 1);
  assert.match(article, /The Evolution of Cruise Ship Terminals/i);
  assert.match(article, /Cruise Terminal Trends at a Glance/i);
  assert.match(article, /Sustainability and Environmental Initiatives/i);
  assert.match(article, /Examples: Different Priorities at Cruise Ship Terminals/i);
  assert.match(article, /"@type":"BlogPosting"/i);
  assert.match(article, /"@type":"BreadcrumbList"/i);
  assert.match(article, /<link rel="canonical" href="https:\/\/portdayguide\.com\/blog\/future-of-cruise-ship-terminals"/i);
  assert.match(article, /href="\/ports\/victoria-bc"/i);
  assert.match(article, /href="\/planner"/i);
  assert.match(article, /href="\/blog\/future-of-cruise-ship-terminals\/mco-to-port-canaveral"/i);
  assert.match(article, /Plan the journey around the terminal/i);
  assert.match(article, /MCO to Port Canaveral transportation options/i);
  assert.equal((article.match(/data-blog-child-card="true"/gi) || []).length, 1);
  assert.doesNotMatch(article, /cruise-terminal-interior[.]jpg|concept illustration/i);
  assert.match(article, /data-article-photo="kai-tak-waiting-hall"/);
  assert.match(article, /data-article-photo="oslo-shore-power"/);
  assert.match(article, /src="\/media\/blog\/victoria-cruise-terminal\.jpg"/i);
  assert.doesNotMatch(article, /<img[^>]+src="https:\/\/(?:static\.semrush\.com|images\.unsplash\.com)/i);
  assert.doesNotMatch(article, /\/_vinext\/image/i);

  const child = await render("/blog/future-of-cruise-ship-terminals/mco-to-port-canaveral");
  assert.match(child, /<title>MCO to Port Canaveral: Transportation Options \| PortdayGuide<\/title>/i);
  assert.match(child, /<h1[^>]*>Traveling from MCO to Port Canaveral \(Best Transportation Options\)<\/h1>/i);
  assert.equal((child.match(/<h1\b/gi) || []).length, 1);
  assert.match(child, /Time to include/i);
  assert.match(child, /How to compare cost/i);
  assert.match(child, /final check-in deadline/i);
  assert.match(child, /href="https:\/\/flymco\.com\/ground-transportation\/ride-share\/"/i);
  assert.doesNotMatch(child, /\$25–\$45|\$120–\$220|\$90–\$180/i);
  assert.match(child, /MCO to Port Canaveral Transportation Compared/i);
  assert.match(child, /Shared Shuttle Services/i);
  assert.match(child, /Private Car, SUV, or Van/i);
  assert.match(child, /Rideshare with Uber or Lyft/i);
  assert.match(child, /Cruise Line Transfers/i);
  assert.match(child, /Frequently Asked Questions/i);
  assert.match(child, /"@type":"BlogPosting"/i);
  assert.match(child, /"@type":"FAQPage"/i);
  assert.match(child, /"@type":"BreadcrumbList"/i);
  assert.match(child, /"isPartOf":\{"@type":"BlogPosting"/i);
  assert.match(child, /<link rel="canonical" href="https:\/\/portdayguide\.com\/blog\/future-of-cruise-ship-terminals\/mco-to-port-canaveral"/i);
  assert.match(child, /href="\/blog\/future-of-cruise-ship-terminals"/i);
  assert.match(child, /Why cruise terminals are changing/i);
  assert.match(child, /class="blog-related-guide-image"/i);
  assert.match(child, /<table>/i);
  assert.match(child, /port-canaveral-sunset\.(?:jpg|webp)/i);
  assert.match(child, /data-photo-credit="\/photo-credits#port-canaveral-sunset"/);
  assert.doesNotMatch(child, /\/_vinext\/image/i);

  for (const image of ["cruise-terminal-aerial.jpg", "cruise-terminal-interior.jpg", "cruise-port-technology.jpg", "passenger-terminal-technology.jpg", "victoria-cruise-terminal.jpg", "port-canaveral-sunset.webp"]) {
    const imageStat = await stat(new URL(`../public/media/blog/${image}`, import.meta.url));
    assert.ok(imageStat.size > 10_000, `${image}: missing or suspiciously small blog image`);
  }
});

test("publishes only canonical apex URLs in the sitemap", async () => {
  const response = await request("/sitemap.xml", { headers: { accept: "application/xml" } });
  assert.equal(response.status, 200);
  const xml = await response.text();
  assert.match(xml, /https:\/\/portdayguide\.com\/ports\/regions\/asia/i);
  assert.match(xml, /https:\/\/portdayguide\.com\/ports\/cozumel/i);
  assert.match(xml, /https:\/\/portdayguide\.com\/blog<\/loc>/i);
  assert.match(xml, /https:\/\/portdayguide\.com\/blog\/alaska-cruise-ports/i);
  assert.match(xml, /https:\/\/portdayguide\.com\/blog\/future-of-cruise-ship-terminals/i);
  assert.match(xml, /https:\/\/portdayguide\.com\/blog\/future-of-cruise-ship-terminals\/mco-to-port-canaveral/i);
  assert.doesNotMatch(xml, /https:\/\/www\.portdayguide\.com/i);
  assert.doesNotMatch(xml, /https:\/\/portdayguide\.com\/(?:privacy|terms|share|photo-credits)<\/loc>/i);
  assert.match(xml, /xmlns:image="http:\/\/www\.google\.com\/schemas\/sitemap-image\/1\.1"/i);
  assert.match(xml, /<image:loc>https:\/\/portdayguide\.com\/media\/ports\/cozumel\.jpg<\/image:loc>/i);
  assert.match(xml, /<image:loc>https:\/\/portdayguide\.com\/media\/editorial\/kaiyukan-exterior\.webp<\/image:loc>/i);
  for (const entry of [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((match) => match[1])) {
    if (/<loc>https:\/\/portdayguide\.com\/ports\/[^/<]+<\/loc>/.test(entry)) {
      assert.match(entry, /<lastmod>2026-12-30(?:T[^<]+)?<\/lastmod>/, "hub sitemap dates must reflect the actual revision");
    }
  }
});

test("keeps every sitemap page indexable with a self-referencing canonical", async () => {
  const sitemapResponse = await request("/sitemap.xml", { headers: { accept: "application/xml" } });
  assert.equal(sitemapResponse.status, 200);
  const xml = await sitemapResponse.text();
  const sitemapUrls = [...xml.matchAll(/<loc>(https:\/\/portdayguide\.com[^<]*)<\/loc>/gi)].map((match) => match[1]);
  assert.ok(sitemapUrls.length >= 80, `expected at least 80 public sitemap pages, found ${sitemapUrls.length}`);

  for (const sitemapUrl of sitemapUrls) {
    const url = new URL(sitemapUrl);
    const response = await request(url, { headers: { accept: "text/html" } });
    assert.equal(response.status, 200, `${url.pathname}: expected a successful public page`);
    assert.doesNotMatch(response.headers.get("x-robots-tag") ?? "", /\bnoindex\b/i, `${url.pathname}: response header must not block indexing`);

    const html = await response.text();
    assert.doesNotMatch(html, /<meta[^>]+name=["'](?:robots|googlebot)["'][^>]+content=["'][^"']*\bnoindex\b/i, `${url.pathname}: page contains a noindex directive`);
    assert.match(html, /<meta name="robots" content="index, follow"/i, `${url.pathname}: missing explicit index, follow metadata`);
    const googleBot = html.match(/<meta name="googlebot" content="([^"]+)"/i)?.[1] ?? "";
    for (const directive of ["index", "follow", "max-image-preview:large", "max-snippet:-1", "max-video-preview:-1"]) {
      assert.match(googleBot, new RegExp(`(?:^|, )${directive.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?:, |$)`, "i"), `${url.pathname}: missing Googlebot directive ${directive}`);
    }

    const canonical = html.match(/<link rel="canonical" href="([^"]+)"/i)?.[1];
    assert.ok(canonical, `${url.pathname}: missing canonical URL`);
    assert.equal(new URL(canonical).href, url.href, `${url.pathname}: canonical does not match the sitemap URL`);
  }
});

test("redirects alternate production hostnames to the canonical apex without losing the path", async () => {
  const [wwwResponse, netlifyResponse] = await Promise.all([
    requestWithHost("/ports/cozumel?source=test", "www.portdayguide.com"),
    requestWithHost("/ports/cozumel?source=test", "verdant-souffle-f6e570.netlify.app"),
  ]);
  assert.equal(wwwResponse.status, 308);
  assert.equal(wwwResponse.headers.get("location"), "https://portdayguide.com/ports/cozumel?source=test");
  assert.equal(netlifyResponse.status, 301);
  assert.equal(netlifyResponse.headers.get("location"), "https://portdayguide.com/ports/cozumel?source=test");
});

test("publishes crawl and AI-discovery controls without blocking noindex share pages", async () => {
  const [homeResponse, robotsResponse, llms] = await Promise.all([
    request("/", { headers: { accept: "text/html" } }),
    request("/robots.txt", { headers: { accept: "text/plain" } }),
    readFile(new URL("../public/llms.txt", import.meta.url), "utf8"),
  ]);
  assert.equal(homeResponse.headers.get("strict-transport-security"), "max-age=63072000; includeSubDomains");
  const robots = await robotsResponse.text();
  assert.match(robots, /Disallow:\s*\/api\//i);
  assert.doesNotMatch(robots, /Disallow:\s*\/share/i);
  assert.match(llms, /Canonical site: https:\/\/portdayguide\.com\//i);
  assert.match(llms, /Cruise port guide directory/i);
  assert.match(llms, /Cruise planning blog/i);
  assert.match(llms, /Alaska cruise ports pillar guide/i);
});

test("marks non-search utility and legal pages as noindex", async () => {
  const [privacy, terms, share, credits] = await Promise.all([render("/privacy"), render("/terms"), render("/share"), render("/photo-credits")]);
  assert.match(privacy, /<meta name="robots" content="noindex, follow"/i);
  assert.match(terms, /<meta name="robots" content="noindex, follow"/i);
  assert.match(share, /<meta name="robots" content="noindex, nofollow, nocache"/i);
  assert.match(credits, /<meta name="robots" content="noindex, follow"/i);
  assert.match(credits, /<link rel="canonical" href="https:\/\/portdayguide\.com\/photo-credits"/i);
});

test("Viator endpoint keeps the API key server-side and fails safely until configured", async () => {
  const response = await request("/api/viator/products?port=cozumel", { headers: { accept: "application/json" } });
  assert.equal(response.status, 503);
  const data = await response.json();
  assert.equal(data.error, "not_configured");
  assert.doesNotMatch(JSON.stringify(data), /exp-api-key|VIATOR_API_KEY/i);
});

test("varies Netlify API caches by application query parameters and serves the manifest with its standard MIME type", async () => {
  const root = new URL("../", import.meta.url);
  const [viator, weather, portImage, netlifyConfig] = await Promise.all([
    readFile(new URL("app/api/viator/products/route.ts", root), "utf8"),
    readFile(new URL("app/api/weather/route.ts", root), "utf8"),
    readFile(new URL("app/api/port-image/route.ts", root), "utf8"),
    readFile(new URL("netlify.toml", root), "utf8"),
  ]);
  assert.match(viator, /"Netlify-Vary":\s*"query"/);
  assert.equal((viator.match(/return catalogueResponse\(payload\)/g) || []).length, 4);
  assert.equal((weather.match(/"Netlify-Vary":\s*"query"/g) || []).length, 1);
  assert.equal((portImage.match(/"Netlify-Vary":\s*"query"/g) || []).length, 1);
  assert.match(netlifyConfig, /for\s*=\s*"\/manifest\.webmanifest"/);
  assert.match(netlifyConfig, /Content-Type\s*=\s*"application\/manifest\+json; charset=utf-8"/);
  assert.match(netlifyConfig, /from\s*=\s*"https:\/\/verdant-souffle-f6e570\.netlify\.app\/\*"/);
  assert.match(netlifyConfig, /to\s*=\s*"https:\/\/portdayguide\.com\/:splat"/);
});

test("Viator price units come from API pricingPackageType and never default to per adult", async () => {
  const root = new URL("../", import.meta.url);
  const [route, topThings, featured, productCards, types] = await Promise.all([
    readFile(new URL("app/api/viator/products/route.ts", root), "utf8"),
    readFile(new URL("components/TopThingsExcursions.tsx", root), "utf8"),
    readFile(new URL("components/FeaturedViatorDeals.tsx", root), "utf8"),
    readFile(new URL("components/ViatorProductCards.tsx", root), "utf8"),
    readFile(new URL("lib/viator.ts", root), "utf8"),
  ]);
  assert.match(route, /pricingPackageTypeFromProduct/);
  assert.match(route, /pricingPackageType:\s*pricingPackageTypeFromProduct\(product\)/);
  assert.match(route, /availability\/schedules\/bulk/);
  assert.match(route, /pricingPackageTypeFromValue\(schedule\)/);
  assert.match(types, /pricingPackageType === "UNIT"\) return "per group"/);
  assert.match(types, /pricingPackageType === "PER_PERSON"\) return "per person"/);
  [topThings, featured, productCards].forEach((source) => {
    assert.match(source, /<ViatorPrice [^>]+product=\{product\}/);
    assert.doesNotMatch(source, /per adult/i);
  });
  assert.doesNotMatch(topThings, /No close live match found|Matched from current Viator listing text|Matched live excursion/i);
});

test("generic intent cards version their query when editorial product fit changes", async () => {
  const root = new URL("../", import.meta.url);
  const [client, page] = await Promise.all([
    readFile(new URL("components/IntentViatorCards.tsx", root), "utf8"),
    readFile(new URL("app/ports/[slug]/[topic]/page.tsx", root), "utf8"),
  ]);
  assert.match(client, /contentVersion = version \? `&content=\$\{encodeURIComponent\(version\)\}`/);
  assert.match(client, /\[portSlug, topic, version\]/);
  assert.match(page, /version=\{guide\.modified\}/);
});

test("Viator recommendations search each attraction instead of only matching a short destination list", async () => {
  const root = new URL("../", import.meta.url);
  const [route, client, topThings] = await Promise.all([
    readFile(new URL("app/api/viator/products/route.ts", root), "utf8"),
    readFile(new URL("lib/viator-client.ts", root), "utf8"),
    readFile(new URL("components/TopThingsExcursions.tsx", root), "utf8"),
  ]);
  assert.match(route, /\/search\/freetext\?campaign-value=/);
  assert.match(route, /profile\.highlights\.map\(\(highlight\) => searchHighlightProducts/);
  assert.match(route, /searchTerm:\s*highlight/);
  assert.match(route, /destination:\s*String\(destinationId\)/);
  assert.match(client, /strategy=attraction-v3/);
  assert.doesNotMatch(topThings, /text-matched candidates/i);
  assert.match(topThings, /Before booking, check the meeting point/);
});

test("weather endpoint avoids false precision outside the forecast window", async () => {
  const response = await request("/api/weather?port=cozumel&date=2099-01-01", { headers: { accept: "application/json" } });
  assert.equal(response.status, 200);
  const data = await response.json();
  assert.equal(data.available, false);
  assert.match(data.reason, /within nine days/i);
});

test("both port windows keep one continuous schedule with a protected return", async () => {
  const { profilesBySlug } = await import("../lib/shorepath.ts");
  const { portTimeline } = await import("../lib/port-timeline.ts");
  for (const { slug, transfer, buffer } of Object.values(profilesBySlug)) {
    for (const hours of [6, 8]) {
      const { steps, shipSide, travel, explore, localOnly, returnStart } = portTimeline(hours, transfer, buffer);
      const label = slug + " " + hours;
      assert.equal(explore + travel + shipSide, hours * 60, label);
      assert.ok(shipSide >= buffer, label);
      assert.ok(hours * 60 - returnStart >= 120, label);
      assert.equal(steps[0].start, 0, label);
      assert.equal(steps.at(-1).start + shipSide, hours * 60, label);
      assert.equal(steps.at(-2).end - steps.at(-2).start, transfer, label);
      assert.equal(localOnly, returnStart - transfer < 90, label);
      assert.deepEqual(steps.map(step => step.phase), localOnly
        ? ["nearby", "return", "ship"] : ["start", "sight", "pause", "return", "ship"], label);
      for (const [i, step] of steps.slice(0, -1).entries()) {
        assert.ok(step.end > step.start, label);
        assert.equal(step.end, steps[i + 1].start, label);
      }
    }
  }
  const sight = hours => portTimeline(hours, 40, 120).steps.find(step => step.phase === "sight");
  assert.deepEqual(sight(6), { phase: "sight", start: 40, end: 140 });
  assert.deepEqual(sight(8), { phase: "sight", start: 40, end: 230 });
});

test("all 64 planner routes reserve return travel without timeline overlaps", async () => {
  const { buildCruisePlan: buildPlan, portProfiles: profiles } = await import("../lib/shorepath.ts");
  const toMinutes = (value) => {
    const [, hourText, minuteText, period] = value.match(/^(\d+):(\d+) (AM|PM)$/) || [];
    let hour = Number(hourText) % 12;
    if (period === "PM") hour += 12;
    return hour * 60 + Number(minuteText);
  };
  for (const [name, profile] of Object.entries(profiles)) {
    const plan = buildPlan({ ship: "Test", sailingDate: "", travelers: 2, party: "Couple", pace: "Balanced", interest: "Culture + history", mobility: "Standard walking", budget: "$$", weather: "Typical / dry", calls: [{ port: name, arrival: "08:00", allAboard: "17:00" }] });
    const day = plan.days[0];
    for (let index = 0; index < day.stops.length - 1; index += 1) {
      const current = day.stops[index];
      const next = day.stops[index + 1];
      assert.ok(toMinutes(current.time) + current.duration <= toMinutes(next.time), `${name}: ${current.place} overlaps ${next.place}`);
    }
    const returnStop = day.stops.find((stop) => stop.place === "Return to the ship");
    const shipStop = day.stops.find((stop) => stop.place === "Back at the ship");
    assert.ok(returnStop && shipStop, `${name}: missing explicit return leg`);
    assert.equal(toMinutes(shipStop.time) - toMinutes(returnStop.time), profile.transfer, `${name}: return transfer not reserved`);
    assert.ok(17 * 60 - toMinutes(returnStop.time) >= 120, `${name}: return begins less than two hours before all-aboard`);
  }
});

test("publishes the eight decision-intent topic pages as a crawlable hub-and-cluster", async () => {
  const routes = [
    "/ports/costa-maya/to-mahahual",
    "/ports/roatan/mahogany-bay-vs-coxen-hole",
    "/ports/cozumel/which-cruise-terminal",
    "/ports/grand-cayman/tender-guide",
    "/ports/roatan/west-bay-beach-from-cruise-port",
    "/ports/cozumel/taxi-rates",
    "/ports/grand-cayman/seven-mile-beach-from-port",
    "/ports/costa-maya/port-vs-mahahual",
  ];
  const titles = new Set();
  for (const route of routes) {
    const html = await render(route);
    const title = html.match(/<title>(.*?)<\/title>/i)?.[1];
    assert.ok(title && !titles.has(title), `${route}: missing or duplicate title`);
    titles.add(title);
    assert.equal((html.match(/<h1\b/gi) || []).length, 1, `${route}: expected one H1`);
    assert.match(html, new RegExp(`<link rel="canonical" href="https://portdayguide\\.com${route}"`, "i"), `${route}: wrong canonical`);
    assert.match(html, /Port Day Fit/i, `${route}: missing Port Day Fit`);
    assert.match(html, /<section class="intent-answer"[\s\S]*?<span>Quick answer<\/span>/i, `${route}: missing answer-first content`);
    assert.match(html, /Sources &amp; verification/i, `${route}: missing source context`);
    assert.match(html, /Build my [\s\S]{0,80} port day/i, `${route}: missing post-page planner conversion`);
    assert.match(html, /"@type":"Article"/i, `${route}: missing Article schema`);
    assert.doesNotMatch(html, /"@type":"FAQPage"/i, `${route}: should not prioritize FAQ schema`);
    assert.match(html, /What this guide is based on/i, `${route}: missing source evidence`);
    assert.match(html, /Who should choose this plan\?|What should be written in a West Bay booking\?|Turn the beach plan into a specific destination|Published reference/i, `${route}: missing the scenario-specific decision`);
  }
  const hub = await render("/ports/cozumel");
  assert.match(hub, /href="\/ports\/cozumel\/which-cruise-terminal"/i);
  assert.match(hub, /href="\/ports\/cozumel\/taxi-rates"/i);
  const directory = await render("/ports");
  const region = await render("/ports/regions/caribbean-bahamas");
  routes.forEach((route) => {
    const link = new RegExp(`href="${route}"`, "i");
    assert.match(directory, link, `${route}: missing directory link`);
    assert.match(region, link, `${route}: missing regional-hub link`);
  });
  const sitemap = await request("/sitemap.xml", { headers: { accept: "application/xml" } }).then((response) => response.text());
  routes.forEach((route) => assert.match(sitemap, new RegExp(`https://portdayguide\\.com${route}`)));

  const westBay = await render("/ports/roatan/west-bay-beach-from-cruise-port");
  assert.match(westBay, /<title>How to Get to West Bay Beach From Roatán Cruise Port<\/title>/i);
  assert.match(westBay, /How do you get to West Bay Beach from the cruise port\?/i);
  assert.match(westBay, /How much return time should you keep from West Bay\?/i);
  assert.match(westBay, /href="\/ports\/roatan\/mahogany-bay-vs-coxen-hole"/i);
  assert.match(westBay, /"dateModified":"2026-12-30"/i);

  const sevenMileBeach = await render("/ports/grand-cayman/seven-mile-beach-from-port");
  assert.match(sevenMileBeach, /<title>How to Get to Seven Mile Beach From Grand Cayman Port<\/title>/i);
  assert.match(sevenMileBeach, /How do you get to Seven Mile Beach from the cruise port\?/i);
  assert.match(sevenMileBeach, /How far is Seven Mile Beach from the cruise port\?/i);
  assert.match(sevenMileBeach, /href="\/ports\/grand-cayman\/tender-guide"/i);
  assert.match(sevenMileBeach, /"dateModified":"2026-12-30"/i);
});

test("Cozumel taxi guide preserves fare references and distinguishes them from a whole-party quote", async () => {
  const html = await render("/ports/cozumel/taxi-rates");
  assert.match(html, /data-taxi-article="whole-party-quote"/);
  assert.match(html, /<caption>Published reference: one way from International Pier or Puerta Maya, up to four passengers, USD/);
  assert.match(html, /not verified these amounts against a current terminal fare board/);
  assert.match(html, /About US\$8/);
  assert.match(html, /About US\$35/);
  assert.match(html, /id="transport-budget-title"/);
  assert.match(html, /Outward fare — whole party/);
  assert.match(html, /Changing the currency clears the amounts/);
  assert.match(html, /Enter both fares and extras/);
  assert.equal((html.match(/id="intent-booking-title"/g) || []).length, 1);
  assert.ok(html.indexOf('id="transport-budget-title"') < html.indexOf('id="intent-booking-title"'));
  assert.match(html, /"dateModified":"2026-12-30"/);
  assert.doesNotMatch(html, /A cruise-safe sequence/);
  const standard = await render("/ports/cozumel/which-cruise-terminal");
  assert.doesNotMatch(standard, /data-taxi-article|id="transport-budget-title"/);
});

test("gives the beach transfer guides distinct bodies and one contextual booking module", async () => {
  const cases = [
    ["/ports/roatan/west-bay-beach-from-cruise-port", "west-bay-terminal-briefing", "What should be written in a West Bay booking?", "How much return time should you keep from West Bay?"],
    ["/ports/grand-cayman/seven-mile-beach-from-port", "seven-mile-access-selector", "What does the lower bus fare leave you to arrange?", "Use two return checkpoints"],
  ];
  for (const [path, variant, before, after] of cases) {
    const html = await render(path);
    assert.ok(html.includes(`data-beach-article="${variant}"`));
    assert.equal((html.match(/id="intent-booking-title"/g) || []).length, 1);
    assert.ok(html.indexOf(before) < html.indexOf('id="intent-booking-title"'));
    assert.ok(html.indexOf(after) > html.indexOf('id="intent-booking-title"'));
    assert.doesNotMatch(html, /A cruise-safe sequence/);
    assert.ok(html.includes(`"dateModified":"2026-12-30"`));
    assert.match(html, /Affiliate disclosure/);
  }
  const beach = await render(cases[1][0]);
  assert.match(beach, /<caption>Turn the beach plan into a specific destination<\/caption>/);
  assert.doesNotMatch(beach, /data-editorial-photo="seven-mile-beach-north"/);
  assert.equal((beach.match(/data-article-photo="seven-mile-beach-resorts"/g) || []).length, 1);
  assert.match(beach, /data-photo-credit="\/photo-credits#seven-mile-beach-north"/);
  const standard = await render("/ports/costa-maya/to-mahahual");
  assert.match(standard, /A beach package is not a taxi fare/);
  assert.match(standard, /foldable wheelchairs/);
  assert.match(standard, /not wheelchair-adapted/);
  assert.match(standard, /no sailing-specific availability is verified here/);
  assert.match(standard, /d4345-420443P5/);
  assert.match(standard, /Steps for the port day/);
  assert.doesNotMatch(standard, /data-beach-article=/);
  const comparison = await render("/ports/costa-maya/port-vs-mahahual");
  assert.match(comparison, /One bundled Mahahual option to compare/);
  assert.match(comparison, /not admission to the Costa Maya port complex/);
  assert.match(comparison, /only when that option is selected/);
  assert.match(comparison, /not wheelchair-adapted/);
  assert.match(comparison, /"dateModified":"2026-10-23"/);
});

test("publishes the Yokohama terminal-area article with affiliate and reciprocal guide links", async () => {
  const route = "/ports/yokohama-tokyo/things-to-do-near-yokohama-cruise-terminal";
  const article = await render(route);
  assert.match(article, /<title>Things to Do Near Yokohama Cruise Terminal \| PortdayGuide<\/title>/i);
  assert.match(article, /<h1[^>]*>Things to Do Near Yokohama Cruise Terminal: Osanbashi Walks<\/h1>/i);
  assert.equal((article.match(/<h1\b/gi) || []).length, 1);
  assert.match(article, new RegExp(`<link rel="canonical" href="https://portdayguide\\.com${route}"`, "i"));
  assert.match(article, /Start with the time you actually have ashore/i);
  assert.match(article, /Arriving from Tokyo, or using a different berth\?/i);
  assert.match(article, /regular closure is Tuesday/i);
  assert.match(article, /a separate journey by train and bus or road/i);
  assert.match(article, /"dateModified":"2026-10-07"/i);
  assert.match(article, /Attractions Near Yokohama Cruise Terminal/i);
  assert.match(article, /Dining and Shopping Near the Terminal/i);
  assert.match(article, /Yokohama Cruise Terminal FAQ/i);
  assert.match(article, /Live booking options/i);
  assert.match(article, /Yokohama food tours near Osanbashi/i);
  assert.ok(article.indexOf("Dining and Shopping Near the Terminal") < article.indexOf("Live booking options"), "Viator module should sit inside the dining section");
  assert.ok(article.indexOf("Live booking options") < article.search(/<h3\b[^>]*>Yokohama Red Brick Warehouse<\/h3>/), "Dining Viator module should appear before the shopping-area subsections");
  assert.match(article, /href="\/ports\/yokohama-tokyo"/i);
  assert.match(article, /Complete port guide/i);
  assert.match(article, /\/media\/ports\/yokohama-tokyo\.jpg/i);
  assert.equal((article.match(/data-photo-source="Unsplash"/gi) || []).length, 7, "each named Yokohama attraction should have an Unsplash photo");
  assert.doesNotMatch(article, /on Unsplash\./i, "visible photo credit should contain the author's name only");
  for (const photographer of ["Yu Kato", "Matt &amp; Chris Pua", "Mmoka", "Yanhao Fang", "bady abbas", "Bobby Youstra"]) {
    assert.match(article, new RegExp(photographer, "i"), `missing photo credit for ${photographer}`);
  }
  const visibleArticle = article.replace(/<script[\s\S]*?<\/script>/gi, "");
  assert.equal((visibleArticle.match(/<figcaption><a href="https:\/\/unsplash\.com\/photos\/[^"<>]+utm_source=portdayguide&amp;utm_medium=referral"[^>]*>[^<]+<\/a><\/figcaption>/gi) || []).length, 7, "each attraction's author credit must link to its photo with attribution tracking");
  assert.match(article, /"@type":"Article"/i);
  assert.match(article, /"@type":"FAQPage"/i);

  const hub = await render("/ports/yokohama-tokyo");
  assert.match(hub, new RegExp(`href="${route}"`, "i"));
  assert.match(hub, /Things to Do Near Yokohama Cruise Terminal: Osanbashi Walks/i);
  assert.match(hub, /port-topic-card-featured/i);

  const directory = await render("/ports");
  const region = await render("/ports/regions/asia");
  assert.match(directory, new RegExp(`href="${route}"`, "i"));
  assert.match(region, new RegExp(`href="${route}"`, "i"));

  const sitemap = await request("/sitemap.xml", { headers: { accept: "application/xml" } }).then((response) => response.text());
  assert.match(sitemap, new RegExp(`https://portdayguide\\.com${route}`));
});

test("publishes a distinct Tokyo embarkation guide with terminal-specific routes and reciprocal discovery", async () => {
  const route = "/ports/yokohama-tokyo/tokyo-to-yokohama-cruise-terminal";
  const nearby = "/ports/yokohama-tokyo/things-to-do-near-yokohama-cruise-terminal";
  const html = await render(route);
  const visible = html.replace(/<script[\s\S]*?<\/script>/gi, "");
  assert.equal((visible.match(/<h1\b/g) || []).length, 1);
  assert.deepEqual(visible.match(/<title>.*?<\/title>/g), ["<title>Tokyo to Yokohama Cruise Port by Train or Private Transfer</title>"]);
  assert.ok(visible.includes('<meta property="og:title" content="Tokyo to Yokohama Cruise Terminal: Train &amp; Transfers | PortdayGuide"'));
  assert.ok(visible.includes('<meta name="twitter:title" content="Tokyo to Yokohama Cruise Terminal: Train &amp; Transfers"'));
  assert.ok(visible.includes('<meta name="description" content="Compare trains, taxis, and private transfers from Tokyo hotels to Yokohama cruise terminals, with luggage advice and routes for Osanbashi, Shinko, and Daikoku."'));
  assert.ok(visible.includes("<h1>Tokyo to Yokohama Cruise Terminal: Train, Taxi &amp; Transfers</h1>"));
  assert.ok(html.includes(`<link rel="canonical" href="https://portdayguide.com${route}"`));
  for (const text of ["How do I get from Tokyo to Yokohama Cruise Terminal?", "1-1-4 Kaigandori", "Yokohama Hammerhead, Shinko", "13 Daikoku-Futo", "Tokyo Station", "Shinagawa", "Shibuya", "Shinjuku", "arrive after the specified time", "boarding documentation"]) {
    assert.ok(visible.includes(text), `missing embarkation guidance: ${text}`);
  }
  for (const id of ["confirm-yokohama-terminal", "tokyo-starting-station", "hotel-to-port-transfers", "tokyo-transfer-checklist"]) {
    assert.equal(visible.split('id="' + id + '"').length, 2, 'expected one target for #' + id);
  }
  const map = visible.match(/<figure[^>]+id="confirm-yokohama-terminal"[\s\S]*?<\/figure>/)?.[0];
  assert.ok(map, "route diagram should work without client JavaScript");
  assert.match(renderedText(map), /Tokyo Station.*JR Tokaido Line.*About 25 min.*Yokohama Station.*MM01.*Minatomirai Line/);
  const legs = [...map.matchAll(/<li [^>]*data-terminal="([^"]+)"[^>]*>([\s\S]*?)<\/li>/g)];
  assert.deepEqual(legs.map(leg => leg[1]), ["Shinko Pier", "Osanbashi", "Daikoku Pier"]);
  assert.match(renderedText(legs[0][2]), /MM04.*Bashamichi.*Exit 4.*10 min walk.*Shinko Pier/);
  assert.match(renderedText(legs[1][2]), /MM05.*Nihon-odori.*Exit 3 or 4.*7 min walk.*Osanbashi/);
  assert.match(renderedText(legs[2][2]), /MM06.*Motomachi-Chukagai.*15 min taxi.*Daikoku Pier/);
  assert.doesNotMatch(visible, /2-(?:11-4|14-1) Shinko/);
  const luggage = visible.match(/<section[^>]+aria-labelledby="luggage-transport-choice"[\s\S]*?<\/section>/)?.[0];
  assert.ok(luggage);
  assert.match(luggage, /<source [^>]*approach-480.webp 480w[^>]*sizes="[^"]*420px"/);
  assert.match(luggage, /<img [^>]*approach.webp[^>]*width="1600" height="900" loading="lazy"/);
  assert.doesNotMatch(visible, /Port Day Fit|A cruise-safe sequence|Build my Yokohama|return timing on Viator/);
  assert.match(visible, /Tokyo city-hotel pickup to your Yokohama embarkation terminal/);
  assert.match(visible, /Confirm Osanbashi, Shinko or Daikoku by name/);
  assert.match(visible, /passenger and suitcase limits/);
  const fallback = visible.match(/<noscript>[\s\S]*?data-affiliate-product="320728P219"[\s\S]*?<\/noscript>/)?.[0];
  assert.ok(fallback, "a verified Tokyo-to-Yokohama transfer remains available when the live quote fails or JavaScript is disabled");
  assert.match(fallback, /d334-320728P219\?/);
  assert.match(fallback, /campaign=pdg-tokyo-to-yokohama-cruise-terminal/);
  assert.match(fallback, /data-affiliate-placement="tokyo-hotel-port-transfers"/);
  assert.match(fallback, /rel="sponsored nofollow noopener"/);
  assert.match(fallback, /Confirm the named terminal, pickup time, vehicle, every passenger and every bag/);
  assert.match(visible, /data-photo-source="Wikimedia Commons"/);
  assert.match(visible, /\/media\/articles\/tokyo-yokohama-osanbashi-approach/);
  assert.match(visible, /Matthide127/);
  assert.match(visible, /href="\/photo-credits#tokyo-yokohama-osanbashi-approach"[^>]*>Matthide127<\/a>/);
  assert.doesNotMatch(visible, /\/_next\/image|\/_vinext\/image/);
  assert.ok(visible.includes(`href="${nearby}"`));
  assert.match(visible, /href="\/ports\/yokohama-tokyo"/);
  const schemas = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map(match => JSON.parse(match[1]));
  assert.equal(schemas.find(schema => schema["@type"] === "Article").headline, "Tokyo to Yokohama Cruise Terminal: Train, Taxi & Transfers");
  assert.equal(schemas.find(schema => schema["@type"] === "Article").mainEntityOfPage, `https://portdayguide.com${route}`);
  assert.equal(schemas.find(schema => schema["@type"] === "BreadcrumbList").itemListElement.at(-1).item, `https://portdayguide.com${route}`);
  const faq = schemas.find(schema => schema["@type"] === "FAQPage");
  const summaries = [...visible.matchAll(/<summary>(.*?)<\/summary>/gs)].map(match => match[1]);
  assert.deepEqual(summaries, faq.mainEntity.map(item => item.name));
  for (const item of faq.mainEntity) assert.ok(visible.includes(item.acceptedAnswer.text), `FAQ answer missing from rendered text: ${item.name}`);
  for (const index of ["/ports/yokohama-tokyo", nearby, "/ports", "/ports/regions/asia"]) {
    assert.ok((await render(index)).includes(`href="${route}"`), `missing inbound link from ${index}`);
  }
  for (const index of ["/sitemap.xml", "/llms.txt"]) {
    assert.ok((await request(index).then(response => response.text())).includes(`https://portdayguide.com${route}`), `missing discovery entry: ${index}`);
  }
});

test("uses crawlable, stable sources on the Cozumel terminal guide", async () => {
  const html = await render("/ports/cozumel/which-cruise-terminal");
  assert.match(html, /href="https:\/\/www\.puertamayaport\.com\/"/i);
  assert.match(html, /href="https:\/\/www\.cruisecritic\.com\/articles\/cozumel-cruise-port-parking-address-amenity-info"/i);
  assert.doesNotMatch(html, /href="https:\/\/www\.puertamaya\.com\/"/i);
  assert.doesNotMatch(html, /href="https:\/\/puntalangosta\.com\/"/i);
});

test("uses a clean Grand Cayman canonical hub and preserves the indexed legacy URL", async () => {
  const canonical = await render("/ports/grand-cayman");
  assert.match(canonical, /<link rel="canonical" href="https:\/\/portdayguide\.com\/ports\/grand-cayman"/i);
  const legacy = await request("/ports/george-town-grand-cayman?source=old", { redirect: "manual" });
  assert.equal(legacy.status, 308);
  assert.equal(new URL(legacy.headers.get("location"), "https://portdayguide.com").href, "https://portdayguide.com/ports/grand-cayman?source=old");
});

test("intent Viator searches use page-level campaigns and preserve sponsored pricing links", async () => {
  const root = new URL("../", import.meta.url);
  const [route, cards, guides] = await Promise.all([
    readFile(new URL("app/api/viator/products/route.ts", root), "utf8"),
    readFile(new URL("components/IntentViatorCards.tsx", root), "utf8"),
    readFile(new URL("lib/port-intent-guides.ts", root), "utf8"),
  ]);
  assert.match(route, /guide\.viator\.campaign/);
  assert.match(route, /guide\.viator\.query/);
  assert.match(route, /guide\.viator\.searchQueries/);
  assert.match(route, /guide\.viator\.matchTerms/);
  assert.match(route, /guide\.viator\.excludeTerms/);
  assert.match(route, /guide\.viator\.urlTerms/);
  assert.match(route, /urlTerms\.some\(\(term\) => productUrl\.includes\(term\)\)/);
  assert.match(route, /excludeTerms\.some\(\(term\) => title\.includes\(term\)\)/);
  assert.match(route, /titleMatches/);
  assert.match(route, /slice\(0, 4\)/);
  assert.match(cards, /rel="sponsored nofollow noopener"/);
  assert.match(cards, /<ViatorPrice [^>]+product=\{product\}/);
  assert.match(guides, /pdg-costa-maya-to-mahahual/);
  assert.match(guides, /pdg-grand-cayman-seven-mile-beach/);
  assert.match(guides, /Grand Cayman Seven Mile Beach cruise port transfer/);
  assert.match(guides, /matchTerms:\s*\["Seven Mile Beach", "7 Mile Beach"\]/);
  assert.match(guides, /excludeTerms:\s*\["airport", "scooter", "rental", "jet car", "negril", "montego bay", "rick's cafe"\]/);
  assert.match(guides, /urlTerms:\s*\["Grand Cayman"\]/);
  assert.match(guides, /pdg-yokohama-terminal-dining/);
  assert.match(guides, /Yokohama Chinatown food tour/);
});

test("uses one matched Alaska affiliate collection and omits booking explainer copy sitewide", async () => {
  const root = new URL("../", import.meta.url);
  const [route, alaskaCards, intentCards] = await Promise.all([
    readFile(new URL("app/api/viator/products/route.ts", root), "utf8"),
    readFile(new URL("components/AlaskaViatorPicks.tsx", root), "utf8"),
    readFile(new URL("components/IntentViatorCards.tsx", root), "utf8"),
  ]);
  assert.match(route, /featured === "alaska"/);
  assert.match(route, /portdayguide-alaska-cruise-ports/);
  assert.match(route, /selected\.length === 4/);
  assert.match(alaskaCards, /featured=alaska/);
  assert.match(alaskaCards, /data-alaska-viator-count/);
  assert.doesNotMatch(alaskaCards, /data\.products\.length < 3/, "a small nonempty collection must not be hidden by an arbitrary card minimum");
  assert.match(alaskaCards, /data-alaska-viator-status/);
  for (const state of ["request-failed", "available", "empty", "loading"]) assert.ok(alaskaCards.includes(`"${state}"`), `missing distinguishable ${state} state`);
  assert.doesNotMatch(alaskaCards, /These live cards are direct matches/i);
  assert.doesNotMatch(intentCards, /\{copy\}/);
});

test("renders the affiliate disclosure page", async () => {
  const html = await render("/disclosure");
  assert.match(html, /How PortdayGuide may earn money/i);
  assert.match(html, /does not sell, operate, fulfill, change, or refund tours/i);
});

test("Kaiyukan article keeps official admission separate from verified nearby booking options and credited photos", async () => {
  const path = "/ports/osaka/kaiyukan-from-cruise-port";
  const html = await render(path);
  const body = html.replace(/<script[\s\S]*?<\/script>/gi, "");
  assert.match(body, /data-kaiyukan-article="entry-time-decision"/);
  assert.equal((body.match(/<h1\b/g) || []).length, 1);
  assert.match(body, /<link rel="canonical" href="https:\/\/portdayguide.com\/ports\/osaka\/kaiyukan-from-cruise-port"/);
  assert.match(body, /name="robots" content="index, follow"/);
  for (const essential of ["Tempozan", "Central Pier North", "14:00", "11:00", "15-minute entry slots", "June 15, 2026", "April 24, 2026", "Japanese yen (JPY)", "October 1, 2026", "October 6, 2026"]) assert.ok(body.includes(essential), essential);
  assert.doesNotMatch(body, /Port Day Fit|A cruise-safe sequence/);
  assert.match(body, /href="https:\/\/www\.kaiyukan\.com\/info\/ticket\/kaiyukan\/"/);
  assert.equal((body.match(/id="intent-booking-title"/g) || []).length, 1);
  assert.match(body, /Nearby taiko experiences if your return deadline allows/);
  assert.match(body, /aquarium admission and cruise-port transport are not included/);
  assert.match(body, /complete session and walk back leave your original return allowance intact/);
  assert.match(body, /arrive 15 minutes early and refuses entry more than five minutes late/);
  assert.match(body, /not wheelchair accessible/);
  assert.match(body, /skip any session that does not fit your ship&#x27;s return deadline|skip any session that does not fit your ship&#39;s return deadline/);
  const fallback = body.match(/<noscript>[\s\S]*?<a\b([^>]+)>[\s\S]*?<\/noscript>/)?.[1];
  assert.ok(fallback, "a direct verified listing remains accessible without JavaScript");
  assert.match(fallback, /d333-467011P1\?/);
  assert.match(fallback, /campaign=pdg-osaka-kaiyukan-from-cruise-port/);
  assert.match(fallback, /rel="sponsored nofollow noopener"/);
  assert.match(body, /src="\/media\/editorial\/kaiyukan-exterior\.webp"/);
  assert.match(body, /property="og:image" content="https:\/\/portdayguide\.com\/media\/editorial\/kaiyukan-exterior\.webp"/);
  assert.match(body, /name="twitter:image" content="https:\/\/portdayguide\.com\/media\/editorial\/kaiyukan-exterior\.webp"/);
  assert.match(body, /src="\/media\/editorial\/kaiyukan-whale-shark\.webp"/);
  assert.match(body, /An archival view inside Kaiyukan, photographed in 2010/);
  assert.match(body, /href="https:\/\/commons\.wikimedia\.org\/wiki\/File:Osaka_Aquarium_Kaiyukan_\(5262933558\)\.jpg"[^>]*>Kimon Berlin<\/a>/);
  assert.match(body, /data-photo-credit="\/photo-credits#kaiyukan-exterior"/);
  assert.match(body, /href="\/ports\/osaka"/);
  const schemas = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].map(m => JSON.parse(m[1]));
  const article = schemas.find(s => s["@type"] === "Article");
  assert.equal(article.mainEntityOfPage, `https://portdayguide.com${path}`);
  assert.equal(article.datePublished, "2026-10-01");
  assert.equal(article.dateModified, "2026-10-06");
  assert.equal(article.image, "https://portdayguide.com/media/editorial/kaiyukan-exterior.webp");
  assert.ok(!schemas.some(s => s["@type"] === "FAQPage"));
  for (const photo of ["kaiyukan-exterior.webp", "kaiyukan-exterior-800.webp", "kaiyukan-whale-shark.webp", "kaiyukan-whale-shark-640.webp"]) {
    const response = await request(`/media/editorial/${photo}`);
    assert.equal(response.status, 200, photo);
    assert.match(response.headers.get("content-type"), /image\/webp/);
    assert.ok((await response.arrayBuffer()).byteLength > 10000, photo);
  }
  for (const entry of ["/ports/osaka", "/ports", "/ports/regions/asia"]) assert.ok((await render(entry)).includes(`href="${path}"`), entry);
  assert.ok((await (await request("/sitemap.xml")).text()).includes(`https://portdayguide.com${path}`));
});

test("Alaska route decision separates real airport constraints from hypothetical party costs", async () => {
  const path = "/blog/alaska-one-way-vs-round-trip";
  const html = await render(path);
  const body = html.replace(/<script[\s\S]*?<\/script>/gi, "");
  assert.equal((body.match(/<h1\b/g) || []).length, 1);
  assert.ok(body.includes(`rel="canonical" href="https://portdayguide.com${path}"`));
  assert.match(body, /name="robots" content="index, follow"/);
  for (const text of ["Anchorage station arrivals", "Neither timetable supports an afternoon flight", "Illustration only: four travelers, all figures in USD", "$312.50", "One way costs $450 more", "No selected-date seats", "October 8, 2026", "June 2004"]) assert.ok(body.includes(text), text);
  const affiliate = body.match(/<a\b[^>]*href="[^"]*207018P10\?[^>]+>/)?.[0];
  assert.ok(affiliate);
  for (const parameter of ["pid=P00311056", "campaign=pdg-alaska-one-way-vs-round-trip", 'rel="sponsored nofollow noopener noreferrer"']) assert.ok(affiliate.includes(parameter));
  assert.ok(affiliate.includes('class="intent-viator-card"'));
  assert.ok(affiliate.includes('data-affiliate-placement="alaska-whittier-airport-transfer"'));
  assert.ok(affiliate.includes('data-affiliate-product="207018P10"'));
  assert.ok(body.includes("View transfer details on Viator"));
  assert.match(body, /href="\/photo-credits#whittier-alaska-route-decision"[^>]*>Laura Alier<\/a>/);
  const schema = schemasFrom(html).find(s => s["@type"] === "BlogPosting");
  assert.equal(schema.mainEntityOfPage, `https://portdayguide.com${path}`);
  assert.equal(schema.image, "https://portdayguide.com/media/articles/whittier-alaska-route-decision.webp");
  assert.ok(!schemasFrom(html).some(s => s["@type"] === "FAQPage"));
  for (const entry of ["/blog", "/blog/alaska-cruise-ports", "/ports/juneau"]) assert.ok((await render(entry)).includes(`href="${path}"`), entry);
  assert.ok((await (await request("/sitemap.xml")).text()).includes(`https://portdayguide.com${path}`));
});

test("Hobby overnight guide preserves all three journeys and conditional return product", async () => {
  const path = "/blog/hobby-airport-to-galveston-cruise";
  const html = await render(path);
  const body = html.replace(/<script[\s\S]*?<\/script>/gi, "");
  assert.equal((body.match(/<h1\b/g) || []).length, 1);
  assert.ok(body.includes(`rel="canonical" href="https://portdayguide.com${path}"`));
  assert.match(body, /name="robots" content="index, follow"/);
  for (const text of ["hotel-to-terminal ride", "$180", "$320–340", "Curb Zone 2", "Curb Zone 5", "1:30 p.m.", "No selected-date availability", "per person and varies with the party", "October 13, 2026"]) assert.ok(body.includes(text), text);
  const link = body.match(/<a\b[^>]*href="[^"]*320728P1546\?[^>]+>/)?.[0];
  assert.ok(link);
  for (const text of ["pid=P00311056", "campaign=pdg-hobby-galveston-three-rides", 'rel="sponsored nofollow noopener noreferrer"']) assert.ok(link.includes(text));
  assert.ok(link.includes('class="intent-viator-card"'));
  assert.ok(link.includes('data-affiliate-placement="galveston-return-hou"'));
  assert.ok(link.includes('data-affiliate-product="320728P1546"'));
  assert.match(body, /View transfer details on Viator/);
  assert.match(body, /href="\/photo-credits#galveston-terminal-10"[^>]*>Larry D. Moore<\/a>/);
  const schema = schemasFrom(html).find(s => s["@type"] === "BlogPosting");
  assert.equal(schema.mainEntityOfPage, `https://portdayguide.com${path}`);
  assert.equal(schema.image, "https://portdayguide.com/media/articles/galveston-terminal-10.webp");
  for (const entry of ["/blog", "/blog/future-of-cruise-ship-terminals/mco-to-port-canaveral"]) assert.ok((await render(entry)).includes(`href="${path}"`), entry);
  assert.ok((await (await request("/sitemap.xml")).text()).includes(`https://portdayguide.com${path}`));
});

test("Yokohama disembarkation gives hotels the correct transfer direction and pier-specific connections", async () => {
  const hub = "/ports/yokohama-tokyo";
  const route = hub + "/yokohama-cruise-port-to-tokyo";
  const outbound = hub + "/tokyo-to-yokohama-cruise-terminal";
  const html = (await render(route)).replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");
  assert.ok(html.includes('rel="canonical" href="https://portdayguide.com' + route + '"'));
  for (const term of ["Nihon-odori", "Bashamichi", "Daikoku", "Shibuya", "Tokyo Station", "driver-message", "pickup-window"]) {
    assert.ok(html.includes(term), term);
  }
  assert.ok(html.includes('href="' + outbound + '"'));
  for (const id of ["getting-to-tokyo", "arrival-pier", "hotel-station", "yokohama-transfer", "train-fares", "hotel-exit", "pickup-window", "driver-message", "arrival-sources", "port-to-hotel-transfer"]) {
    assert.equal(html.split('id="' + id + '"').length, 2, id + " resolves once");
  }
  const directions = renderedText(html);
  assert.match(directions, /Osanbashi.*Walk.*MM05.*Nihon-odori.*Shinko.*Walk.*MM04.*Bashamichi.*Daikoku.*Taxi.*MM06.*Motomachi-Chukagai/s);
  assert.match(directions, /MM01.*Yokohama.*Shibuya.*Stay on board.*Tokyo Station.*Change to JR/s);
  assert.match(html, /<input[^>]*type="time"[^>]*value="07:00"/);
  assert.match(directions, /Pickup 09:00–10:00.*11:00/s);
  const visible = renderedText(html.replace(/<details\b[^>]*>[\s\S]*?<\/details>/gi, ""));
  assert.match(visible, /37 minutes from Nihon-odori.*35 from Bashamichi/s);
  assert.match(visible, /B5.*Get off at Yokohama.*B3.*Tap out.*B1.*Tap in at JR.*1F.*Board for Tokyo/s);
  assert.ok(html.includes('href="#yokohama-transfer"') && html.includes('href="#hotel-exit"'));
  assert.match(visible, /Marunouchi.*North.*北口.*Central.*中央口.*South.*南口.*Yaesu.*North.*北口.*Central.*中央口.*South.*南口/s);
  assert.match(visible, /Osanbashi.*MM05.*¥533.*¥752.*Shinko.*MM04.*¥502.*¥721.*Daikoku.*MM06.*¥533.*¥752/s);
  assert.match(visible, /Daikoku’s taxi costs extra.*¥1,066 together/s);
  assert.match(visible, /Marunouchi.*West.*Yaesu.*East.*Shonan-Shinjuku/s);
  assert.equal(html.match(/english\/station\/(?:nihonodori|basyamichi|motomachi)\/stationmap\.html/g)?.length, 3);
  const link = html.match(/<a [^>]*data-affiliate-product="60559P97"[^>]*>/)?.[0];
  assert.ok(link?.includes('rel="sponsored nofollow noopener"'));
  const url = new URL(link.match(/href="([^"]+)"/)[1].replaceAll("&amp;", "&"));
  assert.equal(url.hostname, "www.viator.com");
  assert.ok(url.pathname.endsWith("/d25747-60559P97"));
  assert.equal(url.searchParams.get("campaign"), "pdg-yokohama-port-to-tokyo");
  assert.equal(url.searchParams.get("pid"), "P00311056");
  assert.doesNotMatch(html, /320728P219|Build my Yokohama/);
  for (const path of [hub, outbound, "/blog"]) {
    const visible = (await render(path)).replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");
    assert.ok(visible.includes('href="' + route + '"'), path);
  }
});
