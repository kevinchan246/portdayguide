"use client";

import { useEffect, useState } from "react";
import { viatorPriceUnitLabel, type ViatorProductCard, type ViatorProductsPayload } from "@/lib/viator";
import { roatanProductGroup } from "@/lib/roatan-products";

function currency(value: number, code: string) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: code, maximumFractionDigits: value % 1 ? 2 : 0 }).format(value);
}

type BookingFallback = { href: string; label: string; title: string; description: string; productCode: string; placement: string };

// Exact partner URLs from these guides' catalogue responses. No cached fares,
// inventory claims or substitute experiences when a lookup fails.
const outageLinks: Record<string, BookingFallback> = {
  "cozumel/taxi-rates": {
    href: "https://www.viator.com/tours/Cozumel/Driver-for-the-Day-in-Cozumel/d632-22191P1?mcid=42383&campaign=pdg-cozumel-taxi-rates&pid=P00311056&medium=api&api_version=2.0",
    productCode: "22191P1", placement: "cozumel-driver-fallback",
    title: "Cozumel sightseeing with a private driver",
    description: "For several stops, check the pickup pier, vehicle capacity, included hours and return time.",
    label: "Check the driver and pickup",
  },
  "george-town-grand-cayman/tender-guide": {
    href: "https://www.viator.com/tours/Grand-Cayman/Cruise-Ship-passengers-Stingray-City-Reef-Snorkel-and-Starfish/d50485-10309P20?mcid=42383&campaign=pdg-grand-cayman-tender-guide&pid=P00311056&medium=api&api_version=2.0",
    productCode: "10309P20", placement: "grand-cayman-tender-fallback",
    title: "Stingray City and reef snorkel shore tour",
    description: "Confirm your landing point and the local meeting time. Allow time to return to George Town before your ship’s last tender.",
    label: "Check the tour and meeting time",
  },
  "george-town-grand-cayman/seven-mile-beach-from-port": {
    href: "https://www.viator.com/tours/Grand-Cayman/Seven-Mile-Beach-Break/d50485-5697779P5?mcid=42383&campaign=pdg-grand-cayman-seven-mile-beach&pid=P00311056&medium=api&api_version=2.0",
    productCode: "5697779P5", placement: "grand-cayman-beach-fallback",
    title: "Seven Mile Beach outing from George Town",
    description: "Check where to meet, what beach equipment is included and when you’ll be back for your last tender.",
    label: "Check the beach trip and return",
  },
};

type CardProps = { portSlug: string; topic: string; portName: string; heading: string; intro?: string; bookingNote?: string; actionLabel?: string; fallback?: BookingFallback; version?: string };

export function IntentViatorCards(props: CardProps) {
  return <GuideCards key={`${props.portSlug}/${props.topic}/${props.version || ""}`} {...props} />;
}

function GuideCards({ portSlug, topic, portName, heading, intro, bookingNote, actionLabel, fallback, version }: CardProps) {
  const isTokyoTransfer = portSlug === "yokohama-tokyo" && topic === "tokyo-to-yokohama-cruise-terminal";
  const isCozumelDriver = portSlug === "cozumel" && topic === "taxi-rates";
  const needsPartyQuote = portSlug === "george-town-grand-cayman" || isTokyoTransfer || isCozumelDriver || (portSlug === "yokohama-tokyo" && topic === "things-to-do-near-yokohama-cruise-terminal");
  const [data, setData] = useState<ViatorProductsPayload | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const contentVersion = version ? `&content=${encodeURIComponent(version)}` : "";
    const url = `/api/viator/products?port=${encodeURIComponent(portSlug)}&intent=${encodeURIComponent(topic)}${contentVersion}`;
    let timer: ReturnType<typeof setTimeout> | undefined;
    async function load(retry = true) {
      let wait = 5;
      try {
        const response = await fetch(url, { signal: controller.signal });
        if (!response.ok) {
          if (![429, 502, 503, 504].includes(response.status)) retry = false;
          const after = response.headers.get("retry-after");
          if (after) wait = /^\d+$/.test(after) ? Number(after) : (Date.parse(after) - Date.now()) / 1000;
          throw new Error("Viator intent search failed");
        }
        const payload = await response.json() as ViatorProductsPayload;
        if (!Array.isArray(payload.products)) throw new Error("Missing excursion options");
        if (!controller.signal.aborted) {
          setData(payload);
          setFailed(false);
        }
      } catch {
        if (controller.signal.aborted) return;
        setFailed(true);
        if (retry && Number.isFinite(wait) && wait <= 60) {
          timer = setTimeout(() => { if (!document.hidden) void load(false); }, Math.max(wait, 2) * 1000);
        }
      }
    }
    void load();
    return () => { controller.abort(); clearTimeout(timer); };
  }, [portSlug, topic, version]);

  const unavailable = failed || Boolean(data && !data.products.length);
  const backup = fallback ?? outageLinks[`${portSlug}/${topic}`];
  // A successful but empty search should never trigger an outage-only offer.
  if (unavailable && !fallback && !(failed && backup)) return null;

  const fallbackCard = backup ? <div className="intent-viator-grid">
    <a className="intent-viator-card viator-card-no-image" href={backup.href} data-affiliate-placement={backup.placement} data-affiliate-product={backup.productCode} target="_blank" rel="sponsored nofollow noopener" aria-label={`${backup.title}, view details on Viator`}>
      <div><span>Check details directly on Viator</span><h3>{backup.title}</h3><p>{backup.description}</p><strong>Check your date and party price</strong><b>{backup.label} ↗</b></div>
    </a>
  </div> : null;

  const cardGrid = (products: ViatorProductCard[], placement = "intent-products") => <div className="intent-viator-grid">
    {products.map((product) => {
      const priceUnit = viatorPriceUnitLabel(product.pricingPackageType);
      return <a className="intent-viator-card" data-affiliate-placement={placement} data-affiliate-product={product.productCode} href={product.productUrl} target="_blank" rel="sponsored nofollow noopener" key={product.productCode}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={product.imageUrl} alt={product.imageAlt} loading="lazy" />
        <div><span>{product.duration}{product.freeCancellation ? " · Free cancellation" : ""}</span><h3>{product.title}</h3><p>{product.rating !== null ? `${product.rating.toFixed(1)} ★ · ${product.reviewCount.toLocaleString()} reviews` : "New on Viator"}</p><strong>From {currency(product.price, product.currency)} {priceUnit || ""}</strong>{needsPartyQuote && !priceUnit && <p>Price unit not supplied. Confirm per-person or per-group pricing and your complete party total.</p>}<b>{actionLabel || (isTokyoTransfer ? "Check transfer details ↗" : isCozumelDriver ? "Check driver & pickup ↗" : "View excursion ↗")}</b></div>
      </a>;
    })}
  </div>;
  const groups = [
    { key: "beach", heading: "West Bay beach options", copy: "Keep the beach as the main destination. Some listings add other stops: check actual beach time, the named venue and return transport." },
    { key: "private-island", heading: "Prefer a private culture and tasting tour?", copy: "These are alternatives to a dedicated beach day. Confirm chocolate, rum or history stops, your terminal pickup and return time. West Bay is not assumed to be included." },
  ];
  const cards = unavailable ? <><p role="status" className="booking-check">{failed ? "Live prices are temporarily unavailable. Check your date and group size directly on Viator." : "Check the listing for current dates and availability."}</p>{fallbackCard}</> : data ? (portSlug === "roatan" && topic === "west-bay-beach-from-cruise-port"
    ? groups.map(group => {
      const products = data.products.filter(product => roatanProductGroup(product) === group.key);
      return products.length ? <div className="intent-product-group" key={group.key}><h3>{group.heading}</h3><p>{group.copy}</p>{cardGrid(products, `roatan-${group.key}`)}</div> : null;
    }) : cardGrid(data.products, isTokyoTransfer ? "tokyo-hotel-port-transfers" : portSlug === "cozumel" && topic === "taxi-rates" ? "cozumel-driver-options" : fallback?.placement || "intent-products"))
    : <div className="intent-viator-grid intent-viator-loading" aria-label={`Loading relevant ${portName} ${isTokyoTransfer ? "transfers" : "excursions"}`}>{[0, 1, 2].map((item) => <div className="viator-card-skeleton" key={item}><span /><div><i /><i /><i /></div></div>)}</div>;

  return <section className="intent-booking" data-inventory={failed ? "request-failed" : unavailable ? "empty" : data ? "available" : "loading"} aria-labelledby="intent-booking-title"><div className="section-heading compact"><p className="eyebrow"><span /> {actionLabel ? "Optional nearby experience" : "Live booking options"}</p><h2 id="intent-booking-title">{heading}</h2></div>{intro && <p className="booking-check">{intro}</p>}{cards}{backup && !unavailable && <noscript><style>{".intent-booking .intent-viator-loading { display: none; }"}</style>{fallbackCard}<p className="booking-check">Confirm your date directly on Viator.</p></noscript>}<p className="booking-check">{bookingNote || (isTokyoTransfer ? "Confirm Tokyo hotel pickup, the exact Yokohama terminal, luggage capacity, accessibility, arrival window, and cancellation terms on Viator before booking." : "Check the exact meeting point, terminal, duration, accessibility, cancellation terms, and return timing on Viator before booking.")}</p></section>;
}
