// Offsets start at terminal exit and finish before the ship's all-aboard time.
export type PortHours = 6 | 8;
type Phase = "start" | "sight" | "pause" | "return" | "ship" | "nearby";
export type TimelineStep = { phase: Phase; start: number; end: number };

export function portTimeline(hours: PortHours, transfer: number, buffer: number) {
  const total = hours * 60;
  const returnLead = Math.max(120, transfer + buffer);
  const returnStart = total - returnLead;
  const back = returnStart + transfer;
  const shipSide = total - back;
  const activity = returnStart - transfer;
  const steps: TimelineStep[] = [];

  if (activity < 90) {
    // No distant excursion. Keep the full return lead even for a short local walk.
    steps.push(
      { phase: "nearby", start: 0, end: returnStart },
      { phase: "return", start: returnStart, end: back },
      { phase: "ship", start: back, end: back },
    );
    return { steps, localOnly: true, explore: returnStart, travel: transfer, shipSide, returnStart };
  }

  const mainEnd = Math.max(transfer + 60, returnStart - (hours === 8 ? 90 : 60));
  steps.push(
    { phase: "start", start: 0, end: transfer },
    { phase: "sight", start: transfer, end: mainEnd },
    { phase: "pause", start: mainEnd, end: returnStart },
    { phase: "return", start: returnStart, end: back },
    { phase: "ship", start: back, end: back },
  );
  return { steps, localOnly: false, explore: activity, travel: transfer * 2, shipSide, returnStart };
}

export function elapsed(minutes: number) {
  return Math.floor(minutes / 60) + ":" + String(minutes % 60).padStart(2, "0");
}

export function duration(minutes: number) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return [h && h + "h", m && m + "m"].filter(Boolean).join(" ") || "0m";
}
