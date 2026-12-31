import {allowed,CHANNELS} from './public.mjs';
const reply=status=>new Response(null,{status,headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex'}});
export const RAW='pdg-views-v1', DB='pdg-private-v1';
export const ISO=d=>new Date(d).toISOString().slice(0,10);
export const plus=(d,n)=>ISO(+new Date(d)+86400000*n);
export const valid=d=>typeof d==='string' && /^\d{4}-\d\d-\d\d$/.test(d)&&Number.isFinite(Date.parse(d))&&ISO(d)===d;
export const device=ua=>/iPad|tablet|Android(?!.*Mobile)/i.test(ua)?'tablet':/Mobile|iPhone|iPod|Android/i.test(ua)?'mobile':'desktop';
import {excludedRequest,flaggedEvent} from './exclude.mjs';
export function createIntake(open,catalog,enabled,now=()=>new Date()){
  return async (req,ctx)=>{
    if(req.method!=='POST')return reply(405);
    if(!enabled()||ctx?.deploy?.context!=='production'||ctx.deploy.published===false)return reply(204);
    const h=req.headers,ua=h.get('user-agent')||'';
    if(new URL(req.url).origin!=='https://portdayguide.com'||h.get('origin')!=='https://portdayguide.com'||
       (h.has('sec-fetch-site')&&h.get('sec-fetch-site')!=='same-origin'))return reply(403);
    if(!ua||excludedRequest(h,req.url))return reply(204);
    if(h.get('content-type')?.split(';')[0].trim()!=='application/json')return reply(415);
    if(Number(h.get('content-length'))>512)return reply(413);
    let payload;
    try{
      const reader=req.body.getReader(), chunks=[]; let size=0;
      while(true) {
        const {value,done}=await reader.read(); if(done)break;
        size+=value.length;if(size>512){await reader.cancel();return reply(413);} chunks.push(value);
      }
      payload=JSON.parse(Buffer.concat(chunks).toString());
    }catch{return reply(400);}
    if(flaggedEvent(payload))return reply(204);
    if(!payload||Object.keys(payload).length!==2||!allowed(payload.page)||!Object.hasOwn(catalog,payload.page)||!CHANNELS.includes(payload.source))return reply(400);
    const code=ctx?.geo?.country?.code;
    const date=ISO(now());
    const record={date,page:payload.page,source:payload.source,device:device(ua),country:typeof code==='string'&&/^[A-Z]{2}$/.test(code)?code:'ZZ'};
    try{await open(RAW).setJSON(date+'/'+crypto.randomUUID(),record);return reply(204);}
    catch{return reply(503);}
  };
}
