import {getStore} from '@netlify/blobs';
import {RAW,DB} from '../../lib/pdg/capture.mjs';
import {roll} from '../../lib/pdg/rollup.mjs';
import {readClickDays} from '../../lib/affiliate-reporting.mjs';
import {AFFILIATE_STORE} from '../../lib/affiliate-events.mjs';
const open=name=>getStore({name,consistency:'strong'});
export default async function handler(_req,ctx){
  if(ctx?.deploy?.context!=='production'||ctx.deploy.published===false||process.env.PDG_ENABLED==='0')return;
  const db=open(DB);
  try{
    await roll({db,raw:open(RAW),affiliate:async(date,deadline)=>
      (await readClickDays(open(AFFILIATE_STORE),[date],{maxRecords:20000,deadline:deadline-1000}))[0]});
  }catch{throw Error('PDG: rollup incomplete. Private data retained.');}
}
export const config={schedule:'19 * * * *'};
