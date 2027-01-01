"use client";

import { AffiliateNotice } from "@/components/AffiliateNotice";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ViatorPrice } from "./ViatorPrice";
import { type FeaturedViatorProductsPayload, type ViatorApiErrorPayload } from "@/lib/viator";

export function FeaturedViatorDeals() {
  const [data, setData] = useState<FeaturedViatorProductsPayload | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/viator/products?featured=home", { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw await response.json() as ViatorApiErrorPayload;
        return response.json() as Promise<FeaturedViatorProductsPayload>;
      })
      .then(setData)
      .catch((error) => { if (error?.name !== "AbortError") setFailed(true); });
    return () => controller.abort();
  }, []);

  if (!data && !failed) return <div className="viator-product-grid" aria-label="Loading current best-value Viator cruise excursions">{[0, 1, 2, 3].map((item) => <div className="viator-card-skeleton" key={item}><span /><div><i /><i /><i /></div></div>)}</div>;

  if (failed || !data?.products.length) return <div className="featured-deals-fallback"><p>Live deals are temporarily unavailable.</p><Link href="/ports">Choose a port to compare current excursions →</Link></div>;

  return <><AffiliateNotice /><div className="viator-product-grid featured-viator-grid">
    {data.products.map((product) => {
      return <article className="viator-product-card tour-listing" key={product.productCode}>
        <a className="tour-link" data-affiliate-placement="featured-products" data-affiliate-product={product.productCode} href={product.productUrl} target="_blank" rel="sponsored nofollow noopener" aria-label={`${product.title} in ${product.portName}, opens on Viator`}>
      <div className="viator-card-image">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={product.imageUrl} alt={product.imageAlt} loading="lazy" />
        {product.likelyToSellOut && <span>Likely to sell out</span>}
      </div>
      <div className="viator-card-body"><span className="featured-port-link">{product.portName}</span><h3>{product.title}</h3><div className="viator-card-features"><span>◷ {product.duration}</span>{product.freeCancellation && <span className="free-cancel">✓ Free cancellation</span>}</div><div className="viator-card-rating">{product.rating !== null ? <><b>{product.rating.toFixed(1)}</b><span aria-hidden="true">★</span><small>({product.reviewCount.toLocaleString()})</small></> : <small>New on Viator</small>}</div></div>
        </a>
        <ViatorPrice key={product.productCode} product={product} />
      </article>;
    })}
  </div></>;
}
