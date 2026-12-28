"use client";

import { useState } from "react";
import { viatorPriceUnitLabel, type ViatorProductCard, type ViatorPricingPackageType } from "@/lib/viator";

function money(value: number, currency: string) {
  return new Intl.NumberFormat("en-US", {
    style: "currency", currency, maximumFractionDigits: value % 1 ? 2 : 0,
  }).format(value);
}

export function ViatorPrice({ product }: { product: ViatorProductCard }) {
  const [result, setResult] = useState<ViatorPricingPackageType | "pending" | "unknown" | null>(null);
  const unit = viatorPriceUnitLabel(product.pricingPackageType ?? (result === "UNIT" || result === "PER_PERSON" ? result : null));
  const selection = product.unitSelection;
  async function checkUnit() {
    if (!selection || result) return;
    setResult("pending");
    try {
      const response = await fetch("/api/viator/products?selection=" + encodeURIComponent(selection), {
        signal: AbortSignal.timeout(7500),
      });
      if (!response.ok) throw new Error("Unit unavailable");
      const detail = await response.json();
      const type = detail.pricingPackageType;
      setResult(detail.productCode === product.productCode && (type === "UNIT" || type === "PER_PERSON") ? type : "unknown");
    } catch {
      setResult("unknown");
    }
  }

  return <div className="tour-price" aria-live="polite">
    <div>From {product.priceBeforeDiscount && <del>{money(product.priceBeforeDiscount, product.currency)} </del>}
      <strong>{money(product.price, product.currency)}</strong> {unit}
    </div>
    {!unit && (selection && result !== "unknown"
      ? <button type="button" disabled={result === "pending"} onClick={checkUnit}
          aria-label={`Per person or group? Check pricing for ${product.title}`}>
          {result === "pending" ? "Checking…" : "Per person or group?"}
        </button>
      : <small>Confirm per-person or group pricing on Viator.</small>)}
  </div>;
}
