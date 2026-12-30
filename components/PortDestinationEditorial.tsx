import Link from "next/link";
import { ItineraryOffer } from "@/components/ItineraryOffer";
import { PortEditorialPhotos } from "./PortEditorialPhotos";
import { PortTravelerPulse } from "./PortTravelerPulse";
import styles from "./PortLocalEditorial.module.css";

type Destination = { slug: "cozumel" | "juneau" };

export function DestinationOverview({ slug }: Destination) {
  return <div className={`overview-copy ${styles.copy}`} data-destination-overview={slug}>
    {slug === "cozumel" ? <>
      <h2>Cozumel cruise port overview</h2>
      <p className="quick-answer"><strong>Quick answer:</strong> Walk to downtown San Miguel from Punta Langosta. From International Pier or Puerta Maya, plan a taxi or excursion pickup. Check your pier in the <Link href="/ports/cozumel/which-cruise-terminal">Cozumel terminal comparison</Link>.</p>
      <p>Save the exact terminal name with your booking. Check whether you’ll meet inside the terminal, outside the exit or at a separate marina.</p>
      <p>Pick Chankanaab for a park day or San Gervasio for Mayan ruins. Add Punta Sur only if the extra drive fits your call.</p>
      <details className="guide-note">
        <summary>Considering a mainland excursion?</summary>
        <p>Make the mainland your main outing. Check both ferry departures and your transfer back to the ship before booking.</p>
      </details>
    </> : <>
      <h2>Juneau cruise port overview</h2>
      <p className="quick-answer"><strong>Quick answer:</strong> Choose Mendenhall Glacier for a land-based landscape visit or whale watching for a scheduled boat experience. Combine them only when the complete pickup-to-return window fits your call. Keep downtown Juneau as a separate, flexible option if arrival or conditions change.</p>
      <p>A visitor-area trip to Mendenhall differs from a helicopter landing on the ice. For whale watching, check how much time you’ll spend on the boat after road transfers.</p>
      <h3>Before you book</h3>
      <ul><li>Which cruise dock or meeting point does the pickup serve?</li><li>Does the advertised duration include every road transfer and the return to your ship area?</li><li>What happens if the ship arrives late or the operator cancels for conditions?</li></ul>
      <p>Before booking a second activity, confirm your first tour’s return time. On a combined trip, check how long you’ll have at the glacier and whether admission is included.</p>
      <details className="guide-note">
        <summary>Comparing Alaska sailings?</summary>
        <p>Explore <Link href="/blog/alaska-cruise-ports">Alaska cruise ports and routes</Link> or compare flights and transfers for <Link href="/blog/alaska-one-way-vs-round-trip">one-way versus round-trip Alaska cruises</Link>.</p>
      </details>
    </>}
  </div>;
}

export function DestinationTransport({ slug }: Destination) {
  return <section id="transport" className={`section ${styles.copy}`} data-local-transport={slug === "cozumel" ? "pier-to-area" : "glacier-transfer"}>
    {slug === "cozumel" ? <>
      <h2>How to get around Cozumel cruise port</h2>
      <h3>Downtown San Miguel</h3>
      <p>From Punta Langosta, walk the waterfront and stop for a meal. From International Pier or Puerta Maya, arrange both rides before you leave.</p>
      <h3>Park or beach</h3>
      <p>For Chankanaab or a beach club, confirm the total taxi fare, currency, passenger count and whether the quoted amount includes a return. Photograph a posted fare board where available. Agree on a named pickup point rather than relying on finding the same driver later.</p>
      <PortEditorialPhotos slug={slug} photoSlug="chankanaab-park" />
      <h3>San Gervasio or Punta Sur</h3>
      <p>Ask whether the fare covers waiting time, extra stops and admission. For a guided excursion, verify the terminal meeting point and cancellation terms.</p>
      <p>Check the <Link href="/ports/cozumel/taxi-rates">Cozumel taxi guide</Link> and <a href="https://www.puertamayaport.com/">Puerta Maya’s port information</a>. Confirm the berth with your cruise line.</p>
      <h3>Traveler takeaways</h3><p>Name your exact pier for the ride back. For step-free access, confirm the vehicle, paths and boarding arrangements before paying.</p>
    </> : <>
      <h2>Getting to Mendenhall Glacier</h2>
      <p>Check whether your booking covers transport, admission and any extra activities.</p>
      <p><strong>Public bus is not a glacier shuttle.</strong> Capital Transit says its closest stop is 1.5 miles from the visitor center. The trip from downtown can take up to 1.5 hours each way, including the walk. Add time to reach the bus from your berth. Check the <a href="https://juneaucapitaltransit.org/how-to-ride-to-the-mendenhall-glacier-visitor-center-with-capital-transit/">official glacier transit directions</a> before choosing it for a short call.</p>
      <PortEditorialPhotos slug={slug} photoSlug="mendenhall-glacier" />
      <p>Confirm the shuttle’s return departure or arrange a taxi pickup in advance. For whale watching, check the boat departure location and whether road transfers are included in the booking.</p>
      <p>Check the <a href="https://www.fs.usda.gov/r10/tongass/offices/mendenhall-glacier-visitor-center">Forest Service</a> for current trail access and glacier conditions. The photo shows a historical view.</p>
      <h3>Traveler takeaways</h3><p>Choose a ride with a clear return pickup. Confirm walking surfaces, boat boarding and assistance requirements directly with the operator.</p>
    </>}
    <PortTravelerPulse portSlug={slug} portName={slug === "cozumel" ? "Cozumel" : "Juneau"} />
  </section>;
}

export function ItineraryDisclosure() {
  return <p className={styles.offerNotice}>We may earn a commission if you book through Viator, at no extra cost to you.</p>;
}

export function DestinationItineraries({ slug }: Destination) {
  return <section id="itineraries" className={`section ${styles.copy}`} data-destination-plan={slug === "cozumel" ? "area-routes" : "weather-branches"}>
    {slug === "cozumel" ? <>
      <h2>Three Cozumel routes</h2>
      <ItineraryDisclosure />
      <h3>San Miguel</h3>
      <p className={styles.stop}>
        <ItineraryOffer portSlug={slug} highlight="San Miguel" />
        Walk downtown from Punta Langosta for lunch and shopping. If your ship uses a southern terminal, finish browsing in time for the ride back.
      </p>
      <h3>Chankanaab</h3>
      <p className={styles.stop}>
        <ItineraryOffer portSlug={slug} highlight="Chankanaab" />
        Check whether equipment, food and activities are included. Allow time to change, collect your belongings and reach the pickup point.
      </p>
      <h3>Heritage route: San Gervasio</h3>
      <p className={styles.stop}>
        <ItineraryOffer portSlug={slug} highlight="San Gervasio" />
        Arrange the ride around your visit to the ruins. Bring water and shoes for outdoor paths. Allow for extra driving time if you add a stop.
      </p>
      <PortEditorialPhotos slug={slug} photoSlug="san-gervasio-casa-grande" />
      <p><strong>Return transfer</strong> · Start back at least two hours before official all-aboard in ship time. The 25-minute ride is an estimate. Leave earlier for distant stops, traffic or boarding assistance.</p>
    </> : <>
      <h2>A Juneau plan that can change with the conditions</h2>
      <ItineraryDisclosure />
      <dl className={styles.decisions}>
        <div>
          <dt>If Mendenhall Glacier is your priority</dt>
          <dd className={styles.stop}>
            <ItineraryOffer portSlug={slug} highlight="Mendenhall Glacier" />
            Reserve a workable round trip first, then choose walks that fit the time at the visitor area. Check access notices before leaving. Keep lunch downtown optional rather than booking it immediately after a tight shuttle return.
          </dd>
        </div>
        <div>
          <dt>If whales are your priority</dt>
          <dd className={styles.stop}>
            <ItineraryOffer portSlug={slug} highlight="Whale watching" />
            Build the day around the operator’s full pickup-to-drop-off schedule. Ask about vessel facilities, boarding and cancellation terms. Wildlife is not a timetable: do not promise your group a particular sighting or behaviour.
          </dd>
        </div>
        <div><dt>If you want both</dt><dd>Compare a coordinated combination outing with two separate bookings. Check actual glacier visiting time and the final drop-off. A longer port call helps, but does not remove the need to verify every connection.</dd></div>
        <div><dt>If the outing is cancelled or arrival is late</dt><dd>Recheck the time left before replacing it. Choose a downtown meal, browsing or a short walk with a known route to your berth. Do not assume a cancelled flight means boats or other activities are also cancelled; ask each operator.</dd></div>
      </dl>
      <PortEditorialPhotos slug={slug} photoSlug="downtown-juneau-docks" />
      <p>For a tram outing, check current operations and visibility before deciding whether the view is worth the time. A waterfront finish can be easier to shorten, but identify your actual dock: returning to downtown is not always the end of the journey to the ship.</p>
      <p><strong>Start back at least two hours before all-aboard.</strong> Include the drive from the boat to the ship. Leave earlier if conditions, transport or the ship’s instructions require it.</p>
    </>}
  </section>;
}

export function DestinationTips({ slug }: Destination) {
  return <section id="local-tips" className={`section ${styles.copy}`}>
    <h2>{slug === "cozumel" ? "Cozumel cruise port tips before you go" : "Juneau: carry a weather-ready day bag"}</h2>
    {slug === "cozumel" ? <p>Save the terminal name, return entrance, tickets and pickup instructions offline. Confirm the fare currency before paying; when using a card or bank ATM, understand the conversion offered before accepting it. Pack sun protection, water and dry storage for a beach outing. Check current admission and opening hours rather than treating old photographs or reviews as a current price list.</p> : <p>Bring a waterproof outer layer, warm layers and footwear suitable for wet paths. Keep the operator’s contact, pickup details and ship time accessible without mobile service. Check boat facilities and boarding assistance before booking. For a downtown backup, verify opening hours on the day; do not rely on an indoor attraction being open simply because ships are in port.</p>}
  </section>;
}
