import {getStore} from '@netlify/blobs';
import {RAW,DB} from '../../lib/pdg/capture.mjs';
import {expire} from '../../lib/pdg/rollup.mjs';
export default async function handler(_req,ctx){
  if(ctx?.deploy?.context!=='production'||ctx.deploy.published===false)return;
  await expire(getStore(RAW),getStore(DB));
}
export const config={schedule:'43 3,9,15,21 * * *'};
