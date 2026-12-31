import { createHash, createPublicKey, verify } from "node:crypto";
import { AFFILIATE_STORE } from "../affiliate-events.mjs";
import { KNOWN_TEST_KEYS, REPORT_STORE } from "../affiliate-reporting.mjs";
import { validateMeasurementEvent } from "../planning-events.mjs";
import { RAW, DB, valid, ISO, plus } from "./capture.mjs";
import { flaggedEvent } from "./exclude.mjs";
import { CHANNELS, allowed } from "./public.mjs";

const spec = {
  a: [AFFILIATE_STORE, "", 64], v: [RAW, "", 64],
  h: [REPORT_STORE, "daily/", 6], t: [DB, "traffic/", 4]
};
const noStore = {
  "cache-control": "private, no-store, max-age=0", "netlify-cdn-cache-control": "no-store",
  "x-robots-tag": "noindex, nofollow", "content-type": "application/json; charset=utf-8",
  "x-content-type-options": "nosniff", "content-security-policy": "default-src 'none'"
};
const reply = (status, obj) => new Response(obj ? JSON.stringify(obj) : null, { status, headers: noStore });
const sha = x => createHash("sha256").update(x).digest();
const count = x => Number.isSafeInteger(x) && x >= 0;
const ensure = ok => { if (!ok) throw Error("Incomplete data"); };
const keyOK = (k, id) => typeof id === "string" && valid(id.slice(0,10)) &&
  (spec[k][1] ? id.length === 10 : /^.{10}\/[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(id));
const validDay = (d, now, kind) => d <= now && d >= plus(now, -({ a:90,v:29,h:365,t:364 })[kind]);
const device = s => ["desktop","mobile","tablet"].includes(s);
const country = s => typeof s === "string" && /^[A-Z]{2}$/.test(s);
const keys = Object.keys(spec);

// Only a public Ed25519 key is deployed. The owner signs the exact method,
// URL, timestamp and bytes in the private sync job. No reusable bearer token.
export const readerURL="https://portdayguide.com/.netlify/functions/pdg-read";
function verified(raw, proof, now, publicKey) {
  try {
    const [stamp,signature]=proof.split(".");
    if (!raw || Math.abs(now.getTime()-Number(stamp))>90000) return false;
    const key=createPublicKey({format:"jwk",key:{kty:"OKP",crv:"Ed25519",x:publicKey}});
    return verify(null,Buffer.concat([Buffer.from("PDG1\nPOST\n"+readerURL+"\n"+stamp+"\n"),raw]),
      key,Buffer.from(signature,"base64url"));
  } catch { return false; }
}

// The inventory fixes the event IDs used for every subsequent page. New arrivals
// belong to the next snapshot. A missing object never becomes a zero.
async function inventory(open, now) {
  const lists = await Promise.all(keys.map(async k => {
    const [name,prefix] = spec[k], found = new Map();
    for await (const part of open(name).list({ prefix, paginate:true })) {
      for (const {key,etag} of part.blobs) {
        ensure(key.startsWith(prefix));
        const id = key.slice(prefix.length);
        ensure(keyOK(k,id));
        if (validDay(id.slice(0,10),now,k)) found.set(id,etag || "");
      }
    }
    return [k,found];
  }));
  const data = Object.fromEntries(lists);
  const batches = [], counts = {};
  for (const k of keys) {
    const src = data[k], limit = spec[k][2];
    const ids = [...src.keys()].sort();
    counts[k] = ids.length;
    for (let i=0; i<ids.length; i+=limit) {
      const part = ids.slice(i,i+limit);
      const fingerprint = sha(JSON.stringify([2,k,part.map(x=>[x,src.get(x)])])).toString("hex");
      batches.push([k,fingerprint,part]);
    }
  }
  return {counts,batches};
}

function affiliate(row, n, day, mode) {
  const ev = validateMeasurementEvent(row);
  ensure(ev && count(n) && n>0);
  return ev.type === "click" ?
    ["C",day,ev.page,ev.product,ev.campaign,ev.placement,ev.source,n,mode] :
    ["P",day,ev.page,ev.type,ev.tool||"",ev.source,n,mode];
}
function normalized(k, id, x) {
  const day = id.slice(0,10);
  ensure(x && x.date === day);
  if (k === "a" || k === "v") {
    if (flaggedEvent(x)) return [["X",day,k,1]];
    if (k === "a") {
      if (!validateMeasurementEvent(x)) return [["I",day,k,1]];
      return [affiliate(x,1,day,"event")];
    }
    if (!allowed(x.page) || !CHANNELS.includes(x.source) || !device(x.device) || !country(x.country))
      return [["I",day,k,1]];
    return [["V",day,x.page,x.source,x.device,x.country,1]];
  }
  if (k === "h") {
    ensure(count(x.recordedClicks) && Array.isArray(x.rows) && Array.isArray(x.planningRows || []));
    const clicks = x.rows.map(v=>affiliate({...v,type:"click"},v.clicks,day,"daily"));
    const planning = (x.planningRows||[]).map(v=>affiliate(v,v.events,day,"daily"));
    ensure(clicks.reduce((s,c)=>s+c[7],0) === x.recordedClicks && planning.every(v=>v[0]==="P"));
    ensure(count(x.excludedTestClicks??0) && count(x.invalidRecords??0));
    return [["H",day,x.recordedClicks,x.excludedTestClicks??0,x.invalidRecords??0],...clicks,...planning];
  }
  ensure(x.status==="complete" && count(x.views) && count(x.landings) && x.landings<=x.views);
  const out = [["T",day,x.views,x.landings]];
  const columns = {pages:allowed,entries:allowed,channels:s=>CHANNELS.includes(s),devices:device,countries:country};
  for (const [field,check] of Object.entries(columns)) {
    let sum=0;
    for (const [key,n] of Object.entries(x[field])) {
      ensure(check(key) && count(n));
      sum+=n;
      out.push(["D",day,field,key,n]);
    }
    ensure(sum===(field==="entries"?x.landings:x.views));
  }
  return out;
}

async function readPage(open, k, ids) {
  const [storeName, prefix]=spec[k], store=open(storeName), out=[];
  for (let i=0; i<ids.length; i+=8) {
    const entries=await Promise.all(ids.slice(i,i+8).map(async id=>{
      if (k==="a" && KNOWN_TEST_KEYS.has(id)) return [["X",id.slice(0,10),k,1]];
      const v=await store.get(prefix+id,{type:"json"});
      return normalized(k,id,v);
    }));
    out.push(...entries);
  }
  return out;
}
async function body(req) {
  if (!/^application\/json(?:;|$)/i.test(req.headers.get("content-type")||"") ||
    Number(req.headers.get("content-length"))>8192 || !req.body) return null;
  let n=0;
  const pieces=[];
  for await (const part of req.body) {
    n+=part.byteLength;
    if (n>8192) return null;
    pieces.push(part);
  }
  return Buffer.concat(pieces);
}
export function makeReader(open, publicKey, clock=()=>new Date(), ms=17500) {
  return async (req,ctx) => {
    const now=clock(), proof=req.headers.get("x-pdg-proof")||"";
    if (ctx?.deploy?.context !== "production" || ctx.deploy.published === false ||
      req.method!=="POST" || req.url!==readerURL || !/^[a-zA-Z0-9_-]{43}$/.test(publicKey||"") ||
      !/^\d{13}\.[A-Za-z0-9_-]{86}$/.test(proof)) return reply(404);
    let msg;
    try {
      const raw=await body(req);
      if (!raw) return reply(400);
      if (!verified(raw,proof,now,publicKey)) return reply(404);
      msg=JSON.parse(raw.toString());
    } catch { return reply(400); }
    if (!msg || msg.version!==1) return reply(400);
    const at=now.toISOString(), day=ISO(at), {kind,ids}=msg;
    let work;
    if (msg.op==="index" && Object.keys(msg).length===2) {
      work=async()=>({version:1,at,...await inventory(open,day)});
    } else if (msg.op==="read" && Object.keys(msg).length===4 && keys.includes(kind) &&
      Array.isArray(ids) && ids.length && ids.length<=spec[kind][2] && new Set(ids).size===ids.length &&
      ids.every(x=>keyOK(kind,x) && validDay(x.slice(0,10),day,kind))) {
      work=async()=>({version:1,kind,rows:await readPage(open,kind,ids)});
    } else return reply(400);
    let timer;
    try {
      const result=await Promise.race([work(),new Promise((_,reject)=>{
        timer=setTimeout(()=>reject(Error("Read deadline")),ms);
      })]);
      if (Buffer.byteLength(JSON.stringify(result))>4400000) return reply(413);
      return reply(200,result);
    } catch { return reply(503); }
    finally { clearTimeout(timer); }
  };
}
