"use client";

import { AffiliateNotice } from "@/components/AffiliateNotice";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { readAffiliateHref } from "@/lib/pdg/exclude.mjs";
import { parsePartnerUrl, PARTNER_ID } from "@/lib/viator-links.mjs";
import styles from "./ViatorDock.module.css";

type Offer = { title: string; href: string; code: string; image: string; note: string };
type Suggestion = Offer | { anchor: string };
const listings = [
  '.intent-booking[data-inventory="available"] .intent-viator-card.tour-listing',
  '.activity-live-match[data-live-excursion-match]',
  '.viator-product-grid .viator-product-card.tour-listing',
].join(",");

// Reuse the page's own inventory, ranking and campaign. No additional product
// search, generic destination substitution, or reuse of unavailable listings.
function readSuggestion(main: HTMLElement): Suggestion | null {
  if (document.querySelector('.pdg-ride-shell[data-foreign="true"] #cz-result:not([hidden]), .gp-inline .pdg-ride-shell')) return null;
  for (const card of main.querySelectorAll<HTMLElement>(listings)) {
    const link = card.querySelector<HTMLAnchorElement>('a[rel~="sponsored"][href]');
    const code = card.dataset.affiliateProduct || link?.dataset.affiliateProduct;
    const resolvedHref = readAffiliateHref(link);
    const url = parsePartnerUrl(resolvedHref);
    const title = card.querySelector("h3,h4")?.textContent.trim();
    const image = card.querySelector("img")?.src;
    if (!link || !title || !image || !code || !url || url.searchParams.get("pid") !== PARTNER_ID ||
        !url.searchParams.get("campaign") || !url.pathname.startsWith("/tours/") ||
        url.pathname.match(/\/d\d+-([\w-]+)\/?$/)?.[1] !== code) continue;
    const note = card.querySelector("[data-status]")?.textContent.trim() ||
      (code === "60559P97" ? "Confirm your pier, hotel and luggage capacity." :
        "Check the meeting point and timing for your sailing.");
    return { title, href: resolvedHref, code, image, note };
  }
  if (main.querySelector("#deals .viator-card-skeleton")) return { anchor: "#deals" };
  if (main.querySelector("#top-things .activity-match-skeleton")) return { anchor: "#top-things" };
  if (main.querySelector('.intent-booking[data-inventory="loading"]')) return { anchor: "#intent-booking-title" };
  return null;
}

export function ViatorDock() {
  const path = usePathname();
  if (path !== "/" && !path.startsWith("/ports/")) return null;
  return <PageDock key={path} path={path} />;
}

function PageDock({ path }: { path: string }) {
  const key = "pdg:hide-viator:" + path;
  const [item, setItem] = useState<Suggestion | null>(null);
  const [dismissed, setDismissed] = useState(false);
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const [margin, setMargin] = useState(0);

  useEffect(() => {
    if (dismissed) return;
    try { if (sessionStorage.getItem(key)) return; } catch { /* Storage is optional. */ }
    const main = document.querySelector("main");
    if (!main || !main.querySelector(".intent-booking,.activity-excursion-grid,.viator-product-grid")) return;

    const column = main.querySelector(".intent-article, #top-things, #deals .section");
    let frame = 0;
    let dirty = true;
    let suggestion: Suggestion | null = null;
    let sections: Element[] = [];
    let controls: Element[] = [];
    const update = () => {
      frame = 0;
      if (dirty) {
        dirty = false;
        suggestion = readSuggestion(main);
        sections = Array.from(main.querySelectorAll(".pdg-ride-shell,.intent-booking,.activity-excursion-grid,.viator-product-grid,.native-placement,[data-itinerary-offer],footer"));
        controls = Array.from(main.querySelectorAll("input,select,textarea,button,summary,[role=button],a[href],table,[role=table]"));
      }
      const focus = document.activeElement;
      const width = document.documentElement.clientWidth;
      const height = window.innerHeight;
      const space = column ? Math.floor(width - column.getBoundingClientRect().right) - 22 : 0;
      const cardWidth = space >= 126 && height >= 600 ? Math.min(space, 204) : 0;
      setMargin(cardWidth);
      const obscured = (el: Element) => {
        const box = el.getBoundingClientRect();
        return box.width > 0 && box.top < height && box.bottom > height - (cardWidth ? 300 : 76) &&
          box.right > (cardWidth ? width - cardWidth - 18 : width < 651 ? 0 : width - 198);
      };
      const visible = suggestion && window.scrollY > Math.min(320, height * .4) &&
        !focus?.matches("input,textarea,select,[contenteditable=true]") &&
        !(focus && main.contains(focus) && obscured(focus)) &&
        !document.querySelector('dialog[open],[aria-modal=true]') &&
        !sections.some(section => {
          const rect = section.getBoundingClientRect();
          return rect.width && rect.top < height && rect.bottom > 0;
        }) && !controls.some(obscured);
      setItem(visible ? suggestion : null);
      if (!visible) setOpen(false);
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    const observer = new MutationObserver(() => { dirty = true; schedule(); });
    observer.observe(document.body, {childList:true});
    observer.observe(main, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-inventory", "href", "open", "aria-modal", "hidden", "data-foreign"] });
    const visibility = new MutationObserver(schedule);
    document.querySelectorAll("dialog").forEach(dialog => visibility.observe(dialog, { attributes: true, attributeFilter: ["open"] }));
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    document.addEventListener("focusin", schedule);
    document.addEventListener("focusout", schedule);
    window.visualViewport?.addEventListener("resize", schedule);
    schedule();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      visibility.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      document.removeEventListener("focusin", schedule);
      document.removeEventListener("focusout", schedule);
      window.visualViewport?.removeEventListener("resize", schedule);
    };
  }, [dismissed, key]);

  useEffect(() => {
    if (!open || dismissed) return;
    const outside = (event: Event) => {
      if (event.target instanceof Node && !toggle.current?.parentElement?.contains(event.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, [open, dismissed]);

  function dismiss() {
    setDismissed(true);
    try { sessionStorage.setItem(key, "1"); } catch { /* Remains dismissed on this visit. */ }
  }

  if (dismissed || !item) return null;
  const close = <button type="button" className={styles.close} onClick={dismiss} aria-label="Dismiss Viator suggestion">
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="m4 4 8 8m0-8-8 8" /></svg>
  </button>;
  if ("anchor" in item) return <aside className={styles.jump} aria-label="Viator options">
    <a href={item.anchor}>Viator picks ↓</a>{close}
  </aside>;

  return <aside className={styles.dock} data-panel={open || !!margin} data-open={open}
    style={!open && margin ? { width: margin } : undefined} aria-label="Viator recommendation"
    onKeyDown={event => {
      if (open && event.key === "Escape") {
        setOpen(false);
        toggle.current?.focus({ preventScroll: true });
      }
    }}>
    <button type="button" className={styles.toggle} ref={toggle} aria-expanded={open} aria-controls="viator-details"
      aria-label={open ? "Collapse Viator offer" : "Show Viator offer details"} onClick={() => setOpen(!open)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={item.image} alt="" referrerPolicy="no-referrer" onError={event => { event.currentTarget.hidden = true; }} />
      <span className={styles.ad}>Viator</span>
      <span className={styles.subject}>{item.code === "60559P97" ? "Tokyo hotel transfer" : item.title}</span>
      <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="m4 10 4-4 4 4" /></svg>
    </button>
    {close}
    <div className={styles.body} id="viator-details">
      <AffiliateNotice />
      {open && <p>{item.note}</p>}
      <a className="pdg-dock-title" href={item.href} target="_blank" rel="sponsored nofollow noopener"
        data-affiliate-placement="floating-viator" data-affiliate-product={item.code}
        aria-label={item.title + ", opens on Viator in a new tab"}>{item.title} <svg width="15" height="15" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 13 13 3M4 3h9v9"/></svg></a>
      
    </div>
  </aside>;
}
