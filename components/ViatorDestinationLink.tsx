"use client";

import { useEffect, useState } from "react";
import { loadViatorProducts } from "@/lib/viator-client";
import { portPath } from "@/lib/seo";

export function ViatorDestinationLink({ portSlug, portName, className }: { portSlug: string; portName: string; className: string }) {
  const [link, setLink] = useState<{ slug: string; url: string } | null>(null);
  const url = link?.slug === portSlug ? link.url : "";
  useEffect(() => {
    let active = true;
    loadViatorProducts(portSlug)
      .then(payload => { if (active) setLink({ slug: portSlug, url: payload.destinationUrl }); })
      .catch(() => undefined);
    return () => { active = false; };
  }, [portSlug]);
  if (!url) return <a className={className} href={`${portPath(portSlug)}#top-things`}>See matched {portName} tours in the port guide <span aria-hidden="true">→</span></a>;
  return <a className={className} href={url} data-affiliate-placement={`directory-${portSlug}`} target="_blank" rel="sponsored nofollow noopener">Check live {portName} options on Viator <span aria-hidden="true">↗</span></a>;
}
