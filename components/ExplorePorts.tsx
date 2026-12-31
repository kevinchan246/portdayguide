"use client";
import Link from "next/link";
import { useRef, useState, type ReactNode } from "react";
import { PortSearch, SymbolIcon, type Destination } from "./SiteMasthead";

export function DiscoverHero({ports,slides}: {ports:Destination[];slides:(Destination & {photo:ReactNode})[]}) {
  const [current,select] = useState(0);
  const port = slides[current];
  return <section className="pg-hero" id="top">
    <div className="pg-art" key={port.slug}>{port.photo}</div>
    <div className="pg-width pg-cover">
      <div className="pg-copy">
        <p className="pg-kicker">{ports.length} destinations worldwide</p>
        <h1>Cruise port <br/><em>guides &amp; tours.</em></h1>
        <p className="pg-subtitle">Find your terminal, compare local walks and shore excursions, and plan your return to the ship.</p>
        <PortSearch ports={ports}/>
        <div className="pg-popular"><strong>Popular</strong><Link href="/ports/cozumel">Cozumel</Link><Link href="/ports/nassau">Nassau</Link><Link href="/ports/barcelona">Barcelona</Link><Link href="/ports/yokohama-tokyo">Yokohama</Link></div>
      </div>
      <div className="pg-slide">
        <Link href={"/ports/"+port.slug} aria-live="polite"><SymbolIcon name="pin"/>{port.name}, {port.country}</Link>
        <button type="button" aria-label="Previous destination" onClick={()=>select((current+slides.length-1)%slides.length)}><SymbolIcon name="left"/></button>
        <button type="button" aria-label="Next destination" onClick={()=>select((current+1)%slides.length)}><SymbolIcon name="right"/></button>
      </div>
    </div>
  </section>;
}

export function PortRail({children,count}:{children:ReactNode;count:number}) {
  const track = useRef<HTMLDivElement>(null);
  const [edge,setEdge]=useState("start");
  function shift(by:number) {
    const list = track.current;
    if(!list)return;
    const step = list.children[1].getBoundingClientRect().x-list.children[0].getBoundingClientRect().x;
    list.scrollBy({left:by*step*(list.clientWidth>=step*3?2:1),behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"});
  }
  return <section className="pg-width pg-ports" id="latest" aria-label="Popular ports">
    <div className="pg-row"><div><p className="pg-kicker">Explore destinations</p><h2>Popular cruise ports</h2></div>
      <div className="pg-row-actions"><Link href="/ports">All {count} ports <SymbolIcon name="arrow"/></Link>
        <button type="button" disabled={edge==="start"} aria-label="Show previous ports" onClick={()=>shift(-1)}><SymbolIcon name="left"/></button>
        <button type="button" disabled={edge==="end"} aria-label="Show more ports" onClick={()=>shift(1)}><SymbolIcon name="right"/></button>
      </div>
    </div>
    <div ref={track} className="pg-track" onScroll={e=>{const el=e.currentTarget;setEdge(el.scrollLeft<=1?"start":el.scrollLeft+el.clientWidth>=el.scrollWidth-1?"end":"")}}>{children}</div>
  </section>;
}
