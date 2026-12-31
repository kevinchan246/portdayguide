"use client";

import { useState } from "react";
import { parsePartnerUrl, PARTNER_ID } from "@/lib/viator-links.mjs";
import { osakaMaximumDurationMinutes as maximumDurationMinutes } from "@/lib/osaka-planning";
import { usePortExcursions } from "./PortExcursions";
import styles from "./ItineraryOffer.module.css";

type Props = { portSlug: string; highlight: string; minutes?: number };

export function ItineraryOffer({ portSlug, highlight, minutes }: Props) {
  const { data } = usePortExcursions(portSlug);
  const [broken, setBroken] = useState("");
  // Both the editorial label and the API highlight come from the same port profile.
  const match = data?.recommendations.find(item => item.kind === "direct" && item.highlight === highlight);
  if (!match) return null;
  const products = [match.product, ...(match.itineraryAlternatives ?? [])];
  const product = products.find(item => {
    if (!item.imageUrl || !item.title || !item.productCode) return false;
    if (minutes !== undefined) {
      const maximum = maximumDurationMinutes(item.duration);
      if (maximum === null || maximum > minutes) return false;
    }
    const url = parsePartnerUrl(item.productUrl);
    return url && url.searchParams.get("pid") === PARTNER_ID &&
      url.searchParams.get("campaign") === `portdayguide-${portSlug}` &&
      url.pathname.startsWith("/tours/") &&
      url.pathname.match(/\/d\d+-([\w-]+)\/?$/)?.[1] === item.productCode;
  });
  if (!product || broken === product.imageUrl) return null;

  return <a className={styles.link} data-itinerary-offer={highlight}
    data-affiliate-placement="itinerary-thumbnail" data-affiliate-product={product.productCode}
    href={product.productUrl} target="_blank" rel="sponsored nofollow noopener"
    title={product.title + " · " + product.duration}
    aria-label={product.title + " on Viator, " + product.duration + ". Ad. Opens in a new tab."}>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src={product.imageUrl} alt="" width="114" height="66" loading="lazy"
      onError={() => setBroken(product.imageUrl)} />
    <span>Viator <b>Ad</b>
      <svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <path d="M3 13 13 3M4 3h9v9" />
      </svg>
    </span>
  </a>;
}
