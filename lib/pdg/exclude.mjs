// Operator state is a yes/no preference. It never identifies a person, IP or acquisition source.
// Match named automation, not "ChatGPT", OpenAI, referral domains or an in-app browser.
export const AUTO = /(?:\b(?:chatgpt-user|oai-searchbot|chatgpt[- ](?:agent|operator)|openai[- ](?:agent|operator)|gptbot|codex-agent|claudebot|claude-user|perplexitybot|perplexity-user|facebookexternalhit|headlesschrome|headless|selenium|webdriver|puppeteer|playwright|lighthouse|curl|wget|python(?:-requests)?|node(?:-fetch)?|undici|axios|go-http-client|httpclient|postmanruntime|httpie|insomnia|pingdom|uptimerobot|monitor|prerender|slurp|spider|crawler|pdg-qa|bot)\b|(?:google|bing|apple|amazon|duckduck|yandex|bytespider|semrush|ahrefs|petal|twitter|discord|telegram|linkedin|slack|meta-external)[a-z-]*(?:bot|crawler|spider|agent)\b|\b[a-z][\w.-]*bot(?:\/[\d.]|$)|\b\w*preview\b)/i;
export const OWNER='__Host-pdg-owner', REVIEW='__Host-pdg-qa';
export const PREF='pdg.exclude.owner.v1', SESSION='pdg.exclude.review.v1';
export function excludedCookie(raw){
  return String(raw||'').split(';').some(item=>[OWNER+'=1',REVIEW+'=1'].includes(item.trim()));
}
// An explicit QA header or a cloud agent's Signature-Agent is only a reason
// to skip counting. Never use these claims to authenticate or grant access.
export function reviewRequest(headers){
  const agent=(headers.get('signature-agent')||'').trim();
  return headers.get('x-pdg-test')==='1'||headers.get('x-pdg-internal')==='1'||
    /^"?https:\/\/chatgpt\.com\/?"?$/i.test(agent);
}
export function excludedRequest(headers,url){
  const ua=headers.get('user-agent')||'';
  return headers.get('dnt')==='1'||headers.get('sec-gpc')==='1'||
    reviewRequest(headers)||
    excludedCookie(headers.get('cookie'))||AUTO.test(ua)||
    /prefetch|prerender/i.test([headers.get('sec-purpose'),headers.get('purpose')].join(' '))||
    new URL(url).searchParams.getAll('pdg_test').includes('1');
}
export function excludedBrowser({location,navigator,document}){
  if(navigator?.doNotTrack==='1'||navigator?.globalPrivacyControl||navigator?.webdriver||AUTO.test(navigator?.userAgent||''))return true;
  if(location?.hash==='#pdg-qa'||new URLSearchParams(location?.search||'').getAll('pdg_test').includes('1'))return true;
  try{ if(excludedCookie(document?.cookie))return true; }catch{/* third-party storage disabled */}
  const win=document?.defaultView??(typeof window!=='undefined'?window:null);
  try{if(win?.__pdgReview?.active())return true;}catch{return true;}
  try{if(win?.localStorage?.getItem(PREF)==='1')return true;}catch{/* no persistent storage */}
  try{if(win?.sessionStorage?.getItem(SESSION)==='1')return true;}catch{/* no session storage */}
  return false;
}
export function guardReady(){
  if(typeof window!=='undefined')window.__pdgReview?.ready();
}
export function readAffiliateHref(link){
  if(!link)return '';
  return (typeof window!=='undefined'&&window.__pdgReview?.original(link))||link.href;
}

export function flaggedEvent(row){
  if(!row||typeof row!=='object')return false;
  const on=v=>v===true||v===1||v==='1'||v==='true';
  return [row.test,row.isTest,row.pdg_test,row.internalTest,row.isInternal,row.isOwner,row.qa].some(on)||
    ['test','qa','owner','internal'].includes(row.trafficType);
}
