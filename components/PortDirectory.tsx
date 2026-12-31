"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { portPath, regionPath } from "@/lib/seo";
import { PortScenicPhoto } from "@/components/PortScenicPhoto";
import { guideReadMinutes, guideTitle } from "@/lib/editorial";
import { portNames, portProfiles, portRegions, type PortRegion } from "@/lib/shorepath";

type RegionFilter = "All regions" | PortRegion;

function SearchIcon() {
  return <svg aria-hidden="true" viewBox="0 0 24 24" className="icon"><circle cx="10.5" cy="10.5" r="7.25" /><path d="m16 16 5 5" /></svg>;
}

// Keep the first match in view when filtering from the sticky toolbar.
function revealMatches() {
  const directory = document.getElementById("port-directory");
  if (directory && directory.getBoundingClientRect().top < 0) {
    directory.scrollIntoView({ block: "start", behavior: "instant" });
  }
}

function normalizeSearchText(value: string) {
  return value
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLocaleLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

export function PortDirectory({ initialQuery = "", routes }: { initialQuery?: string; routes: Record<string, string> }) {
  const [query, setQuery] = useState(initialQuery);
  const [region, setRegion] = useState<RegionFilter>("All regions");

  const normalizedQuery = normalizeSearchText(query);
  const matches = useMemo(() => {
    const queryTerms = normalizedQuery.split(/\s+/).filter(Boolean);
    return portNames.filter((name) => {
      const profile = portProfiles[name];
      const matchesRegion = region === "All regions" || profile.region === region;
      const activityPlaces = Object.values(profile.activities).flat().map((activity) => activity.place);
      const excursionTitles = profile.excursions.map((excursion) => excursion.title);
      const searchable = normalizeSearchText([
        name,
        profile.slug,
        profile.region,
        profile.country,
        profile.pier,
        routes[profile.slug],
        profile.focus,
        profile.headline,
        profile.intro,
        ...profile.highlights,
        ...activityPlaces,
        ...excursionTitles,
      ].join(" "));
      return matchesRegion && queryTerms.every((term) => searchable.includes(term));
    });
  }, [normalizedQuery, region, routes]);

  const activeRegions = portRegions.filter((item) => matches.some((name) => portProfiles[name].region === item));
  const reset = () => { setQuery(""); setRegion("All regions"); revealMatches(); };

  return <section className="section ports-directory-list" id="port-directory">
    <div className="directory-tools" aria-label="Search and filter cruise port guides">
      <div className="directory-search" role="search">
        <SearchIcon />
        <label htmlFor="port-search">Search port guides</label>
        <input id="port-search" type="search" value={query} onChange={(event) => { setQuery(event.target.value); revealMatches(); }} placeholder="Try Cozumel, Japan, beaches…" autoComplete="off" />
        {query && <button type="button" onClick={() => { setQuery(""); revealMatches(); document.getElementById("port-search")?.focus(); }} aria-label="Clear search">×</button>}
      </div>
      <div className="region-filters" role="group" aria-label="Filter by region">
        {(["All regions", ...portRegions] as RegionFilter[]).map((item) => <button type="button" key={item} className={region === item ? "active" : ""} aria-pressed={region === item} onClick={() => { setRegion(item); revealMatches(); }}>{item}</button>)}
      </div>
      <div className="directory-result-count" aria-live="polite"><b>{matches.length}</b> {matches.length === 1 ? "port guide" : "port guides"} found{(query || region !== "All regions") && <button type="button" onClick={reset}>Clear filters</button>}</div>
    </div>

    {matches.length ? activeRegions.map((item) => {
      const names = matches.filter((name) => portProfiles[name].region === item);
      return <section className="port-region" key={item}>
        <div className="region-heading"><h2><Link href={regionPath(item)}>{item} cruise ports</Link></h2><span>{names.length} {names.length === 1 ? "port" : "ports"}</span></div>
        <div className="guide-grid directory-grid">
          {names.map((name) => { const profile = portProfiles[name]; return <Link href={portPath(profile.slug)} className="guide-card" aria-label={guideTitle(profile)} key={name}>
            <PortScenicPhoto slug={profile.slug} name={profile.name} country={profile.country} />
            <div className="guide-card-content">
              <div className="guide-card-meta"><span>{profile.region}</span><span>{guideReadMinutes(profile)} min read</span></div>
              <h3>{profile.name}</h3>
              <p>{routes[profile.slug]}</p>
              <div className="guide-card-footer"><span>{profile.country}</span><b>Read guide →</b></div>
            </div>
          </Link>; })}
        </div>
      </section>;
    }) : <div className="directory-empty"><SearchIcon /><h2>No matching ports</h2><p>Try a port, country, region, pier, or attraction name.</p><button type="button" onClick={reset}>Show all {portNames.length} guides</button></div>}
  </section>;
}
