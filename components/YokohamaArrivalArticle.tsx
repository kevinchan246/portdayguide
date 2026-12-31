import { StoryPhoto } from "./StoryPhoto";
import Link from "next/link";
import type { PortIntentGuide } from "@/lib/port-intent-guides";
import { PARTNER_ID } from "@/lib/viator-links.mjs";
import { IntentViatorCards } from "./IntentViatorCards";
import { TravelIcon } from "./YokohamaRouteMap";
import { LuggageDiagram, TokyoExitMap, YokohamaTransfer } from "./YokohamaArrivalDiagrams";
import { PickupWindow } from "./PickupWindow";
import { YokohamaTrainFares } from "./YokohamaTrainFares";
import shared from "./TokyoYokohamaTransferArticle.module.css";
import styles from "./YokohamaArrivalArticle.module.css";

const listing = "https://www.viator.com/tours/Yokohama/Yokohama-Private-Departure-Transfer-from-Yokohama-Port-or-Hotels-to-Tokyo-Hotels/d25747-60559P97";
const piers = [
  { name: "Osanbashi", local: "大さん橋", mode: "walk", minutes: "5–7", station: "Nihon-odori", code: "05", map: "nihonodori" },
  { name: "Shinko", local: "新港ふ頭", mode: "walk", minutes: "10", station: "Bashamichi", code: "04", map: "basyamichi" },
  { name: "Daikoku", local: "大黒ふ頭", mode: "taxi", minutes: "15", station: "Motomachi-Chukagai", code: "06", map: "motomachi" },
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
        <div className={styles.station}><span className={styles.code}>MM{pier.code}</span>
          <a href={"https://www.mm21railway.co.jp/global/english/station/" + pier.map + "/stationmap.html"}
            aria-label={pier.station + " station map"} target="_blank" rel="noopener noreferrer">{pier.station}</a>
        </div>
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
    <p>For Shibuya, check the stops on the platform display. The train may show a final destination beyond Shibuya.</p>
  </section>;
}

function TrainCosts() {
  return <section aria-labelledby="train-fares" className={styles.costs}>
    <h2 id="train-fares">How much is the train?</h2>
    <div className={styles.comparison}>
      <YokohamaTrainFares />
      <div className={styles.bags}>
        <h3>Train, taxi or hotel pickup?</h3>
        <dl>
          <div><dt><LuggageDiagram mode="train" />One rolling bag each</dt>
            <dd>Try a through train. For example, two adults from Osanbashi pay <b>¥1,066 together</b> to Shibuya with no change at Yokohama.</dd></div>
          <div><dt><LuggageDiagram mode="taxi" />A long walk at the Tokyo end</dt>
            <dd>Take the train, then a taxi. At Tokyo Station, check the hotel’s side before leaving the platform.</dd></div>
          <div><dt><LuggageDiagram mode="van" />More suitcases than free hands</dt>
            <dd>Price a direct pickup. Give the operator your largest bag dimensions and ask for the total with luggage and waiting fees.</dd></div>
        </dl>
      </div>
    </div>
    <p className={styles.tap}><strong>Using Suica or PASMO?</strong> Each rider needs their own card. For a JR transfer at Yokohama, tap out at the Minatomirai gates and back in at JR.</p>
  </section>;
}

function HotelArrival() {
  return <section className={styles.arrival} aria-labelledby="hotel-exit">
    <div className={styles.heading}>
      <h2 id="hotel-exit">Which side of Tokyo Station?</h2>
      <a href="https://www.jreast.co.jp/en/e/stations/e1039.html" target="_blank" rel="noopener noreferrer">Open JR station map</a>
    </div>
    <TokyoExitMap />
    <div className={styles.exitPhotos}>
      <StoryPhoto id="tokyo-marunouchi" />
      <StoryPhoto id="tokyo-yaesu" />
    </div>
    <p>Both sides have north, central and south exits. Save the full exit name from your hotel’s directions. “Central” alone could leave you across the station with your bags.</p>
    <p><strong>Staying near Shinjuku Station?</strong> At Yokohama, look for a northbound JR Shonan-Shinjuku Line train calling at Shinjuku. You can skip Tokyo Station.</p>
  </section>;
}

export function YokohamaArrivalArticle({ guide, hub }: { guide: PortIntentGuide; hub: string }) {
  const params = new URLSearchParams({ mcid: "42383", pid: PARTNER_ID, campaign: guide.viator.campaign, medium: "api", api_version: "2.0" });
  return <div className={`${shared.guide} ${styles.guide}`} data-transfer-guide="yokohama-to-tokyo-hotel">
    <section aria-labelledby="getting-to-tokyo">
      <div className={styles.heading}>
        <h2 id="getting-to-tokyo">From your ship to Tokyo</h2>
        <div className={styles.shortcuts}>
          <a href="#yokohama-transfer"><TravelIcon name="train" />Transfer</a>
          <a href="#train-fares">
            <svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"/><path d="M8 7l4 5 4-5m-4 5v5m-3-5h6m-6 3h6"/>
            </svg>Rail fares
          </a>
          <a href="#hotel-exit" aria-label="Tokyo Station exits">
            <svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2v2m0 5v3m0 5v5M4 4h14l3 2.5L18 9H4zm16 8H6l-3 2.5L6 17h14z"/>
            </svg>Exits
          </a>
          <a href="#pickup-window"><TravelIcon name="taxi" />Pickup</a>
        </div>
      </div>
      <p className={styles.start}>Check your cruise documents for the pier. Tap your first station for its entrance and elevator map.</p>
      <div className={styles.routes}>
        <PierConnections />
        <TrainConnections />
      </div>
      <div className={styles.times}>
        <p><b>To Shibuya</b> A daytime through express takes about 37 minutes from Nihon-odori or 35 from Bashamichi. Add the walk above and time for the next train.</p>
        <p><b>To Tokyo Station</b> The city estimates about 40 minutes from Osanbashi or Shinko and 50 from Daikoku by taxi and rail. Allow extra time for ship clearance and your hotel connection.</p>
      </div>
      <p className={styles.tip}><strong>At Osanbashi</strong>, look for entrances 3 or 4 at Nihon-odori. <strong>At Shinko (Hammerhead)</strong>, you can also walk about 15 minutes to JR Sakuragicho if your route starts on JR.</p>
    </section>

    <YokohamaTransfer />
    <TrainCosts />
    <HotelArrival />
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
