import { getStore } from "@netlify/blobs";
import { makeReader } from "../../lib/pdg/private-read.mjs";

// Public verification key only. The signing key never leaves the owner's cloud script.
export default makeReader(
  name => getStore({ name, consistency: "strong" }),
  "RnY-mB3JBjjDkUADTFfuIvBhblZMSGXc7BGZKBRuGcA"
);
export const config = {
  rateLimit: { action: "rate_limit", aggregateBy: "ip", windowSize: 60, windowLimit: 120 }
};
