"use client";

import Link from "next/link";
import { RidePlanner } from "./RidePlanner";
import { usePathname, useRouter } from "next/navigation";
import { useId, useRef, useState } from "react";

const symbols = {
  search: <><circle cx="10.5" cy="10.5" r="7" /><path d="m16 16 5 5" /></>,
  pin: <><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.6" /></>,
  arrow: <path d="M3.5 12h17m-7-7 7 7-7 7" />,
  planner: <><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M7.5 3v4m9-4v4M3 10h18M9 15l2 2 4-4" /></>,
  menu: <path d="M3 6h18M3 12h18M3 18h18" />,
  close: <path d="m5 5 14 14m0-14L5 19" />,
  left: <path d="m14.5 5-7 7 7 7"/>,
  right: <path d="m9.5 5 7 7-7 7"/>,
};
export function SymbolIcon({name}: {name: keyof typeof symbols}) {
  return <svg aria-hidden="true" className="pg-icon" viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round">{symbols[name]}</svg>;
}

function Logo() {
  return <Link href="/" className="pg-logo" aria-label="PortdayGuide home">
    <svg width="45" height="44" viewBox="0 0 48 46" aria-hidden="true">
      <circle cx="31" cy="13" r="9.6" fill="var(--pdg-sun)" />
      <path d="m9 25 4-10h5V9h5v6h5l4 10" fill="white" stroke="var(--pdg-ink)" strokeWidth="2.6" strokeLinejoin="round"/>
      <path d="m4 25 17-5 18 5-7 10H10Z" fill="var(--pdg-ink)" />
      <path d="M21 22v9" stroke="white" strokeWidth="2" />
      <path d="M3 35q6-6 13-2t13 0 15-2M8 41q5-3 11 0t12-1 10-2" stroke="white" fill="none" strokeWidth="5.8" />
      <path d="M3 35q6-6 13-2t13 0 15-2M8 41q5-3 11 0t12-1 10-2" stroke="var(--pdg-blue)" fill="none" strokeWidth="3.3" strokeLinecap="round"/>
    </svg>
    <span>Portday<b>Guide</b></span>
  </Link>;
}

export type Destination = {name:string; slug:string; country:string; region:string};
const normalize = (text:string) => text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[-.()]/g," ").replace(/\s+/g," ").trim();

export function PortSearch({ports, modal, onOpen}: {ports: Destination[]; modal?: boolean; onOpen?:()=>void}) {
  const router = useRouter();
  const id = useId();
  const [typing, setTyping] = useState(false);
  const [value,setValue] = useState("");
  const [selected,setSelected] = useState(-1);
  const query = normalize(value);
  const matches = query ? ports.filter(p => normalize([p.name,p.slug,p.country,p.region].join(" ")).includes(query))
    .sort((a,b)=> Number(normalize(b.name).startsWith(query))-Number(normalize(a.name).startsWith(query))).slice(0,5) : [];
  const open = typing && !!matches.length;
  function visit(port: Destination) {
    setTyping(false);
    onOpen?.();
    router.push("/ports/"+port.slug);
  }
  return <form className="pg-search" action="/ports" method="get" role="search" onSubmit={e=>{
    const destination = (open && matches[selected]) || (query && matches.find(p=>normalize(p.name)===query || normalize(p.slug)===query)) || (matches.length===1 && matches[0]);
    if(destination){e.preventDefault(); visit(destination);}
  }} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setTyping(false)}}>
    <label htmlFor={modal?id:"home-port-search"} className="sr-only">Search your cruise port</label>
    <SymbolIcon name="search" />
    <input id={modal?id:"home-port-search"} name="q" autoComplete="off" role="combobox" value={value} placeholder="Search by port or country" aria-expanded={open} aria-controls={open?id+"list":undefined} aria-autocomplete="list" aria-activedescendant={open && selected>=0?id+"row"+selected:undefined}
      onChange={e=>{setValue(e.target.value);setSelected(-1);setTyping(true)}} onFocus={()=>setTyping(true)}
      onKeyDown={e=>{
        if(e.key==="Escape" && open){e.preventDefault();setTyping(false);setSelected(-1)}
        if(matches.length && (e.key==="ArrowDown" || e.key==="ArrowUp")){
          e.preventDefault();setTyping(true);
          setSelected(i => e.key==="ArrowDown"?(i+1)%matches.length:i<1?matches.length-1:i-1);
        }
      }}/>
    <button type="submit" aria-label="Find a port"><span>Find a port</span><SymbolIcon name="arrow"/></button>
    {open && <ul id={id+"list"} role="listbox" aria-label="Matching ports">
      {matches.map((p,i)=><li role="option" id={id+"row"+i} aria-selected={i===selected} key={p.slug} onMouseDown={e=>e.preventDefault()} onClick={()=>visit(p)}>
        <SymbolIcon name="pin"/><strong>{p.name}</strong><small>{p.country}</small>
      </li>)}
    </ul>}
  </form>;
}

const navigation = [["/ports","Port guides"],["/#deals","Shore excursions"],["/blog","Blog"],["/about","About"]];
export function SiteMasthead({ports}: {ports: Destination[]}) {
  const path = usePathname();
  return <Navigation key={path} path={path} ports={ports} />;
}

function Navigation({path, ports}: {path: string; ports: Destination[]}) {
  const [showRide, setShowRide] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const [menu,setMenu] = useState(false);
  function close(){setMenu(false);dialog.current?.close()}
  return <><header className="pg-mast" onKeyDown={e=>{if(menu && e.key==="Escape"){setMenu(false);toggle.current?.focus()}}} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget)) setMenu(false)}}>
    <div className="pg-width">
      <div onClick={close}><Logo /></div>
      <nav id="pg-links" aria-label="Main navigation" data-open={menu} onClick={close}>
        {navigation.map(([href,label])=><Link key={href} aria-current={path===href?"page":path.startsWith(href+"/")?"location":undefined} href={href}>{label}</Link>)}
        <a href="/planner#ride-planner" onClick={event => {
          if (event.button || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
          const target = document.getElementById("ride-planner");
          if (target) {
            event.preventDefault();
            target.scrollIntoView({block:"start"});
            target.querySelector("textarea")?.focus({preventScroll:true});
          } else if (path === "/" || /^\/(ports|blog)(\/|$)/.test(path)) {
            event.preventDefault();
            setShowRide(true);
          }
        }}>Ride planner</a>
      </nav>
      <div className="pg-actions">
        <button type="button" aria-label="Search ports" className="pg-icon-button" onClick={()=>{setMenu(false);dialog.current?.showModal();dialog.current?.querySelector("input")?.focus()}}><SymbolIcon name="search"/></button>
        <Link href="/planner" className="pg-cta" onClick={close}><SymbolIcon name="planner"/><span>Free planner</span></Link>
        <button type="button" className="pg-icon-button pg-toggle" ref={toggle} aria-expanded={menu} aria-controls="pg-links" aria-label={menu?"Close menu":"Open menu"} onClick={()=>setMenu(!menu)}><SymbolIcon name={menu?"close":"menu"}/></button>
      </div>
    </div>
    <dialog className="pg-search-dialog" ref={dialog} aria-label="Search ports" onClick={e=>{if(e.target===e.currentTarget)close()}}>
      <div><button type="button" aria-label="Close search" className="pg-icon-button" onClick={close}><SymbolIcon name="close"/></button>
        <h2>Find your port</h2>
        <PortSearch ports={ports} modal onOpen={close} />
        <Link href="/ports" onClick={close}>Browse all ports <SymbolIcon name="arrow"/></Link>
      </div>
    </dialog>
  </header>
    {showRide && <div className="gp-inline"><RidePlanner port="all" focusOnMount /></div>}
  </>;
}
