import styles from "./YokohamaArrivalArticle.module.css";

// The physical order is bottom to top. Keep the steps in travel order for screen readers.
const transfer = [
  ["B5", "Get off at Yokohama", "Minatomirai Line platform"],
  ["B3", "Tap out", "Follow signs for JR Lines"],
  ["B1", "Tap in at JR", "Check the Tokyo-bound departures"],
  ["1F", "Board for Tokyo", "Tokaido or Yokosuka Line"],
] as const;

export function YokohamaTransfer() {
  return <section aria-labelledby="yokohama-transfer" className={styles.transfer}>
    <div className={styles.heading}>
      <h2 id="yokohama-transfer">Changing to JR at Yokohama</h2>
      <a href="https://www.jreast.co.jp/en/e/stations/e1638.html" target="_blank" rel="noopener noreferrer">Yokohama JR map</a>
    </div>
    <p><strong>Start at the bottom.</strong> Follow the numbered steps for Tokyo Station. If your train runs through to Shibuya and that’s your stop, stay on board.</p>
    <figure className={styles.cutaway}>
      <div className={styles.drawing} aria-hidden="true" />
      <ol role="list" aria-label="Transfer from the Minatomirai platform up to the JR platform">
        {transfer.map(([floor, action, detail], index) => <li key={floor}>
          <span className={styles.step} aria-hidden="true">{index + 1}</span>
          <div><strong><span>{floor}</span>{action}</strong><small>{detail}</small></div>
        </li>)}
      </ol>
      <figcaption>Key floors only · Use the <a href="https://www.mm21railway.co.jp/global/english/station/yokohama/stationmap.html" target="_blank" rel="noopener noreferrer">Minatomirai station map</a> to find elevators.</figcaption>
    </figure>
  </section>;
}

function Case({ x, y = 0, fill = "#eda43d" }: { x: number; y?: number; fill?: string }) {
  return <g transform={`translate(${x} ${y})`}>
    <path d="M6 15V5h7v10M5 35v3m9-3v3" fill="none" stroke="#123b55" strokeWidth="2.5"/>
    <rect x="1" y="13" width="17" height="22" rx="4" fill={fill} stroke="#143952" strokeWidth="1.5"/>
    <path d="M6 17v14m7-14v14" stroke="#fff" strokeOpacity=".65" strokeWidth="1.7"/>
  </g>;
}

function Train() {
  return <g>
    <path d="M10 33l-5 6m23-6 5 6M7 37h24" stroke="#244760" strokeWidth="2.6"/>
    <rect x="4" y="3" width="30" height="31" rx="7" fill="#fbffff" stroke="#153e59" strokeWidth="2"/>
    <rect x="6" y="9" width="26" height="13" rx="3" fill="#285570"/>
    <path d="M7 25h24" stroke="#0c8c84" strokeWidth="4"/>
    <path d="M16 6h6M9 30h3m14 0h3" stroke="#15415d" strokeWidth="2"/>
    <path d="M18 9v13m-9-6 4-4" stroke="#d9f1ef" strokeWidth="1.6"/>
  </g>;
}

function RoadVehicle({ van }: { van: boolean }) {
  return <g stroke="#153e59" strokeWidth="1.8">
    {!van && <path d="M18 12V7h9v5" fill="#e7a238"/>}
    <path d={van ? "M1 32V10q0-4 4-4h25l10 14 5 3v9Z" : "M1 32V22l6-3 6-8h18l7 9 7 3v9Z"}
      fill={van ? "#88c4ed" : "#ffbf53"}/>
    <path d={van ? "M6 10h21v10H6Zm24 0 7 10h-7Z" : "M15 14h14l5 6H11Z"} fill="#214c68" stroke="none"/>
    <path d="M22 10v10M36 25h6" stroke="#fff" strokeWidth="2"/>
    <circle cx="10" cy="33" r="4.5" fill="#fff" strokeWidth="3.5"/>
    <circle cx="36" cy="33" r="4.5" fill="#fff" strokeWidth="3.5"/>
  </g>;
}

export function LuggageDiagram({ mode }: { mode: "train" | "taxi" | "van" }) {
  return <span className={styles.pair} aria-hidden="true">
    <svg viewBox="0 0 118 42" fill="none" strokeLinecap="round" strokeLinejoin="round">
      {mode === "train" ? <Case x={14}/> : mode === "taxi" ? <g transform="translate(3 0)"><Train /></g> :
        <><Case x={0} y={-2} fill="#7bcbb9"/><Case x={20}/><g transform="translate(5,11) scale(.72)"><Case x={9} fill="#ef885c"/></g></>}
      <path d="M47 21h17m-6-6 6 6-6 6" stroke="#53798b" strokeWidth="2.7"/>
      <g transform="translate(71 0)">{mode === "train" ? <Train /> : <RoadVehicle van={mode === "van"} />}</g>
    </svg>
    <span>{mode === "train" ? "Train" : mode === "taxi" ? "Rail + taxi" : "Pickup"}</span>
  </span>;
}

// These silhouettes distinguish the two street fronts. Exit markers show order, not walking paths.
function StationFront({ west }: { west: boolean }) {
  return <svg viewBox="0 0 240 68" aria-hidden="true" fill="none">
    <circle cx={west ? 65 : 174} cy="29" r="17" fill="#f4cb80"/>
    <path d="M12 63V38h26v-8h12V16h10v22h18V30h32v32m24-16V22h24v16h8V17h29v26h12V32h21v31" fill="#bfd6df"/>
    {west ? <>
      <path d="M16 63V35h29v7h57V28h36v14h57v-7h29v28" fill="#c86b4a"/>
      <path d="M15 37q0-18 15-18t16 18m148 0q0-18 15-18t16 18M99 30l10-14h22l10 14M46 36h54v6H46zm94 0h54v6h-54z" fill="#275167"/>
      <path d="M30 21v-7m180 7v-7" stroke="#275167" strokeWidth="3"/>
      <path d="M14 38h33m146 0h33M16 50h208M98 31h44" stroke="#fff0cc" strokeWidth="2.6"/>
      {[24,36,53,64,75,86,97,143,154,165,176,187,204,216].map(x=><path key={x} d={`M${x} 44v3m0 8v6`} stroke="#23485e" strokeWidth="4"/>)}
      <path d="M107 63V49a13 13 0 0 1 26 0v14" fill="#23485e" stroke="#fff5d9" strokeWidth="2.5"/>
      <path d="M120 38v25m-11-13h22" stroke="#fff3dc" strokeWidth="2"/>
    </> : <>
      <path d="M26 63V10h46v53m98 0V7h41v56" fill="#6b9caf"/>
      {[15,22,29,36,43].map(y=><path key={y} d={`M29 ${y}h40m104-3h35`} stroke="#d2e5ea" strokeWidth="2.4"/>)}
      <path d="M19 40h202v23H19z" fill="#2c5066"/>
      <path d="M12 24q103 26 216 0l-8 17q-99 17-200 0Z" fill="#fff" stroke="#77a29e" strokeWidth="2"/>
      {[31,53,75,97,119,141,163,185,207].map(x=><path key={x} d={`M${x} 41l4 22`} stroke="#bce4df" strokeWidth="3.5"/>)}
    </>}
    <path d="M3 64h234" stroke="#8eaeb4" strokeWidth="2.5" strokeLinecap="round"/>
  </svg>;
}

const exits = [["North", "北口"], ["Central", "中央口"], ["South", "南口"]] as const;

function StationSide({ west }: { west: boolean }) {
  return <div className={styles.stationSide}>
    <div className={styles.facade}><StationFront west={west}/></div>
    <div className={styles.sideLabel}>
      <strong>{west ? "Marunouchi" : "Yaesu"}</strong>
      <span><span lang="ja">{west ? "丸の内" : "八重洲"}</span> · {west ? "West" : "East"}</span>
    </div>
    <ul role="list">{exits.map(([en, ja]) => <li key={en}><strong>{en}</strong><span lang="ja">{ja}</span></li>)}</ul>
  </div>;
}

export function TokyoExitMap() {
  return <figure className={styles.exitMap} aria-label="Tokyo Station first-floor exits, north at the top">
    <div className={styles.stationPlan}>
      <StationSide west />
      <div className={styles.railStrip} aria-hidden="true">
        <div className={styles.compass}>N<svg viewBox="0 0 24 24"><path d="M12 1 22 22l-10-6-10 6Z" fill="#143d58"/><path d="M12 1v15l10 6Z" fill="#70a1ad"/></svg></div>
        <div className={styles.tracks}><i/><i/></div>
      </div>
      <StationSide west={false}/>
    </div>
    <figcaption>Tokyo Station · 1F exits · North at top · Schematic</figcaption>
  </figure>;
}
