"use client";

import { useState } from "react";
import { TravelIcon } from "./YokohamaRouteMap";
import styles from "./YokohamaArrivalArticle.module.css";

function clock(minutes: number) {
  const time = minutes % 1440;
  return [Math.floor(time / 60), time % 60].map(n => String(n).padStart(2, "0")).join(":");
}

function captionTime(minutes: number) {
  return clock(minutes) + (minutes >= 1440 ? " (next day)" : "");
}

export function PickupWindow() {
  const [arrival, setArrival] = useState("07:00");
  const [hours, minutes] = (arrival || "07:00").split(":").map(Number);
  // Times are relative to arrival at the pier, never to the visitor's time zone.
  const start = hours * 60 + minutes;
  const ticks = [0, 60, 120, 180, 240].map(offset => start + offset);

  return <section className={styles.timing} id="pickup-window" aria-labelledby="pickup-title">
    <div className={styles.heading}>
      <h2 id="pickup-title">Will you make your pickup?</h2>
      <label>Ship arrival
        <input type="time" value={arrival} onChange={event => setArrival(event.target.value)}
          onBlur={() => { if (!arrival) setArrival("07:00"); }} />
      </label>
    </div>
    <p className={styles.when}>Same-day disembarkation example only. Enter your scheduled arrival in Yokohama local time. Cherry Tomato offers pickup 2–3 hours later. Princess advises allowing up to four hours for disembarkation and customs.</p>
    <p><b>Overnight call?</b> Use the date and exit time your cruise line gives you, not the ship’s first docking time. Confirm pickup with your driver.</p>
    <figure className={styles.timeline} aria-label="Example pickup and clearance times in Yokohama local time">
      <div className={styles.scale} aria-hidden="true">
        <div className={styles.dock}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12V6h14v6M9 6V3h6v3M5 18l-3-5 10-4 10 4-3 5M12 9v8M2 20q2.5 2 5 0 2.5 2 5 0 2.5 2 5 0 2.5 2 5 0" />
          </svg>Dock
        </div>
        <div className={styles.pickup}><TravelIcon name="taxi" />Pickup</div>
        <div className={styles.exit}><TravelIcon name="bag" />Possible exit</div>
        <div className={styles.bar}><i /><b /></div>
        <div className={styles.ticks}>{ticks.map(time => <span key={time}>{clock(time)}{time >= 1440 && <sup>+1</sup>}</span>)}</div>
      </div>
      <figcaption aria-live="polite" aria-atomic="true">
        <span className="sr-only">Dock at {clock(start)}. </span>
        <strong>Pickup {captionTime(start + 120)}–{captionTime(start + 180)}</strong>
        <span>Customs could keep you until <b>{captionTime(start + 240)}</b>.</span>
        {start + 240 >= 1440 && <small>+1 means the next day.</small>}
      </figcaption>
    </figure>
    <p><b>Even a {captionTime(start + 180)} pickup could be an hour too early.</b> Check your departure group before booking. Save the driver’s number and meeting point.</p>
    <p><b>Still in customs?</b> Call before pickup. Ask how long the driver can wait, what it costs and how to rebook.</p>
    <a href="#driver-message">See what to ask the driver ↓</a>
  </section>;
}
