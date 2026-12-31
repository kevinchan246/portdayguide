import {flaggedEvent} from './exclude.mjs';
import {CHANNELS,allowed} from './public.mjs';
import {ISO,plus,valid} from './capture.mjs';
import {createHash} from 'node:crypto';
const total=record=>Object.values(record).reduce((a,b)=>a+b,0);
export async function allKeys(store,prefix=''){
  const keys=[];
  for await(const part of store.list({paginate:true,prefix})){
    for(const {key} of part.blobs){if(!key.startsWith(prefix))throw Error('Mismatched prefix');keys.push(key);}
  }
  return [...new Set(keys)].sort();
}
const get=(store,key)=>store.get(key,{type:'json'});
const add=(record,k)=>record[k]=(record[k]??0)+1;
export function accumulate(row,e){
  if(e?.date!==row.date||!allowed(e.page)||!CHANNELS.includes(e.source)||!['mobile','desktop','tablet'].includes(e.device)||
    typeof e.country!=='string'||!/^[A-Z]{2}$/.test(e.country))throw Error('Invalid or unavailable view');
  row.views++;add(row.pages,e.page);add(row.channels,e.source);add(row.devices,e.device);add(row.countries,e.country);
  if(e.source!=='internal'){add(row.entries,e.page);row.landings++;}
}
export async function compact({raw,db,affiliate,date,deadline=Infinity,max=1600}){
  if(!valid(date))throw Error('Invalid date');
  const keys=await allKeys(raw,date+'/');
  const hash=createHash('sha256').update(JSON.stringify(keys)).digest('hex');
  const checkpoint='work/'+date;
  const old=await get(db,checkpoint);
  const row=old?.hash===hash?old.row:{date,views:0,landings:0,pages:{},channels:{},countries:{},devices:{},entries:{}};
  let offset=row.views+(row.excludedTests||0),start=offset;
  while(offset<keys.length&&Date.now()<deadline-3500&&offset-start<max){
    const records=await Promise.all(keys.slice(offset,offset+16).map(k=>get(raw,k)));
    for(const e of records){
      if(flaggedEvent(e))row.excludedTests=(row.excludedTests||0)+1;
      else accumulate(row,e);
    }
    offset+=records.length;
    if(offset%320===0)await db.setJSON(checkpoint,{hash,row});
  }
  if(offset<keys.length||Date.now()>=deadline-3500){
    await db.setJSON(checkpoint,{hash,row});return null;
  }
  if(row.views+(row.excludedTests||0)!==keys.length||[row.channels,row.devices,row.countries,row.pages].some(m=>total(m)!==row.views)||total(row.entries)!==row.landings)throw Error('Invalid daily totals');
  const a=await affiliate(date,deadline);
  if(!a||a.date!==date||a.invalidRecords!==0||a.recordedClicks!==a.rows.reduce((s,r)=>s+r.clicks,0))throw Error('Invalid affiliate day');
  const sum=kind=>a.planningRows.filter(r=>r.type===kind).reduce((s,r)=>s+r.events,0);
  const output={...row,arrivals:sum('page_arrival'),completions:sum('tool_complete'),clicks:a.recordedClicks,
    outbound:a.rows,tools:a.planningRows.filter(r=>r.type==='tool_complete'),status:'complete'};
  await db.setJSON('traffic/'+date,output);
  if(old||offset-start>=320)await db.delete(checkpoint);
  return output;
}
export async function roll({db,raw,affiliate,now=new Date(),deadline=Date.now()+24500}){
  const today=ISO(now);
  let first=await get(db,'first-full-day');
  if(!first){
    first=plus(today,1);
    await db.setJSON('first-full-day',first);
  }
  if(!valid(first))throw Error('Check start day');
  // The hourly run leaves a heartbeat. A missing UTC day must never turn into a zero.
  const heartbeat=await get(db,'alive/'+today)||{hours:[]};
  const hour=now.getUTCHours();
  if(!heartbeat.hours.includes(hour))await db.setJSON('alive/'+today,{hours:[...heartbeat.hours,hour]});
  const days=new Set(await allKeys(db,'traffic/'));
  // Avoid racing requests finishing at midnight. Oldest gaps are retried hourly.
  const end=plus(today,now.getUTCHours()>=1?-1:-2);
  for(let d=first>plus(today,-29)?first:plus(today,-29);d<=end;d=plus(d,1)){
    if(days.has('traffic/'+d))continue;
    if(Date.now()>deadline-5000)return;
    const activity=await get(db,'alive/'+d);
    if(!activity?.hours?.length || new Set(activity.hours).size<24)continue;
    const finished=await compact({db,raw,affiliate,date:d,deadline});
    if(!finished)return;
  }
  await db.setJSON('rollup-status',{checkedAt:now.toISOString(),first,end});
}
export async function expire(raw,db,now=new Date(),deadline=Date.now()+24000){
  const today=ISO(now);
  let count=0;
  for(const [store,prefix,days] of [[db,'alive/',31],[db,'work/',30],[db,'traffic/',365],[raw,'',30]]){
    const cutoff=plus(today,1-days);
    for await(const part of store.list({paginate:true,prefix})){
      const expired=part.blobs.map(b=>b.key).filter(k=>{const d=k.slice(prefix.length,prefix.length+10);return k.startsWith(prefix)&&valid(d)&&d<cutoff;});
      for(let i=0;i<expired.length;i+=12){
        if(Date.now()>deadline-1500)return count;
        const batch=expired.slice(i,i+12);
        await Promise.all(batch.map(k=>store.delete(k)));count+=batch.length;
      }
    }
  }
  return count;
}
