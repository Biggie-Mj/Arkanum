/* Arkanum 1.1.1 — Safari-safe navigation and cache recovery. */
const CACHE='arkanum-1.1.6-1';
const FILES=["galaxy.js","galaxy.css","assets/academy/intro-mobile.webp","assets/academy/sanctuary-mobile.webp","academy-art.js","academy-art.css","assets/academy/arkanum.webp","assets/academy/school.webp","assets/academy/archives.webp","assets/academy/sanctuary.webp","assets/academy/unseal.webp","assets/academy/intro.webp","tradition-titles.css","assets/tradition-titles/00.webp","assets/tradition-titles/01.webp","assets/tradition-titles/02.webp","assets/tradition-titles/03.webp","assets/tradition-titles/04.webp","assets/tradition-titles/05.webp","assets/tradition-titles/06.webp","assets/tradition-titles/07.webp","assets/tradition-titles/08.webp","assets/tradition-titles/09.webp","assets/tradition-titles/10.webp","assets/tradition-titles/11.webp","assets/tradition-titles/12.webp","assets/tradition-titles/13.webp","assets/tradition-titles/14.webp","assets/tradition-titles/15.webp","assets/tradition-titles/16.webp","assets/tradition-titles/17.webp","assets/tradition-titles/18.webp","assets/tradition-titles/19.webp","arcane-lettering.css","secret-vault-v2.3.js","sanctuary-v2.5.js","sanctuary-v2.css","typography.css","assets/fonts/cormorant-regular.woff","assets/fonts/cormorant-bold.woff","assets/fonts/roman-caps.woff","assets/interface/embleme-entete.webp","app.js","arcane-art.css","arcane-art.js","arcane-glow.js","arcane-motion.css","arcane-motion.js","assets/grimoires/abyssal-background.webp","assets/grimoires/abyssal-cover.webp","assets/grimoires/academique-background.webp","assets/grimoires/academique-cover.webp","assets/grimoires/arkanum-background.webp","assets/grimoires/arkanum-cover.webp","assets/grimoires/astral-background.webp","assets/grimoires/astral-cover.webp","assets/grimoires/celeste-background.webp","assets/grimoires/celeste-cover.webp","assets/grimoires/draconique-background.webp","assets/grimoires/draconique-cover.webp","assets/grimoires/glacial-background.webp","assets/grimoires/glacial-cover.webp","assets/grimoires/hieroglyphique-background.webp","assets/grimoires/hieroglyphique-cover.webp","assets/grimoires/infernal-background.webp","assets/grimoires/infernal-cover.webp","assets/grimoires/necromantique-background.webp","assets/grimoires/necromantique-cover.webp","assets/grimoires/runique-background.webp","assets/grimoires/runique-cover.webp","assets/grimoires/sylvestre-background.webp","assets/grimoires/sylvestre-cover.webp","assets/interface/abjuration.webp","assets/interface/accueil.webp","assets/interface/divination.webp","assets/interface/embleme-arkanum-192.png","assets/interface/embleme-arkanum-512.png","assets/interface/embleme-arkanum.webp","assets/interface/enchantement.webp","assets/interface/evocation.webp","assets/interface/grimoires.webp","assets/interface/hero.webp","assets/interface/illusion.webp","assets/interface/invocation.webp","assets/interface/magiealchimique.webp","assets/interface/magieangelique.webp","assets/interface/magiedelapocalypse.webp","assets/interface/magiedelillumination.webp","assets/interface/magiedesanneaux.webp","assets/interface/magiedeslabyrinthes.webp","assets/interface/magiedesombres.webp","assets/interface/magiedraconique.webp","assets/interface/magieduchaos.webp","assets/interface/magiedumythe.webp","assets/interface/magiedusang.webp","assets/interface/magieduvide.webp","assets/interface/magiefielonne.webp","assets/interface/magiehieroglyphique.webp","assets/interface/magiehivernale.webp","assets/interface/magiemecanique.webp","assets/interface/magierunique.webp","assets/interface/magietemporelle.webp","assets/interface/necromancie.webp","assets/interface/repertoire.webp","assets/interface/rituelselfiques.webp","assets/interface/scriptorium.webp","assets/interface/transmutation.webp","assets/interface/variantesdesorts.webp","bestiary/LICENSE-SRD.txt","bestiary/part-01.js","bestiary/part-02.js","bestiary/part-03.js","bestiary/part-04.js","bestiary/part-05.js","bestiary/part-06.js","bestiary/part-07.js","bestiary/part-08.js","bestiary/part-09.js","bestiary/part-10.js","bestiary/part-11.js","bestiary/part-12.js","bestiary/part-13.js","book-reader.css","book-reader.js","catalogue-revision.js","edition.css","edition.js","grimoires.js","interface.css","manifest.webmanifest","release.css","release.js","scriptorium.js","spell-codex.css","spell-codex.js","spell-statblocks.css","spell-statblocks.js","storage-v112.js","summon-profiles.js","theme.css","touch.css","touch.js","glyphs.js","glyphs.css","assets/interface/favicon-64.png","assets/glyphs/level-0.webp","assets/glyphs/level-1.webp","assets/glyphs/level-2.webp","assets/glyphs/level-3.webp","assets/glyphs/level-4.webp","assets/glyphs/level-5.webp","assets/glyphs/level-6.webp","assets/glyphs/level-7.webp","assets/glyphs/level-8.webp","assets/glyphs/level-9.webp","assets/glyphs/school-abjuration.webp","assets/glyphs/school-divination.webp","assets/glyphs/school-enchantement.webp","assets/glyphs/school-evocation.webp","assets/glyphs/school-illusion.webp","assets/glyphs/school-invocation.webp","assets/glyphs/school-necromancie.webp","assets/glyphs/school-transmutation.webp","assets/glyphs/tradition-magiealchimique.webp","assets/glyphs/tradition-magieangelique.webp","assets/glyphs/tradition-magiedelapocalypse.webp","assets/glyphs/tradition-magiedelillumination.webp","assets/glyphs/tradition-magiedesanneaux.webp","assets/glyphs/tradition-magiedeslabyrinthes.webp","assets/glyphs/tradition-magiedesombres.webp","assets/glyphs/tradition-magiedraconique.webp","assets/glyphs/tradition-magieduchaos.webp","assets/glyphs/tradition-magiedumythe.webp","assets/glyphs/tradition-magiedusang.webp","assets/glyphs/tradition-magieduvide.webp","assets/glyphs/tradition-magiefielonne.webp","assets/glyphs/tradition-magiehieroglyphique.webp","assets/glyphs/tradition-magiehivernale.webp","assets/glyphs/tradition-magiemecanique.webp","assets/glyphs/tradition-magierunique.webp","assets/glyphs/tradition-magietemporelle.webp","assets/glyphs/tradition-rituelselfiques.webp","assets/glyphs/tradition-variantesdesorts.webp"];
const scope=new URL(self.registration.scope);
const canonical=new URL('./',scope).href;
const shellPaths=new Set([scope.pathname,new URL('index.html',scope).pathname]);
const assetNames=new Set(FILES);
const assetURL=name=>new URL(name,scope).href;
let warming=null;

// Do not wait for a 40 MB download to replace the defective worker.
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));

function samePath(response,name){
 if(!response?.ok||response.type==='opaque'||response.type==='opaqueredirect')return false;
 // Synthetic responses have an empty URL. All such responses below are generated
 // only after checking the actual network URL and the content.
 if(!response.url)return !response.redirected;
 try{
  const u=new URL(response.url);
  return u.origin===scope.origin&&(name==='shell'?shellPaths.has(u.pathname):u.pathname===new URL(name,scope).pathname);
 }catch{return false}
}
function validAsset(response,name){
 if(!samePath(response,name)||response.redirected)return false;
 const mime=(response.headers.get('content-type')||'').toLowerCase();
 if(!mime||mime.includes('text/html')||mime.includes('application/xhtml'))return false;
 if(name.endsWith('.js'))return /javascript|ecmascript/.test(mime);
 if(name.endsWith('.css'))return mime.includes('text/css');
 if(name.endsWith('.bin'))return /octet-stream|application\/binary|application\/x-binary/.test(mime);
 if(name.endsWith('.woff'))return /font|woff|octet-stream/.test(mime);
 if(/\.(webp|png)$/.test(name))return mime.startsWith('image/');
 if(name.endsWith('.webmanifest'))return /json|manifest/.test(mime);
 return mime.startsWith('text/')||mime.includes('octet-stream');
}
async function cleanShell(response){
 if(!samePath(response,'shell')||!(response.headers.get('content-type')||'').includes('text/html'))return null;
 const html=await response.clone().text();
 // Never cache login/redirect pages or arbitrary HTML as the app shell.
 if(!html.includes('Arkanum — Archives arcaniques')||!html.includes('id="sanctuary"')||!html.includes('id="storage-dialog"'))return null;
 const headers=new Headers(response.headers);
 // The body read through Fetch is already decoded.
 for(const h of ['content-length','content-encoding','transfer-encoding','location','set-cookie','vary','etag'])headers.delete(h);
 headers.set('content-type','text/html; charset=utf-8');
 // New Response has no redirect history: Safari accepts it for navigation.
 return new Response(html,{status:200,headers});
}
async function put(cache,key,response){try{await cache.put(key,response.clone())}catch{/* Cache failures must never block the app. */}}
async function fromOld(name){
 for(const key of await caches.keys()){
  if(!key.startsWith('arkanum-')||key===CACHE)continue;
  const c=await caches.open(key);
  if(name==='shell'){
   for(const path of [canonical,assetURL('index.html')]){
    const r=await c.match(path,{ignoreSearch:true});
    const clean=r&&await cleanShell(r);if(clean)return clean;
   }
  }else{
   const r=await c.match(assetURL(name),{ignoreSearch:true});
   if(validAsset(r,name))return r;
  }
 }
 return null;
}
function unavailable(){
 return new Response('<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Arkanum</title><body style="background:#101619;color:#eee0bf;font:18px system-ui;padding:32px"><h1>Arkanum</h1><p>Le catalogue hors ligne n’est pas encore prêt. Reconnecte-toi puis recharge la page.</p><p>Tes découvertes et sauvegardes locales ne sont pas effacées.</p><p><a style="color:#e4b85c" href="./">Réessayer</a></p></body></html>',{status:503,headers:{'content-type':'text/html; charset=utf-8','cache-control':'no-store'}});
}
async function navigation(request){
 try{
  const r=await fetch(request);
  // Pass true network redirects to the browser; never store them.
  if(r.type==='opaqueredirect'||(r.status>=300&&r.status<400))return r;
  const clean=await cleanShell(r);
  if(clean){
   try{await put(await caches.open(CACHE),canonical,clean)}catch{}
   // Return a fresh response for canonical HTML only.
   return clean;
  }
  // An unrelated followed redirect (e.g. authentication) must not be replayed as HTML.
  // Normal non-redirected responses, including access errors, still go to the browser.
  return r.redirected?unavailable():r;
 }catch{
  try{
   const c=await caches.open(CACHE);
   const r=await c.match(canonical);
   const safe=r&&await cleanShell(r);if(safe)return safe;
   const old=await fromOld('shell');if(old)return old;
  }catch{}
  return unavailable();
 }
}
async function asset(request,name){
 let c,r;
 try{c=await caches.open(CACHE);r=await c.match(assetURL(name),{ignoreSearch:true});if(validAsset(r,name))return r}catch{}
 try{
  r=await fetch(request);
  if(c&&validAsset(r,name))await put(c,assetURL(name),r);
  return r;
 }catch(e){
  try{const old=await fromOld(name);if(old)return old}catch{}
  throw e;
 }
}
async function warm(){
 const c=await caches.open(CACHE);
 const existing=await c.match(canonical);
 if(!existing||!await cleanShell(existing)){
  const r=await fetch(canonical,{cache:'reload',credentials:'same-origin',redirect:'follow'});
  const safe=await cleanShell(r);if(!safe)throw Error('Application hors ligne indisponible');
  await put(c,canonical,safe);
 }
 let i=0,failed=0;
 const jobs=Array.from({length:5},async()=>{while(i<FILES.length){
  const name=FILES[i++];try{
   const url=assetURL(name),cached=await c.match(url);
   if(validAsset(cached,name))continue;
   const r=await fetch(url,{cache:'reload',credentials:'same-origin',redirect:'follow'});
   if(!validAsset(r,name)){failed++;continue}
   await c.put(url,r.clone());
  }catch{failed++}
 }});
 await Promise.all(jobs);
 if(failed)return {ok:false,failed};
 // Only after the new cache is complete, discard obsolete Arkanum caches.
 // No IndexedDB, localStorage, grants, or personal data are touched.
 for(const key of await caches.keys())if(key.startsWith('arkanum-')&&key!==CACHE)await caches.delete(key);
 return {ok:true,failed:0};
}
self.addEventListener('message',event=>{
 if(event.data==='ARK_ACTIVATE'){event.waitUntil(self.skipWaiting());return}
 if(event.data==='ARK_WARM'){
  if(!warming)warming=warm().catch(()=>({ok:false,failed:1})).finally(()=>{warming=null});
  event.waitUntil(warming.then(result=>event.source?.postMessage({type:'ARK_WARM_RESULT',...result})));
 }
});
self.addEventListener('fetch',event=>{
 const request=event.request,u=new URL(request.url);
 if(request.method!=='GET'||u.origin!==scope.origin||!u.pathname.startsWith(scope.pathname))return;
 if(request.mode==='navigate'){
  // Do not intercept hosting authentication, recovery, or other routes.
  if(shellPaths.has(u.pathname))event.respondWith(navigation(request));
  return;
 }
 const name=u.pathname.slice(scope.pathname.length);
 if(assetNames.has(name))event.respondWith(asset(request,name));
});

