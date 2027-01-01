import { intent } from "./intent.mjs";
import { attach } from "./interpret.mjs";
import { detectPort } from "./ports.mjs";
import { chooseRoute } from "./route-choice.mjs";
import { matchesCampaign } from '@/lib/viator-links.mjs';
import {profilesBySlug} from "@/lib/shorepath";
import {shoreVisits} from "@/lib/shore-visits";
import {portAnswers} from "@/lib/port-search";
import {canonicalPortSlug,sourcePortSlug} from "@/lib/seo";
import routes from "./places.json";
import offers from "./offers.json";
const template="<section id=\"coz-planner\" class=\"cz\" aria-labelledby=\"cz-title\">\n <header class=\"cz-head\">\n  <div>\n   <div class=\"cz-kicker\"><svg viewBox=\"0 0 24 24\" width=\"21\" height=\"21\" aria-hidden=\"true\"><path d=\"m10 3 2.5 6.5L19 12l-6.5 2.5L10 21l-2.5-6.5L1 12l6.5-2.5z\" fill=\"currentColor\"/><path d=\"m19 0 1.4 3.6L24 5l-3.6 1.4L19 10l-1.4-3.6L14 5l3.6-1.4Z\" fill=\"#d86533\"/></svg> AI ride planner</div>\n   <h2 id=\"cz-title\">Where are you headed?</h2>\n   <p>Check your group fare and when to head back to the ship.</p>\n  </div>\n  <svg aria-hidden=\"true\" class=\"cz-art\" viewBox=\"0 0 265 100\" fill=\"none\" stroke=\"#25457d\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"2.3\">\n  <circle cx=\"185\" cy=\"49\" r=\"38\" fill=\"#ffdfbc\" stroke=\"none\"/>\n  <g stroke-width=\"2\"><path d=\"M61 53c16-1 21-18 9-23-10-5-18 8-5 10C94 46 105 8 135 23s18 31 40 29\" stroke-dasharray=\"3 7\"/><path d=\"M15 59h40l-6 10H24zM23 58l4-10h16l4 9m-17-9v-7h8v7\"/><path d=\"M11 73q7-4 14 0t14 0 14 0 14 0M15 82q7-4 14 0t14 0 14 0\" stroke=\"#6a95bf\"/></g>\n  <path d=\"M195 85q47-17 63 0M215 80q-6-18 5-44-3 26 1 43\" fill=\"#25457d\"/><path d=\"M220 37q-14-3-25 14 0-17 25-14-13-15-28-8 11-13 28 8-5-22 11-27-9 11-11 27 18-21 33-5-18-5-33 5 24-5 24 17-8-14-24-17\" fill=\"#25457d\" stroke-width=\"1.65\"/>\n  <path d=\"M85 81h115\"/><path d=\"M95 70v-8l10-4 14-14q2-2 8-2h28q6 0 10 5l10 11 12 3q5 1 5 7v7H95z\" fill=\"white\"/><path d=\"m114 58 11-11h12v11zm29 0V47h13l11 11z\" fill=\"#dbe8fa\"/><path d=\"M98 65h91\" stroke=\"#dc6836\" stroke-width=\"4\"/><path d=\"M132 41v-6h15v6\"/><circle cx=\"114\" cy=\"74\" r=\"7.2\" fill=\"#25457d\"/><circle cx=\"174\" cy=\"74\" r=\"7.2\" fill=\"#25457d\"/><path d=\"M113 74h2m58 0h2\" stroke=\"white\" stroke-width=\"4\"/>\n  </svg>\n </header>\n <div class=\"cz-tabs\" role=\"group\" aria-label=\"How to plan\"><button type=\"button\" data-mode=\"text\" aria-pressed=\"true\">Describe your trip</button><button type=\"button\" data-mode=\"fields\" aria-pressed=\"false\">Choose details</button></div>\n <form id=\"cz-text\" class=\"cz-form\">\n  <label for=\"cz-words\" class=\"sr-only\">Your pier, destination, group size and all-aboard time</label>\n  <div class=\"cz-prompt\"><textarea required id=\"cz-words\" rows=\"2\" maxlength=\"650\" placeholder=\"Four of us from Puerta Maya to Paradise Beach. All aboard at 5 pm. Keep costs low.\"></textarea>\n  <button class=\"cz-cta\" type=\"submit\">Plan my ride <svg width=\"19\" height=\"19\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" aria-hidden=\"true\"><path d=\"M3 12h17m-7-7 7 7-7 7\"/></svg></button></div>\n  <div class=\"cz-examples\"><span>Try a trip</span><button type=\"button\" data-example=\"0\">Paradise Beach · 4</button><button type=\"button\" data-example=\"1\">Chankanaab · 6</button><button type=\"button\" data-example=\"2\">Downtown · 2</button><button type=\"button\" data-example=\"3\">Group of 20</button></div>\n </form>\n <form id=\"cz-fields\" class=\"cz-form\" hidden>\n <p id=\"cz-review\" role=\"status\" hidden></p>\n <div class=\"cz-row\"><label>Starting pier<select id=\"cz-pier\" required><option value=\"\">Choose a pier</option><option value=\"maya\">Puerta Maya</option><option value=\"intl\">International Pier (SSA)</option><option value=\"langosta\">Punta Langosta</option></select></label>\n <label>Destination<select id=\"cz-dest\" required><option value=\"\">Choose a destination</option><option value=\"paradise\">Paradise Beach</option><option value=\"nachi\">Nachi Cocom</option><option value=\"chank\">Chankanaab Park</option><option value=\"town\">Downtown San Miguel</option></select></label></div>\n <div class=\"cz-row cz-four\"><label>Travelers<input required type=\"number\" min=\"1\" max=\"30\" id=\"cz-people\" step=\"1\" placeholder=\"1–30\" inputmode=\"numeric\"></label>\n <label>All aboard <small>· ship time</small><input type=\"time\" id=\"cz-aboard\" aria-describedby=\"cz-clock\"></label>\n <label>Priority<select id=\"cz-pref\"><option value=\"balance\">Balanced</option><option value=\"budget\">Spend less</option><option value=\"easy\">Less walking</option><option value=\"flexible\">Flexible timing</option></select></label>\n <label>Extra return time<select id=\"cz-extra\"><option value=\"0\">Standard buffer</option><option value=\"15\">+15 minutes</option><option value=\"30\">+30 minutes</option><option value=\"60\">+1 hour</option></select></label></div>\n <div class=\"cz-submit\"><p id=\"cz-clock\">Leave the time blank for fares only. Use the ship’s all-aboard time, not sail-away.</p><button type=\"submit\" class=\"cz-cta\">Plan my ride <span aria-hidden=\"true\">→</span></button></div>\n </form>\n <div class=\"cz-bottom\"><span>Works on your device · 3 piers, 4 destinations</span><a href=\"#coz-guide\">Read the fare guide ↓</a></div>\n <span id=\"cz-progress\" class=\"sr-only\" role=\"status\" aria-live=\"polite\"></span>\n <div id=\"cz-result\" hidden tabindex=\"-1\" aria-label=\"Your ride plan\" role=\"region\"></div>\n</section>\n";const loadingMarkup="<svg class=\"cz-boat\" width=\"26\" height=\"24\" viewBox=\"0 0 32 28\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><g><path d=\"M3 13h26l-5 7H8L3 13zM8 13l2-6h11l4 6M13 7V3h5v4\" /><path d=\"M11 10h10\" stroke=\"#ffcc96\"/></g><path d=\"M1 24q4-3 8 0t8 0 8 0 6 0\" stroke=\"#bbd8ff\"/></svg>Planning…";
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9\u3000-\u9fff]+/g,' ').trim();
const escList=(a,p='')=>p+a.map((s,i)=>'<option value="'+i+'">'+esc(s)+'</option>').join('');
const external=(url,s)=>'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(s)+' ↗</a>';
// Only allow exact products from their applicable server-side catalogues.
// No free text, addresses, party sizes or travel times are sent to Viator.
const rideSources = {
  '427966P14': ['cozumel', 'taxi-rates'],
  '5547956P69': ['cozumel', 'taxi-rates'],
  '320728P219': ['yokohama-tokyo', 'tokyo-to-yokohama-cruise-terminal'],
  '224692P6': ['yokohama-tokyo', 'tokyo-to-yokohama-cruise-terminal'],
  '128285P3360': ['yokohama-tokyo'],
  '5581339P15': ['yokohama-tokyo'],
  '101036P6': ['barcelona'],
  '11131P16': ['barcelona'],
  '242747P119': ['osaka'],
  '5525654P27': ['roatan', 'west-bay-beach-from-cruise-port'],
  '8717P8': ['george-town-grand-cayman', 'seven-mile-beach-from-port'],
  '167045P3': ['nassau'],
  '169734P10': ['costa-maya'],
  '5857SHUTTLE': ['juneau']
};
const pendingRideQueries = new Map();
function fetchRideData(params, timeout) {
  const path = '/api/viator/products?' + new URLSearchParams(params);
  if (!pendingRideQueries.has(path)) {
    const request = fetch(path, {
      referrerPolicy: 'no-referrer',
      signal: AbortSignal.timeout(timeout)
    }).then(res => res.ok ? res.json() : null)
      .catch(() => null)
      .finally(() => pendingRideQueries.delete(path));
    pendingRideQueries.set(path, request);
  }
  return pendingRideQueries.get(path);
}

function rideImage(href) {
  try {
    const url = new URL(href, location.origin);
    if (url.username || url.password) return null;
    if (url.origin === location.origin && url.pathname.startsWith('/v-img/')) return url.href;
    if (url.protocol !== 'https:' || url.port) return null;
    return /(^|\.)(viator\.com|tripadvisor\.com|tripadvisorcdn\.com|tacdn\.com)$/i.test(url.hostname) ? url.href : null;
  } catch { return null; }
}

async function rideOffer(code) {
  if (!Object.hasOwn(rideSources, code)) return null;
  const [port, intent] = rideSources[code];
  const data = await fetchRideData(intent ? {port, intent} : {port, strategy: 'attraction-v3'}, 20000);
  const created = Date.parse(data?.updatedAt);
  if (!Number.isFinite(created) || Date.now() - created > 3600000 || created > Date.now() + 60000) return null;
  if (!data?.campaign || !Array.isArray(data.products)) return null;
  const items = [...data.products, ...(Array.isArray(data.recommendations) ? data.recommendations.map(x => x?.product) : [])];
  const product = items.find(item => item?.productCode === code && matchesCampaign(item.productUrl, data.campaign));
  if (!product?.title?.trim() || !new URL(product.productUrl).pathname.replace(/\/$/, '').endsWith('-' + code)) return null;
  let unit = product.pricingPackageType;
  if (!unit && product.unitSelection) {
    const detail = await fetchRideData({selection: product.unitSelection}, 7500);
    if (detail?.productCode === code) unit = detail.pricingPackageType;
  }
  const basis = unit === 'PER_PERSON' ? 'per person' : unit === 'UNIT' ? 'per group' : '';
  const price = basis && Number.isFinite(product.price) && product.price > 0 && /^[A-Z]{3}$/.test(product.currency) ?
    new Intl.NumberFormat('en-US', {style: 'currency', currency: product.currency, maximumFractionDigits: product.price % 1 ? 2 : 0}).format(product.price) : '';
  return {product, price, basis, photo: rideImage(product.imageUrl)};
}

// Replacing a result detaches its slot, so slower responses never populate a different route.
async function showRideOffer(result, code, category, description, question = '') {
  if (!Object.hasOwn(rideSources, code)) return;
  const slot = document.createElement('div');
  slot.hidden = true;
  result.insertBefore(slot, result.querySelector('.cz-source'));
  try {
    const offer = await rideOffer(code);
    if (!slot.isConnected || !offer) return;
    const {product, price, basis, photo} = offer;
    const title = product.title.trim();
    const card = document.createElement('aside');
    card.className = 'cz-offer';
    card.setAttribute('aria-label', 'Optional Viator recommendation');
    card.innerHTML = '<span data-commission class="pdg-commission">We may earn a commission if you book through Viator.</span>' +
      '<div class="cz-listing' + (photo ? '' : ' cz-no-image') + '"><div class="cz-description">' +
      '<div class="cz-what">' + esc([category, product.duration].filter(Boolean).join(' · ')) + '</div>' +
      '<h4><a rel="sponsored nofollow noopener noreferrer" data-affiliate-placement="ride-planner" target="_blank"></a></h4>' +
      '<p>' + esc(description) + '</p><div class="cz-match-rate">' +
      (price ? 'From <strong>' + esc(price) + '</strong> ' + esc(basis) : 'Confirm pricing on Viator') +
      (category === 'Group inquiry' ? '<small>Ask for the total for all travelers and vehicles.</small>' : '') +
      '</div></div></div>';
    const link = card.querySelector('a');
    link.textContent = title;
    link.setAttribute('aria-label', title + ', opens on Viator');
    link.dataset.affiliateProduct = product.productCode;
    // Retain the complete URL, including all partner attribution supplied by the API.
    // The existing global review guard and click tracker also handle dynamic cards.
    link.setAttribute('href', product.productUrl);
    if (photo) {
      const image = document.createElement('img');
      const listing = card.querySelector('.cz-listing');
      image.className = 'cz-postcard';
      image.width = 160;
      image.height = 120;
      image.alt = product.imageAlt || title;
      image.referrerPolicy = 'no-referrer';
      image.decoding = 'async';
      image.onerror = () => { image.remove(); listing.classList.add('cz-no-image'); };
      image.src = photo;
      listing.prepend(image);
    }
    if (question) {
      const details = document.createElement('details');
      details.className = 'cz-inquiry';
      details.innerHTML = '<summary>What to ask the operator</summary><div><p></p><button type="button">Copy request</button><span role="status"></span></div>';
      const copy = details.querySelector('p');
      copy.textContent = question;
      details.querySelector('button').onclick = async () => {
        const status = details.querySelector('[role=status]');
        try {
          await navigator.clipboard.writeText(question);
          status.textContent = 'Copied';
        } catch {
          const range = document.createRange();
          range.selectNodeContents(copy);
          const selection = window.getSelection();
          selection?.removeAllRanges();
          selection?.addRange(range);
          status.textContent = 'Text selected. Use Copy on your device.';
        }
      };
      card.append(details);
    }
    slot.replaceWith(card);
  } catch {
    // A missing product or failed price lookup must never block a route.
  } finally {
    slot.remove();
  }
}

const names=Object.fromEntries(Object.values(profilesBySlug).map(p=>[canonicalPortSlug(p.slug),p.name]));
Object.assign(names,{'port-canaveral':'Port Canaveral','galveston':'Galveston','long-beach':'Long Beach & San Pedro','grand-cayman':'Grand Cayman',whittier:'Whittier'});
function walkFor(slug){
 const key=sourcePortSlug(slug),visit=shoreVisits[key],answer=portAnswers[key],profile=profilesBySlug[key];
 if(!visit||!profile)return;
 const [from,via,to]=visit.stops;
 const point=s=>[s,visit.area,profile.country].join(', ');
 return {port:slug,from,to,via,viaMap:point(via),fromMap:point(from),toMap:point(to),aliases:[visit.area],area:visit.area,direction:'walk',
 options:[{title:visit.area+' on foot',mode:'walking',best:'budget',time:'Check route',fare:'On foot',
 steps:[answer?.answer||profile.transport,visit.walk],note:'This walk starts at '+from+'. Allow extra time to reach it from your confirmed berth and to get back. Verify the walking route and accessibility locally.'}],
 source:answer?.url||'https://portdayguide.com/ports/'+slug,more:['https://portdayguide.com/ports/'+slug+'#walking-route']};
}
function preferred(slug,topic){
 const walk=walkFor(slug);
 const list=routes.filter(r=>r.port===slug);
 if(walk)list.push(walk);
 const priority=r=>topic==='yokohama-cruise-port-to-tokyo'?+(r.direction==='arrive'):topic.includes('castle')?+r.to.includes('Castle'):topic.includes('near-yokohama')?+(r.direction==='walk'):0;
 return list.sort((a,b)=>priority(b)-priority(a));
}
function mapRoute(r,o,ret=false){
 const u=new URL('https://www.google.com/maps/dir/');
 u.search=new URLSearchParams({api:1,origin:ret?r.toMap:r.fromMap,destination:ret?r.fromMap:r.toMap,travelmode:o.mode});
 if(r.viaMap)u.searchParams.set('waypoints',r.viaMap);
 return u.href;
}
function timeLabel(m){return (Math.floor(m/60)%12||12)+':'+String(m%60).padStart(2,'0')+' '+(m<720?'AM':'PM')}
const tripLabel=r=>r.from+' → '+r.to;
const displayOption=(o,n)=>{
 const cur=o.ppEUR?'EUR':o.ppUSD?'USD':'',pp=o.ppEUR||o.ppUSD;
 return (pp&&n>1)?o.fare+' · '+new Intl.NumberFormat('en-US',{style:'currency',currency:cur}).format(pp*n)+' for '+n+' at that rate':o.fare;
};
function subject(r,n,pref){
 const spare=r.direction==='walk'?'Walk':pref==='budget'?'Keep costs low':pref==='easy'?'Less walking':'Compare options';
 return n+' people from '+r.from+' to '+r.to+'. '+spare+'.'
}
function mountNetwork(holder,port,topic){
 const list=preferred(port,topic);
 if(!list.length)return ()=>{};
 const isWalk=list.every(r=>r.direction==='walk');
 const root=document.createElement('div');root.innerHTML=template;holder.append(root);
 const q=s=>root.querySelector(s),id=s=>q('#cz-'+s),result=id('result'),manual=id('fields'),describe=id('text'),words=id('words');
 const tabs=[...root.querySelectorAll('[data-mode]')];
 const copilot=attach(root);
 const unique=[],take=items=>items.forEach(r=>{if(!unique.some(x=>x.to===r.to)&&unique.length<3)unique.push(r)});
 take(list.filter(r=>r.direction!=='walk'));take(list);if(port==='yokohama-tokyo'&&topic!=='yokohama-cruise-port-to-tokyo')unique.splice(1,0,list.find(r=>r.from==='Tokyo hotel'));
 id('title').textContent=isWalk?'Getting around '+names[port]:'Plan your ride in '+names[port];
 q('.cz-head p').textContent=isWalk?'Follow the guide’s three stops or check a route from your berth.':'Compare routes, pickup points and costs for your group.';
 const cap=r=>r.direction==='walk'?r.area:r.to.replace('Port Canaveral · Cruise Terminal','Terminal').replace(' Cruise Terminal','').replace(' · Governor’s Beach','').trim();
 words.placeholder=subject(list[0],2,'easy');
 q('.cz-examples').innerHTML='<span>Try a trip</span>'+unique.map((r,i)=>'<button type="button" data-sample="'+i+'">'+esc(r.from==='Tokyo hotel'?'Tokyo hotel':cap(r))+'</button>').join('')+'<button type="button" data-custom>'+(isWalk?'From my terminal':'Other address')+'</button>';
 q('.cz-bottom').innerHTML='<span>'+list.length+' guide route'+(list.length===1?'':'s')+' · Works on your device</span><a href="#pdg-after-ride">Continue reading ↓</a>';
 root.insertAdjacentHTML('afterend','<span id="pdg-after-ride"></span>');
 manual.innerHTML='<p id="cz-review" role="status" hidden></p><div class="cz-row"><label class="full">Route<select required id="cz-route"><option value="">Choose a route</option>'+escList(list.map(tripLabel))+'<option value="custom">Other address · Google Maps</option></select></label></div>'+
 '<div class="cz-row" id="cz-address" hidden><label>From<input id="cz-place" maxlength="180" placeholder="Terminal, hotel or address"></label><label>To<input id="cz-target" maxlength="180" placeholder="Name and city or street address"></label></div>'+
 '<div class="cz-row"><label>Travelers<input id="cz-people" type="number" required min="1" max="30" value="2" step="1"></label><label>Priority<select id="cz-pref"><option value="balance">Compare options</option><option value="budget">Spend less</option><option value="easy">Less walking</option><option value="flexible">Flexible timing</option></select></label></div>'+
 '<div class="cz-row" id="cz-time-row"><label><span id="cz-due">Back on board by</span><input type="time" id="cz-aboard"></label><label>Total time to allow (min)<input type="number" id="cz-extra" min="1" max="1440" placeholder="Travel + waiting + buffer"></label></div>'+
 '<div class="cz-submit"><p id="cz-clock"></p>'+q('#cz-text .cz-cta').outerHTML+'</div>';
 const key=sourcePortSlug(port),profile=profilesBySlug[key],visit=shoreVisits[key],info=portAnswers[key];
 const route=id('route'),party=id('people'),pref=id('pref'),due=id('aboard'),reserve=id('extra');
 if(profile&&visit){
  id('place').setAttribute('list','cz-berths');id('target').setAttribute('list','cz-places');
  const options=items=>items.map(s=>'<option value="'+esc(s)+'"></option>').join('');
  const terminals=profile.pier.split(/,? or |, (?=.+ or )/).filter(Boolean);
  id('address').insertAdjacentHTML('beforeend','<datalist id="cz-berths">'+options(terminals.map(t=>t+', '+profile.name+', '+profile.country))+'</datalist><datalist id="cz-places">'+options([...new Set([...visit.stops,...profile.highlights])].map(t=>t+', '+profile.country))+'</datalist>');
 }
 let timer,reset=()=>{},active=null,inputFlags='',cancelled=false;
 function sync(clearTime=false){
   const custom=route.value==='custom',r=list[route.value];
   id('address').hidden=!custom;id('target').required=id('place').required=custom;
   id('time-row').hidden=custom;
   if(clearTime||custom){due.value=reserve.value=''}
   id('due').textContent=(r?.direction==='embark'?'Reach terminal by':r?.direction==='arrive'?'Reach destination by':port==='grand-cayman'?'Last tender at':'All aboard at')+' · optional';
   id('clock').textContent=custom?'Use the full address and city. Only Google Maps receives your route when you open the link.':'For a leave-by time, enter both a deadline and your total travel allowance, including queues and a safety margin. Use the ship’s clock ashore.';
 }
 const cancel=()=>{clearTimeout(timer);timer=null;reset();reset=()=>{};id('progress').textContent='';result.hidden=true;result.classList.remove('cz-arrived')};
 function mode(k){cancel();manual.hidden=k!=='fields';describe.hidden=k!=='text';tabs.forEach(t=>t.setAttribute('aria-pressed',String(t.dataset.mode===k)));id('review').hidden=true}
 tabs.forEach(t=>t.onclick=()=>mode(t.dataset.mode));route.onchange=()=>sync(true);
 q('[data-custom]').onclick=()=>{mode('fields');route.value='custom';sync(true);if(isWalk&&!id('target').value)id('target').value=list[0].fromMap;id('place').focus()};
 root.addEventListener('input',cancel);
 root.querySelectorAll('[data-sample]').forEach(btn=>btn.onclick=()=>{
   cancel();const r=unique[+btn.dataset.sample];words.value=subject(r,2,r.direction==='walk'?'budget':+btn.dataset.sample===1?'budget':'easy');if(r.from==='Tokyo hotel')words.value=subject(r,2,'easy');words.dispatchEvent(new Event('input',{bubbles:true}));describe.requestSubmit()
 });
 function review(s){mode('fields');id('review').textContent=s;id('review').hidden=false;route.focus({preventScroll:true});id('review').scrollIntoView({block:'nearest'})}
 function start(r,n,p,optionIndex){
   if(timer)return;
   const run=()=>{if(cancelled)return;reset();timer=null;id('progress').textContent='';active={r,n,p};render(optionIndex);result.hidden=false;
     if(!matchMedia('(prefers-reduced-motion: reduce)').matches)result.classList.add('cz-arrived');result.focus({preventScroll:true});result.scrollIntoView({block:'start',behavior:'instant'})};
   const b=q('.cz-form:not([hidden]) .cz-cta'),before=b.innerHTML;
   reset=()=>{b.disabled=false;b.innerHTML=before;b.classList.remove('cz-working');b.form?.removeAttribute('aria-busy')};
   result.hidden=true;result.classList.remove('cz-arrived');
   if(matchMedia('(prefers-reduced-motion: reduce)').matches)return run();
   b.disabled=true;b.classList.add('cz-working');b.form.setAttribute('aria-busy','true');b.innerHTML=loadingMarkup;id('progress').textContent='Planning your ride…';timer=setTimeout(run,820)
 }

 words.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();describe.requestSubmit()}};
 manual.onsubmit=e=>{
   e.preventDefault();if(timer)return;
   let r=list[route.value];
   if(route.value==='custom'){
     const from=id('place').value.trim(),to=id('target').value.trim();
     if(!from||!to||norm(from)===norm(to))return review('Enter two different locations with their city names.');
     r={custom:true,from,to,fromMap:from,toMap:to,source:info?.url,options:['driving','transit','walking'].map((mode,i)=>({mode,best:['easy','budget','flexible'][i],title:['Driving','Public transit','Walking'][i],time:'Open map',fare:'Check locally',steps:[['Confirm the terminal gate and legal pickup point. Check vehicle capacity, parking and live traffic on the day.','Check whether service runs on your travel date and where to change. Confirm the last departure with the operator.','Verify a public pedestrian exit, any required port shuttle and a continuous walking path.'][i],...(info?['Port guide · '+info.answer]:[])],note:'A map search does not confirm a public route, fare or terminal access.'}))};
   }
   if(!!due.value!==!!reserve.value)return review('Enter both time fields or clear both for a route comparison.');
   id('review').hidden=true;start(r,+party.value,pref.value)
 };
 function render(optionIndex){
   const {r,n,p}=active;
   const choice=optionIndex??Math.max(0,r.options.findIndex(x=>x.best===p));
   const o=r.options[choice],walk=r.direction==='walk',multi=r.options.length>1;
   const target=due.value&&reserve.value?Number(due.value.slice(0,2))*60+Number(due.value.slice(3))-Number(reserve.value):null;
   const tripBack=!r.custom&&!['embark','arrive'].includes(r.direction);
   const timing=target===null?due.value?'All aboard at '+due.value+' ship time. Use Edit trip to add a travel allowance for a return target.':'':target<0?'Check the previous day and confirm your deadline.':(tripBack?'Start back by ':'Leave by ')+timeLabel(target)+' · '+reserve.value+' min before your deadline.';
   const source=[r.source,...(r.more||[])].filter(x=>x&&/^https:\/\//i.test(x));
   const body='<div class="cz-summary"><div><span class="cz-label">'+(walk?'Local walk':r.custom?'Map search':r.direction==='embark'?'To the ship':r.direction==='arrive'?'From the ship':'Day ashore')+(n?' · '+n+' traveler'+(n===1?'':'s'):'')+'</span><h3>'+esc(tripLabel(r))+'</h3></div><button type="button" id="cz-edit">Edit trip</button></div>'+
    (multi?'<div class="cz-routes" role="group" aria-label="Compare routes">'+r.options.map((a,i)=>'<button type="button" aria-pressed="'+(choice===i)+'" data-choose="'+i+'"><strong>'+esc(a.title)+'</strong><span>'+esc(a.time)+'</span><small>'+esc(a.fare)+'</small></button>').join('')+'</div>':'<h4 class="cz-sub">'+esc(o.title)+(walk?' · via '+esc(r.via):'')+'</h4>')+
    (o.ppEUR||o.ppUSD?'<p class="cz-total">'+esc(displayOption(o,n))+'</p>':'')+
    routeSchematic(r,o)+'<ol class="cz-plan">'+o.steps.map((s,i)=>'<li><b>'+esc(walk?(i===0?'Get to the start':'Walk via '+r.via):i===0?o.title:'Step '+(i+1))+'</b>'+esc(s)+'</li>').join('')+
    '<li><b>'+(timing?esc(timing):'Before you go')+'</b>'+esc(o.note)+'</li></ol>'+
    '<div class="cz-actions">'+external(mapRoute(r,o),'Get there on Google Maps')+external(mapRoute(r,o,true),tripBack&&!walk?'Return to port on Google Maps':'Reverse on Google Maps')+'<button type="button" id="cz-save">Save plan</button></div>';
   const skip=!n||r.custom||walk||o.mode==='walking'||p==='budget'||target!==null&&target<0||/wheelchair|accessib|scooter|mobility|step.free|no (ads|tours|offers|viator)|taxi only|already booked|轮椅|不推荐/i.test(inputFlags);
   const candidate=!skip&&offers.find(x=>x.port===port&&new RegExp(x.match,'i').test(r.from)&&new RegExp(x.to,'i').test(r.to)&&n<=(x.max||4));
   const isEntry=['barcelona','osaka','costa-maya','grand-cayman','juneau','nassau'].includes(port)&&r.direction!=='embark';
   const eligible=candidate&&(isEntry||o.mode==='driving'&&!/park at|drive and park|shuttle from mco/i.test(o.title))&&(port!=='grand-cayman'||r.from.startsWith('North'));
   result.innerHTML=body+(source.length?'<p class="cz-source">Sources · '+[...new Set(source)].map(s=>external(s,new URL(s).hostname.replace(/^www\./,''))).join(' · ')+'</p>':'');
   if (eligible) showRideOffer(result, candidate.code, isEntry ? 'Optional excursion' : 'Optional transfer', candidate.note);
   id('edit').onclick=()=>{mode('fields');route.focus()};
   result.querySelectorAll('[data-choose]').forEach(b=>b.onclick=()=>{const k=+b.dataset.choose;render(k);q('[data-choose="'+k+'"]').focus({preventScroll:true})});
   id('save').onclick=()=>{
     const lines=[tripLabel(r),n?n+' traveler(s)':'',o.title,o.time,displayOption(o,n),...o.steps,o.note,timing,mapRoute(r,o),mapRoute(r,o,true),...source];
     const u=URL.createObjectURL(new Blob([lines.join('\n')],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=u;a.download='PortdayGuide-'+port+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(u),5000)
   }
 }
 sync();return Object.assign(()=>{copilot.dispose();cancelled=true;cancel()},{ai:copilot,plan(index,ctx){
cancel();const r=list[index];inputFlags=ctx.raw;route.value=String(index);sync(true);party.value=ctx.n||"";pref.value=ctx.pref;
const prefer=/\b(?:train|rail|public transit|metro|public transport)\b|火车|电车|地铁|公交|坐车省钱/i.test(ctx.raw)&&!/\b(?:no|avoid|skip|without) (?:the |a )?(?:train|public|metro|rail)|不想坐|不要坐/i.test(ctx.raw)?"transit":/\b(?:taxi|cab|car|rideshare)\b|打车|出租车/i.test(ctx.raw)&&!/\b(?:no|avoid|skip|without) (?:the |a )?(?:taxi|cab|car)|不打车|不要出租车/i.test(ctx.raw)?"driving":null;
const match=prefer?r.options.findIndex(o=>o.mode===prefer):-1;
if(ctx.deadline&&r.direction!=="embark"&&r.direction!=="arrive"&&port!=="grand-cayman")due.value=ctx.deadline;
start(r,ctx.n,ctx.pref,match>=0?match:undefined)
}})
}
// Schematic waypoints follow the directions in rides/places.json.
// Show individual leg times only when the guide gives them.
function transitLegs(r, o) {
  if (!r || o?.mode !== 'transit') return null;
  const leg = (to, mode, line, time = '') => ({to, mode, line, time});
  const walk = (to, time) => leg(to, 'walk', 'Walk', time);
  switch (r.port) {
    case 'barcelona':
      if (o.title === 'Metro + Cruise Bus') return [
        leg('Zona Universitària', 'rail', 'L9 Sud'),
        leg('Drassanes', 'rail', 'L3'),
        walk('World Trade Center'),
        leg(r.to, 'bus', 'Cruise Bus')
      ];
      if (o.title === 'Cruise Bus + metro') return [
        leg('World Trade Center', 'bus', 'Cruise Bus'),
        walk('Drassanes'),
        leg('Paral·lel', 'rail', 'L3'),
        leg(r.to, 'rail', 'L2')
      ];
      break;
    case 'grand-cayman':
      if (o.title === 'Public bus 1 or 2') return [
        walk('Edward Street bus terminal'),
        leg('Stop near Governor’s Beach', 'bus', 'Bus 1 or 2'),
        walk(r.to)
      ];
      break;
    case 'juneau':
      if (o.title === 'Capital Transit and a walk') return [
        walk('Downtown Transit Center'),
        leg('Dredge Lake Road', 'bus', 'Bus 8, 3 or 4'),
        walk(r.to, '~30 min')
      ];
      break;
    case 'ketchikan':
      if (o.title === 'Ward Cove shuttle and walk') return [
        leg('Berth IV', 'bus', 'Shuttle', '~20 min'),
        walk('Downtown center', '~15 min'),
        walk(r.to)
      ];
      break;
    case 'skagway':
      if (o.title === 'SMART downtown shuttle') return [
        leg('Near 2nd Ave & Broadway', 'bus', 'SMART shuttle'),
        walk(r.to)
      ];
      break;
  }
  return null;
}

// These are ordered stops from the guide, not geographic coordinates.
function rideSchematicLegs(r, o) {
  const leg=(to,mode,line,time='',hint='')=>({to,mode,line,time,hint});
  if (r.custom) return null;
  if (o.mode==='walking' && r.via) return [leg(r.via,'walk','Walk'),leg(r.to,'walk','Walk')];
  if (o.mode==='transit') {
    if(r.port==='yokohama-tokyo'){
      const back=r.direction==='arrive';
      const pier=back?r.from:r.to;
      const shinko=pier.includes('Shinko'),daikoku=pier.includes('Daikoku');
      if(!shinko&&!daikoku&&!pier.includes('Osanbashi'))return null;
      const last=shinko?'Bashamichi':daikoku?'Motomachi-Chukagai':'Nihon-odori';
      const exit=shinko?'Exit 4':daikoku?'Taxi pickup':'Exit 3 or 4';
      const walkTime=shinko?'~10 min':'~7 min';
      if(back)return [
        daikoku?leg(last,'car','Booked car','~15 min'):leg(last,'walk','Walk',walkTime),
        leg('Yokohama','rail','Minatomirai Line','','Change trains'),
        leg(r.to,'rail','JR Tokaido Line')
      ];
      if(r.from==='Shibuya Station')return [
        leg(last,'rail','Toyoko → Minatomirai','~40 min',exit),
        leg(r.to,'walk','Walk',walkTime)
      ];
      const hnd=r.from.includes('Haneda');
      if(!hnd&&r.from!=='Tokyo Station')return null;
      return [
        leg('Yokohama','rail',hnd?'Keikyu Line':'JR Tokaido Line',hnd?'~30 min':'~25 min','Change trains'),
        leg(last,'rail','Minatomirai Line',shinko||daikoku?'':'~6 min',exit),
        daikoku?leg(r.to,'car','Taxi','~15 min'):leg(r.to,'walk','Walk',walkTime)
      ];
    }
    if(r.port==='osaka' && r.to==='Osaka Castle')return [
      leg('Osakako','walk','Walk','','C11'),
      leg('Tanimachi 4-chome','rail','Chuo Line','','C18 · Exit 9'),
      leg(r.to,'walk','Walk','~20 min')
    ];
    return transitLegs(r,o);
  }
  const bus=/shuttle|motorcoach/i.test(o.title);
  const walking=o.mode==='walking';
  const label=walking?'Walk':bus?(/motorcoach/i.test(o.title)?'Motorcoach':'Shuttle'):
    /drive and park/i.test(o.title)?'Drive & park':/taxi or/i.test(o.title)?'Taxi or booked car':
    /taxi/i.test(o.title)?'Taxi':/app pickup|rideshare/i.test(o.title)?'Car or rideshare':'Booked transfer';
  const time=/^(?:~?\d+(?:–\d+)? min(?: drive| by road)?|About 1½ hours)$/.test(o.time||'')?o.time.replace(/ drive| by road/,''):'';
  return [leg(r.to,walking?'walk':bus?'bus':'car',label,time)];
}
function routeSymbol(type){
  const shape={
    rail:'<rect x="5" y="3" width="14" height="15" rx="3"/><path d="M5 11h14M9 15h.1m5.9 0h.1M9 18l-3 3m9-3 3 3M12 3v8"/>',
    bus:'<rect x="4" y="3" width="16" height="16" rx="3"/><path d="M4 7h16M4 13h16M7 16h1m8 0h1M7 19v2m10-2v2"/>',
    walk:'<circle cx="14" cy="4" r="1.5"/><path d="m6 12 1-3 5-2 3 4 4 1m-7-5-2 7 4 2 1 5M10 14l-2 4-4 2"/>',
    car:'<path d="m4 10 2.4-5h11.2l2.4 5M4 10h16l2 3v5H2v-5zM5 18v2m14-2v2m-13-6h2m8 0h2"/>',
    ship:'<path d="m3 13 9-3 9 3-3 5m-12 0-3-5m4-1V6h10v6m-7-6V3h4v3m-2 4v6M3 20q2 2 4.5 0t4.5 0 4.5 0 4.5 0"/>',
    pin:'<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.4"/>',
    plane:'<path d="m2 14 8-5V4a2 2 0 0 1 4 0v5l8 5v2l-8-2v5l2 2H8l2-2v-5l-8 2Z"/>'
  };
  return '<svg width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.85" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+shape[type]+'</svg>';
}
function routeSchematic(r,o){
  const legs=rideSchematicLegs(r,o);
  if(!legs?.length)return '';
  const count=legs.length+1;
  const kind=name=>/Airport|\bHOU\b|\bIAH\b/i.test(name)?'plane':/Station$/i.test(name)?'rail':/pier|wharf|cruise|docks?|tender|berth|terminal|Moll Adossat|Puerta Maya|Punta Langosta/i.test(name)?'ship':'pin';
  const stop=(name,i,hint='')=>{
    const first=i===0,last=i===legs.length;
    return '<div class="rs-stop '+(first?'rs-origin':last?'rs-end':'rs-via')+'" style="--ix:'+i+'">'+
      '<span class="rs-dot">'+(first||last?routeSymbol(kind(name)):'')+'</span>'+
      '<span class="rs-place">'+esc(name)+(hint?'<small>'+esc(hint)+'</small>':'')+'</span></div>';
  };
  const line=(l,i)=>{
    const color=l.mode==='walk'?'foot':l.mode==='bus'?'water':l.mode==='car'?'road':i&&legs[i-1].mode==='rail'?'water':'main';
    return '<div class="rs-leg rs-'+color+'" style="--ix:'+i+'"><span class="rs-info"><span class="rs-vehicle">'+routeSymbol(l.mode)+esc(l.line)+'</span>'+
      (l.time?'<small>'+esc(l.time)+'</small>':'')+'</span><span class="rs-track" aria-hidden="true"></span></div>';
  };
  const desc=[r.from,...legs.map(l=>[l.line,l.time,l.to,l.hint].filter(Boolean).join(', '))].join(' → ');
  return '<div class="rs-figure" role="img" aria-label="Route diagram: '+esc(desc)+'"><div class="rs-itinerary rs-count-'+count+'" style="--count:'+count+'" aria-hidden="true">'+stop(r.from,0)+legs.map((l,i)=>line(l,i)+stop(l.to,i+1,l.hint)).join('')+'</div></div>';
}

const browsePorts=Object.keys(names).map(slug=>{
 const key=sourcePortSlug(slug),details=profilesBySlug[key],v=shoreVisits[key];
 return {slug,name:names[slug],country:details?.country||'United States',pier:details?.pier||'',areas:[v?.area].filter(Boolean),stops:v?.stops||[],highlights:details?.highlights||[]}
}).sort((a,b)=>a.name.localeCompare(b.name));
const onlyPort=key=>Object.hasOwn(names,key)?key:null;
const textPort=slug=>slug==='yokohama-tokyo'?'Yokohama':names[slug]||'All ports';
const dayPattern=/day (?:in|at|plan|trip|ashore)|day.*(?:itinerary|explor)|things to do|sightsee|what (?:can|should) (?:i|we) (?:see|do)|itinerary|port day|shore day|walk(?:ing)? tour|一日游|一日遊|岸上|逛逛|怎么玩|怎麼玩|一日行程|玩一天|游玩|遊玩|自由行|半日游/i;
const transferPattern=/airport|station|terminal|pier|cruise (?:ship|port)|how (?:can|do) (?:we|i) get|from .{2,45} to |transfer|ride to|taxi to|boarding|embark|disembark|train to|酒店|东京站|東京駅|地铁|机场|機場|车站|車站|从.{1,23}到|怎[么麼][去到]|交通|登船|接送|下船|上船|大栈桥|大棧橋|新港|大黑|大黒/i;
const validCount=n=>Number.isInteger(n)&&n>0&&n<=30?n:null;
const airportTopics={'port-canaveral':'/blog/future-of-cruise-ship-terminals/mco-to-port-canaveral','galveston':'/blog/hobby-airport-to-galveston-cruise','long-beach':'/blog/long-beach-airport-to-cruise-port','whittier':'/blog/alaska-one-way-vs-round-trip'};
const guidePage=slug=>airportTopics[slug]||'/ports/'+slug;
const yokohamaPort='yokohama-tokyo';
export function mountRide(host,articlePort,articleTopic=''){
 const original=onlyPort(articlePort)||onlyPort(canonicalPortSlug(articlePort));
 let port,control,section,words,details,answer,picker,topic,form,pending=null,prior=null,run=0,closed=false;
 const slot=document.createElement('div');slot.className='gp-slot';host.replaceChildren(slot);
 const q=sel=>slot.querySelector(sel),id=s=>q('#cz-'+s);
 const primary=()=>port||'cozumel';
 const chooseLabel=()=>textPort(port);
 const routeList=()=>port?preferred(port,topic):[];
 const focusResult=()=>{
  answer.hidden=false;answer.classList.add('cz-arrived');answer.focus({preventScroll:true});
  answer.scrollIntoView({block:'start',behavior:'instant'});
 };
 const clear=()=>{pending=null;answer.hidden=true;answer.replaceChildren();section.pdgLast=null;slot.pdgLast=null};
 const chip=(label,action,kind='')=> {
   const el=document.createElement('button');el.type='button';el.className='gp-chip '+kind;el.textContent=label;
   el.onclick=()=>{if(!closed&&el.isConnected)action()};return el;
 };
 function swap(next,raw='',keep=false){
   run++;
   if(!keep){pending=null;prior=null}
   control?.();slot.replaceChildren();
   port=onlyPort(next);
   topic=port===original?articleTopic:'';
   host.dataset.planningPort=port||'all';host.dataset.foreign=String(port!==original);
   control=primary()==='cozumel'?cozumel(slot,topic):mountNetwork(slot,port,topic);
   section=q('.cz');form=id('text');details=id('fields');words=id('words');answer=id('result');
   section.classList.add('gp-planner');
   words.value=raw;words.placeholder=port==='cozumel'?'Four of us from Puerta Maya to Paradise Beach. All aboard at 5 pm.':port?words.placeholder:'Plan a day in Yokohama, or get us from Barcelona Airport to Terminal D.';
   id('title').textContent='Where are you headed?';
   q('.cz-head p').textContent='Plan a day ashore or a ride to the ship. Ask about any port in our guides.';
   q('label[for="cz-words"]').textContent='Describe a trip at any cruise port';
   const container=document.createElement('div');container.className='gp-context';
   container.innerHTML='<label><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.9"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.6"/></svg><span></span><svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="m4 6 4 4 4-4"/></svg><select aria-label="Planning port"><option value="">All ports</option>'+browsePorts.map(t=>'<option value="'+esc(t.slug)+'">'+esc(t.name)+'</option>').join('')+'</select></label>';
   container.querySelector('span').textContent=chooseLabel();
   picker=container.querySelector('select');picker.value=port||'';
   picker.onchange=()=>{
     const p=picker.value,manual=!details.hidden;
     swap(p);
     if(manual&&p)q('[data-mode="fields"]').click();else words.focus({preventScroll:true});
   };
   q('.cz-tabs').appendChild(container);
   const examples=q('.cz-examples');
   if(!port)examples.innerHTML='<span>Try a trip</span>';
   if(port!==yokohamaPort)examples.append(chip('Yokohama day plan',()=>sample('Plan a day in Yokohama.'),'gp-sample'));
   if(port!=='cozumel')examples.append(chip('Cozumel taxi',()=>sample('Four people from Punta Langosta to Chankanaab. All aboard at 4:30 PM.'),'gp-sample'));
   if(!port)examples.append(chip('Tokyo to the ship',()=>sample('2 of us from Tokyo Station to Osanbashi. We want to spend less.'),'gp-sample'));
   if(port===yokohamaPort){
    examples.querySelector('span').after(chip('Waterfront day',()=>sample('Plan a day in Yokohama.'),'gp-sample'));
    examples.querySelector('[data-sample="3"]')?.remove();
   }
   if(!port){
    details.innerHTML='<div class="cz-row"><label class="full">Which port are you visiting?<select id="gp-manual"><option value="">Select a port</option>'+browsePorts.map(t=>'<option value="'+esc(t.slug)+'">'+esc(t.name)+'</option>').join('')+'</select></label></div>';
    q('#gp-manual').onchange=e=>{if(e.target.value){swap(e.target.value);q('[data-mode="fields"]').click()}};
   }
   const back=port&&port!==original;
   const bottom=q('.cz-bottom');
   bottom.innerHTML='<span>'+(!port?browsePorts.length+' destinations':back?'Planning for '+esc(names[port]):'Mention another port to switch')+'</span>'+
   (port===original&&port==='cozumel'&&articleTopic==='taxi-rates'?'<a href="#coz-guide">Read the fare guide ↓</a>':port?'<a href="'+esc(guidePage(port))+'">'+esc(chooseLabel())+' guide →</a>':'<a href="/ports">Browse port guides →</a>');
   if(back&&original)bottom.firstElementChild.replaceChildren(chip('Back to '+textPort(original),()=>{swap(original);words.focus({preventScroll:true})},'gp-reset'));
   if(raw)words.style.height=Math.min(155,Math.max(56,words.scrollHeight))+'px';
   words.addEventListener('input',()=>{run++;answer.hidden=true});
   q('[data-mode="fields"]').addEventListener('click',()=>{run++;pending=null});
 }
 function sample(s){words.value=s;words.dispatchEvent(new Event('input',{bubbles:true}));form.requestSubmit()}
 function panel(label,title,note=''){
  answer.innerHTML='<div class="cz-summary"><div><span class="cz-label">'+esc(label)+'</span><h3>'+esc(title)+'</h3></div><button type="button" class="gp-edit">Edit trip</button></div>'+(note?'<p class="gp-lead">'+esc(note)+'</p>':'')+'<div class="gp-body"></div>';
  q('.gp-edit').onclick=()=>{words.focus({preventScroll:true});words.scrollIntoView({block:'center'});words.select()};
  return q('.gp-body');
 }
 function choices(body,items){
  const tray=document.createElement('div');tray.className='gp-choices';body.append(tray);
  for(const item of items)tray.append(chip(item[0],item[1],item[2]||''));
  return tray;
 }
 function askPort(raw,possibles){
  const multi=possibles.length>1;
   const body=panel('Trip planner',multi?'Which port should we start with?':'Which cruise port do you mean?',multi?'Choose a port for this part of your trip.':'I couldn’t match a port in our guides. Pick a port, or use street addresses for directions.');
  choices(body,(multi?possibles:['yokohama-tokyo','cozumel','barcelona','singapore']).map(p=>[names[p],()=>{request(raw,p)}]));
  body.insertAdjacentHTML('beforeend','<a class="gp-guide" href="/ports">Browse all port guides →</a>');
   if(!multi)custom(body);
   focusResult();
 }
 function routesFor(ctx,sub,indices=[],headline=''){
   const list=routeList(),portName=chooseLabel(),all=list.map((r,i)=>i).filter(i=>list[i].direction!=='walk');
   const group=indices.length?indices:all.filter(i=>!sub||(list[i].direction||'visit')===sub);
   const relevant=group.filter(i=>list[i]&&list[i].direction!=='walk');
   if(!relevant.length)return overview(ctx,true);
   const from=new Set(relevant.map(i=>list[i].from)),to=new Set(relevant.map(i=>list[i].to));
   const heading=headline||(from.size===1&&to.size>1?'Where are you headed from '+[...from][0]+'?':to.size===1&&from.size>1?'Where will you start?':'Which route do you need?');
   const body=panel(portName+' · '+(sub==='embark'?'To the ship':sub==='arrive'?'From the ship':'Transport'),heading,'Use the terminal on your cruise documents. Your trip description stays here.');
   pending={kind:'path',ctx,indices:relevant};
   if(from.size>1&&to.size>1&&relevant.length>4){
     choices(body,[...from].map(start=>[start,()=>routesFor(ctx,sub,relevant.filter(i=>list[i].from===start),'Confirm your destination')]));
   }else{
     choices(body,relevant.map(i=>[from.size===1&&relevant.length>1?list[i].to:to.size===1&&relevant.length>1?list[i].from:tripLabel(list[i]),()=>direct(ctx,i)]));
   }
   if(!airportTopics[port])choices(body,[['Plan a day ashore',()=>overview(ctx),'gp-reset']]);
   custom(body);focusResult();
 }
 function custom(body){
    const block=document.createElement('details');block.className='gp-manual-map';
    block.innerHTML='<summary>Use different addresses on Google Maps</summary><form><label>From<input required maxlength="170" placeholder="Address or place, city"></label><label>To<input required maxlength="170" placeholder="Address or place, city"></label><button class="gp-chip">Get directions ↗</button></form>';
    const f=block.querySelector('form');
    f.onsubmit=e=>{e.preventDefault();const [a,b]=[...f.querySelectorAll('input')].map(i=>i.value.trim());if(!a||!b||a===b)return;window.open('https://www.google.com/maps/dir/?'+new URLSearchParams({api:'1',origin:a,destination:b}),'_blank','noopener,noreferrer')};
    body.append(block);
 }
 function direct(ctx,index){
   const list=routeList(),r=list[index];if(!r)return;
   pending=null;prior={...ctx,index,port};
   control.plan(index,ctx);
 }
 function overview(ctx,unmatched=false){
   const list=routeList(),visit=shoreVisits[sourcePortSlug(port)],profile=profilesBySlug[sourcePortSlug(port)],walk=walkFor(port);
   if(!visit||!profile||!walk)return routesFor(ctx,null,list.map((_,i)=>i));
   const jp=port===yokohamaPort,selectedName=textPort(port),pic='/media/ports/'+sourcePortSlug(port)+'-480.webp';
   const ease=ctx.pref==='easy'||/wheelchair|step.free|mobility|少走|轮椅/i.test(ctx.raw);
   const label=[selectedName,profile.country,ctx.n?ctx.n+(ctx.n===1?' traveler':' travelers'):'Day ashore'].filter(Boolean).join(' · ');
   const body=panel(label,jp?'A day on the Yokohama waterfront':visit.area+' in three stops');
   const walkUrl=mapRoute(walk,walk.options[0]);
   const stops=visit.stops;
   let first=jp?'From Osanbashi or Shinko, start at the Red Brick Warehouse. From Daikoku, confirm your shuttle or taxi to the waterfront before leaving the terminal.':(portAnswers[sourcePortSlug(port)]?.answer||profile.transport);
   const ending=ctx.deadline?'Your all-aboard time is '+timeLabel(+ctx.deadline.slice(0,2)*60+ +ctx.deadline.slice(3))+' on the ship’s clock. ':'';
   const note=jp?'Finish by the Hikawa Maru. Check the return route to your own berth before you linger in the park.':'Check how to get back to your assigned berth. Allow for queues and any shuttle or tender wait.';
   const guide=[['Start at '+stops[0],first],[stops[1],jp?'Follow the waterfront past the curved breakwater. Stop here for views of Osanbashi Pier.':visit.walk],['Finish at '+stops[2],ending+note]];
   const hint=unmatched?'I don’t have a verified route for those exact stops. Here’s a nearby itinerary from the guide.':'';
   pending=null;prior={...ctx,port,index:null};
   body.innerHTML=(hint?'<p class="gp-hint">'+esc(hint)+'</p>':'')+
    routeSchematic(walk,walk.options[0])+
    '<div class="gp-overview'+(pic?'':' gp-no-photo')+'">'+(pic?'<figure><img src="'+esc(pic)+'" alt="'+esc(profile.name)+'" /></figure>':'')+
    '<ol class="cz-plan">'+guide.map(([s,n])=>'<li><b>'+esc(s)+'</b>'+esc(n)+'</li>').join('')+'</ol></div>'+
    (ease?'<p class="gp-hint">For less walking, make '+esc(stops[0])+' your main stop. Confirm vehicle access and the pickup point before leaving the ship.</p>':'')+
    '<div class="cz-actions">'+external(walkUrl,'Walking route on Google Maps')+'<button type="button" class="gp-print">Save plan</button></div>';
   body.querySelector('.gp-print').onclick=()=>{
     const a=document.createElement('a');const u=URL.createObjectURL(new Blob([[selectedName, ...guide.flat(),walkUrl,'https://portdayguide.com'+guidePage(port)].join('\n')],{type:'text/plain;charset=utf-8'}));a.href=u;a.download=port+'-day-plan.txt';a.click();setTimeout(()=>URL.revokeObjectURL(u),1500)
   };
   let buttons=[];
   if(port==='cozumel')buttons.push(['Plan a taxi ride',()=>cozHelp(ctx,{})]);
   if(list.some(r=>r.direction==='embark'))buttons.push([jp?'Tokyo → cruise terminal':'To the ship',()=>routesFor(ctx,'embark')]);
   if(list.some(r=>r.direction==='arrive'))buttons.push([jp?'Cruise terminal → Tokyo':'From the ship',()=>routesFor(ctx,'arrive')]);
   if(list.some(r=>!r.direction||r.direction==='visit'))buttons.push(['Port to attraction',()=>routesFor(ctx,'visit')]);
   if(buttons.length){body.insertAdjacentHTML('beforeend','<p class="gp-other">Need a ride instead?</p>');choices(body,buttons)}
   custom(body);focusResult();
 }
 function cozHelp(ctx,data){
   const from={maya:'Puerta Maya',intl:'International Pier',langosta:'Punta Langosta'},to={paradise:'Paradise Beach',nachi:'Nachi Cocom',chank:'Chankanaab Park',town:'Downtown San Miguel'};
   data={...data,people:validCount(data.people)||ctx.n,aboard:ctx.deadline||data.aboard};
   prior={...ctx,port,index:null};
   if(data.pier&&data.dest&&data.people){
     pending=null;prior.coz=data;control.plan({...data,pref:ctx.pref},ctx);return;
   }
   pending={kind:'coz',ctx,data};
   const part=!data.pier?'pier':!data.dest?'dest':'people';
   const returning=data.direction==='return';
   const [start,end]=returning?[to[data.dest],from[data.pier]]:[from[data.pier],to[data.dest]];
   const label=[start,end].filter(Boolean).join(' → ')||'Cozumel';
   const body=panel(label,part==='pier'?(returning?'Which pier are you returning to?':'Which pier will you use?'):part==='dest'?(returning?'Where will you start?':'Where would you like to go?'):'How many people are riding?',part==='people'?'Group size helps check the fare and vehicle capacity.':'Choose a stop below. Your other trip details are saved.');
   if(part!=='people')choices(body,Object.entries(part==='pier'?from:to).map(([key,value])=>[value,()=>cozHelp(ctx,{...data,[part]:key})]));
   else{
    body.insertAdjacentHTML('beforeend','<p class="gp-hint">Confirm the fare and pickup point at '+esc(start)+' before you leave.</p><div class="cz-actions">'+external('https://www.google.com/maps/dir/?'+new URLSearchParams({api:1,origin:start+', Cozumel, Mexico',destination:end+', Cozumel, Mexico',travelmode:'driving'}),'Route on Google Maps')+'</div>');
    const f=document.createElement('form');f.className='gp-choices';
    f.innerHTML='<input type="number" required min="1" max="30" aria-label="Travelers" placeholder="1–30" inputmode="numeric"><button class="gp-chip">Check ride →</button>';
    f.onsubmit=e=>{e.preventDefault();cozHelp(ctx,{...data,people:+f.elements[0].value})};
    body.append(f);
   }
   custom(body);focusResult()
 }
 function askClock(raw,target,old,clock){
   const body=panel('Ship time',clock.am?'Is your all-aboard time AM or PM?':'What is your all-aboard time?',
     'Check the deadline on the ship’s clock. Your other trip details are saved.');
   const resume=value=>{
     if(closed||!body.isConnected)return;
     pending=old;
     words.value=raw;
     request(raw,target,value);
   };
   pending={kind:'clock',ctx:{port},clock,resume};
   if(clock.am){
     choices(body,[clock.am,clock.pm].map(t=>[timeLabel(+t.slice(0,2)*60+ +t.slice(3)),()=>resume(t)]));
   }else{
     const f=document.createElement('form');f.className='gp-choices';
     f.innerHTML='<input required type="time" aria-label="All aboard on ship time"><button class="gp-chip">Confirm time →</button>';
     f.onsubmit=e=>{e.preventDefault();resume(f.elements[0].value)};body.append(f);
   }
   focusResult();
 }
 async function request(raw,force=null,confirmedTime=''){
   if(!raw.trim()||closed)return;
   if(pending?.kind==='clock'&&!confirmedTime){
     const reply=raw.trim().toLowerCase().replace(/[.。!！]/g,'');
     const meridiem=/^(am|morning|上午|早上)$/.test(reply)?'am':/^(pm|afternoon|evening|下午|晚上)$/.test(reply)?'pm':'';
     const value=meridiem?pending.clock[meridiem]:/^(?:上午|下午|早上|晚上)?\s*\d{1,2}(?::?\d{2}|点半?)?\s*(?:am|pm)?$/.test(reply)?intent.deadline('All aboard at '+reply):null;
     if(value)return pending.resume(value);
   }
   const found=detectPort(raw,port,browsePorts);
   const target=force||(!found.ambiguous&&found.port);
   const old=pending,prev=prior;
   const isUnknown=/\b(miami|fort lauderdale|vancouver|new york|london|seattle|southampton|dubai|sydney|port everglades|istanbul|venice|hamburg|los angeles|cancun|shenzhen|taipei city|mumbai)\b|迈阿密|纽约|温哥华|西雅图|迪拜|悉尼|南安普顿/i.test(raw);
   const namedElsewhere=/\b(?:in|for|visit|visiting|to|from|around|at)\s+(?!the\b|this\b|my\b|us\b|our\b|a\b|me\b|here\b|one\b|\d)(?:[a-z]{3,})(?:\s+[a-z]{3,})?\s*[.?!]*$|(?:去|想问|规划|遊覽|游览)[\u4e00-\u9fff]{2,8}(?:的行程|的攻略|一日游)/i.test(raw.trim());
   const localTerms=/\b(?:pier|terminal|cruise|beach|group|station|ship|hotel|dock|night|waterfront|hours?|port|taxi|time|day|downtown|town|minute|passenger|party|person|family|adults?|kids?|people|aboard|transport|walk|ride|transfer|fare|train|bus|walking|car|excursion|shuttle|travelers?|today|tomorrow|guests?)\b|邮轮|港口|车站|码头|当前|这里|当地|本地|我们|步行|小时/i.test(raw);
   const place=/\b(?:day|afternoon|morning|day trip|itinerary|day ashore|shore excursion|port day|things to do)\s+(?:in|around|at|for)\s+([a-zà-ž][a-zà-ž .'-]{1,48})[?!]*$/i.exec(raw.trim())?.[1]||
     /^([a-zà-ž][a-zà-ž .'-]{2,36})\s+(?:day plan|day trip|itinerary|shore excursions?)\b/i.exec(raw.trim())?.[1];
   const otherPlace=place&&!/\b(?:the|this|a|my|our|your|here|there|another|one|us|two|port|ship|home|beach|pier|downtown|family|town|terminal|easy|short|walking|relaxed|people|kids|afternoon|morning|day|plan|an|budget)\b/i.test(place);
   if(!target||(!found.explicit&&!force&&(isUnknown||otherPlace||(!old&&!localTerms&&namedElsewhere)))){
      clear();askPort(raw,found.candidates);return;
   }
   if(target!==port){swap(target,raw)}else clear();
   const myRun=++run;
   const clock=intent.clock(raw);
   if(clock.confirm&&!confirmedTime)return askClock(raw,target,old?.kind==='clock'?null:old,clock);
   const isCoz=port==='cozumel',list=routeList(),coz=isCoz?intent.parse(raw):null;
   let pairs=isCoz?['Puerta Maya','Punta Langosta','International Pier'].flatMap(a=>['Paradise Beach','Chankanaab','Nachi Cocom','Downtown'].map(z=>a+' to '+z)):list.map(tripLabel);
   const opt=await control.ai.infer(raw,pairs,intent.priority(raw));
   if(closed||run!==myRun||!opt)return;
   const oldPath=old?.ctx.port===port?old:null;
   const follow=prev?.port===port&&/^(?:(?:and|but|now|instead|same trip|make it|what about)\s+)?(?:cheaper|cheapest|less walking|fewer transfers|no tours|by (?:train|taxi)|public transit|省钱|便宜|少走|不推荐)/i.test(raw.trim());
   const carry=follow?prev:oldPath?.ctx;
   const n=validCount(intent.count(raw))||validCount(carry?.n);
   const ctx={port,raw:[carry?.raw,raw].filter(Boolean).join('. '),n,deadline:confirmedTime||clock.deadline||carry?.deadline||'',pref:opt.pref==='balance'&&carry?carry.pref:opt.pref,skip:opt.skip||!!carry?.skip};
   if(ctx.skip)ctx.raw+=' No tours.';
   if(follow&&prev.coz)return cozHelp(ctx,prev.coz);
   if(follow&&Number.isInteger(prev.index))return direct(ctx,prev.index);
   if(isCoz){
     const partial=oldPath?.kind==='coz'?oldPath.data:{};
     const spec={pier:coz.pier||partial.pier,dest:coz.dest||partial.dest,direction:coz.direction||partial.direction,people:coz.people||partial.people||validCount(+raw.trim()),aboard:ctx.deadline||partial.aboard};
     if(!coz.multi&&(spec.dest||spec.pier||/taxi|cab|ride |driver|打车|出租车/i.test(raw)))return cozHelp(ctx,spec);
     return overview(ctx,!!coz.multi||transferPattern.test(raw));
   }
   const pair=chooseRoute(raw,list);
   const choices=pair.choices||[];
   if(oldPath?.kind==='path'&&!dayPattern.test(raw)){
    const matching=oldPath.indices.filter(i=>i===pair.index||choices.includes(i));
    if(matching.length===1)return direct(ctx,matching[0]);
    if(matching.length>1)return routesFor(ctx,pair.direction,matching);
   }
   if(pair.index>=0&&list[pair.index].direction!=='walk')return direct(ctx,pair.index);
   const broadPort=/(?:plan|itinerary|overview|ideas|guide|suggest|攻略|规划|计划|安排)/i.test(raw)&&!transferPattern.test(raw.replace(/cruise port|邮轮港|郵輪港/ig,''))&&!pair.direction;
   const day=dayPattern.test(raw)||broadPort||opt.journey==='ashore'&&!pair.direction&&!transferPattern.test(raw);
   if(day&&walkFor(port))return overview(ctx);
   const paths=choices.filter(i=>list[i]?.direction!=='walk');
   if(paths.length)return routesFor(ctx,pair.direction,paths);
   if(!broadPort&&/^(arrive|embark)$/.test(opt.journey)&&list.some(r=>r.direction===opt.journey))return routesFor(ctx,opt.journey);
   if(!walkFor(port)||list.length>1&&transferPattern.test(raw)){
     return routesFor(ctx,pair.direction==='walk'?null:pair.direction);
   }
   return overview(ctx,transferPattern.test(raw)&&pair.index<0);
 }
 function handleEvent(e){
   if(e.target!==form)return;e.preventDefault();e.stopImmediatePropagation();
   if(form.hasAttribute('aria-busy'))return;
   request(words.value.trim()).catch(error=>{if(!closed){console.warn('Trip planner',error);askPort(words.value,[])}});
 }
 slot.addEventListener('submit',handleEvent,true);
 swap(original);
 return ()=>{closed=true;run++;control?.();slot.removeEventListener('submit',handleEvent,true);host.replaceChildren()};
}

function cozumel(holder,topic){holder.innerHTML=template;const guide=holder.querySelector(".cz-bottom a");if(topic!=="taxi-rates"){guide.href="/ports/cozumel/taxi-rates";guide.textContent="Read the fare guide →"}return (function(){
'use strict';
const root=holder.querySelector('#coz-planner'),el=id=>root.querySelector('#cz-'+id),result=el('result');
const pierField=el('pier').closest('label'),stopField=el('dest').closest('label');
pierField.firstChild.textContent='Cruise pier';
stopField.firstChild.textContent='Shore stop';
el('dest').options[0].textContent='Choose a stop';
pierField.parentElement.insertAdjacentHTML('beforebegin','<div class="cz-row"><label class="full">Direction<select id="cz-direction"><option value="out">From the pier to a shore stop</option><option value="return">From a shore stop back to the pier</option></select></label></div>');
const samples=[
 'Four of us from Puerta Maya to Paradise Beach. All aboard at 5 pm. Keep costs low.',
 '6 people from Punta Langosta to Chankanaab. All aboard at 4:30 pm. Less walking.',
 '2 from Punta Langosta to downtown San Miguel. All aboard at 6 pm. Keep costs low.',
 '20 of us are arriving at Punta Langosta. We want to visit Chankanaab and avoid walking too much. All aboard at 4:30 PM.'
];
const labels={maya:'Puerta Maya',intl:'International Pier (SSA)',langosta:'Punta Langosta'};
const locations={maya:'Puerta Maya Cruise Terminal, Cozumel, Mexico',intl:'SSA International Cruise Terminal, Cozumel, Mexico',langosta:'Punta Langosta Cruise Terminal, Cozumel, Mexico'};
const dests={
 paradise:['Paradise Beach','Paradise Beach Cozumel','https://www.paradisebeachcozumel.com/faqs','Paradise Beach FAQ'],
 nachi:['Nachi Cocom','Nachi Cocom Beach Club','https://cozumelnachicocom.com/faqs/','Nachi Cocom FAQ'],
 chank:['Chankanaab Park','Chankanaab Beach Adventure Park','https://cozumelparks.com/chankanaab-park','Chankanaab park fares'],
 town:['Downtown San Miguel','Parque Benito Juárez, San Miguel','https://portdayguide.com/ports/cozumel/which-cruise-terminal','Terminal guide']
};
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
let pending=null;
function stopPlanning(){
 if(!pending)return;
 const {form,button,markup,timeout}=pending;
 pending=null;
 clearTimeout(timeout);
 button.innerHTML=markup;
 button.disabled=false;
 button.classList.remove('cz-working');
 form.removeAttribute('aria-busy');
 el('progress').textContent='';
}
function startPlanning(form){
 if(pending)return;
 result.hidden=true;
 result.classList.remove('cz-arrived');
 if(reduced.matches){plan();return}
 const button=form.querySelector('.cz-cta');
 pending={form,button,markup:button.innerHTML};
 form.setAttribute('aria-busy','true');
 button.disabled=true;
 button.classList.add('cz-working');
 button.innerHTML='<svg class="cz-boat" width="26" height="24" viewBox="0 0 32 28" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g><path d="M3 13h26l-5 7H8L3 13zM8 13l2-6h11l4 6M13 7V3h5v4" /><path d="M11 10h10" stroke="#ffcc96"/></g><path d="M1 24q4-3 8 0t8 0 8 0 6 0" stroke="#bbd8ff"/></svg>Planning…';
 el('progress').textContent='Planning your ride…';
 pending.timeout=setTimeout(()=>{
   stopPlanning();
   plan();
   if(!result.hidden) result.classList.add('cz-arrived');
 },820);
}
root.addEventListener('input',stopPlanning);
function mode(which){
 stopPlanning();
 root.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===which)));
 el('text').hidden=which!=='text';el('fields').hidden=which!=='fields';result.hidden=true;el('review').hidden=true;
}
const bring=node=>{node.focus({preventScroll:true});if(node.getBoundingClientRect().top<0||node.getBoundingClientRect().top>innerHeight*.38)node.scrollIntoView({block:'start',behavior:'instant'})};
root.querySelectorAll('[data-mode]').forEach(b=>b.addEventListener('click',()=>mode(b.dataset.mode)));
el('words').addEventListener('input',()=>{result.hidden=true});
el('fields').addEventListener('input',()=>{result.hidden=true});
el('words').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();el('text').requestSubmit()}});
root.querySelectorAll('[data-example]').forEach(b=>b.addEventListener('click',()=>{
 stopPlanning();
 const field=el('words');
 field.value=samples[+b.dataset.example];
 field.dispatchEvent(new Event('input',{bubbles:true}));field.style.height='auto';
 field.style.height=Math.min(180,field.scrollHeight)+'px';
 el('text').requestSubmit();
}));
function setDetails(obj){
 el('direction').value=obj.direction==='return'?'return':'out';
 for(const k of ['people','pier','dest','aboard']) el(k).value=obj[k]??'';
 el('pref').value=obj.pref||'balance'; el('extra').value='0';
}
function review(msg){
 mode('fields');el('review').hidden=false;el('review').textContent=msg;bring(root.querySelector('[data-mode="fields"]'));
}
const copilot=attach(root);
el('fields').addEventListener('submit',e=>{e.preventDefault();el('review').hidden=true;startPlanning(el('fields'))});
let rideConstraints={};
el('pref').addEventListener('change',()=>{rideConstraints.economical=false});
function readConstraints(raw){
  const s=raw.toLowerCase().replace(/[’]/g,"'");
  return {
    skip:/\b(?:no (?:ads|tours|viator|excursions|offers|recommendations|packages)|(?:taxi|cab|fare|directions) only|only (?:a |the )?(?:taxi|cab|fare|directions)|no private (?:tour|driver|car)|(?:already booked|booked) (?:the |a |our )?(?:transfer|ride|shuttle|driver))\b|不(?:要|用)(?:广告|推荐|行程|包车)|只(?:要|想)(?:打车|看路线)/.test(s),
    ticket:/\b(?:booked|reserved|paid|already (?:have|got)|have (?:our |the )?(?:passes|tickets)|transport(?:ation)? only|no (?:pass|ticket|admission))\b|已(?:经)?(?:订|买|预约)|只要交通/.test(s),
    access:/wheel\s?chair|mobility|scooter|step[- ]?free|accessible|no stairs|limited walking|轮椅|無障礙|輪椅|无障碍/.test(s),
    together:/\b(?:one|single|same|1) (?:van|vehicle|bus|minibus|car)\b|stay together|no split|don.t split|不分车|同一辆/.test(s),
    economical:/\b(?:cheapest|budget|keep costs low|least expensive|spend less|save money)\b|省钱|便宜/.test(s)
  };
}
function showPartnerOption(trip){
 const {n,pref,start,to,walk,back,mins,startBack,dest}=trip;
 if(walk||rideConstraints.skip||rideConstraints.access||rideConstraints.together||rideConstraints.economical||pref==='budget'||dest==='town'||back!==null&&back<=mins)return;
 if(dest!=='chank'&&pref!=='flexible'&&pref!=='easy'&&n<=4)return;
 const code=pref==='flexible'&&n<=6?'5547956P69':'427966P14';
 const item={sub:n>6?'Group inquiry':'Optional private tour',title:'Private island tour',desc:'This is a guided tour, separate from the taxi fare. Ask whether '+to+' fits the itinerary, whether pickup at '+start+' is possible and how much walking is involved.'+(n>6?' Capacity for your group is unconfirmed.':'')};
 const question='Can you accommodate '+n+' travelers from '+start+' with a stop at '+to+'? What is the minimum walking distance and how many vehicles would we need? '+(back===null?'':'We need to leave the stop by '+startBack+' ship time. ')+'Please confirm the pickup location, schedule, entry fees and total price for the entire party.';
 showRideOffer(result,code,item.sub,item.desc,question);
}
function clock(min){return (Math.floor(min/60)%12||12)+':'+String(min%60).padStart(2,'0')+(min<720?' AM':' PM')}
function plan(){
 const pier=el('pier').value,dest=el('dest').value,n=+el('people').value,aboard=el('aboard').value,pref=el('pref').value,extra=+el('extra').value;
 if(!labels[pier]||!dests[dest]||!Number.isInteger(n)||n<1||n>30){review('Please confirm the pier, destination and number of travelers.');return}
 const returning=el('direction').value==='return';
 const pierName=labels[pier], [stopName,mapEnd,src,srcName]=dests[dest],town=dest==='town',walkable=town&&pier==='langosta',walk=walkable&&pref!=='easy',chank=dest==='chank';
 const stopPoint=mapEnd+', Cozumel, Quintana Roo, Mexico';
 const [start,to,from,point]=returning?[stopName,pierName,stopPoint,locations[pier]]:[pierName,stopName,locations[pier],stopPoint];
 function maps(a,b){return 'https://www.google.com/maps/dir/?api=1&origin='+encodeURIComponent(a)+'&destination='+encodeURIComponent(b)+'&travelmode='+(walk?'walking':'driving')}
 const chanTravel=({maya:10,intl:15,langosta:30})[pier];
 const mins=chank?chanTravel:dest==='paradise'?15:dest==='nachi'?20:walk?5:25;
 const transfer=town&&!walk?'Check locally':(dest==='paradise'?'10–15':String(mins))+' min';
 const fare=walk?0:returning&&dest!=='paradise'?null:chank&&n<=12?Math.ceil(n/4)*(pier==='langosta'?17:15):n>4?null:dest==='paradise'?16:dest==='nachi'?(pier==='langosta'?22:20):null;
 const allowance=95+Math.max(25,mins)+extra;
 const deadline=aboard?Number(aboard.slice(0,2))*60+Number(aboard.slice(3)):null;
 const back=deadline===null?null:deadline-allowance;
 const noTime=back===null,overnight=!noTime&&back<0;
 const startBack=noTime?'Add a time':overnight?'Check date':clock(back);
 const fareLabel=fare===null?'Ask for quote':fare===0?'Free':'~US$'+fare;
 const basis=walk?'Walking route':fare===null?'Confirm the whole group':chank?'Park estimate · '+(1+4*Math.floor((n-1)/4))+'–'+(4*Math.ceil(n/4))+' people':'Per cab · 1–4 people';
 const group=n+(n===1?' traveler':' travelers');
 const langES=pier==='intl'?'Muelle Internacional (SSA)':pierName;
 const destES=town?'Parque Benito Juárez, San Miguel':chank?'Parque Chankanaab':stopName;
 const approach=returning?(walk?'Walk back to the pier':'Arrange pickup at '+start):walk?'Walk to the main square':pref==='easy'?'Request a direct pickup':pref==='flexible'?'Compare a reserved driver':fare===null?'Get a group quote':pref==='budget'?'Ask for the per-cab fare':'Take a taxi from your pier';
 const pick=returning?(walk?'Start at Parque Benito Juárez and follow the waterfront back to Punta Langosta. Allow extra time to reach the ship beyond the pier entrance.':
 'Confirm the pickup point at '+start+'. Ask the driver to take you to '+to+' and check the pier name against your ship’s instructions.'+(pref==='easy'?' Ask about accessible pickup and the shortest walk at drop-off.':''))
 :walk?'Leave the terminal and follow the waterfront to Parque Benito Juárez. The five-minute walk starts at the exit. Allow extra time to get off the ship.':
 'Use the taxi stand at '+start+'. '+(pier==='intl'?'Use the SSA exit, not neighboring Puerta Maya. ':pier==='maya'?'Stay at the Puerta Maya gate, separate from SSA. ':'Confirm the pickup point outside the terminal. ')+
 (pref==='easy'?'Ask for the shortest accessible pickup walk. Confirm steps, storage and any equipment with the driver. ':pref==='flexible'?'For extra stops, ask for a timed driver quote including waiting and the ride back. ':'Confirm the full price and currency before boarding. ')+
 (n>4?'Confirm van capacity or the number of cars needed. ':'')+(walkable?'Walking to the square takes about five minutes from the exit if that suits everyone.':'');
 const rate=returning?(walk?'Check that the pedestrian entrance is open. If walking is difficult, confirm a taxi pickup and fare locally.':
 (fare===null?'The fare from the pier may not apply to the return ride. ':'Paradise Beach estimates about US$16 each way without specifying a pier. ')+
 'Confirm the currency and total for all '+n+(n===1?' traveler':' travelers')+' before boarding.'+(n>4?' Check van capacity or how many cars are needed.':''))
 :walk?'There is no transport cost if you walk both ways. If your plans change, get a separate taxi quote back to the pier.':
 fare===null?(town?'No current pier-specific fare verified for this ride. ':'The venue’s published bands do not cover this group size. ')+'Ask for a price covering all '+n+' travelers and vehicles. Confirm your return separately.':
 (dest==='paradise'?'The club quotes about US$16 each way without specifying a pier. Return taxis usually wait at the club during the day. ':dest==='nachi'?'Nachi Cocom lists US$'+fare+' from '+start+'. The reservation excludes transportation. ':'The park lists US$'+fare+' from '+start+' for this group size. No public transit serves the park. The older guide table below is historical. ')+
 (n>1?'About US$'+(fare/n).toFixed(2)+' each if split evenly. ':'')+'Confirm the return price and pickup separately. Admission is extra.';
 const timing=noTime?'Enter your ship’s all-aboard time to work out a return target. Check the ship’s clock before leaving.':overnight?'This return target would fall on the previous day. Check the date and ship time before planning a same-day visit.':
 'Start back by '+clock(back)+' on the ship’s clock for '+clock(deadline)+' all aboard. Allow '+Math.max(25,mins)+' min for the return and 95 min at the pier'+(extra?', plus your '+extra+' min extra':'')+'. Leave earlier if there is a queue, traffic or a longer walk. This is a planning margin, not a guarantee.';
 const es=returning?(walk?'¿Por dónde se regresa a pie a la terminal de Punta Langosta?':
 (n===1?'Viajo sin acompañantes.':'Somos '+n+' personas.')+' Necesitamos regresar a '+langES+' desde '+destES+'. ¿Cuánto cuesta el viaje en total? ¿El precio es en pesos o dólares?')
 :walk?'¿Por dónde se llega a la plaza Benito Juárez? Para volver, buscamos la terminal de Punta Langosta.':
 (n===1?'Viajo sin acompañantes.':'Somos '+n+' personas.')+' ¿Cuánto cuesta en total ir a '+destES+'? ¿El precio es en pesos o dólares? ¿Cuánto cuesta regresar a '+langES+'?';
 const ret='Regreso a '+langES+', por favor. ¿Dónde nos encontramos?';
 const transport=walk?'Walk':pref==='flexible'?'Taxi or driver':pref==='easy'?'Direct ride':'Taxi';
 const itinerary=start+' → '+to+(returning?'':' → '+start);
 const rideLabel=returning?(walk?'Walk to pier':'Return ride'):(walk?'Walk from exit':'Outbound ride');
 const primaryMap=returning?'Return to pier on Google Maps':'Get there on Google Maps';
 const otherMap=returning?'Reverse on Google Maps':'Return to pier on Google Maps';
 const lnk=(url,title)=>'<a href="'+url+'" target="_blank" rel="noopener noreferrer">'+title+' ↗</a>';
 result.innerHTML='<div class="cz-summary"><div><span class="cz-label">'+transport+' · '+group+'</span><h3>'+start+' → '+to+'</h3></div><button type="button" id="cz-edit">Edit trip</button></div>'+
 '<dl class="cz-stats"><div><dt>One way · group</dt><dd>'+fareLabel+'</dd><small>'+basis+'</small></div><div><dt>'+rideLabel+'</dt><dd>'+transfer+'</dd><small>'+(town&&!walk?'Traffic varies':'Approx. · excludes queues')+'</small></div><div><dt>Head back by</dt><dd>'+startBack+'</dd><small>'+(noTime?'All aboard not set':overnight?'Check ship time':'Ship time · '+allowance+' min reserved')+'</small></div></dl>'+
 routeSchematic({from:start,to},{mode:walk?'walking':'driving',title:walk?'Walk':'Taxi',time:transfer})+'<ol class="cz-plan"><li><b>'+approach+'</b>'+pick+'</li><li><b>'+(walk?'Keep the return simple':'Check the group price')+'</b>'+rate+'</li><li><b>Return to '+pierName+'</b>'+timing+'</li></ol>'+
 '<div class="cz-actions">'+lnk(maps(from,point),primaryMap)+lnk(maps(point,from),otherMap)+'<button type="button" id="cz-spanish" aria-expanded="false" aria-controls="cz-pass">Spanish '+(walk?'directions':'driver card')+'</button><button type="button" id="cz-save">Save plan</button></div>'+
 '<div id="cz-pass" class="cz-card" hidden><span class="cz-label">Show this in Cozumel</span><p lang="es">'+es+'</p>'+(walk||returning?'':'<p lang="es">'+ret+'</p>')+'<small>'+itinerary+'</small><button type="button" id="cz-copy">Copy Spanish text</button></div>'+
 '<p class="cz-source">References · '+lnk(src,srcName)+' · '+lnk('https://portdayguide.com/ports/cozumel','Return margin')+' · <a href="/ports/cozumel/taxi-rates#transport-budget-title">Compare your own quotes ↓</a></p>';
 if(!returning)showPartnerOption({pier,dest,n,pref,start,to,back,mins,walk,startBack});
 result.hidden=false;
 el('edit').onclick=()=>{mode('fields');bring(root.querySelector('[data-mode="fields"]'))};
 el('spanish').onclick=()=>{el('pass').hidden=!el('pass').hidden;el('spanish').setAttribute('aria-expanded',String(!el('pass').hidden));if(!el('pass').hidden)el('pass').scrollIntoView({block:'nearest',behavior:'instant'})};
 const showES=es+(walk||returning?'':'\n'+ret);
 el('copy').onclick=async()=>{try{await navigator.clipboard.writeText(showES);el('copy').textContent='Copied'}catch{let sel=window.getSelection(),r=document.createRange();r.selectNodeContents(el('pass'));sel.removeAllRanges();sel.addRange(r);el('copy').textContent='Select text to copy'}};
 el('save').onclick=()=>{let txt=['PortdayGuide | Cozumel',itinerary,group+' • '+transport,rideLabel+': '+fareLabel+' • '+basis+' • '+transfer,'',pick,rate,timing,'',showES,'',primaryMap+': '+maps(from,point),otherMap+': '+maps(point,from),'Source: '+src,'https://portdayguide.com/ports/cozumel','Confirm the pier, fares and ship time on the day.'].join('\n');const url=URL.createObjectURL(new Blob([txt],{type:'text/plain;charset=utf-8'}));let a=document.createElement('a');a.href=url;a.download='Cozumel-ride-plan.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),5000)};
 bring(result);
}
return Object.assign(()=>{copilot.dispose();stopPlanning()},{ai:copilot,plan(data,ctx){
stopPlanning();setDetails(data);rideConstraints=readConstraints(ctx.raw);rideConstraints.skip||=ctx.skip;
el('review').hidden=true;startPlanning(el('text'))
}});
})();
}
