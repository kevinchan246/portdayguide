import Link from "next/link";
import type { PortIntentGuide } from "@/lib/port-intent-guides";
import { PARTNER_ID } from "@/lib/viator-links.mjs";
import { IntentViatorCards } from "./IntentViatorCards";
import { TravelIcon } from "./YokohamaRouteMap";
import { PickupWindow } from "./PickupWindow";
import shared from "./TokyoYokohamaTransferArticle.module.css";
import styles from "./YokohamaArrivalArticle.module.css";

const listing = "https://www.viator.com/tours/Yokohama/Yokohama-Private-Departure-Transfer-from-Yokohama-Port-or-Hotels-to-Tokyo-Hotels/d25747-60559P97";
const piers = [
  { name: "Osanbashi", local: "大さん橋", mode: "walk", minutes: "5–7", station: "Nihon-odori", code: "05" },
  { name: "Shinko", local: "新港ふ頭", mode: "walk", minutes: "10", station: "Bashamichi", code: "04" },
  { name: "Daikoku", local: "大黒ふ頭", mode: "taxi", minutes: "15", station: "Motomachi-Chukagai", code: "06" },
] as const;

function PierConnections() {
  return <section className={styles.piers} aria-labelledby="arrival-pier">
    <h3 id="arrival-pier"><span>1</span> Find your first station</h3>
    <ul role="list">
      {piers.map(pier => <li key={pier.code}>
        <div className={styles.pierName}>{pier.name}<small lang="ja">{pier.local}</small></div>
        <div className={styles.leg} data-mode={pier.mode}>
          <span><TravelIcon name={pier.mode} />{pier.mode === "taxi" ? "Taxi" : "Walk"}</span>
          <svg aria-hidden="true" viewBox="0 0 100 10" preserveAspectRatio="none">
            <path d="M1 5H96" stroke="currentColor" strokeWidth="2" strokeDasharray="3 4" />
            <path d="M91 0l9 5-9 5Z" fill="currentColor" />
          </svg>
          <span>~{pier.minutes} min</span>
        </div>
        <div className={styles.station}><span className={styles.code}>MM{pier.code}</span>{pier.station}</div>
      </li>)}
    </ul>
    <p><b>Daikoku has restricted access.</b> Confirm a taxi or ship shuttle and the meeting point in advance.</p>
  </section>;
}

function TrainConnections() {
  return <section className={styles.trains} aria-labelledby="hotel-station">
    <h3 id="hotel-station"><span>2</span> Choose your Tokyo stop</h3>
    <div className={styles.inbound}><TravelIcon name="train" /> Minatomirai Line</div>
    <div className={styles.hub}><span className={styles.code}>MM01</span> Yokohama</div>
    <div className={styles.fork}>
      <svg aria-hidden="true" viewBox="0 0 400 48" preserveAspectRatio="none" fill="none" strokeWidth="4">
        <path d="M200 0v7q0 10-10 10h-80q-10 0-10 10v21" stroke="var(--rail)" vectorEffect="non-scaling-stroke" />
        <path d="M200 0v7q0 10 10 10h80q10 0 10 10v21" stroke="var(--jr)" vectorEffect="non-scaling-stroke" />
      </svg>
      <div><strong>Shibuya</strong><b>Stay on board</b><span>Tokyu Toyoko<br />through train</span></div>
      <div><strong>Tokyo Station</strong><b>Change to JR</b><span>Tokaido or<br />Yokosuka Line</span></div>
    </div>
    <p>For Shibuya, check that your train continues beyond Yokohama to Shibuya.</p>
  </section>;
}

export function YokohamaArrivalArticle({ guide, hub }: { guide: PortIntentGuide; hub: string }) {
  const params = new URLSearchParams({ mcid: "42383", pid: PARTNER_ID, campaign: guide.viator.campaign, medium: "api", api_version: "2.0" });
  return <div className={`${shared.guide} ${styles.guide}`} data-transfer-guide="yokohama-to-tokyo-hotel">
    <section aria-labelledby="getting-to-tokyo">
      <div className={styles.heading}>
        <h2 id="getting-to-tokyo">From your ship to Tokyo</h2>
        <a href="#pickup-window"><TravelIcon name="taxi" />Check pickup times ↓</a>
      </div>
      <div className={styles.routes}>
        <PierConnections />
        <TrainConnections />
      </div>
      <details className={styles.extra}>
        <summary>Travel times, luggage and other routes</summary>
        <ul>
          <li>Allow about 40 minutes from Osanbashi or Shinko to Tokyo Station by public transport. Add time for customs, bags and the walk to your hotel.</li>
          <li>From Shinko (Hammerhead), JR Sakuragicho is also about 15 minutes away on foot.</li>
          <li>Check your hotel’s nearest station, exit and elevators. With heavy bags, compare everyone’s fares plus a taxi with a direct hotel ride.</li>
        </ul>
      </details>
    </section>

    <PickupWindow />

    <div className={styles.booking} id="port-to-hotel-transfer">
      <IntentViatorCards portSlug={guide.sourcePortSlug} topic={guide.topic} version={guide.modified}
        portName="Yokohama to Tokyo" heading={guide.viator.heading} intro={guide.viator.copy}
        bookingNote="Extra bags may cost more. This vehicle is not wheelchair accessible. Check the group total and cancellation deadline. We may earn a commission if you book."
        fallback={{
          href: listing + "?" + params.toString(), productCode: "60559P97", placement: "yokohama-port-hotel-transfers",
          title: "Yokohama cruise pickup to a Tokyo hotel",
          description: "Confirm your pier, hotel and luggage capacity.",
          label: "Check pickup terms on Viator",
        }} />
    </div>

    <details className={styles.extra}>
      <summary id="driver-message">Message to send your driver</summary>
      <p>“We arrive on [ship] at [pier] on [date] with [people] and [bags]. Can you take us to [hotel, address, phone]? Please confirm the meeting point, pickup time, total fare and what happens if customs delays us by an hour.”</p>
      <p>Ask ahead about child seats, mobility aids or step-free boarding.</p>
    </details>
    <details className={styles.extra}>
      <summary id="arrival-sources">Route sources and transfer terms</summary>
      <ul>{guide.sources.map(source => <li key={source.url}><a href={source.url} target="_blank" rel="noopener noreferrer">{source.label}</a> · {source.note}</li>)}</ul>
      <p>Pickup terms checked December 29, 2026 on Cherry Tomato’s Viator listing 60559P97. Check your sailing and booking for changes.</p>
    </details>
    <div className={styles.related}>
      <Link href={hub + "/tokyo-to-yokohama-cruise-terminal"}>Tokyo to Yokohama for embarkation</Link>
      <Link href={hub}>Yokohama port guide</Link>
    </div>
  </div>;
}
