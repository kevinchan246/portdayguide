import {AUTO,OWNER,REVIEW,PREF,SESSION} from './exclude.mjs';

// Inline, fixed program in the root head. Do not serialize URLs or request data into it.
// Capture works before React hydrates. The observer also handles cards inserted later.
export const guardSource=String.raw`(function(config){
"use strict";
if(window.__pdgReview)return;
var root="https://portdayguide.com",control="/.netlify/functions/pdg-control";
var original=new WeakMap(),ready=false,observer=null,pill=null,dialog=null;
var transient=false,forced=false;
var auto=navigator.webdriver||new RegExp(config.auto,"i").test(navigator.userAgent||"");
var local=location.origin!==root;
function get(name){try{return window[name];}catch{return null;}}
function flag(store,key,v){
 try{if(v===true)store.setItem(key,"1");if(v===false)store.removeItem(key);return store.getItem(key)==="1";}catch{return false;}
}
function cookie(name,v,permanent){
 try{
   if(v!==undefined)document.cookie=name+"="+(v?"1":"")+"; Path=/; Secure; SameSite=Lax"+(!v?"; Max-Age=0":permanent?"; Max-Age=31536000":"");
   return document.cookie.split(";").some(function(s){return s.trim()===name+"=1";});
 }catch{return false;}
}
function owner(){return cookie(config.owner)||flag(get("localStorage"),config.pref);}
function session(){return cookie(config.review)||flag(get("sessionStorage"),config.session);}
function mode(){return owner()?"owner":session()||transient?"qa":local?"preview":auto?"automation":"normal";}
function active(){return mode()!=="normal";}
function setMode(value){
 if(location.origin!==root||location.pathname!==control||window!==window.top)return false;
 if(!["owner","qa","normal"].includes(value))return false;
 transient=false;
 if(value==="qa"&&owner())return true;
 var permanent=value==="owner",temporary=value==="qa";
 cookie(config.owner,permanent,true);
 flag(get("localStorage"),config.pref,permanent);
 var marked=cookie(config.review,temporary,false);
 flag(get("sessionStorage"),config.session,temporary&&!marked);
 if(value==="normal")return !owner()&&!session();
 return permanent?owner():session();
}
function acceptTest(){
 var u=new URL(location.href);
 if(u.hash!=="#pdg-qa"&&!u.searchParams.getAll("pdg_test").includes("1"))return;
 transient=true;
 if(!owner()){
   if(!cookie(config.review,true,false))flag(get("sessionStorage"),config.session,true);
 }
 if(u.hash==="#pdg-qa")u.hash="";
 if(u.searchParams.has("pdg_test"))u.searchParams.delete("pdg_test");
 try{history.replaceState(history.state,"",u.href);}catch{}
}
acceptTest();
function lookup(a){
 if(!a||a.nodeType!==1||!a.matches("a,area"))return null;
 var raw=a.getAttribute("href");
 if(raw==="#pdg-link-preview"&&original.has(a))return original.get(a);
 if(!raw)return null;
 try{
   var u=new URL(raw,document.baseURI);
   if(!/^https?:$/.test(u.protocol))return null;
   var h=u.hostname.toLowerCase().replace(/\.$/,"");
   if(/(^|\.)viator\.com$/.test(h)||h==="viator.tpx.lt"||h==="vi.me"||h==="viator.tp.st"||
       (a.relList&&a.relList.contains("sponsored")&&u.origin!==location.origin))return u.href;
 }catch{}
 return null;
}
function neutral(a){
 var href=lookup(a);
 if(!href||a.getAttribute("href")==="#pdg-link-preview")return;
 original.set(a,href);
 a.setAttribute("href","#pdg-link-preview");
}
function walk(el){
 if(el.nodeType!==1)return;
 if(el.matches("a,area"))neutral(el);
 if(el.childElementCount)el.querySelectorAll("a[href],area[href]").forEach(neutral);
}
function preview(href){
 if(!document.body)return;
 var u=new URL(href);
 if(dialog)dialog.remove();
 dialog=document.createElement("dialog");
 dialog.id="pdg-link-inspector";
 dialog.setAttribute("aria-label","Internal link preview");
 dialog.style.cssText="border:1px solid #c7d9e7;border-radius:16px;padding:24px;width:min(440px,90vw);background:white;color:#153552;font:15px/1.6 system-ui;overflow-wrap:anywhere;z-index:2147483647";
 var title=document.createElement("strong"),body=document.createElement("p"),close=document.createElement("button");
 title.textContent="内部检查 · 未跳转 / Test only";
 body.textContent=[u.hostname+u.pathname,"Campaign "+(u.searchParams.get("campaign")||"—"),"Partner "+(u.searchParams.get("pid")||"—"),"No click sent to the partner."].join("\n");
 body.style.whiteSpace="pre-wrap";close.type="button";close.textContent="关闭 / Close";
 close.style.cssText="background:#135c96;color:white;border:0;border-radius:7px;padding:9px 18px;cursor:pointer";
 close.onclick=function(){dialog.remove();dialog=null;};dialog.append(title,body,close);document.body.append(dialog);
 if(dialog.showModal)dialog.showModal();else dialog.setAttribute("open","");
}
function capture(e){
 var target=e.target&&e.target.closest?e.target.closest("a,area"):null;
 if(!target)return;
 var scripted=e.isTrusted===false&&(e.type==="click"||e.type==="auxclick");
 if(!scripted&&!forced&&!active()){if(location.hash!=="#pdg-qa"&&!location.search.includes("pdg_test="))return;acceptTest();if(!active())return;}
 var href=lookup(target);
 if(!href)return;
 if(e.type==="pointerdown"||e.type==="touchstart"){
   if(e.type==="touchstart")target.style.webkitTouchCallout="none";
   neutral(target);return;
 }
 if(e.type==="keydown"&&e.key!=="Enter")return;
 e.preventDefault();e.stopImmediatePropagation();
 if(scripted&&!active())return;
 if(e.type==="click"||e.type==="auxclick"||e.type==="keydown"||e.type==="contextmenu")preview(href);
}
function refresh(){
 acceptTest();
 // Restore the non-identifying first-party opt-out if one store was evicted.
 if(location.origin===root&&owner()){
   if(!cookie(config.owner))cookie(config.owner,true,true);
   if(!flag(get("localStorage"),config.pref))flag(get("localStorage"),config.pref,true);
 }
 if(!ready||location.pathname===control)return;
 if(!active()){
   if(observer){observer.disconnect();observer=null;}
   if(forced){
     document.querySelectorAll('a[href="#pdg-link-preview"],area[href="#pdg-link-preview"]').forEach(function(a){
       if(original.has(a))a.setAttribute("href",original.get(a));
     });
   }
   forced=false;
   if(pill){pill.remove();pill=null;}
   return;
 }
 // Crawlers retain readable markup. Explicit operator and browser QA modes get inert links.
 if(mode()==="automation"&&!navigator.webdriver)return;
 forced=true;
 if(!observer){
   walk(document.body);
   observer=new MutationObserver(function(changes){
     if(!active()){refresh();return;}
     changes.forEach(function(c){
       if(c.type==="attributes")neutral(c.target);
       else c.addedNodes.forEach(walk);
     });
   });
   observer.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:["href","rel"]});
 }
 if((!local&&(owner()||session()))||transient){
   if(!pill){
     pill=document.createElement("a");pill.id="pdg-exclusion-status";
     pill.style.cssText="position:fixed;top:8px;right:8px;z-index:2147483600;font:600 12px/1.4 system-ui;background:#123c63;color:white;border-radius:8px;padding:7px 10px;box-shadow:0 2px 6px #0014;text-decoration:none";
     document.body.append(pill);
   }
   pill.href=control;var label=owner()?"已排除本机 · Viator 预览":session()?"测试中 · Viator 预览":"仅本页排除 · 存储不可用";
   if(pill.textContent!==label)pill.textContent=label;
 }
}
["pointerdown","touchstart","click","auxclick","keydown","contextmenu","dragstart"].forEach(function(t){window.addEventListener(t,capture,true);});
["pageshow","focus","hashchange","popstate","storage"].forEach(function(t){window.addEventListener(t,refresh);});
document.addEventListener("visibilitychange",refresh);
window.__pdgReview=Object.freeze({active:active,mode:mode,set:setMode,original:lookup,ready:function(){ready=true;refresh();}});
})(`+JSON.stringify({auto:AUTO.source,owner:OWNER,review:REVIEW,pref:PREF,session:SESSION})+');';
