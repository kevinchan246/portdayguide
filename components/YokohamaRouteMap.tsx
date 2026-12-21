import styles from "./YokohamaRouteMap.module.css";

const stops = [
  { number: "04", station: "Bashamichi", exit: "Exit 4", minutes: 10, mode: "walk", pier: "Shinko Pier", detail: "Yokohama Hammerhead" },
  { number: "05", station: "Nihon-odori", exit: "Exit 3 or 4", minutes: 7, mode: "walk", pier: "Osanbashi", detail: "International Passenger Terminal" },
  { number: "06", station: "Motomachi-Chukagai", exit: "Find a taxi", minutes: 15, mode: "taxi", pier: "Daikoku Pier", detail: "Boarding documents required" },
] as const;

export function TravelIcon({ name }: { name: "walk" | "train" | "taxi" | "bag" | "check" }) {
  return <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    {name === "walk" && <><circle cx="14" cy="4" r="2" /><path d="m5 13 2-4 5-2 3 5 4 1m-7-5-2 7 5 2 1 5M9 18l-4 4"/></>}
    {name === "train" && <><rect x="4" y="2" width="16" height="16" rx="4"/><path d="M4 11h16M12 6v5M8 18l-3 4m11-4 3 4m-12-1h10M8 14.5h.3m7.4 0h.3M9 5h6"/></>}
    {name === "taxi" && <><path d="M4 11 6 6q.4-1 2-1h8q1.6 0 2 1l2 5M2 10l2 1h16l2-1M9 5V3h6v2M3 16v4h3v-2m15-2v4h-3v-2m-12-4h2m8 0h2"/><rect x="3" y="11" width="18" height="7" rx="2"/></>}
    {name === "bag" && <><rect x="5" y="7" width="14" height="13" rx="2"/><path d="M9 7V2h6v5m-6 4v5m6-5v5M8 20v2m8-2v2"/></>}
    {name === "check" && <><rect x="4" y="4" width="16" height="18" rx="3"/><rect x="9" y="2" width="6" height="4" rx="1" fill="white"/><path d="m8 13 3 3 5-6"/></>}
  </svg>;
}

function StationCode({ number }: { number: string }) {
  return <span className={styles.code}>MM<b>{number}</b></span>;
}

export function YokohamaRouteMap({ directions }: { directions: string }) {
  return <figure className={styles.map} id="confirm-yokohama-terminal" aria-labelledby="yokohama-route-caption">
    <figcaption id="yokohama-route-caption" className="sr-only">One rail route from Tokyo Station. Get off at the stop for the terminal on your cruise documents. Only selected stops are shown.</figcaption>
    <div className={styles.express}>
      <strong>Tokyo Station</strong>
      <div className={styles.train}>
        <span>JR Tokaido Line</span>
        <div className={styles.track}><TravelIcon name="train" /></div>
        <span>About 25 min</span>
      </div>
      <strong>Yokohama Station</strong>
    </div>
    <div className={styles.change}>
      <StationCode number="01" />
      <div><strong>Change to the Minatomirai Line</strong><span>{directions}</span></div>
    </div>
    <ol className={styles.stops} aria-label="Choose your terminal" role="list">
      {stops.map(stop => <li key={stop.number} data-terminal={stop.pier}>
        <StationCode number={stop.number} />
        <div className={styles.station}><strong>{stop.station}</strong><span>{stop.exit}</span></div>
        <div className={styles.leg} data-mode={stop.mode}>
          <span><TravelIcon name={stop.mode} />{stop.minutes} min {stop.mode}</span>
        </div>
        <div className={styles.pier}><strong>{stop.pier}</strong><span>{stop.detail}</span></div>
      </li>)}
    </ol>
  </figure>;
}
