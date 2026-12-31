import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {guardSource} from '../lib/pdg/guard.mjs';
import {excludedBrowser,excludedRequest} from '../lib/pdg/exclude.mjs';
import {createViewSender} from '../lib/pdg/public.mjs';
import {compact} from '../lib/pdg/rollup.mjs';
import control from '../netlify/functions/pdg-control.mjs';

const origin='https://portdayguide.com', settings='/.netlify/functions/pdg-control';
function fake({ua='Mozilla/5.0 (iPhone) Mobile Safari ChatGPT/1.2026.342',hash='',storage=true,referrer='https://chatgpt.com/c/abc',search='?utm_source=chatgpt.com',cookie='',path='/planner'}={}){
 const events={},data=new Map(),requests=[];
 const w={URL,URLSearchParams,location:new URL(origin+path+search+hash),navigator:{userAgent:ua},
  document:{referrer,visibilityState:'visible',addEventListener(){},get cookie(){return cookie;},set cookie(v){if(storage)cookie=v.split(';')[0];}},
  addEventListener:(name,fn)=>events[name]=fn,
  fetch:async(url,opts)=>{requests.push([url,JSON.parse(opts.body)])},
  history:{state:null,replaceState(_,__,href){w.location=new URL(href)}}
 };
 w.top=w.self=w.window=w.document.defaultView=w;
 if(storage){
  w.localStorage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};
  w.sessionStorage=w.localStorage;
 }
 vm.runInNewContext(guardSource,w);
 return {w,events,requests,data};
}
test('Genuine ChatGPT in-app and web requests stay eligible. No operator state is set',()=>{
 for(const ua of ['Mozilla/5.0 (iPhone) ChatGPT/1.2026.342 Safari','Mozilla/5.0 (Linux; Android; Cubot X) Chrome/133','Mozilla/5.0 (Macintosh) Chrome/142 Mobile Safari/605']){
  for(const source of [{search:''},{search:'?utm_source=chatgpt.com',referrer:''},{search:'?utm_source=chatgpt',referrer:''},{search:'',referrer:'https://chat.openai.com/'}]){
   const {w,data,events,requests}=fake({ua,...source});
   assert.equal(w.__pdgReview.mode(),'normal');
   w.__pdgReview.ready();
   const target={closest(){return this}};
   events.click({type:'click',target,preventDefault(){assert.fail('Blocked a reader');}});
   assert.equal(excludedBrowser(w),false);assert.equal(w.document.cookie,'');assert.equal(data.size,0);
   assert.equal(createViewSender(w)(),true);
   assert.deepEqual(requests[0][1],{page:'/planner',source:'ai'});
   assert.equal(excludedRequest(new Headers({'user-agent':ua,referer:origin+'/?utm_source=chatgpt.com'}),origin),false);
  }
 }
});
test('Owner preference takes priority over tags and rechecks live, without confusing internal navigation',()=>{
 const {w,requests}=fake();
 const send=createViewSender(w);
 w.localStorage.setItem('pdg.exclude.owner.v1','1');assert.equal(send(),false);
 w.localStorage.removeItem('pdg.exclude.owner.v1');assert.equal(send(),true);
 w.location.pathname='/';assert.equal(send(),true);assert.equal(requests[1][1].source,'internal');
 w.document.cookie='__Host-pdg-owner=1';w.location.pathname='/blog';assert.equal(send(),false);
 assert.equal(requests.length,2);
});
test('No source/UTM substring blocks normal traffic. Reserved exact test markers and known bots do',()=>{
 assert.equal(fake({cookie:'other=__Host-pdg-owner=1',search:'?utm_campaign=test&test=1'}).w.__pdgReview.mode(),'normal');
 const {w}=fake({hash:'#pdg-qa',storage:false});
 assert.equal(excludedBrowser(w),true);assert.equal(w.location.hash,'');
 assert.equal(fake({path:settings,storage:false}).w.__pdgReview.set('owner'),false);
 for(const ua of ['Mozilla (compatible; ChatGPT-User/1.0; +https://openai.com/bot)','OpenAI-Operator/1','GPTBot/1','OAI-SearchBot/1','HeadlessChrome/148.0','Playwright','PDG-QA/1.0']){
   const {w}=fake({ua});assert.equal(excludedBrowser(w),true);
   assert.equal(excludedRequest(new Headers({'user-agent':ua}),origin),true);
 }
});
test('Settings are browser-local, not indexable, not a redirect and accept no remote writes',async()=>{
 const url=origin+settings+'?visit=https://untrusted.invalid';
 const r=await control(new Request(url));
 assert.equal(r.status,200);assert.equal(r.headers.get('x-frame-options'),'DENY');
 assert.match(r.headers.get('cache-control'),/no-store/);assert.match(r.headers.get('x-robots-tag'),/noindex/);
 assert.equal(r.headers.has('set-cookie'),false);
 const html=await r.text();assert.ok(!html.includes('untrusted.invalid'));assert.ok(!html.includes('fetch('));
 assert.equal((await control(new Request(url,{method:'POST'}))).status,405);
});
test('Explicitly tagged legacy test rows cannot inflate traffic even across a checkpoint',async()=>{
 const date='2026-12-28';
 const data=new Map(Array.from({length:19},(_,i)=>[date+'/'+String(i).padStart(2,'0'),{date,page:'/planner',source:'ai',country:'US',device:'mobile',isTest:i%2===0}]));
 const raw={async *list(){yield {blobs:[...data.keys()].map(key=>({key}))}},async get(k){return data.get(k)}};
 const store=new Map(),db={get:async k=>store.get(k),setJSON:async(k,v)=>store.set(k,structuredClone(v)),delete:async k=>store.delete(k)};
 const affiliate=async()=>({date,invalidRecords:0,recordedClicks:0,rows:[],planningRows:[]});
 assert.equal(await compact({raw,db,date,affiliate,max:16}),null);
 const daily=await compact({raw,db,date,affiliate});
 assert.equal(daily.views,9);assert.equal(daily.landings,9);assert.equal(daily.excludedTests,10);
});

import {createIntake} from '../lib/pdg/capture.mjs';
import {pages} from '../lib/pdg/pages.mjs';
import {createMeasurementClient} from '../lib/measurement-client.mjs';
import {createHandler} from '../netlify/functions/affiliate-click.mjs';
import {readClickDays} from '../lib/affiliate-reporting.mjs';

const production={deploy:{context:'production',published:true},geo:{country:{code:'US'}}};
const viator={type:'click',page:'/planner',placement:'card',product:'sample',campaign:'sample',source:'ai-search'};
const view={page:'/planner',source:'ai'};
function post(name,payload,extra={}){
  return new Request(origin+'/.netlify/functions/'+name,{
    method:'POST',headers:{origin,'user-agent':'Mozilla/5.0 (iPhone) Mobile ChatGPT/1.2026.342',
      'content-type':'application/json','sec-fetch-site':'same-origin',...extra},body:JSON.stringify(payload)
  });
}
test('Both intake paths discard review traffic even when tagged as a genuine ChatGPT arrival',async()=>{
  const stored=[];
  const open=()=>({setJSON:async(k,v)=>stored.push(v)});
  const capture=createIntake(open,pages,()=>true),click=createHandler(open);
  for(const headers of [
    {cookie:'__Host-pdg-owner=1'},{cookie:'other=1; __Host-pdg-qa=1'},
    {'x-pdg-internal':'1'},{'x-pdg-test':'1'},{'signature-agent':'"https://chatgpt.com"'},
    {'signature-agent':'https://chatgpt.com/'},{'user-agent':'Mozilla/5.0 ChatGPT-User/1.0'},
    {'user-agent':'PDG-QA/1.0'},{'user-agent':'ChatGPT-Agent/1.0'},{'user-agent':'Playwright'},
    {'user-agent':'Googlebot/2.1'},{'user-agent':'OAI-SearchBot/1.0'},{'user-agent':''},
    {purpose:'prefetch'},{'sec-purpose':'prefetch;prerender'},{'sec-gpc':'1'},{dnt:'1'}
  ]){
    assert.equal((await capture(post('pdg-view',view,headers),production)).status,204);
    assert.equal((await click(post('affiliate-click',viator,headers),production)).status,204);
  }
  for(const flag of [{isOwner:true},{isTest:true},{pdg_test:'1'},{trafficType:'internal'},{qa:1}]){
    await capture(post('pdg-view',{...view,...flag}),production);
    await click(post('affiliate-click',{...viator,...flag}),production);
  }
  for(const ctx of [{deploy:{context:'deploy-preview'}},{deploy:{context:'production',published:false}}]){
    await capture(post('pdg-view',view),ctx);
    await click(post('affiliate-click',viator),ctx);
  }
  assert.deepEqual(stored,[]);
  const real={referer:origin+'/?utm_source=chatgpt.com',cookie:'not_a_user_id=never-store'};
  await capture(post('pdg-view',view,real),production);
  await click(post('affiliate-click',viator,real),production);
  assert.equal(stored.length,2);assert.equal(stored[0].source,'ai');assert.equal(stored[1].source,'ai-search');
  assert.deepEqual(Object.keys(stored[0]).sort(),['country','date','device','page','source']);
  assert.deepEqual(stored[1],{...viator,date:stored[1].date});
  assert.doesNotMatch(JSON.stringify(stored),/never-store|utm_source|iPhone/);
});
test('Internal visits suppress views, arrivals, completions and clicks including in an ordinary browser',()=>{
  for(const cfg of [{hash:'#pdg-qa'},{cookie:'__Host-pdg-owner=1'},{cookie:'__Host-pdg-qa=1'},
    {ua:'OAI-SearchBot/1.0'},{search:'?utm_source=chatgpt.com&pdg_test=1'},{webdriver:true}]){
    const {w,requests}=fake(cfg);
    if(cfg.webdriver)w.navigator.webdriver=true;
    const send=createMeasurementClient(w);
    assert.equal(createViewSender(w)(),false);
    for(const e of [viator,{type:'page_arrival'},{type:'tool_complete',tool:'cruise-planner'}])assert.equal(send(e),false);
    assert.equal(requests.length,0);
  }
});
test('The operator can opt out and reset on the control page only',()=>{
  const {w}=fake({path:settings});
  assert.equal(w.__pdgReview.set('owner'),true);
  assert.equal(w.__pdgReview.mode(),'owner');
  w.location=new URL(origin+'/planner?utm_source=chatgpt.com');
  assert.equal(w.__pdgReview.set('normal'),false);
  assert.equal(excludedBrowser(w),true);
  w.location=new URL(origin+settings);
  assert.equal(w.__pdgReview.set('normal'),true);
  assert.equal(w.__pdgReview.mode(),'normal');
});
test('An internal sponsored card never navigates, including before hydration and on a newly inserted link',()=>{
  for(const op of ['pointerdown','touchstart','click','auxclick','contextmenu','keydown','dragstart']){
    const {events}=fake({cookie:'__Host-pdg-owner=1'});
    let href='https://www.viator.com/tours/item?pid=example',blocked=false,stopped=false;
    const link={nodeType:1,style:{},matches:()=>true,closest(){return this},getAttribute:()=>href,setAttribute:(_,v)=>{href=v}};
    events[op]({type:op,target:link,key:'Enter',isTrusted:true,preventDefault(){blocked=true},stopImmediatePropagation(){stopped=true}});
    if(['pointerdown','touchstart'].includes(op))assert.equal(href,'#pdg-link-preview');
    else assert.ok(blocked&&stopped,op);
  }
});
test('Reader clicks have one tracked destination and keep recognized ChatGPT sources',()=>{
  for(const cfg of [{search:'?utm_source=chatgpt.com'},{search:'?utm_source=ChatGPT'},
    {search:'?utm_source=chat.openai.com'},{search:'',referrer:'https://chat.openai.com/c/abc'},
    {search:'',referrer:'https://chatgpt.com/'}]){
    const {w,requests}=fake(cfg);
    const send=createMeasurementClient(w),show=createViewSender(w);
    assert.equal(show(),true);assert.equal(show(),false);
    assert.equal(send(viator),true);assert.equal(send(viator),false);
    assert.equal(requests.length,2);assert.equal(requests[0][1].source,'ai');assert.equal(requests[1][1].source,'ai-search');
    w.location.pathname='/ports';assert.equal(show(),true);assert.equal(requests[2][1].source,'internal');
  }
});
test('Private, non-sitemap and malformed inputs cannot be persisted by the page collector',async()=>{
  const capture=createIntake(()=>assert.fail('storage'),pages,()=>true);
  for(const page of ['/terms','/privacy','/share','/ports/unknown-path','/planner?name=private','/blog#private']){
    assert.equal((await capture(post('pdg-view',{...view,page}),production)).status,400);
  }
  assert.equal((await capture(post('pdg-view',{...view,referrer:'https://example.org'}),production)).status,400);
  assert.equal((await capture(post('pdg-view',view,{origin:'https://example.org'}),production)).status,403);
  assert.equal((await capture(new Request(origin+'/.netlify/functions/pdg-view'),production)).status,405);
});
test('Rebuilding the private daily counts filters only clearly flagged test events',async()=>{
  const date='2026-12-28';
  const events=[{...viator,date},{...viator,date,isTest:true},{...viator,date,isOwner:true}];
  const store={async *list(){yield {blobs:events.map((_,i)=>({key:date+'/'+i}))}},get:async k=>events[Number(k.split('/')[1])]};
  const [day]=await readClickDays(store,[date]);
  assert.equal(day.recordedClicks,1);assert.equal(day.excludedTestClicks,2);
  assert.equal(day.rows[0].source,'ai-search');
});
test('The production build covers exactly the public sitemap', {skip:!process.env.TEST_BASE_URL},async()=>{
  const base=new URL(process.env.TEST_BASE_URL);
  assert.equal(base.hostname,'127.0.0.1');
  const res=await fetch(new URL('/sitemap.xml',base),{redirect:'error',headers:{'X-PDG-Test':'1','User-Agent':'PDG-QA/1.0'}});
  assert.equal(res.status,200);
  const xml=await res.text();
  const paths=Array.from(xml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g),m=>new URL(m[1]).pathname.replace(/\/$/,'')||'/');
  assert.deepEqual([...new Set(paths)].sort(),Object.keys(pages).sort(),'Update lib/pdg/pages.mjs with the sitemap paths');
});
