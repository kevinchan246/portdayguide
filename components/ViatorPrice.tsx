"use client";

import { useEffect, useState } from "react";
import { viatorPriceUnitLabel, type ViatorProductCard, type ViatorPricingPackageType } from "@/lib/viator";

function money(value: number, currency: string) {
  return new Intl.NumberFormat("en-US", {
    style: "currency", currency, maximumFractionDigits: value % 1 ? 2 : 0,
  }).format(value);
}

type Unit = ViatorPricingPackageType | null;
const pending = new Map<string, Promise<Unit>>();

// Only mounted price fields request missing units. The signed endpoint controls
// expiry and caching, so repeated cards only need to share the in-flight lookup.
function loadUnit(code: string, selection: string): Promise<Unit> {
  const key = code + ":" + selection;
  const existing = pending.get(key);
  if (existing) return existing;
  const request = fetch("/api/viator/products?selection=" + encodeURIComponent(selection), {
    signal: AbortSignal.timeout(7500),
  }).then(async (response): Promise<Unit> => {
    if (!response.ok) return null;
    const detail = await response.json();
    const type = detail.pricingPackageType;
    return detail.productCode === code && (type === "UNIT" || type === "PER_PERSON") ? type : null;
  }).catch(() => null).finally(() => pending.delete(key));
  pending.set(key, request);
  return request;
}

export function ViatorPrice({ product }: { product: ViatorProductCard }) {
  const { productCode, unitSelection, pricingPackageType } = product;
  const [result, setResult] = useState<{ code: string; selection: string; unit: Unit } | null>(null);
  const selection = !pricingPackageType && unitSelection;
  useEffect(() => {
    if (!selection) return;
    let active = true;
    loadUnit(productCode, selection).then(unit => {
      if (active) setResult({ code: productCode, selection, unit });
    });
    return () => { active = false; };
  }, [productCode, selection]);

  const resolved = result?.code === productCode && result.selection === selection;
  if (selection && !resolved) {
    return <div className="tour-price" role="status" aria-busy="true" aria-label="Loading price" />;
  }

  const unit = viatorPriceUnitLabel(pricingPackageType ?? (resolved ? result.unit : null));
  return <div className="tour-price">
    <div>From {product.priceBeforeDiscount && <del>{money(product.priceBeforeDiscount, product.currency)} </del>}
      <strong>{money(product.price, product.currency)}</strong>{unit && <> <span className="tour-price-unit">{unit}</span></>}
    </div>
    {!unit && <small>Pricing unit unavailable</small>}
  </div>;
}
