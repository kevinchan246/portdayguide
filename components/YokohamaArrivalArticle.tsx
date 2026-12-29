import Link from "next/link";
import type { PortIntentGuide } from "@/lib/port-intent-guides";
import { PARTNER_ID } from "@/lib/viator-links.mjs";
import { IntentViatorCards } from "./IntentViatorCards";
import { TravelIcon } from "./YokohamaRouteMap";
import styles from "./TokyoYokohamaTransferArticle.module.css";

const listing = "https://www.viator.com/tours/Yokohama/Yokohama-Private-Departure-Transfer-from-Yokohama-Port-or-Hotels-to-Tokyo-Hotels/d25747-60559P97";

export function YokohamaArrivalArticle({ guide, hub }: { guide: PortIntentGuide; hub: string }) {
  const params = new URLSearchParams({ mcid: "42383", pid: PARTNER_ID, campaign: guide.viator.campaign, medium: "api", api_version: "2.0" });
  return <div className={styles.guide} data-transfer-guide="yokohama-to-tokyo-hotel">
    <section className={styles.answer} aria-labelledby="getting-to-tokyo">
      <h2 id="getting-to-tokyo">{guide.quickAnswerHeading}</h2>
      <p>{guide.quickAnswer}</p>
      <nav className={styles.quickLinks} aria-label="Choose your connection">
        <a href="#arrival-pier"><TravelIcon name="train" />Find your station</a>
        <a href="#pickup-window"><TravelIcon name="taxi" />Check pickup timing</a>
        <a href="#driver-message"><TravelIcon name="check" />Message for your driver</a>
      </nav>
    </section>

    <section aria-labelledby="arrival-pier">
      <h2 id="arrival-pier">Where does your ship dock?</h2>
      <p>Check the terminal on your final disembarkation notice. Save the name on your phone so you can show it to a driver or station attendant.</p>
      <ul className={styles.fares}>
        <li><strong>Osanbashi<br />大さん橋</strong><span>Walk to <b>Nihon-odori</b> on the Minatomirai Line. The city estimates about five minutes on foot. Give yourself longer from baggage claim, especially if you need an elevator.</span></li>
        <li><strong>Shinko<br />新港ふ頭</strong><span>From Yokohama Hammerhead, <b>Bashamichi</b> is about a ten-minute walk for the Minatomirai Line. If a JR route works better for your hotel, compare the roughly 15-minute walk to <b>Sakuragicho</b>.</span></li>
        <li><strong>Daikoku<br />大黒ふ頭</strong><span>Follow the ship’s instructions for a shuttle, taxi or authorized pickup. Access is controlled. Ask the operator where the vehicle can meet you and which station a shuttle serves before planning a train connection.</span></li>
      </ul>
    </section>

    <section aria-labelledby="hotel-station">
      <h2 id="hotel-station">Choose the train by your hotel’s nearest station</h2>
      <p>Look up the hotel’s recommended station <em>and exit</em>. A route that saves five minutes on the train can leave you carrying bags across a large station.</p>
      <ul className={styles.fares}>
        <li><strong>Shibuya</strong><span>At Nihon-odori or Bashamichi, check the departure board for a train continuing to Shibuya via the Tokyu Toyoko Line. Stay seated at Yokohama on a through service.</span></li>
        <li><strong>Tokyo Station</strong><span>Get off at Yokohama and follow signs for JR. Check the Tokaido Line (Ueno-Tokyo Line) or Yokosuka Line for a train stopping at Tokyo. For a hotel on the opposite side of the station, check the walk from the platform before committing.</span></li>
        <li><strong>Far from rail</strong><span>Price a taxi for the last leg plus train fares for everyone. Compare that total with a single vehicle from the pier, including baggage, tolls and waiting. Ask whether the hotel will hold your bags before check-in.</span></li>
      </ul>
      <p className={styles.sourceNote}>Yokohama City gives roughly 40 minutes by bus or train between Osanbashi and Tokyo Station. Budget separately for leaving the ship, collecting bags and reaching your hotel.</p>
    </section>

    <aside className={styles.daikoku} aria-labelledby="pickup-window">
      <TravelIcon name="taxi" />
      <div><h2 id="pickup-window">If the ship docks at 7 am, can you meet a driver at 9?</h2>
        <p>The transfer below lists pickup two to three hours after arrival. For a 7 am arrival, that means 9–10 am. Princess advises its guests that clearing the ship and customs can take up to four hours. In that example you could reach the exit at 11 am, an hour after the pickup window.</p>
        <p>Your cruise line and departure group set your actual timing. Ask when paid waiting begins and how to contact the driver if clearance runs late. If the operator can’t accommodate a delay, keep a flexible rail or taxi plan.</p>
      </div>
    </aside>

    <div className={styles.transferOptions} id="port-to-hotel-transfer">
      <IntentViatorCards portSlug={guide.sourcePortSlug} topic={guide.topic} version={guide.modified}
        portName="Yokohama to Tokyo" heading={guide.viator.heading} intro={guide.viator.copy}
        bookingNote="The listing flags extra baggage charges and says the vehicle is not wheelchair accessible. Check the full party price, waiting allowance and cancellation deadline for your date. PortdayGuide may earn a commission if you book through this link."
        fallback={{
          href: listing + "?" + params.toString(), productCode: "60559P97", placement: "yokohama-port-hotel-transfers",
          title: "Yokohama cruise pickup to a Tokyo hotel",
          description: "Check the departure from Yokohama Port, your named pier and the accepted Tokyo hotel address.",
          label: "Check pickup terms on Viator",
        }} />
    </div>

    <section aria-labelledby="driver-message">
      <h2 id="driver-message">A message to send before booking</h2>
      <p>“We arrive on [ship] at [pier] on [date]. Our group of [number] has [number and sizes of bags]. Can you pick us up at this pier and take us to [hotel, address and phone]? Please send the exact meeting point, pickup time, included wait and total fare. If we clear customs an hour late, who do we call and what would it cost?”</p>
      <p>If you need a child seat, space for a mobility aid or step-free boarding, ask for written confirmation of the specific vehicle before paying.</p>
    </section>

    <section className={styles.sources} aria-labelledby="arrival-sources">
      <h2 id="arrival-sources">Check your route for the day you arrive</h2>
      <ul>{guide.sources.map(source => <li key={source.url}><a href={source.url} target="_blank" rel="noopener noreferrer">{source.label}</a><span>{source.note}</span></li>)}</ul>
      <p>Transfer terms checked on December 29, 2026 against Cherry Tomato’s Viator listing 60559P97. Confirm the terms shown for your booking.</p>
      <p>Going the other way? See <Link href={hub + "/tokyo-to-yokohama-cruise-terminal"}>Tokyo to Yokohama for embarkation</Link>. For a day ashore, start with the <Link href={hub}>Yokohama port guide</Link>.</p>
    </section>
  </div>;
}
