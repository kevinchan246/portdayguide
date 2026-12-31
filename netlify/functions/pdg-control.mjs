import {guardSource} from '../../lib/pdg/guard.mjs';
const page=String.raw`<!DOCTYPE html>
<html lang="zh-Hans"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex,nofollow,noarchive"><meta name="referrer" content="no-referrer">
<title>PortdayGuide · 浏览器统计设置</title>
<script>`+guardSource+String.raw`</script>
<style>
*{box-sizing:border-box}body{margin:0;background:#f2f6fb;color:#132f4a;font:16px/1.65 system-ui,sans-serif}
main{max-width:570px;margin:auto;padding:clamp(24px,8vw,58px) 20px}
section{background:white;padding:clamp(20px,5vw,32px);border:1px solid #d5e2ed;border-radius:20px;margin:18px 0}
h1{font-size:26px;letter-spacing:-.04em;line-height:1.3}p{margin:12px 0}small{display:block;color:#475f77}b{color:#125a9a}#state{display:block;background:#e6f2fe;padding:10px 14px;border-radius:10px;font-weight:620}
button,a{color:#145381;font:inherit;text-decoration:none;cursor:pointer}button{margin-top:12px;width:100%;font-weight:620;border-radius:10px;padding:11px 12px;background:white;border:1px solid #cbdde9}
button:disabled{cursor:default;opacity:.5}#owner,#go{background:#0c588f;color:white;border:1px solid #0c588f}
#normal{border:none;font-size:14px}#error{color:#973c13}code{overflow-wrap:anywhere}
</style></head>
<body><main><b>PortdayGuide　/　内部访问</b>
<section><h1>排除自己的访问</h1>
<div id="state" role="status">正在检查此浏览器…</div>
<p>开启后，本浏览器的页面浏览、工具完成和 Viator 点击都不计入站内报表。点击 Viator 卡片只显示链接信息，不会前往预订。</p>
<small>请在每个常用浏览器里各设置一次。切换设备、使用无痕窗口或清除网站数据后，请重新检查。</small>
<button id="owner" type="button" disabled>持续排除此浏览器</button>
<button id="qa" type="button" disabled>仅在这次浏览器会话中排除</button>
<button id="go" type="button" hidden>以排除模式打开页面</button>
<button id="normal" type="button" hidden>恢复此浏览器的正常统计和跳转</button>
<p id="error" role="alert"></p><small>目标页面　<code id="path">/</code></small></section>
<small>这里不采集浏览量。设置仅保存在此站点的浏览器中，不含用户编号。Google 搜索和第三方历史报表仍沿用原始口径。<br>Internal visits · Preview only · No partner navigation</small>
<noscript>需要启用 JavaScript 才能设置排除。请勿继续访问测试链接。</noscript></main>
<script>
(function(){
 var by=function(k){return document.getElementById(k)},api=window.__pdgReview;
 var path=new URLSearchParams(location.hash.slice(1)).get("visit")||"/";
 if(!/^\/(?:(?:ports|blog)(?:\/[a-z0-9-]+){0,5}|planner|about|disclosure)?$/.test(path)||path.length>240)path="/";
 by("path").textContent=path;
 var valid=location.origin==="https://portdayguide.com"&&window.top===window&&!!api;
 function render(){
  var mode=valid?api.mode():"preview",excluded=mode==="owner"||mode==="qa";
  by("state").textContent=({normal:"此浏览器尚未排除",owner:"已持续排除此浏览器",qa:"本次测试会话已排除",automation:"检测到自动化访问，已排除",preview:"当前环境无法设置正式站偏好"})[mode];
  by("qa").hidden=excluded;by("owner").hidden=mode==="owner";by("go").hidden=!excluded;by("normal").hidden=!excluded;
  by("owner").disabled=!valid;by("qa").disabled=!valid;
 }
 ["owner","qa","normal"].forEach(function(k){by(k).onclick=function(){
  if(!valid)return;
  var ok=api.set(k);
  by("error").textContent=ok?"":"无法验证设置。请允许保存此站点数据，然后重试。";
  render();
 };});
 by("go").onclick=function(){if(valid&&["owner","qa"].includes(api.mode()))location.assign(path);else render();};
 render();window.addEventListener("pageshow",render);window.addEventListener("focus",render);window.addEventListener("storage",render);
})();
</script></body></html>`;
const headers={'Content-Type':'text/html; charset=utf-8','Cache-Control':'private, no-store',
 'X-Robots-Tag':'noindex, nofollow, noarchive','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY',
 'Content-Security-Policy':"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'"};
export default async function control(request){
 if(!['GET','HEAD'].includes(request.method))return new Response(null,{status:405,headers});
 return new Response(request.method==='GET'?page:null,{headers});
}
