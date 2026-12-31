import { caribbeanVisits } from "./caribbean";
import { mediterraneanVisits } from "./mediterranean";
import { mexicoVisits } from "./mexico";
import { pacificVisits } from "./pacific";
import type { ShoreVisit } from "./types";

// Look up the local edition on the server. Only that port's four descriptions go to the live cards.
export const shoreVisits: Record<string, ShoreVisit | undefined> = {
  ...caribbeanVisits,
  ...mediterraneanVisits,
  ...mexicoVisits,
  ...pacificVisits,
};
