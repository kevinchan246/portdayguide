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
    start: ["Outbound transfer", "Confirm your pier and the travel time to your first stop."],
    sight: [sight, osaka ? "Choose one district. Dotonbori or Shinsekai can replace the castle. Save Kyoto for another day."
      : "Check entry times and allow for queues or a tour check-in."],
    pause: [osaka ? "Free time in the same area" : "Flexible stop on the way back",
      "Stop for a bite nearby or head back early if you’re running late."],
    return: [plan.localOnly ? "Head back to the ship" : "Return transfer",
      plan.localOnly ? "Keep this time free for the walk back and port access checks."
        : "Leave earlier if traffic, a shuttle or a tender adds time."],
    ship: ["Back at the terminal", `Keep ${duration(plan.shipSide)} in reserve before all-aboard.`],
  };

  const budget = [
    { label: plan.localOnly ? "Near port" : "Exploring", minutes: plan.explore, color: "var(--pdg-blue)" },
    { label: plan.localOnly ? "Return" : "Transfers", minutes: plan.travel, color: "#91afe0" },
    { label: "Ship buffer", minutes: plan.shipSide, color: "var(--pdg-sun)" },
  ];

  return <section id="itineraries" className={`section ${styles.timeline}`} data-port-timeline={hours} aria-labelledby="port-timeline-title">
    <div className={styles.intro}>
      <p className="eyebrow"><span />Time ashore</p>
      <h2 id="port-timeline-title">{name} port day timeline</h2>
      <p className={styles.lead}>Start at 0:00 when you leave the terminal. Choose the time you have until the ship’s official all-aboard.</p>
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
      <p className={styles.note}>These are sample times. Check local transport and follow your ship’s return instructions.</p>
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
              <p>{description}</p>
            </div>
            {phase === "sight" && <ItineraryOffer portSlug={portSlug} highlight={sight} minutes={end - start} />}
          </li>;
        })}
      </ol>
      <p className={styles.disclosure}>We may earn a commission if you book through Viator.</p>
    </div>
  </section>;
}
