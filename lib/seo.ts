import type { Metadata } from "next";
import { portProfiles, portRegions, profilesBySlug, type PortProfile, type PortRegion } from "@/lib/shorepath";

export const siteUrl = "https://portdayguide.com";

// Set each website page's social identity explicitly instead of inheriting
// the homepage's title, description and og:url from the root layout.
export function websiteMetadata(title: string, description: string, path: string): Metadata {
  const url = `${siteUrl}${path}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title: `${title} | PortdayGuide`, description, url, type: "website", siteName: "PortdayGuide" },
    twitter: { card: "summary", title, description },
  };
}

const canonicalPortAliases: Record<string, string> = {
  "george-town-grand-cayman": "grand-cayman",
};

export function canonicalPortSlug(slug: string) {
  return canonicalPortAliases[slug] || slug;
}

export function sourcePortSlug(slug: string) {
  return slug === "grand-cayman" ? "george-town-grand-cayman" : slug;
}

export function portPath(slug: string) {
  return `/ports/${canonicalPortSlug(slug)}`;
}

export const regionSeo: Record<PortRegion, {
  slug: string;
  title: string;
  description: string;
  intro: string;
  planningFocus: string[];
}> = {
  "Caribbean & Bahamas": {
    slug: "caribbean-bahamas",
    title: "Caribbean & Bahamas Cruise Port Guides",
    description: "Compare Caribbean and Bahamas cruise ports by terminal, transfer time, beach and water options, and a realistic return-to-ship margin.",
    intro: "Caribbean port days range from walk-out old towns to tender landings, reef boats, island-road transfers, and beach clubs. Start with the exact pier, then choose one geographic direction for the day.",
    planningFocus: ["Confirm whether the ship docks or tenders", "Compare beach, water, and island-road travel time", "Keep the final stop on a dependable route back to the ship"],
  },
  "Alaska & Pacific Northwest": {
    slug: "alaska-pacific-northwest",
    title: "Alaska & Pacific Northwest Cruise Port Guides",
    description: "Plan Alaska and Pacific Northwest cruise ports with dock details, wildlife and glacier options, weather fallbacks, and return timing.",
    intro: "Alaska and Pacific Northwest calls often pair an easy waterfront with a weather-sensitive wildlife, glacier, rail, or scenic excursion. Dock location and operator pickup can matter as much as distance.",
    planningFocus: ["Check the named dock and shuttle arrangement", "Choose a weather-aware primary experience", "Keep an indoor or town-based fallback available"],
  },
  "Mexican Pacific": {
    slug: "mexican-pacific",
    title: "Mexican Pacific Cruise Port Guides",
    description: "Explore Mexican Pacific cruise ports with tender and terminal details, realistic transfer times, top shore activities, and excursion options.",
    intro: "Mexican Pacific ports combine marina or tender arrivals with beaches, historic centers, coastal scenery, and longer inland options. The best route depends on how much transfer time the call can absorb.",
    planningFocus: ["Allow for tender or terminal exit time", "Pick one coast, town, or inland direction", "Reserve extra return time for road and marina congestion"],
  },
  "Mediterranean & Atlantic": {
    slug: "mediterranean-atlantic",
    title: "Mediterranean & Atlantic Cruise Port Guides",
    description: "Compare Mediterranean and Atlantic cruise ports, city transfers, timed-entry sights, shore excursions, and safe return plans.",
    intro: "Mediterranean and Atlantic calls can be walkable city days or long gateway transfers to famous destinations. Timed admission, terminal shuttles, and the distance back to the ship determine what actually fits.",
    planningFocus: ["Separate the port city from a distant gateway destination", "Book only one time-critical anchor", "Place the final stop on the return route"],
  },
  Asia: {
    slug: "asia",
    title: "Asia Cruise Port Guides",
    description: "Plan Asia cruise ports with exact terminal details, city transfer choices, language and payment tips, live tours, and return buffers.",
    intro: "Asia cruise terminals can sit beside efficient transit or far outside the headline city. Save the terminal name in the local language, confirm the first-mile route, and avoid treating every gateway port as a city-center arrival.",
    planningFocus: ["Identify the exact terminal before choosing transport", "Save addresses and pickup instructions offline", "Compare a city day with a closer regional alternative"],
  },
};

export const regionBySlug = Object.fromEntries(
  portRegions.map((region) => [regionSeo[region].slug, region]),
) as Record<string, PortRegion>;

export function regionPath(region: PortRegion) {
  return `/ports/regions/${regionSeo[region].slug}`;
}

export function relatedPorts(profile: PortProfile, limit = 4) {
  return Object.values(portProfiles)
    .filter((candidate) => candidate.slug !== profile.slug)
    .map((candidate) => ({
      profile: candidate,
      score: (candidate.region === profile.region ? 100 : 0)
        + (candidate.country === profile.country ? 30 : 0)
        - Math.abs(candidate.transfer - profile.transfer),
    }))
    .sort((a, b) => b.score - a.score || a.profile.name.localeCompare(b.profile.name))
    .slice(0, limit)
    .map(({ profile: candidate }) => candidate);
}

export function portAbsoluteUrl(slug: string) {
  return `${siteUrl}${portPath(profilesBySlug[sourcePortSlug(slug)].slug)}`;
}
