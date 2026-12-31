/* Regression test: real fetch redirect + mock CacheStorage & ServiceWorker events.
   No browser or user data is touched. Run from dist: node tests/service-worker-recovery.cjs */
const fs=require('node:fs'),vm=require('node:vm'),http=require('node:http'),assert=require('node:assert/strict');
const html='<!doctype html><title>Arkanum — Archives arcaniques</title><div id="sanctuary"></div><div id="storage-dialog"></div>';
(async()=>{
 const server=http.createServer((q,s)=>{
  const path=new URL(q.url,'http://local').pathname;
  if(path==='/index.html'){s.writeHead(302,{Location:'/'});return s.end()}
  if(path==='/signin'){s.writeHead(200,{'Content-Type':'text/html'});return s.end('<html>Sign in</html>')}
  if(path==='/auth-redirect'){s.writeHead(302,{Location:'/signin'});return s.end()}
  if(path==='/'){s.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});return s.end(html)}
  if(path==='/release.js'){s.writeHead(200,{'Content-Type':'text/javascript'});return s.end('/* release */')}
  s.writeHead(404);s.end();
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 try{
  const origin='http://127.0.0.1:'+server.address().port,root=origin+'/', maps=new Map(), listeners={};let claimed=false,skipped=false,network='redirected',networkCount=0;
  const abs=k=>new URL(typeof k==='string'?k:k.url,root).href;
  const keyOf=(k,options={})=>{const u=new URL(abs(k));if(options.ignoreSearch)u.search='';return u.href};
  const getMap=k=>{if(!maps.has(k))maps.set(k,new Map());return maps.get(k)};
  const caches={keys:async()=>[...maps.keys()],delete:async k=>maps.delete(k),open:async k=>({
   match:async(k2,options={})=>getMap(k).get(keyOf(k2,options))?.clone(),
   put:async(k2,r)=>getMap(k).set(keyOf(k2),r.clone())
  })};
  const cached=await fetch(root+'index.html');assert.equal(cached.redirected,true);assert.equal(cached.url,root);
  const old=await caches.open('arkanum-1.1-alpha-1');await old.put(root+'index.html',cached);
  const workerFetch=async request=>{
   networkCount++;
   if(network==='offline')throw Error('offline');
   if(network==='manual')return {type:'opaqueredirect',redirected:false,status:0};
   if(network==='auth')return fetch(root+'auth-redirect');
   if(typeof request!=='string'&&request.mode==='navigate')return fetch(root+'index.html');
   return fetch(typeof request==='string'?request:request.url);
  };
  const ctx=vm.createContext({URL,Headers,Response,fetch:workerFetch,caches,self:{registration:{scope:root},clients:{claim:async()=>{claimed=true}},skipWaiting:async()=>{skipped=true},addEventListener:(type,fn)=>listeners[type]=fn}});
  vm.runInContext(fs.readFileSync('sw.js','utf8'),ctx);
  const runEvent=async(type,data={})=>{let promise;listeners[type]({...data,waitUntil:p=>{promise=p},respondWith:p=>{promise=p}});return promise&&await promise};
  await runEvent('install');await runEvent('activate');
  assert.equal(claimed,true);assert.equal(skipped,true);assert.equal(networkCount,0);
  const nav=(path='')=>runEvent('fetch',{request:{url:root+path,method:'GET',mode:'navigate'}});
  let r=await nav();assert.equal(r.redirected,false);assert.equal(r.url,'');assert.equal(await r.text(),html);
  network='offline';r=await nav();assert.equal(r.status,200);assert.equal(r.redirected,false);assert.equal(await r.text(),html);
  await caches.delete('arkanum-1.1-alpha-2');r=await nav();assert.equal(r.status,200);assert.equal(r.redirected,false);assert.equal(await r.text(),html);
  network='manual';r=await nav();assert.equal(r.type,'opaqueredirect');
  network='auth';r=await nav();assert.equal(r.status,503);assert.ok(!(await r.text()).includes('Sign in'));
  assert.equal(await nav('signin'),undefined);
  await caches.delete('arkanum-1.1-alpha-1');await caches.delete('arkanum-1.1-alpha-2');
  network='offline';r=await nav();assert.equal(r.status,503);assert.equal(r.redirected,false);
  network='redirected';r=await runEvent('fetch',{request:{url:root+'release.js?v=111',method:'GET',mode:'cors'}});assert.equal(await r.text(),'/* release */');
  network='offline';r=await runEvent('fetch',{request:{url:root+'release.js?v=111',method:'GET',mode:'cors'}});assert.equal(await r.text(),'/* release */');
  console.log('PASS: redirect reproduced; normalized online and offline navigation; previous cache recovered; opaque network redirect passed; auth route untouched; missing cache recovery; release asset offline; immediate worker activation.');
 }finally{server.close()}
})().catch(e=>{console.error(e);process.exit(1)});
