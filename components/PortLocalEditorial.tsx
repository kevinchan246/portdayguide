import Link from "next/link";
import { profilesBySlug } from "@/lib/shorepath";
import { ItineraryOffer } from "@/components/ItineraryOffer";
import { PortEditorialPhotos } from "./PortEditorialPhotos";
import { PortTravelerPulse } from "./PortTravelerPulse";
import styles from "./PortLocalEditorial.module.css";
import { DestinationOverview, DestinationTransport, DestinationItineraries, DestinationTips, ItineraryDisclosure } from "./PortDestinationEditorial";

export function LocalOverview({ slug }: { slug: string }) {
  if (slug === "cozumel" || slug === "juneau") return <DestinationOverview slug={slug} />;
  if (slug === "nassau") return <div className={`overview-copy ${styles.copy}`} data-local-overview="nassau">
    <h2>Nassau cruise port overview</h2>
    <p className="quick-answer"><strong>Quick answer:</strong> A downtown walk is easiest to shorten. For a beach or boat trip, plan your return first and keep the final stop near Prince George Wharf.</p>
    <div className={styles.scroll} role="region" aria-label="Nassau route comparison" tabIndex={0}><table><caption>Which Nassau outing fits your group?</caption><thead><tr><th scope="col">Priority</th><th scope="col">Start with</th><th scope="col">Trade-off</th></tr></thead><tbody>
      <tr><th scope="row">History and flexibility</th><td>Queen’s Staircase and downtown</td><td>Steps, uneven surfaces and heat matter more than map distance.</td></tr>
      <tr><th scope="row">A casual swim</th><td>Junkanoo Beach</td><td>Check conditions, facilities and the return route on arrival.</td></tr>
      <tr><th scope="row">Bahamian food</th><td>Arawak Cay or a downtown tasting</td><td>Allow time to order and eat before heading back.</td></tr>
      <tr><th scope="row">Time on the water</th><td>A confirmed boat excursion</td><td>Check the actual departure marina and total transfer time.</td></tr>
    </tbody></table></div>
    <details className="guide-note">
      <summary>Where walking times start</summary>
      <p>If your estimate starts at the port exit, add time for the walk off the ship and security. Save the return entrance on your map.</p>
    </details>
  </div>;
  return <div className={`overview-copy ${styles.copy}`} data-local-overview="grand-cayman">
    <h2>Grand Cayman cruise port overview</h2>
    <p className="quick-answer"><strong>Quick answer:</strong> A tender boat takes you ashore to George Town. Allow time for queues, boarding and the crossing in both directions. Seven Mile Beach offers more flexibility than a scheduled Stingray City boat trip.</p>
    <h3>Before joining the queue</h3><ul>
      <li>Confirm the tender process and any ticket or priority arrangements on your ship.</li>
      <li>Write down the last tender time and the time zone used onboard.</li>
      <li>Ask for the names of your arrival and return terminals.</li>
      <li>Tell an independent operator you are arriving by cruise tender before agreeing to a pickup.</li>
    </ul>
    <p>Follow your ship’s last tender deadline. See the <Link href="/ports/grand-cayman/tender-guide">Grand Cayman tender guide</Link> for the boarding process.</p>
    <details className="guide-note">
      <summary>What the crossing time includes</summary>
      <p>Quoted crossing times may exclude waiting, boarding and getting ashore. See the <a href="https://www.visitcaymanislands.com/en-us/planning/travel-by-ship">Cayman Islands Department of Tourism’s arrival guide</a>.</p>
    </details>
  </div>;
}

export function LocalTransport({ slug }: { slug: string }) {
  if (slug === "cozumel" || slug === "juneau") return <DestinationTransport slug={slug} />;
  const nassau = slug === "nassau";
  return <section id="transport" className={`section ${styles.copy}`} data-local-transport={nassau ? "walking-route" : "pickup-questions"}>
    {nassau ? <>
      <h2>On foot through Nassau, with a taxi when it helps</h2>
      <p>The <a href="https://nassaucruiseport.com/content/top-attractions/the-queens-staircase/">Queen’s Staircase</a> involves hills and steps. For a flatter walk, stay downtown along the waterfront and arrange a ride to more distant stops.</p>
      <PortEditorialPhotos slug={slug} photoSlug="nassau-queens-staircase" />
      <ol className={styles.sequence}>
        <li><strong>Leave the port with one inland destination.</strong> For a history outing, make the Queen’s Staircase the main stop. Carry water and allow breaks instead of treating the published walking time as a deadline.</li>
        <li><strong>Head downtown for lunch or an indoor break.</strong> Check hours and admission at Pirates of Nassau before you go.</li>
        <li><strong>Choose whether the beach still fits.</strong> Junkanoo Beach or Arawak Cay can become the main outing instead of the history loop. Avoid adding both merely because they appear close on a map.</li>
      </ol>
      <p>For a taxi, agree on the destination, total fare, number of passengers and return meeting point. If an excursion includes pickup, use its written location. A marina departure may require another transfer even when the listing describes the activity as being in Nassau.</p>
      <h3>Traveler takeaways</h3><p>Allow extra breaks in midday heat. Skip the extra stop if the walk back is starting to feel too long.</p>
    </> : <>
      <h2>Four questions before leaving the George Town landing</h2>
      <dl className={styles.decisions}>
        <div><dt>Which beach access point?</dt><dd>Seven Mile Beach is a stretch of coastline, not one taxi destination. Choose a named access point and establish where the driver will meet you again. Ask separately about chairs, shade and facilities.</dd></div>
        <div><dt>Where does the excursion boat depart?</dt><dd>A Stingray City booking can involve a road transfer to a separate boat departure. Check whether that transfer is included, how long the complete outing takes and where it finishes.</dd></div>
        <div><dt>Is lunch a separate journey?</dt><dd>Camana Bay can be a dining or browsing stop, but it is not your tender terminal. Include the onward journey to George Town when deciding whether to add it after the beach.</dd></div>
        <div><dt>What happens if arrival is delayed?</dt><dd>Ask an independent operator about late tenders and a missed port call before paying. Keep its contact details and cancellation terms with the booking confirmation.</dd></div>
      </dl>
      <PortEditorialPhotos slug={slug} photoSlug="camana-bay-waterfront" />
      <p>Before entering any vehicle, agree on the currency, the total price for your group, the pickup location and the return arrangement. Keep enough available funds for an alternative ride if the planned pickup fails. Confirm vehicle and boat boarding requirements directly if anyone needs step-free access.</p>
      <h3>Traveler takeaways</h3><p>If the tender runs late, shorten the outing and keep your return margin. Follow any changes the ship announces as sea conditions shift.</p>
    </>}
    <PortTravelerPulse portSlug={slug} portName={nassau ? "Nassau" : "Grand Cayman"} />
  </section>;
}

export function LocalItineraries({ slug }: { slug: string }) {
  if (slug === "cozumel" || slug === "juneau") return <DestinationItineraries slug={slug} />;
  if (slug === "nassau") return <section id="itineraries" className={`section ${styles.copy}`} data-local-itinerary="nassau-options">
    <h2>A Nassau day you can shorten without losing the main stop</h2>
    <p>Count back from all-aboard and allow time to get off and back onto the ship.</p>
    <ItineraryDisclosure />
    <h3>A short history walk downtown</h3>
    <p className={styles.stop}>
      <ItineraryOffer portSlug={slug} highlight="Queen’s Staircase" minutes={profilesBySlug.nassau.activities["Culture + history"][0].duration} />
      Make the Queen’s Staircase the main sight, with a shaded break and lunch toward downtown. Keep the waterfront browse optional. After the history stop, you can head back early if needed.
    </p>
    <h3>A beach day with time for lunch</h3>
    <p>Go to your chosen beach with the return plan settled. Leave room to change, eat and arrange transport. If Arawak Cay is the food priority, plan around that stop rather than adding a hurried meal after a long swim. A boat excursion should replace this independent plan rather than sit between its activities.</p>
    <h3>More time at your main stop</h3>
    <p>Stay longer at your main sight or add a slow lunch nearby. Check the remaining time before heading across the island.</p>
    <p><strong>Start back at least two hours before all-aboard.</strong> Allow more for distant pickups and traffic. Follow your ship’s instructions if they require an earlier return.</p>
  </section>;
  return <section id="itineraries" className={`section ${styles.copy}`} data-local-itinerary="cayman-countback">
    <h2>Build the Grand Cayman day backward from the last tender</h2>
    <p>Record the last tender time in ship time before going ashore. Allow for the return queue and boarding.</p>
    <ItineraryDisclosure />
    <ol className={styles.sequence}>
      <li><strong>Set the landing-area return target.</strong> Allow a queue and boarding margin before the ship’s last tender. Ask the onboard team what applies to your sailing and mobility needs; do not assume arriving at the waterfront at the deadline is enough.</li>
      <li><strong>Subtract the trip from your final stop.</strong> Confirm the return pickup and route before going to Seven Mile Beach or Camana Bay. The planner’s typical transfer estimate is a starting assumption, not a promise for every beach access point.</li>
      <li>
        <div className={styles.stop}>
          <ItineraryOffer portSlug={slug} highlight="Stingray City" />
          <strong>Fit one main activity into the remainder.</strong> Book Stingray City only when its complete pickup-to-drop-off window fits after realistic tender arrival. A beach visit can usually be shortened more easily than a scheduled boat outing.
        </div>
      </li>
      <li><strong>Cut the optional stop first.</strong> If getting ashore takes longer, remove lunch away from the return route or the extra shopping stop. Avoid relying on a faster taxi or an empty tender queue to recover lost time.</li>
    </ol>
    <p><strong>Example return window</strong> · 30 minutes for the ride plus a 120-minute return margin. Leave earlier if conditions or your ship’s last tender deadline require it. Use the last tender time, even when the ship departs later.</p>
    <p>For the beach route, use the <Link href="/ports/grand-cayman/seven-mile-beach-from-port">Seven Mile Beach from the cruise port guide</Link> to choose a specific destination before arranging transport.</p>
    <PortEditorialPhotos slug={slug} photoSlug="seven-mile-beach-north" />
  </section>;
}

export function LocalTips({ slug }: { slug: string }) {
  if (slug === "cozumel" || slug === "juneau") return <DestinationTips slug={slug} />;
  return <section id="local-tips" className={`section ${styles.copy}`}>
    <h2>{slug === "nassau" ? "Pack for a walk, even if you plan to swim" : "Keep the return details with you ashore"}</h2>
    {slug === "nassau" ? <p>Bring walking shoes for uneven downtown surfaces, water and sun protection. Keep valuables dry if you choose the beach, and save a map of the port entrance offline. Ask about admission and any requested service fee before accepting a tour or service. Check current opening hours before using an indoor stop as your rain plan.</p> : <p>Save the tender-terminal name, ship time, last-tender time and operator contact details on your phone, with a backup accessible if the battery runs out. Check the fare currency before paying. For a water outing, confirm boarding assistance, swimming expectations and conditions with the operator. A beach photograph illustrates the setting; it cannot verify today’s sand access, sea state or facilities.</p>}
  </section>;
}
