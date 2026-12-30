import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { localGuideEdition, portContentUpdate } from "@/lib/local-guide-editions";
import { LocalOverview, LocalTransport, LocalItineraries, LocalTips } from "@/components/PortLocalEditorial";
import { PortHeroImage } from "@/components/PortHeroImage";
import { PortEditorialPhotos } from "@/components/PortEditorialPhotos";
import { PortScenicPhoto } from "@/components/PortScenicPhoto";
import { PlanningArticlePhoto } from "@/components/PlanningArticlePhoto";
import { PortTravelerPulse } from "@/components/PortTravelerPulse";
import { PortExcursions } from "@/components/PortExcursions";
import { PortTimeline } from "@/components/PortTimeline";
import { TopThingsExcursions } from "@/components/TopThingsExcursions";
import { ViatorDestinationLink } from "@/components/ViatorDestinationLink";
import { alaskaCruisePortsPath, alaskaCruisePortsPost } from "@/lib/alaska-blog";
import { osakaCastlePath, osakaCastlePost } from "@/lib/osaka-castle";
import { guideUpdatedIso, highlightPlanningNote } from "@/lib/editorial";
import { shoreVisits } from "@/lib/shore-visits";
import { intentGuidePath, intentGuidesForPort } from "@/lib/port-intent-guides";
import { portInsight } from "@/lib/port-insights";
import { portPhotos, portPhotoUrl } from "@/lib/port-photos";
import { canonicalPortSlug, portFaq, portGuideDescription, portGuideTitle, portPath, portQuickAnswer, regionPath, relatedPorts, siteUrl, sourcePortSlug } from "@/lib/seo";
import { portCoordinates, profilesBySlug, type PortRegion, type PortSlug } from "@/lib/shorepath";

const slugs = Object.keys(profilesBySlug) as PortSlug[];

function visibleGuideHeading(profile: (typeof profilesBySlug)[PortSlug]) {
  return profile.slug === "cozumel" ? "Cozumel Cruise Port Guide: Terminals, Transport, Map & Top Excursions" : `${profile.name} Cruise Port Guide`;
}

function mapEmbedUrl(slug: string) {
  const [lat, lon] = portCoordinates[slug];
  const params = new URLSearchParams({
    bbox: `${lon - .08},${lat - .055},${lon + .08},${lat + .055}`,
    layer: "mapnik",
    marker: `${lat},${lon}`,
  });
  return `https://www.openstreetmap.org/export/embed.html?${params.toString()}`;
}

function terminalNote(slug: string) {
  const notes: Record<string, string> = {
    "hong-kong": "Kai Tak and Ocean Terminal are on different sides of Victoria Harbour; their first-mile transport plans are not interchangeable.",
    "yokohama-tokyo": "Osanbashi, Shinko, and Daikoku have different access patterns. Daikoku is not a walk-out city-centre berth.",
    singapore: "Marina Bay Cruise Centre and Singapore Cruise Centre at HarbourFront use different MRT stations and pickup points.",
    phuket: "Deep Sea Port calls and Patong tender calls begin in different parts of the island.",
    fukuoka: "Chuo Wharf Cruise Center is distinct from Hakata Port International Terminal. Hakozaki uses a different wharf; confirm the assigned cruise berth before choosing the bus stop or pickup address.",
    busan: "North Port and Yeongdo are different cruise terminals. Use the assigned terminal, rather than the international ferry terminal by default, for your first-mile and return route.",
  };
  return notes[slug];
}

function guideLead(profile: (typeof profilesBySlug)[PortSlug]) {
  const [first, second] = profile.highlights;
  switch (profile.slug) {
    case "barcelona": return "Reserve a time for Sagrada Família and keep the Gothic Quarter flexible.";
    case "osaka": return "Choose Osaka Castle or a food district. Save Kyoto for a longer stop.";
    case "yokohama-tokyo": return "Check your terminal before choosing a train or a transfer to Tokyo.";
    case "juneau": return "Choose a glacier visit or a whale watch around your ship’s schedule.";
    case "george-town-grand-cayman": return "Plan your beach day or boat trip around the last tender.";
    case "cozumel": return "Your pier determines whether to walk downtown or book a ride.";
    case "nassau": return "Walk downtown or leave time for a beach or boat trip.";
    case "st-thomas":
    case "roatan":
    case "costa-maya": return profile.headline;
  }
  if (profile.transfer >= 60) return `Check the round trip to ${first} before committing to a city visit.`;
  if (/tender/i.test(profile.pier)) return `Allow for the tender before booking a visit to ${first}.`;
  return `Compare ${first} and ${second} for a day ashore.`;
}

function marketFit(region: PortRegion) {
  switch (region) {
    case "Asia": return { label: "Asia port-day fit", items: ["Private port pickup", "Guided city tour with a stated language", "Culture and local-food experience"], transportCta: "Compare private port transfers", experienceCta: "Browse guided city & food experiences", transportQuery: "cruise port private transfer", experienceQuery: "guided city food tour" };
    case "Alaska & Pacific Northwest": return { label: "Alaska port-day fit", items: ["Glacier or wildlife route", "Small-group nature tour", "Flightseeing when timing and weather allow"], transportCta: "Compare port pickup tours", experienceCta: "Browse nature & flightseeing experiences", transportQuery: "cruise port pickup shore excursion", experienceQuery: "wildlife glacier flightseeing shore excursion" };
    case "Mediterranean & Atlantic": return { label: "Europe port-day fit", items: ["Port pickup with timed return", "Guided heritage route", "Reserved-entry cultural experience"], transportCta: "Compare private port transfers", experienceCta: "Browse guided & reserved-entry experiences", transportQuery: "cruise port private transfer", experienceQuery: "guided shore excursion skip the line" };
    case "Caribbean & Bahamas":
    case "Mexican Pacific": return { label: "Americas port-day fit", items: ["Snorkel or water experience", "Private driver or island tour", "All-inclusive beach day"], transportCta: "Compare port transfers", experienceCta: "Browse water & beach experiences", transportQuery: "cruise port private transfer", experienceQuery: "snorkeling all inclusive beach shore excursion" };
  }
}

function localHacks(region: string, slug: string) {
  if (slug === "barcelona") return [
    "For a sweet break near the cathedral, turn onto Carrer de Petritxol. Order a suís, thick hot chocolate topped with whipped cream.",
    "Near the basilica, walk along Avinguda de Gaudí for lunch. Look back down the avenue for a view of the spires.",
    "Photograph the Cruise Bus return stop when you get off. Keep your terminal letter handy for the ride back along Moll Adossat.",
  ];
  if (region === "Asia") return ["Save the terminal name and address in the local language before leaving Wi-Fi.", "Choose local currency when paying by card or using an ATM.", "For taxis or ride-hailing, match the plate and use the terminal’s official pickup zone."];
  return ["Confirm the fare at the taxi stand before setting off.", "Choose local currency when paying by card or using an ATM.", "Save tickets and your terminal address offline."];
}

export function generateStaticParams() {
  return slugs.map((slug) => ({ slug: canonicalPortSlug(slug) }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const profile = profilesBySlug[sourcePortSlug(slug) as PortSlug];
  if (!profile) return {};
  const isCozumel = profile.slug === "cozumel";
  return {
    title: isCozumel ? { absolute: portGuideTitle(profile) } : portGuideTitle(profile),
    description: portGuideDescription(profile),
    alternates: { canonical: `${siteUrl}${portPath(profile.slug)}` },
    openGraph: {
      title: `${portGuideTitle(profile)} | PortdayGuide`,
      description: portGuideDescription(profile),
      url: `${siteUrl}${portPath(profile.slug)}`,
      type: "article",
      siteName: "PortdayGuide",
      publishedTime: guideUpdatedIso,
      modifiedTime: portContentUpdate(profile.slug)?.modified ?? guideUpdatedIso,
      section: `${profile.region} cruise port guides`,
      images: [{ url: portPhotoUrl(profile.slug), alt: portPhotos[profile.slug].alt }],
    },
    twitter: { card: "summary_large_image", title: portGuideTitle(profile), description: portGuideDescription(profile), images: [portPhotoUrl(profile.slug)] },
  };
}

export default async function PortGuidePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const profile = profilesBySlug[sourcePortSlug(slug) as PortSlug];
  if (!profile) notFound();
  const fit = marketFit(profile.region);
  const visit = shoreVisits[profile.slug];
  const returnLead = Math.max(120, profile.buffer + profile.transfer);
  const shipSideMinutes = returnLead - profile.transfer;
  const heading = visibleGuideHeading(profile);
  const isCozumel = profile.slug === "cozumel";
  const edition = localGuideEdition(profile.slug);
  const contentUpdate = portContentUpdate(profile.slug);
  const isCayman = profile.slug === "george-town-grand-cayman";
  const insight = portInsight(profile);
  const berthAdvice = terminalNote(profile.slug);
  const faq = portFaq(profile);
  const related = relatedPorts(profile);
  const intentGuides = intentGuidesForPort(profile.slug);
  const regionUrl = `${siteUrl}${regionPath(profile.region)}`;
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${siteUrl}/` },
      { "@type": "ListItem", position: 2, name: "Cruise port guides", item: `${siteUrl}/ports` },
      { "@type": "ListItem", position: 3, name: `${profile.region} cruise ports`, item: regionUrl },
      { "@type": "ListItem", position: 4, name: `${profile.name} cruise port guide`, item: `${siteUrl}${portPath(profile.slug)}` },
    ],
  };
  const guideUrl = `${siteUrl}${portPath(profile.slug)}`;
  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: heading,
    description: portGuideDescription(profile),
    datePublished: guideUpdatedIso,
    dateModified: contentUpdate?.modified ?? guideUpdatedIso,
    mainEntityOfPage: guideUrl,
    image: portPhotoUrl(profile.slug),
    inLanguage: "en-US",
    isAccessibleForFree: true,
    articleSection: `${profile.region} cruise port guides`,
    about: [{ "@type": "Place", name: profile.name }, { "@type": "Thing", name: "Cruise shore excursions" }],
    author: { "@type": "Organization", "@id": `${siteUrl}/#organization`, name: "PortdayGuide", url: `${siteUrl}/about` },
    publisher: { "@type": "Organization", "@id": `${siteUrl}/#organization`, name: "PortdayGuide", url: `${siteUrl}/`, logo: { "@type": "ImageObject", url: `${siteUrl}/icon-512.png` } },
  };
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((item) => ({ "@type": "Question", name: item.question, acceptedAnswer: { "@type": "Answer", text: item.answer } })),
  };

  return <PortExcursions key={profile.slug} slug={profile.slug}><main className="port-guide-page">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
    <header className="simple-header"><Link className="brand" href="/">PortdayGuide<span>.</span></Link><nav><Link href="/ports">All port guides</Link><Link href="/blog">Blog</Link><Link href="/planner">Cruise planner</Link></nav></header>

    <section className="port-guide-hero">
      <PortHeroImage slug={profile.slug} name={profile.name} />
      <div className="port-guide-hero-copy">
        <nav className="breadcrumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><Link href="/ports">Port guides</Link><span>/</span><Link href={regionPath(profile.region)}>{profile.region}</Link><span>/</span><span aria-current="page">{profile.name}</span></nav>
        <div className="guide-title">
          <p className="eyebrow"><span />{profile.country}</p>
          <h1>{heading}</h1>
          <p className="guide-lede">{guideLead(profile)}</p>
        </div>
        <div className="guide-facts">
          <span>{isCozumel ? <><b>120 min</b> return-to-ship buffer</> : <><b>{shipSideMinutes} min</b> Sample ship-side buffer</>}</span>
          <span><b>{profile.cost["$$"].replace(/ pp$/, "")}</b> Est. USD per person</span>
          <span><b>{profile.pier}</b> Possible berth</span>
        </div>
      </div>
    </section>

    <nav className="guide-contents" aria-label="Guide sections"><a href="#overview">Overview</a>{isCozumel && <a href="#terminals">Cruise terminals</a>}{isCayman && <a href="#itineraries">Return timeline</a>}<a href="#transport">Transport</a><a href="#top-things">Things to do & excursions</a>{!isCayman && <a href="#itineraries">{edition ? "Choose your day" : "Port day timeline"}</a>}<a href="#local-tips">Local tips</a><a href="#faq">FAQ</a></nav>

    <section className={`section port-overview${edition ? " local-overview" : ""}`} id="overview">
      {edition ? <LocalOverview slug={profile.slug} /> :
        <div className="overview-copy">
          <h2>{profile.name} cruise port overview</h2>
          <p className="quick-answer"><strong>Quick answer:</strong> {portQuickAnswer(profile)}</p>
          {berthAdvice && <p>{berthAdvice}</p>}
          <p className="return-summary">When to head back (example)</p>
          <div className="return-breakdown" aria-label="Time to allow before all-aboard">
            <div><b>{profile.transfer} min</b>Transfer</div>
            <span>+</span>
            <div><b>{shipSideMinutes} min</b>At the ship</div>
            <span>=</span>
            <div><b>{returnLead} min</b>Before all-aboard</div>
          </div>
        </div>}
      <figure className="port-map">
        <iframe title={`${profile.name} cruise port area map`} src={mapEmbedUrl(profile.slug)} loading="lazy" />
        <figcaption>Port area · Map data © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap contributors</a></figcaption>
      </figure>
      <details className="guide-note estimates-note">
        <summary>Time and budget estimates</summary>
        <dl>
          <div><dt>Example transfer allowance</dt><dd>{profile.transfer} minutes each way. Check the route from your assigned berth.</dd></div>
          <div><dt>Example ship-side allowance</dt><dd>{shipSideMinutes} minutes at the terminal before all-aboard. Follow your ship’s instructions if you need more time.</dd></div>
          <div><dt>Illustrative mid-range budget (USD)</dt><dd>{profile.cost["$$"].replace(/ pp$/, "")} per person. Check current fares and entry fees before booking.</dd></div>
          {profile.slug === "barcelona" && <div><dt>Finding your terminal</dt><dd>Check the <a href="https://www.portdebarcelona.cat/en/business-and-services/cruise-ships/cruise-forecast" target="_blank" rel="noopener noreferrer">port’s cruise forecast ↗</a> against the latest instructions from your ship. Allow extra time for shuttle queues.</dd></div>}
        </dl>
      </details>
      {visit && <div className="shore-walk">
        <h3>{visit.area} on foot</h3>
        <ol aria-label={`Suggested walk in ${visit.area}`}>
          {visit.stops.map(stop => <li key={stop}>{stop}</li>)}
        </ol>
        <p>{visit.walk}</p>
      </div>}
    </section>

    {isCozumel && <section className="section cozumel-terminal-guide" id="terminals">
      <div className="section-heading compact"><h2>Which Cozumel cruise terminal are you at?</h2><p>The phrase “Cozumel cruise port” can mean three separate docking areas. Check the cruise line app or documents for the terminal name, then use that exact pier for directions, taxi fares, and excursion pickup.</p></div>
      <div className="cozumel-terminal-grid">
        <article><span>Downtown terminal</span><h3>Punta Langosta Cruise Terminal</h3><p>Best for a short walk to downtown San Miguel, shopping, or lunch.</p></article>
        <article><span>Southern cruise corridor</span><h3>International Pier</h3><p>South of downtown. Most plans need a taxi or a specific excursion meeting point.</p></article>
        <article><span>Southern cruise corridor</span><h3>Puerta Maya</h3><p>South of downtown with its own taxi area. It is near International Pier but has a separate pickup location.</p></article>
      </div>
      <p className="cozumel-decision-links">Need more detail? <Link href="/ports/cozumel/which-cruise-terminal">Compare all three Cozumel cruise terminals</Link> and <Link href="/ports/cozumel/taxi-rates">check how Cozumel taxi pricing works from each pier</Link>.</p>
    </section>}

    {intentGuides.length > 0 && <section className="section port-topic-cluster" aria-labelledby="port-topic-cluster-title"><div className="section-heading compact"><h2 id="port-topic-cluster-title">Detailed {profile.name} cruise-day guides</h2></div><div>{intentGuides.map((guide) => (guide.template === "yokohama-terminal-editorial" || guide.template === "tokyo-yokohama-transfer")
      ? <Link href={intentGuidePath(guide)} key={guide.topic} className="port-topic-card-featured"><PlanningArticlePhoto path={intentGuidePath(guide)} /><div><span>{guide.eyebrow}</span><h3>{guide.title}</h3><p>{guide.description}</p><b>{guide.template === "tokyo-yokohama-transfer" ? "Read the Tokyo to Yokohama transfer guide →" : "Read the Yokohama guide →"}</b></div></Link>
      : <Link href={intentGuidePath(guide)} key={guide.topic}><span>{guide.eyebrow}</span><h3>{guide.title}</h3><p>{guide.description}</p><b>Read guide →</b></Link>)}</div></section>}

    {profile.slug === "osaka" && <section className="section port-topic-cluster" aria-labelledby="osaka-castle-link"><div className="section-heading compact"><h2 id="osaka-castle-link">Choosing the castle from Tempozan?</h2></div><div><Link href={osakaCastlePath} className="port-topic-card-featured"><PlanningArticlePhoto path={osakaCastlePath} /><div><span>{osakaCastlePost.category}</span><h3>{osakaCastlePost.title}</h3><p>{osakaCastlePost.excerpt}</p><b>Plan the approach and museum decision →</b></div></Link></div></section>}
    {isCayman && <LocalItineraries slug={profile.slug} />}
    {edition ? <LocalTransport slug={profile.slug} /> : <section className="section port-reality" id="transport">
      <div className="section-heading compact"><h2>Getting around {profile.name}</h2></div>
      <div className="transport-choice-grid" role="group" aria-label={`Three realistic ways to move through ${profile.name}`}>
        {insight.transportChoices.map(choice => <article key={choice.label}>
          <h3>{choice.label}</h3>
          <p>{choice.reality}</p>
        </article>)}
      </div>
      <div className="transport-notes">
        {profile.slug === "barcelona" && <details className="guide-note">
          <summary>Metro and entry tips</summary>
          <p><strong>To Sagrada Família.</strong> From the Cruise Bus city stop, walk to Drassanes. Ride L3 one stop toward Zona Universitària, change at Paral·lel and take L2 toward Badalona Pompeu Fabra to Sagrada Família.</p>
          <p><strong>At the basilica.</strong> Individual visitors enter on Carrer de la Marina by the Nativity façade. For a guided visit, use the meeting point on your voucher.</p>
          <p><strong>For Park Güell.</strong> From Lesseps on L3, allow about 20 minutes for the uphill approach. Choose an entry slot that leaves time for the walk.</p>
          <div className="note-sources">
            <a href="https://www.portdebarcelona.cat/en/business-and-services/cruise-ships/information-passenger/services/transport-services" target="_blank" rel="noopener noreferrer">Cruise Bus ↗</a>
            <a href="https://www.tmb.cat/en/barcelona-transport/metro-bus-map" target="_blank" rel="noopener noreferrer">Metro map ↗</a>
            <a href="https://sagradafamilia.org/en/schedules-how-to-get" target="_blank" rel="noopener noreferrer">Basilica entrances ↗</a>
            <a href="https://parkguell.barcelona/en/planning-your-visit/how-to-get-there" target="_blank" rel="noopener noreferrer">Park access ↗</a>
          </div>
        </details>}
        <details className="guide-note">
          <summary>{insight.sourceCheckedLabel || !insight.sources.length ? "Planning takeaways" : "Traveler takeaways"}</summary>
          {insight.sourceCheckedLabel && <p>{insight.summary}</p>}
          <ul>{insight.travelerThemes.map(theme => <li key={theme}>{theme}</li>)}</ul>
          <p><strong>{fit.label}</strong> · {fit.items.join(" · ")}</p>
          {insight.sources.length > 0 && <div className="note-sources">
            Sources checked {insight.sourceCheckedLabel ?? (profile.slug === "osaka" ? "September 2026" : "July 2026")}
            {insight.sources.map(source => <a key={source.url} href={source.url} target="_blank" rel="noopener noreferrer">{source.label} ↗</a>)}
          </div>}
          <PortTravelerPulse portSlug={profile.slug} portName={profile.name} />
        </details>
        <details className="guide-note">
          <summary>Weather and accessibility</summary>
          <p>{insight.fallback}</p><p>{profile.mobility}</p>
        </details>
        <ViatorDestinationLink portSlug={profile.slug} portName={profile.name} className="native-link" compact />
      </div>
    </section>}

    <section className="section top-things" id="top-things">
      <div className="section-heading">
        <h2>Top Things to Do & Shore Excursions in {profile.name}</h2>
      </div>
      {!edition && <PortEditorialPhotos slug={profile.slug} />}
      <TopThingsExcursions portSlug={profile.slug} portName={profile.name}
        items={profile.highlights.map((name, index) => ({ name, note: visit?.sights[name] ?? highlightPlanningNote(index) }))} />
    </section>

    {edition ? !isCayman && <LocalItineraries slug={profile.slug} /> :
      <PortTimeline portSlug={profile.slug} name={profile.name} sight={profile.highlights[0]}
        transfer={profile.transfer} buffer={profile.buffer} />}

    {edition ? <LocalTips slug={profile.slug} /> : <section className="section local-hacks" id="local-tips">
      <div className="section-heading compact"><h2>{profile.name} cruise port tips</h2></div>
      <div className="hack-grid">{localHacks(profile.region, profile.slug).map((hack, index) =>
        <article key={hack}><span>{String(index + 1).padStart(2, "0")}</span><p>{hack}</p></article>)}
      </div>
    </section>}

    {profile.region === "Alaska & Pacific Northwest" && <section className="section region-pillar-promo" aria-labelledby="alaska-pillar-title">
      <div className="section-heading compact"><h2 id="alaska-pillar-title">Compare this stop with the top Alaska cruise ports.</h2><p>See the main routes, departure cities, and port-by-port highlights before choosing how this day fits the wider itinerary.</p></div>
      <Link href={alaskaCruisePortsPath} data-alaska-pillar-backlink="true">
        <PlanningArticlePhoto path={alaskaCruisePortsPath} />
        <div><span>{alaskaCruisePortsPost.category} · {alaskaCruisePortsPost.readTime}</span><h3>{alaskaCruisePortsPost.title}</h3><p>{alaskaCruisePortsPost.excerpt}</p><b>Read the Alaska pillar guide →</b></div>
      </Link>
    </section>}

    <section className="section related-guides" aria-labelledby="related-guides-title"><div className="section-heading compact"><h2 id="related-guides-title">Related {profile.region} cruise port guides</h2></div><div className="related-guide-grid">{related.map((candidate) => <Link href={portPath(candidate.slug)} key={candidate.slug} className="related-guide-card"><PortScenicPhoto slug={candidate.slug} name={candidate.name} country={candidate.country} /><div><span>{candidate.country}</span><h3>{candidate.name} cruise port guide</h3><p>{candidate.highlights.slice(0, 2).join(" · ")}</p></div></Link>)}</div><p className="region-hub-link"><Link href={regionPath(profile.region)}>Browse all {profile.region} cruise ports →</Link></p></section>

    <section className="section guide-faq" id="faq">
      <div className="section-heading compact"><h2>{profile.name} cruise port FAQ</h2></div>
      <div className="faq-list">
        {faq.map(item => <details key={item.question}><summary>{item.question}</summary><p>{item.answer}</p></details>)}
      </div>
      <details className="guide-note guide-about">
        <summary>About this guide</summary>
        <p>Content revised {contentUpdate.label} by <Link href="/about">PortdayGuide</Link>.</p>
        <p>Plan with current sailing details. Check your berth, all-aboard time and local opening hours before you travel.</p>
      </details>
    </section>

    <footer><Link className="brand" href="/">PortdayGuide<span>.</span></Link><div><Link href="/planner">Planner</Link><Link href="/ports">Port guides</Link><Link href="/blog">Blog</Link><Link href="/about">About</Link><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link></div><small>© 2026 PortdayGuide.</small></footer>
  </main></PortExcursions>;
}
