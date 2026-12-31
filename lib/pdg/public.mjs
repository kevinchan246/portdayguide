// The analytics body contains only an allowlisted page and a coarse channel.
import {excludedBrowser} from './exclude.mjs';
export const CHANNELS = ['google','bing','pinterest','checklist','ai','social','other','direct','internal'];
export const allowed = p => typeof p==='string' && p.length<=240 &&
  /^\/(?:(?:ports|blog)(?:\/[a-z0-9-]+){0,5}|planner|about|disclosure)?$/.test(p);
export function channel(search, referrer) {
  const labels = new Map(Object.entries({
    google:'google',bing:'bing',pinterest:'pinterest',checklist:'checklist',chatgpt:'ai','chatgpt.com':'ai','chat.openai.com':'ai',
    'perplexity.ai':'ai',facebook:'social',instagram:'social',reddit:'social'
  }));
  const tags = new URLSearchParams((search||'').slice(0,4096)).getAll('utm_source');
  if (tags.length) return tags.length===1 ? labels.get(tags[0].toLowerCase())||'other' : 'other';
  if (!referrer) return 'direct';
  try {
    const u = new URL(referrer);
    if (!/^https?:$/.test(u.protocol)) return 'other';
    const h=u.hostname.toLowerCase();
    const is=d=>h===d||h.endsWith('.'+d);
    if (is('portdayguide.com')) return 'internal';
    if (/^(?:[a-z]+\.)?google\.(?:[a-z]{2,3}|(?:co|com)\.[a-z]{2})$/.test(h)) return 'google';
    if (is('bing.com')) return 'bing';
    if (is('pin.it') || /(^|\.)pinterest\.(com|[a-z]{2}|co\.uk|com\.au)$/.test(h)) return 'pinterest';
    if (['chatgpt.com','chat.openai.com','perplexity.ai','claude.ai','copilot.microsoft.com','gemini.google.com'].some(is)) return 'ai';
    if (['facebook.com','instagram.com','reddit.com','t.co','x.com','youtube.com'].some(is)) return 'social';
    return 'other';
  } catch { return 'other'; }
}
export function createViewSender(win) {
  let previous;
  return () => {
    try {
      const { location:loc, document:doc }=win;
      if (loc.origin!=='https://portdayguide.com'||excludedBrowser(win)||doc.prerendering || doc.visibilityState==='hidden' || win.top!==win.self) return false;
      const page=loc.pathname.replace(/\/$/,'')||'/';
      if (!allowed(page)) { previous='excluded'; return false; }
      if (page===previous) return false;
      const source=previous!==undefined ? 'internal' : channel(loc.search,doc.referrer);
      previous=page;
      void win.fetch('/.netlify/functions/pdg-view',{
        method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({page,source}),
        keepalive:true,credentials:'same-origin',redirect:'error',referrerPolicy:'origin'
      }).catch(()=>{});
      return true;
    } catch { return false; }
  };
}
let send;
export function observeViews() {
  if (typeof window==='undefined') return;
  send ??= createViewSender(window);
  const run=()=>send();
  run();
  document.addEventListener('visibilitychange',run);
  return ()=>document.removeEventListener('visibilitychange',run);
}
