"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { loadViatorProducts } from "@/lib/viator-client";
import type { ViatorProductsPayload } from "@/lib/viator";

type Excursions = { slug: string; data: ViatorProductsPayload | null; failed: boolean };
const PortOffers = createContext<Excursions | null>(null);

// One result drives the full cards and all timeline thumbnails on the page.
export function PortExcursions({ slug, children }: { slug: string; children: ReactNode }) {
  const [state, setState] = useState<Excursions>({ slug, data: null, failed: false });
  useEffect(() => {
    let active = true;
    loadViatorProducts(slug).then(data => {
      if (active) setState({ slug, data, failed: false });
    }).catch(() => {
      if (active) setState({ slug, data: null, failed: true });
    });
    return () => { active = false; };
  }, [slug]);
  return <PortOffers.Provider value={state}>{children}</PortOffers.Provider>;
}

export function usePortExcursions(slug: string) {
  const state = useContext(PortOffers);
  return state?.slug === slug ? state : { data: null, failed: false };
}
