"use client";

import { AffiliateNotice } from "@/components/AffiliateNotice";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ViatorPrice } from "./ViatorPrice";
import { type AlaskaViatorProductsPayload } from "@/lib/viator";

export function AlaskaViatorPicks() {
  const [data, setData] = useState<AlaskaViatorProductsPayload | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/viator/products?featured=alaska", { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error("Alaska Viator collection failed");
        setData(await response.json() as AlaskaViatorProductsPayload);
      })
      .catch((error) => { if (error instanceof Error && error.name !== "AbortError") setFailed(true); });
    return () => controller.abort();
  }, []);

  const status = failed ? "request-failed" : data ? data.products.length ? "available" : "empty" : "loading";
  const unavailable = status === "request-failed" || status === "empty";

  const cards = unavailable ? <p className="booking-check">{failed ? "Current excursion options could not be loaded." : "No matching excursion cards were returned for this collection."} Use the <Link href="/ports/regions/alaska-pacific-northwest">Alaska port guides</Link> to compare local activities and pickup requirements, then check your date directly before booking.</p> : data ? <div className="intent-viator-grid" data-alaska-viator-count={data.products.length}>
    {data.products.map((product) => {
      return <article className="intent-viator-card tour-listing" key={`${product.portSlug}-${product.productCode}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={product.imageUrl} alt={product.imageAlt} loading="lazy" />
        <div>
          <span>{product.portName} · {product.highlight} · {product.duration}{product.freeCancellation ? " · Free cancellation" : ""}</span>
          <h3><a className="tour-link" data-affiliate-placement="alaska-products" data-affiliate-product={product.productCode}
            href={product.productUrl} target="_blank" rel="sponsored nofollow noopener"
            aria-label={`${product.title} in ${product.portName}, opens on Viator`}>{product.title}</a></h3>
          <p>{product.rating !== null ? `${product.rating.toFixed(1)} ★ · ${product.reviewCount.toLocaleString()} reviews` : "New on Viator"}</p>
          <ViatorPrice key={product.productCode} product={product} />
          
        </div>
      </article>;
    })}
  </div> : <div className="intent-viator-grid" aria-label="Loading direct Viator matches for featured Alaska cruise ports">
    {[0, 1, 2, 3].map((item) => <div className="viator-card-skeleton" key={item}><span /><div><i /><i /><i /></div></div>)}
  </div>;

  return <section className="intent-booking" aria-labelledby="alaska-viator-title" data-alaska-viator-status={status}>
    <div className="section-heading compact">
      <p className="eyebrow"><span /> {unavailable ? "Excursion planning" : "Live booking options"}</p>
      <h2 id="alaska-viator-title">Compare excursions at Alaska&apos;s featured cruise ports.</h2>
    </div>
    {!unavailable && !!data?.products?.length && <AffiliateNotice />}
    {cards}
    <p className="booking-check">Before booking, confirm the exact cruise berth or meeting point, pickup instructions, duration, accessibility, cancellation terms, and enough return time for your ship.</p>
  </section>;
}
