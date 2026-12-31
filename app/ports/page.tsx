import type { Metadata } from "next";
import Link from "next/link";
import { PortDirectory } from "@/components/PortDirectory";
import { intentGuidePath, portIntentGuides } from "@/lib/port-intent-guides";
import { portPath, siteUrl, websiteMetadata } from "@/lib/seo";
import { portNames, portProfiles, portRegions, portsByRegion } from "@/lib/shorepath";
import { shoreVisits } from "@/lib/shore-visits";

const title = `${portNames.length} Cruise Port Guides`;
const description = "Compare cruise terminals, local walks, transfers and shore excursions by port. Search for an attraction or browse guides by region.";
const pageUrl = `${siteUrl}/ports`;
export const metadata: Metadata = websiteMetadata(title, description, "/ports");

// Match the region groups on screen. Keep the full editorial collection on the server.
const profiles = portRegions.flatMap(region => portsByRegion[region].map(name => portProfiles[name]));
const routes = Object.fromEntries(profiles.map(({slug, highlights}) => {
  const visit = shoreVisits[slug];
  return [slug, visit ? `${visit.area} on foot · ${visit.stops.join(" → ")}` : highlights.join(" · ")];
}));
const collection = {
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  name: title,
  description,
  url: pageUrl,
  isPartOf: { "@id": `${siteUrl}/#website` },
  publisher: { "@id": `${siteUrl}/#organization` },
  mainEntity: {
    "@type": "ItemList",
    numberOfItems: profiles.length,
    itemListElement: profiles.map(({ name, slug }, index) => ({
      "@type": "ListItem", position: index + 1, name, url: `${siteUrl}${portPath(slug)}`,
    })),
  },
};
const breadcrumbs = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: `${siteUrl}/` },
    { "@type": "ListItem", position: 2, name: "Port guides", item: pageUrl },
  ],
};

export default async function PortsDirectoryPage({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const { q } = await searchParams;
  const query = ((Array.isArray(q) ? q[0] : q) ?? "").slice(0, 100);
  return <main className="ports-directory-page">
    {!query.trim() && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(collection).replace(/</g, "\\u003c") }} />}
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbs) }} />
    <header className="simple-header"><Link className="brand" href="/">PortdayGuide<span>.</span></Link><nav><Link href="/ports">Port guides</Link><Link href="/blog">Blog</Link><Link href="/planner">Cruise planner</Link></nav></header>

    <section className="ports-directory-hero">
      <p className="eyebrow"><span /> Cruise-port guides & excursions</p>
      <h1>Find the right shore day in {portNames.length} ports.</h1>
      <p>Search by port, country, pier or landmark. Each guide includes a three-stop walk in the area shown.</p>
    </section>

    <PortDirectory key={query} initialQuery={query} routes={routes} />

    <section className="section directory-intent-guides" aria-labelledby="decision-guides-title">
      <div className="section-heading compact"><p className="eyebrow"><span /> Trip planning</p><h2 id="decision-guides-title">Cruise terminals, taxis and day trips</h2><p>Check where to meet your driver, how to reach the beach or when to leave for the ship.</p></div>
      <div className="directory-intent-grid">{portIntentGuides.map((guide) => <Link href={intentGuidePath(guide)} key={`${guide.sourcePortSlug}-${guide.topic}`}><span>{guide.eyebrow}</span><h3>{guide.title}</h3><p>{guide.description}</p><b>Read decision guide →</b></Link>)}</div>
    </section>

    <footer><Link className="brand" href="/">PortdayGuide<span>.</span></Link><p>Return-aware cruise planning with bookable shore options.</p><div><Link href="/planner">Planner</Link><Link href="/ports">Port guides</Link><Link href="/blog">Blog</Link><Link href="/about">About</Link><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link></div><small>© 2026 PortdayGuide. Verify all current port and cruise-line details independently.</small></footer>
  </main>;
}
