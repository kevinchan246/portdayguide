export type ShoreVisit = {
  area: string;
  stops: [string, string, string];
  walk: string;
  // Keys use the port's editorial highlight names, independent of Viator availability or ranking.
  sights: Record<string, string>;
};
