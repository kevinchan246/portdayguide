"use client";

import { AffiliateNotice } from "@/components/AffiliateNotice";
import { useMemo } from "react";
import { usePortExcursions } from "./PortExcursions";
import { ViatorPrice } from "./ViatorPrice";
import { osakaExcursionTiming, osakaIndependentPlans } from "@/lib/osaka-planning";
import osakaStyles from "./OsakaPlanning.module.css";

type EditorialPick = {
  name: string;
  note: string;
};

function normalize(value: string) {
  return value.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, " ").trim();
}

export function TopThingsExcursions({ portSlug, portName, items }: { portSlug: string; portName: string; items: EditorialPick[] }) {
  const { data, failed } = usePortExcursions(portSlug);
  const isOsaka = portSlug === "osaka";

  const recommendationMap = useMemo(() => new Map((data?.recommendations || []).map((recommendation) => [normalize(recommendation.highlight), recommendation])), [data]);

  const hasOffers = items.some(item => recommendationMap.get(normalize(item.name))?.product);
  return <>
    {isOsaka && <aside className={osakaStyles.intro} aria-labelledby="osaka-booking-window">
      <h3 id="osaka-booking-window">Match the activity to your actual time ashore</h3>
      <p>Our 8-hour example allows <strong>3h 40m for activities</strong>: 8 hours minus two 55-minute city-transfer allowances and a 150-minute ship-side margin. The 6-hour version leaves <strong>1h 40m</strong>. These are planning allowances, not measured journey times; check-in, queues and a different meeting point can reduce them.</p>
      <p>A 5–7-hour tour does not fit that 8-hour city example. Choose one shorter city experience, or use a longer call with a separately confirmed return plan. Kyoto needs its own round-trip plan.</p>
      <p><strong>Start at the right berth:</strong> the routes below start at Osakako station for Tempozan. Japan&apos;s official port guide lists Osakako on the Chuo Line as the nearby station. Confirm your terminal exit and walking route with the ship; another berth may need different first-mile transport.</p>
      <div className={osakaStyles.sources}><a href="https://www.mlit.go.jp/kankocho/cruise/detail/029/index.html" target="_blank" rel="noopener noreferrer">Official Osaka port access ↗</a><a href="https://subway.osakametro.co.jp/en/guide/routemap.php" target="_blank" rel="noopener noreferrer">Osaka Metro route map ↗</a><a href="https://subway.osakametro.co.jp/en/station_guide/C/c11/index.php" target="_blank" rel="noopener noreferrer">Osakako station and access ↗</a></div>
    </aside>}
    {hasOffers && <AffiliateNotice />}
    <div className="activity-excursion-grid">
      {items.map(item => {
        const match = recommendationMap.get(normalize(item.name));
        const product = match?.product;
        const independent = isOsaka ? osakaIndependentPlans[item.name] : undefined;
        const timing = isOsaka && product ? osakaExcursionTiming(item.name, product.duration) : undefined;
        return <article className="activity-excursion-card" data-activity-excursion-card key={item.name}>
          <div className="activity-editorial">
            <h3>{item.name}</h3>
            <p>{item.note}</p>
            {independent && <>
              <details className={osakaStyles.route}><summary>{item.name === "Kyoto" ? "Plan the complete Kyoto round trip" : `How to reach ${item.name} from Tempozan`}</summary><p>{independent.note}</p><p>{independent.route}</p></details>
              <a href={independent.href} target="_blank" rel="noopener noreferrer">{independent.linkLabel} <span aria-hidden="true">↗</span></a>
            </>}
          </div>

          {!data && !failed && <div className="activity-match-skeleton" aria-label={`Loading matched Viator excursion for ${item.name}`}><span /><div><i /><i /><i /></div></div>}

          {product && <div className="activity-live-match" data-live-excursion-match data-affiliate-placement="activity-match" data-affiliate-product={product.productCode}>
            <div className="activity-match-image">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={product.imageUrl} alt={product.imageAlt} loading="lazy" />
              {timing && <span>{timing.label}</span>}
            </div>
            <div className="activity-match-copy">
              {timing && <small>Check the {item.name} meeting point</small>}
              <a className="pdg-full-link" href={product.productUrl} target="_blank" rel="sponsored nofollow noopener" aria-label={product.title + ", opens on Viator"}><h4>{product.title}</h4></a>
              <div className="activity-match-facts">
                <span>◷ {product.duration}</span>
                {product.freeCancellation && <span className="free-cancel">✓ Free cancellation</span>}
                {product.rating !== null ? <span><b>{product.rating.toFixed(1)} ★</b> ({product.reviewCount.toLocaleString()})</span> : <span>New on Viator</span>}
              </div>
              {timing && <p className={osakaStyles.qualification} data-status={timing.status}>{timing.note}</p>}
              <div className="activity-match-action"><ViatorPrice key={product.productCode} product={product} /></div>
            </div>
          </div>}

        </article>;
      })}
    </div>

    {data?.destinationUrl && <div className="combined-excursion-footer"><details className="guide-note">
      <summary>Booking checklist</summary>
      <p>Before booking, check the meeting point, duration, accessibility, cancellation terms and return time.</p>
    </details><div className="pdg-directory">{!hasOffers && <AffiliateNotice />}<a href={data.destinationUrl} data-affiliate-placement="activity-directory" target="_blank" rel="sponsored nofollow noopener">View more {portName} shore excursions on Viator ↗</a></div></div>}
  </>;
}
