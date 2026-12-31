import { GuidePhotoTip } from "./GuidePhotoTips";
import Link from "next/link";
import type { PortIntentGuide } from "@/lib/port-intent-guides";
import { IntentViatorCards } from "./IntentViatorCards";
import { LocalPhotoImage } from "@/components/LocalPhotoImage";
import { PlanningArticlePhoto } from "@/components/PlanningArticlePhoto";
import { PortScenicPhoto } from "./PortScenicPhoto";
import { TokyoTransferChecklist } from "./TokyoTransferChecklist";
import { TravelIcon, YokohamaRouteMap } from "./YokohamaRouteMap";
import styles from "./TokyoYokohamaTransferArticle.module.css";

const accessUrl = "https://osanbashi.jp/en/access/";
const terminalUrl = "https://www.city.yokohama.lg.jp/lang/overseas/port/cruise/terminal_info.html";
const nearbyGuide = "/ports/yokohama-tokyo/things-to-do-near-yokohama-cruise-terminal";
const transferFallbackUrl = "https://www.viator.com/tours/Tokyo/Private-Transfer-from-Tokyo-city-hotels-to-Yokohama-Cruise-Port/d334-320728P219?mcid=42383&pid=P00311056&campaign=pdg-tokyo-to-yokohama-cruise-terminal&medium=api&api_version=2.0";

const origins = [
  { name: "Shinagawa", route: "JR Tokaido or Yokosuka Line", minutes: 20, end: "Yokohama", detail: "Change to a local Minatomirai Line train for your pier." },
  { name: "Shinjuku", route: "JR Shonan-Shinjuku Line", minutes: 30, end: "Yokohama", detail: "Take a southbound train that stops at Yokohama, then change to the Minatomirai Line." },
  { name: "Shibuya", route: "Tokyu Toyoko through service", minutes: 40, end: "Nihon-odori", detail: "Time shown is for Osanbashi’s station. On a through train you can stay aboard at Yokohama. Check that it stops at your station." },
];

export function TokyoYokohamaTransferArticle({ guide, hub }: { guide: PortIntentGuide; hub: string }) {
  return <div className={styles.guide} data-transfer-guide="tokyo-to-yokohama-embarkation">
    <section className={styles.answer} aria-labelledby="tokyo-transfer-answer">
      <h2 id="tokyo-transfer-answer">{guide.quickAnswerHeading}</h2>
      <p>{guide.quickAnswer}</p>
      <YokohamaRouteMap directions="Take a local train toward Motomachi-Chukagai. Get off at the stop for your pier." />
      <p className={styles.sourceNote}>Selected stops only. Times are approximate and exclude waiting and transfers. <a href="https://www.mm21railway.co.jp/global/english/info/pdf/map.pdf" target="_blank" rel="noopener noreferrer">Rail map</a> · <a href="https://www.city.yokohama.lg.jp/kanko-bunka/minato/kyakusen/terminal.html" target="_blank" rel="noopener noreferrer">Pier exits</a> · <a href={accessUrl} target="_blank" rel="noopener noreferrer">Train times</a></p>
      <div className={styles.quickLinks}>
        <a href="#tokyo-starting-station"><TravelIcon name="train" />Other Tokyo stations</a>
        <a href="#hotel-to-port-transfers"><TravelIcon name="taxi" />Compare hotel-to-port transfers</a>
        <a href="#tokyo-transfer-checklist"><TravelIcon name="check" />Free embarkation checklist</a>
      </div>
      <p className={styles.scope}>Ending your cruise here? See <Link href="/ports/yokohama-tokyo/yokohama-cruise-port-to-tokyo">Yokohama cruise port to Tokyo hotels</Link>. Already arriving by ship for a shore visit? See the <Link href={nearbyGuide}>near-terminal Yokohama walking guide</Link>. For Haneda or Narita departures, use an airport route instead.</p>
    </section>

    <GuidePhotoTip id="shinko-sign" />

    <aside className={styles.daikoku} aria-labelledby="daikoku-arrival">
      <TravelIcon name="taxi" />
      <div><h2 id="daikoku-arrival">Daikoku Pier has a restricted entrance</h2>
      <p>Bring boarding documentation, such as an e-ticket, and arrive after the specified time. Only passengers may enter. Confirm your berth and any cruise transfer with your operator.</p>
      <p>Another option is a taxi from JR Shin-Koyasu, about 15 minutes in normal traffic. <a href={terminalUrl} target="_blank" rel="noopener noreferrer">Taxi options</a> · <a href="https://osanbashi.jp/en/other/" target="_blank" rel="noopener noreferrer">Entry rules</a></p></div>
    </aside>

    <section aria-labelledby="tokyo-starting-station">
      <h2 id="tokyo-starting-station">Starting from another Tokyo station?</h2>
      <p>Use the station closest to your hotel. Each time below covers just the rail segment shown.</p>
      <ul className={styles.routes} role="list">{origins.map(origin => <li key={origin.name}>
        <h3>{origin.name}</h3>
        <div className={styles.route}><strong>About {origin.minutes} min</strong><span>{origin.route}</span></div>
        <strong>{origin.end}</strong>
        <p>{origin.detail}</p>
      </li>)}</ul>
      <p className={styles.sourceNote}>Yokohama to Nihon-odori takes about 6 minutes by train. Allow extra time to switch platforms with bags. <a href={accessUrl} target="_blank" rel="noopener noreferrer">Osanbashi routes</a> · <a href="https://www.mm21railway.co.jp/global/english/info/" target="_blank" rel="noopener noreferrer">Minatomirai Railway</a></p>
    </section>

    <section aria-labelledby="luggage-transport-choice">
      <h2 id="luggage-transport-choice">How much luggage are you taking?</h2>
      <div className={styles.luggage}>
        <dl className={styles.choices}>
          <div><dt><TravelIcon name="walk" />Train and walk</dt><dd>For Osanbashi or Shinko, choose this if everyone can manage their bags through stations and outdoors.</dd></div>
          <div><dt><TravelIcon name="train" />Train and taxi</dt><dd>Skip the final walk or reach Daikoku. Check the pickup point and how many bags will fit in the taxi.</dd></div>
          <div><dt><TravelIcon name="bag" />Car from your hotel</dt><dd>For heavy bags or limited mobility, confirm door-to-pier pickup, vehicle access and room for every passenger and bag.</dd></div>
        </dl>
        {guide.image && <figure className={styles.approach} data-photo-source="Wikimedia Commons">
          <LocalPhotoImage src={guide.image.src} alt={guide.image.alt} width={guide.image.width} height={guide.image.height} sizes="(max-width: 510px) calc(100vw - 30px), (max-width: 760px) 480px, (max-width: 1024px) calc(43vw - 21px), 420px" />
          <figcaption><span>Pedestrian ramp at Osanbashi</span><Link href={guide.image.creditHref ?? guide.image.sourceUrl}>{guide.image.author}</Link></figcaption>
        </figure>}
      </div>
      <p className={styles.sourceNote}>Minatomirai stations have elevators, but the accessible exit may be different. Check the <a href="https://www.mm21railway.co.jp/global/english/station/nihonodori/stationmap.html" target="_blank" rel="noopener noreferrer">Nihon-odori station map</a> for Osanbashi.</p>
    </section>

    <div id="hotel-to-port-transfers" className={styles.transferOptions}>
      <IntentViatorCards
        portSlug={guide.sourcePortSlug}
        topic={guide.topic}
        portName="Tokyo to Yokohama"
        heading={guide.viator.heading}
        intro="For Tokyo city-hotel pickup to your Yokohama embarkation terminal. Confirm Osanbashi, Shinko or Daikoku by name, the pickup time and the vehicle for everyone and every suitcase. Airport pickup, the reverse journey and a shore tour are different bookings."
        bookingNote="Check the selected option's per-person or per-group unit and full party total, passenger and suitcase limits, tolls, waiting time, child seats, accessibility and cancellation terms. A displayed journey duration is not a guaranteed arrival time."
        fallback={{
          href: transferFallbackUrl,
          title: "Private transfer from Tokyo hotels to Yokohama Cruise Port",
          description: "A Tokyo city-hotel pickup for a one-way Yokohama cruise-port drop-off. Confirm the named terminal, pickup time, vehicle, every passenger and every bag before booking.",
          label: "Check the Tokyo-to-Yokohama transfer on Viator",
          productCode: "320728P219",
          placement: "tokyo-hotel-port-transfers",
        }} />
    </div>

    <section aria-labelledby="transfer-costs">
      <h2 id="transfer-costs">Compare the full fare before choosing</h2>
      <ul className={styles.fares}>
        <li><strong>Rail</strong><span>Check the fare to your final station, including the Minatomirai Line. <a href="https://www.mm21railway.co.jp/global/english/info/ticket.html" target="_blank" rel="noopener noreferrer">Suica, PASMO and paper tickets</a> can have different fares.</span></li>
        <li><strong>Rail plus taxi</strong><span>Add the taxi quote to the rail fare for everyone. Include a second car if your group needs one.</span></li>
        <li><strong>Hotel transfer</strong><span>Ask for the whole-party total including tolls, waiting, luggage and child seats. Check cancellation terms if your berth changes.</span></li>
      </ul>
    </section>

    <section aria-labelledby="embarkation-arrival-window">
      <h2 id="embarkation-arrival-window">Work backward from your check-in window</h2>
      <ol className={styles.arrivalPlan}>
        <li><strong>Find your check-in deadline</strong>Use the arrival window in your cruise documents. The ship departs later.</li>
        <li><strong>Allow for the final connection</strong>Include the walk or taxi, entry checks and time to handle bags.</li>
        <li><strong>Set your hotel departure time</strong>Include checkout, station access, train changes and room for delays.</li>
      </ol>
      <p>Save the cruise line’s contact and pickup details offline. If a delay threatens check-in, contact the cruise line promptly.</p>
    </section>

    <TokyoTransferChecklist />

    <section className={styles.faq} aria-labelledby="tokyo-transfer-faq"><h2 id="tokyo-transfer-faq">Before you leave Tokyo</h2>{guide.faqs?.map(faq => <details key={faq.question}><summary>{faq.question}</summary><p>{faq.answer}</p></details>)}</section>

    <section className={styles.sources} aria-labelledby="tokyo-transfer-sources"><h2 id="tokyo-transfer-sources">Route sources and checks</h2><p>Route information checked against terminal, city and railway guidance in December 2026. Recheck your travel date and cruise documents for service changes, terminal assignments and check-in instructions.</p><ul>{guide.sources.map(source => <li key={source.url}><a href={source.url} target="_blank" rel="noopener noreferrer">{source.label}</a><span>{source.note}</span></li>)}</ul></section>

    <section className={styles.related} aria-labelledby="tokyo-transfer-related"><h2 id="tokyo-transfer-related">Related Yokohama guides</h2><div>
      <Link href={hub}><PortScenicPhoto slug="yokohama-tokyo" name="Yokohama (Tokyo)" country="Japan" /><div><h3>Yokohama (Tokyo) Cruise Port Guide</h3><p>Explore the wider port, local transport and shore-day choices.</p></div></Link>
      <Link href={nearbyGuide}><PlanningArticlePhoto path={nearbyGuide} /><div><h3>Things to do near Yokohama Cruise Terminal</h3><p>Plan nearby sights and dining when your luggage and boarding arrangements allow.</p></div></Link>
    </div></section>
  </div>;
}
