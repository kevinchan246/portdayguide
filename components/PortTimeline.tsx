"use client";

import { useState } from "react";
import { duration, elapsed, portTimeline, type PortHours, type TimelineStep } from "@/lib/port-timeline";
import { ItineraryOffer } from "./ItineraryOffer";
import styles from "./PortTimeline.module.css";

type Props = { portSlug: string; name: string; sight: string; transfer: number; buffer: number };

export function PortTimeline({ portSlug, name, sight, transfer, buffer }: Props) {
  const [hours, setHours] = useState<PortHours>(6);
  const plan = portTimeline(hours, transfer, buffer);
  const osaka = portSlug === "osaka";
  const labels: Record<TimelineStep["phase"], [string, string]> = {
    nearby: ["Stay near the terminal", "Travel would leave less than 90 minutes for sightseeing. Try a short walk or a meal close to the ship."],
    start: ["Outbound transfer", ""],
    sight: [sight, osaka ? "Choose one district. Dotonbori or Shinsekai can replace the castle. Save Kyoto for another day."
      : "Allow for entry queues or tour check-in."],
    pause: [osaka ? "Free time in the same area" : "Flexible stop on the way back",
      "Skip this stop if you’re running late."],
    return: [plan.localOnly ? "Head back to the ship" : "Return transfer",
      plan.localOnly ? "Keep this time free for the walk back and port access checks."
        : "Leave earlier for traffic or tender queues."],
    ship: ["Back at the terminal", `Keep ${duration(plan.shipSide)} in reserve before all-aboard.`],
  };
  if (portSlug === "barcelona") {
    labels.start = ["Moll Adossat to Sagrada Família", "This example assumes a direct ride. Allow more time for the Cruise Bus and metro."];
    labels.sight = [sight, hours === 6
      ? "Focus on the nave and stained glass. Allow for security and use the entrance on your ticket."
      : "Compare the Nativity and Passion façades, then linger in the nave. Save time for a café on Avinguda de Gaudí."];
    labels.pause = hours === 6
      ? ["Pause at Plaça de Gaudí", "Cross Carrer de la Marina for a view of the basilica across the pond. Skip this stop if entry ran late."]
      : ["Optional Gothic Quarter walk", "Include the ride to Barcelona Cathedral in this block. Follow Carrer del Bisbe toward Plaça de Sant Jaume, or stay near the basilica if traffic is slow."];
    labels.return = ["Ride back to Moll Adossat", "Give the driver your terminal letter. Leave earlier if you plan to take the shuttle."];
  }

  const budget = [
    { label: plan.localOnly ? "Near port" : "Exploring", minutes: plan.explore, color: "var(--pdg-blue)" },
    { label: plan.localOnly ? "Return" : "Transfers", minutes: plan.travel, color: "#91afe0" },
    { label: "Ship buffer", minutes: plan.shipSide, color: "var(--pdg-sun)" },
  ];

  return <section id="itineraries" className={`section ${styles.timeline}`} data-port-timeline={hours} aria-labelledby="port-timeline-title">
    <div className={styles.intro}>
      <h2 id="port-timeline-title">{name} port day timeline</h2>
      <p className={styles.lead}>Sample times run from terminal exit (0:00) to all-aboard.</p>
      <div className={styles.switch} role="group" aria-label="Time from terminal exit to all-aboard">
        {([6, 8] as const).map(h => <button type="button" key={h} aria-pressed={hours === h}
          aria-controls="port-schedule" onClick={() => setHours(h)}>{h} hours</button>)}
      </div>
      <div className={styles.bar} aria-hidden="true">
        {budget.map(b => <span key={b.label} style={{ flex: b.minutes, background: b.color }} />)}
      </div>
      <dl className={styles.legend}>
        {budget.map(b => <div key={b.label}>
          <dt><span style={{ background: b.color }} />{b.label}</dt><dd>{duration(b.minutes)}</dd>
        </div>)}
      </dl>
    </div>
    <div id="port-schedule" className={styles.card}>
      <div className={styles.summary} aria-live="polite" aria-atomic="true">
        <strong>{hours} hours {plan.localOnly ? "near port" : "in port"}</strong>
        <span>Start back by <b>{elapsed(plan.returnStart)}</b></span>
      </div>
      <ol aria-label={`${hours}-hour port day`}>
        {plan.steps.map(({ phase, start, end }) => {
          const [heading, description] = labels[phase];
          return <li key={phase} data-stop={phase}>
            <div className={styles.copy}>
              <span className={styles.time}>{start === end ? elapsed(start) : `${elapsed(start)}–${elapsed(end)}`}</span>
              <h3>{heading}</h3>
              {description && <p>{description}</p>}
            </div>
            {phase === "sight" && <ItineraryOffer portSlug={portSlug} highlight={sight} minutes={end - start} />}
            {phase === "pause" && portSlug === "barcelona" && hours === 8 &&
              <ItineraryOffer portSlug={portSlug} highlight="Gothic Quarter" minutes={end - start - transfer} />}
          </li>;
        })}
      </ol>
      <p className={styles.disclosure}>We may earn a commission if you book through Viator.</p>
    </div>
  </section>;
}
