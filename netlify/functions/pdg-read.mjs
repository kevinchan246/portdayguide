import { getStore } from "@netlify/blobs";
import { makeReader } from "../../lib/pdg/private-read.mjs";

// This verifier cannot be used as a credential. No tokens, queries or payloads are logged.
export default makeReader(
  name => getStore({ name, consistency: "strong" }),
  () => process.env.PDG_READER_SHA256
);
export const config = {
  rateLimit: { action: "rate_limit", aggregateBy: "ip", windowSize: 60, windowLimit: 120 }
};
