import type { Metadata } from "next";
import Link from "next/link";
import { LocalPhotoImage } from "@/components/LocalPhotoImage";
import { FeaturedViatorDeals } from "@/components/FeaturedViatorDeals";
import { PortScenicPhoto } from "@/components/PortScenicPhoto";
import { PlanningArticleCards } from "@/components/PlanningArticleCards";
import { featuredPlanningArticles } from "@/lib/planning-articles";
import { alaskaCruisePortsPath, alaskaCruisePortsPost } from "@/lib/alaska-blog";
import { guideReadMinutes } from "@/lib/editorial";
import { portPath, siteUrl, websiteMetadata } from "@/lib/seo";
import { portProfiles } from "@/lib/shorepath";
import { portPhotos, portPhotoUrl } from "@/lib/port-photos";
import { destinations } from "@/lib/destinations";
import { DiscoverHero, PortRail } from "@/components/ExplorePorts";

const latestPorts = ["Roatán", "Barcelona", "Juneau", "Singapore", "Cozumel", "Yokohama (Tokyo)", "Nassau", "Mykonos"];
const slides = ["Dubrovnik","Cabo San Lucas","Valletta"].map((name,i)=>{
  const {slug,country,region} = portProfiles[name];
  return {name,slug,country,region,photo:<PortScenicPhoto slug={slug} name={name} country={country} variant="hero" priority={i===0}/>};
});

const description = `Plan a day ashore in ${destinations.length} cruise ports. Compare terminal transfers, three-stop walks and shore excursions, then work out when to head back to the ship.`;
const home = websiteMetadata("Cruise Port Guides & Shore Excursions", description, "/");
const cover = { url: portPhotoUrl(slides[0].slug), alt: portPhotos[slides[0].slug].alt };
export const metadata: Metadata = {
  ...home,
  title: { absolute: "Cruise Port Guides & Shore Excursions | PortdayGuide" },
  openGraph: { ...home.openGraph, images: [cover] },
  twitter: { card: "summary_large_image", title: "Cruise Port Guides & Shore Excursions", description, images: [cover] },
};

function ArrowIcon() {
  return <svg aria-hidden="true" viewBox="0 0 24 24" className="icon icon-arrow"><path d="M5 12h14M13 6l6 6-6 6" /></svg>;
}

export default function Home() {
  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${siteUrl}/#website`,
    name: "PortdayGuide",
    alternateName: "Port Day Guide",
    description,
    inLanguage: "en-US",
    url: `${siteUrl}/`,
    publisher: { "@id": `${siteUrl}/#organization` },
  };
  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${siteUrl}/#organization`,
    name: "PortdayGuide",
    url: `${siteUrl}/`,
    logo: `${siteUrl}/icon-512.png`,
    description: "Independent cruise-port planning guides with terminal-first return timing and live excursion comparisons.",
  };

  return <main className="pg-home">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }} />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }} />
    <DiscoverHero ports={destinations} slides={slides}/>
    <PortRail count={destinations.length}>
      {latestPorts.map((name) => {
        const profile = portProfiles[name];
        return <Link className="pg-port" href={portPath(profile.slug)} key={name}>
          <PortScenicPhoto slug={profile.slug} name={profile.name} country={profile.country} sizes="(max-width: 600px) 80vw, (max-width: 1000px) 42vw, 310px"/>
          <div><h3>{profile.name}</h3><ArrowIcon /></div>
          <p>{profile.country}<span>·</span>{guideReadMinutes(profile)} min read</p>
        </Link>;
      })}
    </PortRail>

    <section className="home-viator-deals" id="deals">
      <div className="section home-viator-deals-inner">
        <div className="section-heading discovery-heading"><p className="eyebrow"><span /> Live Viator picks</p><h2>4 best-value cruise excursions right now</h2><p>Ranked by price, reviews and cancellation terms. Check your date on Viator.</p></div>
        <FeaturedViatorDeals />
        <p className="pg-disclosure">We may earn a commission if you book on Viator, at no extra cost to you. <Link href="/disclosure">How this works</Link></p>
      </div>
    </section>

    <section className="section home-decision-guides" aria-labelledby="home-decisions-title">
      <div className="section-heading discovery-heading"><p className="eyebrow"><span /> Practical planning guides</p><h2 id="home-decisions-title">Work out the details before you go</h2></div>
      <PlanningArticleCards articles={featuredPlanningArticles} />
      <div className="directory-link"><Link href="/blog">Browse all planning articles <ArrowIcon /></Link></div>
    </section>

    <section className="section home-blog-feature" aria-labelledby="home-blog-title">
      <article className="blog-feature-card">
        <Link className="blog-feature-image" href={alaskaCruisePortsPath} aria-label={`Read ${alaskaCruisePortsPost.title}`}><LocalPhotoImage src={alaskaCruisePortsPost.image} alt={alaskaCruisePortsPost.imageAlt} width={alaskaCruisePortsPost.imageWidth} height={alaskaCruisePortsPost.imageHeight} sizes="(max-width: 800px) calc(100vw - 40px), 55vw" /><small className="port-card-photo-credit">{alaskaCruisePortsPost.imageAuthor}</small></Link>
        <div><p className="blog-card-meta"><span>{alaskaCruisePortsPost.category}</span><span>{alaskaCruisePortsPost.publishedLabel}</span><span>{alaskaCruisePortsPost.readTime}</span></p><h2 id="home-blog-title"><Link href={alaskaCruisePortsPath}>{alaskaCruisePortsPost.title}</Link></h2><p>{alaskaCruisePortsPost.excerpt}</p><Link className="blog-read-link" href={alaskaCruisePortsPath}>Read the article <ArrowIcon /></Link></div>
      </article>

    </section>

    <section className="section home-planning-guide" aria-labelledby="home-planning-title">
      <div className="section-heading discovery-heading"><p className="eyebrow"><span /> Plan your day</p><h2 id="home-planning-title">Three checks before you book</h2></div>
      <div className="home-planning-grid">
        <article><span>01</span><h3>Confirm your terminal</h3><p>Use the berth on your sailing documents. If the tour lists a different pier, confirm pickup with the operator using your ship name and date.</p></article>
        <article><span>02</span><h3>Price the round trip</h3><p>Add both transfers, admission and any waiting fees. Check whether each price covers one person or the whole vehicle.</p></article>
        <article><span>03</span><h3>Set a turnaround time</h3><p>Start with the ship’s all-aboard time. Work backward to allow for the return ride, security, tender queues and delays.</p></article>
      </div>
      <div className="directory-link"><Link href="/planner">Plan my port day <ArrowIcon /></Link></div>
      <div className="home-planning-faq">
        <div className="section-heading compact"><h2>Planning your first day in port</h2></div>
        <div className="faq-list">
          <details open>
            <summary>How much time do I actually have ashore?</summary>
            <p>Count from when you can leave the terminal to your ship’s all-aboard time. Subtract travel both ways and a return buffer. In our <Link href="/ports/barcelona#itineraries"><u>six-hour Barcelona example</u></Link>, two 40-minute rides and a two-hour buffer leave 2 hours 40 minutes to explore.</p>
          </details>
          <details>
            <summary>Can I explore a cruise port without a tour?</summary>
            <p>Yes, if you have a way to reach the area and get back. Check your berth first. In Yokohama, the <Link href="/ports/yokohama-tokyo/things-to-do-near-yokohama-cruise-terminal"><u>waterfront walk from Osanbashi</u></Link> starts by the pier. A ship at Daikoku needs a transfer to that waterfront.</p>
          </details>
          <details>
            <summary>How does a tender port change my excursion pickup?</summary>
            <p>A tender carries passengers between ship and shore. Allow for the boarding queue and boat ride before a fixed pickup. Check the last tender time with your ship and use the <Link href="/ports/grand-cayman/tender-guide"><u>Grand Cayman tender guide</u></Link> to plan the return.</p>
          </details>
        </div>
      </div>
    </section>

    <footer><Link className="brand" href="/">PortdayGuide<span>.</span></Link><div><Link href="/planner">Planner</Link><Link href="/ports">Port guides</Link><Link href="/blog">Blog</Link><Link href="/about">About</Link><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link></div><small>© 2026 PortdayGuide. Verify current ship times and booking details.</small></footer>
  </main>;
}
