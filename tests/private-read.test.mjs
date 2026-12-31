import { test } from "node:test";
import assert from "node:assert/strict";
import { generateKeyPairSync,sign,randomUUID } from "node:crypto";
import { makeReader } from "../lib/pdg/private-read.mjs";
import { RAW, DB } from "../lib/pdg/capture.mjs";
import { AFFILIATE_STORE } from "../lib/affiliate-events.mjs";
import { REPORT_STORE } from "../lib/affiliate-reporting.mjs";

const date="2026-12-31", clock=()=>new Date(date+"T20:59:07Z");
const {publicKey,privateKey}=generateKeyPairSync("ed25519");
const check=publicKey.export({format:"jwk"}).x;
const url="https://portdayguide.com/.netlify/functions/pdg-read";
const prod={deploy:{context:"production",published:true}};
const index={version:1,op:"index"};
const page=(kind,...ids)=>({version:1,op:"read",kind,ids});
const proof=(msg,stamp=String(clock().getTime()))=>stamp+"."+sign(null,
  Buffer.from("PDG1\nPOST\n"+url+"\n"+stamp+"\n"+JSON.stringify(msg)),privateKey).toString("base64url");
const req=(msg,header=proof(msg),target=url)=>new Request(target,{method:"POST",headers:{
  "x-pdg-proof":header,"content-type":"application/json"},body:JSON.stringify(msg)});
function fixture(){
  const state={};
  const open=name=>{
    state[name]??={};const db=state[name];
    return {
      async *list({prefix,paginate}){
        assert.equal(paginate,true);
        for(const key of Object.keys(db).filter(k=>k.startsWith(prefix)))
          yield {blobs:[{key,etag:"e"+key}]};
      },
      get:async key=>db[key]??null
    };
  };
  const run=makeReader(open,check,clock);
  const add=(name,val,d=date)=>{
    open(name);const key=d+"/"+randomUUID();state[name][key]={...val,date:d};return key;
  };
  const get=async msg=>{const r=await run(req(msg),prod);assert.equal(r.status,200);return r.json()};
  return {state,open,run,get,add};
}

test("Private reader is closed before touching storage on missing configuration, bad credentials or non-production",async()=>{
  let used=0;
  for (const [r,context,verifier] of [
    [req(index),prod,null],[req(index,check),prod,check],
    [req(index,proof(index,String(clock().getTime()-90001))),prod,check],
    [req(index,proof(index,String(clock().getTime()+100000))),prod,check],
    [req(page("h",date),proof(index)),prod,check],
    [req(index),prod,generateKeyPairSync("ed25519").publicKey.export({format:"jwk"}).x],[req(index,""),prod,check],
    [req(index),{deploy:{context:"production",published:false}},check],
    [req(index),{deploy:{context:"deploy-preview"}},check],[req(index),{},check],
    [req(index,proof(index),url+"?key=unsafe"),prod,check],[new Request(url),prod,check],
    [req(index,proof(index),url.replace("portdayguide.com","example.org")),prod,check]
  ]) {
    const res=await makeReader(()=>used++,verifier,clock)(r,context);
    assert.equal(res.status,404);assert.equal(await res.text(),"");
    assert.match(res.headers.get("cache-control"),/no-store/);assert.equal(res.headers.has("Access-Control-Allow-Origin"),false);
  }
  assert.equal(used,0);
});
test("The allowlist cannot read control data, arbitrary keys, excessive batches or expired views",async()=>{
  const {run,state}=fixture();
  for (const q of [page("t","rollup-status"),page("constructor",date),page("v","2026-01-01/"+randomUUID()),
    page("h",date,date),page("a","../"+date),page("t","2026-02-31"),{...index,store:DB},
    page("v",...Array.from({length:65},()=>date+"/"+randomUUID())),{...index,pad:"x".repeat(8500)}]){
    assert.equal((await run(req(q),prod)).status,400);
  }
  assert.deepEqual(state,{});
});
test("A paginated snapshot retains genuine ChatGPT clicks, separates planning, skips QA and never returns arbitrary fields",async()=>{
  const {get,state,add}=fixture();
  for(let i=0;i<68;i++)add(RAW,{page:"/ports",device:"mobile",country:"FR",source:"ai",input:"hidden"});
  add(RAW,{page:"/ports",device:"desktop",country:"US",source:"direct"},"2026-11-01");
  add(AFFILIATE_STORE,{type:"click",page:"/planner",product:"test1",campaign:"planner",placement:"hero",source:"ai-search",referrer:"hidden"});
  add(AFFILIATE_STORE,{type:"tool_complete",page:"/planner",tool:"cruise-planner"});
  add(AFFILIATE_STORE,{type:"page_arrival",page:"/planner"});
  add(AFFILIATE_STORE,{test:true});add(AFFILIATE_STORE,{unknown:1});
  state[DB]={"first-full-day":"2027-01-01",search:"hidden"};
  state[REPORT_STORE]={latest:"hidden"};
  const list=await get(index);assert.deepEqual(list.counts,{a:5,v:68,h:0,t:0});
  assert.equal(list.batches.length,3);
  assert.deepEqual((await get(index)).batches,list.batches);
  add(RAW,{page:"/blog",device:"mobile",country:"DE",source:"ai"});
  const flat=[];
  for(const [kind,,ids] of list.batches)flat.push(...(await get(page(kind,...ids))).rows);
  assert.equal(JSON.stringify(flat).includes("hidden"),false);
  assert.equal(flat.filter(x=>x[0][0]==="V").length,68);
  assert.equal(flat.filter(x=>x[0][0]==="P").length,2);
  assert.equal(flat.filter(x=>x[0][0]==="C"&&x[0][6]==="ai-search").length,1);
  assert.equal(flat.filter(x=>x[0][0]==="X").length,1);
  assert.equal(flat.filter(x=>x[0][0]==="I").length,1);
});
test("Archives expose only reconciled counts with the original dimensions, never private sync state",async()=>{
  const {get,state,run}=fixture();
  const d="2026-10-03";
  const report={date:d,rows:[{page:"/ports",product:"P1",campaign:"camp",placement:"card",clicks:2}],recordedClicks:2,notes:"hidden"};
  state[REPORT_STORE]={["daily/"+d]:report};
  state[DB]={["traffic/"+d]:{status:"complete",date:d,views:3,landings:1,pages:{"/ports":3},entries:{"/ports":1},
    devices:{mobile:3},countries:{US:3},channels:{internal:2,google:1},other:"hidden"}};
  const a=await get(page("h",d)),t=await get(page("t",d));
  assert.deepEqual(a.rows[0][1],["C",d,"/ports","P1","camp","card","unspecified",2,"daily"]);
  assert.deepEqual(t.rows[0][0],["T",d,3,1]);assert.ok(!JSON.stringify([a,t]).includes("hidden"));
  report.recordedClicks=3;assert.equal((await run(req(page("h",d)),prod)).status,503);
});
test("Timeouts and missing records cannot turn a partial fetch into a successful empty result",async()=>{
  const {run}=fixture();
  assert.equal((await run(req(page("h",date)),prod)).status,503);
  const slow=makeReader(()=>({get:()=>new Promise(()=>{})}),check,clock,8);
  const result=await slow(req(page("v",date+"/"+randomUUID())),prod);
  assert.equal(result.status,503);assert.equal(await result.text(),"");
});
