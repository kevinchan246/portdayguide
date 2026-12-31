"use client";

import { useEffect, useMemo, useState } from "react";
import { loadViatorProducts } from "@/lib/viator-client";
import type { ViatorProductsPayload } from "@/lib/viator";

export function PortTravelerPulse({ portSlug, portName }: { portSlug: string; portName: string }) {
  const [data, setData] = useState<ViatorProductsPayload | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    loadViatorProducts(portSlug)
      .then(setData)
      .catch(() => setFailed(true));
  }, [portSlug]);

  const pulse = useMemo(() => {
    const reviewed = (data?.products || []).slice(0, 4).filter((product) => product.rating !== null && product.reviewCount > 0);
    const reviewCount = reviewed.reduce((sum, product) => sum + product.reviewCount, 0);
    if (!reviewed.length || !reviewCount) return null;
    const weightedRating = reviewed.reduce((sum, product) => sum + (product.rating || 0) * product.reviewCount, 0) / reviewCount;
    return { weightedRating, reviewCount, count: reviewed.length };
  }, [data]);

  if (!data && !failed) return <span role="status" className="sr-only">Loading current review data for shortlisted {portName} tours</span>;
  if (failed || !pulse) return null;
  return <p className="review-sample">
    <strong>{pulse.weightedRating.toFixed(1)}/5</strong> from {pulse.reviewCount.toLocaleString()} Viator reviews
    {" "}across {pulse.count} {portName} {pulse.count === 1 ? "tour" : "tours"}.
  </p>;
}
