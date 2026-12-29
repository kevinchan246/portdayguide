"use client";

import { useState } from "react";
import styles from "./YokohamaArrivalArticle.module.css";

// Adult IC fare to Yokohama, followed by the connecting operator's fare.
// A through train still covers two operators. Never add the pier taxi to rail totals.
const starts = [
  { pier: "Osanbashi", code: "MM05", yen: 224 },
  { pier: "Shinko", code: "MM04", yen: 193 },
  { pier: "Daikoku", code: "MM06", yen: 224 },
] as const;
const tokyo = 528;
const shibuya = 309;
const formatYen = new Intl.NumberFormat("en-US");

export function YokohamaTrainFares() {
  const [adults, setAdults] = useState(1);
  const total = (fare: number) => "¥" + formatYen.format(fare * adults);
  const party = adults === 1 ? "1 adult" : adults + " adults";

  return <div className={styles.fareBox}>
    <div className={styles.fareControls}>
      <b>One-way rail total</b>
      <label><span className="sr-only">Adults travelling by train</span>
        <select value={adults} onChange={e => setAdults(Number(e.target.value))}>
          {[1, 2, 3, 4, 5, 6, 7, 8].map(n => <option key={n} value={n}>{n} {n === 1 ? "adult" : "adults"}</option>)}
        </select>
      </label>
    </div>
    <table aria-describedby="fare-terms">
      <caption className="sr-only">Rail fares for {party} from each pier’s station, in Japanese yen</caption>
      <thead><tr><th scope="col">Pier</th><th scope="col">Shibuya</th><th scope="col">Tokyo Sta.</th></tr></thead>
      <tbody>{starts.map(row => <tr key={row.code}>
        <th scope="row">{row.pier}<small>{row.code}</small></th>
        <td>{total(row.yen + shibuya)}</td>
        <td>{total(row.yen + tokyo)}</td>
      </tr>)}</tbody>
    </table>
    <p id="fare-terms">Adult IC card fares via Yokohama, checked December 2026. <strong>Daikoku’s taxi costs extra.</strong> Hotel connections and reserved seats are excluded.</p>
    <span className="sr-only" aria-live="polite" aria-atomic="true">{party}. {starts.map(row =>
      row.pier + " to Shibuya " + total(row.yen + shibuya) + ", to Tokyo Station " + total(row.yen + tokyo) + "."
    ).join(" ")}</span>
  </div>;
}
