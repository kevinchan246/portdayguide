import { portCoordinates, type PortProfile } from "@/lib/shorepath";

export const guideUpdatedIso = "2026-07-21";
export const guideUpdatedLabel = "Jul 21, 2026";

export function portMapTileLayout(slug: string, zoom = 11, columns = 3, rows = 2) {
  const [lat, lon] = portCoordinates[slug];
  const count = 2 ** zoom;
  const worldX = ((lon + 180) / 360) * count;
  const radians = lat * Math.PI / 180;
  const worldY = (1 - Math.log(Math.tan(radians) + 1 / Math.cos(radians)) / Math.PI) / 2 * count;
  const startX = Math.floor(worldX) - Math.floor(columns / 2);
  const fractionY = worldY - Math.floor(worldY);
  const startY = Math.floor(worldY) - Math.floor(rows / 2) + (rows % 2 === 0 && fractionY >= .5 ? 1 : 0);
  const tiles = Array.from({ length: columns * rows }, (_, index) => {
    const x = startX + index % columns;
    const y = startY + Math.floor(index / columns);
    return `https://tile.openstreetmap.org/${zoom}/${x}/${y}.png`;
  });
  return {
    tiles,
    columns,
    rows,
    markerLeft: `${(worldX - startX) / columns * 100}%`,
    markerTop: `${(worldY - startY) / rows * 100}%`,
  };
}

export function guideTitle(profile: PortProfile) {
  return `${profile.name} Cruise Port Guide: ${profile.highlights[0]}, ${profile.highlights[1]} & Shore Excursions`;
}

export function guideReadMinutes(profile: PortProfile) {
  return profile.transfer >= 65 ? 10 : profile.transfer >= 45 ? 9 : 8;
}

export function highlightPlanningNote(profile: PortProfile, index: number) {
  if (profile.slug === "barcelona") return [
    "Leave time for the ride from your pier before timed entry.",
    "A flexible walk if you have time after the basilica.",
    "Check the entry slot and travel time from the port.",
    "An alternative to a second ticketed attraction.",
  ][index];
  if (profile.slug === "cozumel") return [
    "Check which park activities your ticket includes.",
    "Punta Langosta is the closest pier for a downtown walk.",
    "Arrange your return ride before heading south.",
    "Allow time for the ruins and the trip back to your pier.",
  ][index];
  return [
    "Check entry times and the meeting point before you book.",
    "Leave this stop flexible if your ship arrives late.",
    "Check the walking distance and the full return route.",
    "Swap this into your day if your first choice falls through.",
  ][index];
}

export const mapCredit = {
  label: "Map © OpenStreetMap contributors",
  href: "https://www.openstreetmap.org/copyright",
};
