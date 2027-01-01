/* Arkanum 1.1.2 — sealed catalogue, resilient embedded transport and local encrypted persistence. */
const SecretVault=(()=>{
 'use strict';
 const packs=new Map(), encoder=new TextEncoder(), decoder=new TextDecoder();
 let grants={},legacy=[],importedArchives={};
 const archiveHashes={"magiealchimique":{"pack":"0592b6d672aef30fe888621be50ea799fd691bf36d779fe1c34c64c39225e56e","migration":"b858bcfdb7ac0c7d6558beb3fb1b76e7e3e8ffa7eb520a92ba48e92a3396b118"},"magieangelique":{"pack":"d652c6749637aba8315adcf23ad9a45d243101debf0762c48e6b7d56d3f2db70","migration":"8ae9a4de91a806bec4299613ace5022a2217165af08f0a27238ba07b048b6c2c"},"magiedelapocalypse":{"pack":"995a1c74e3a38f2a5f02aa7a9b7faa268ebaf2a202f8b511bdf5d62b684439e7","migration":"c0e74e32b8c4907c8f932dccfdc49cc6779b4664137dead55e557564eae624e3"},"magiedelillumination":{"pack":"5f97880ce347e8b1eac4283a1bff5afcf04fd980d2c953a4807bb657a84e00f1","migration":"92a77367dcda567bd9a2dae35bd513fb694e55422f29e488e4eb12826417a5c2"},"magiedesanneaux":{"pack":"9552c9e9218d39d8a758870404d99fdd48d97a6648b718d004da4f3c36284fee","migration":"7137d480cf80de7fe770b71f8495e5ea3cb3eb2782fb67f9bdf565feabb2351a"},"magiedeslabyrinthes":{"pack":"c4957662a70304ba1eb727923a9698988288760de294e028069ba350e1e5a912","migration":"3a14862f3cc7e541021e9b52118313dcc99804a289196355b616b1fc884876ee"},"magiedesombres":{"pack":"a795c3a8fed6b4d53923d6c163a61b6be4049674bf6172a3f1afa187f0792d78","migration":"35a9cafff67fea8abc6b10035e7f2a0949ccfdc35b23d5711cc83f84b3407d74"},"magiedraconique":{"pack":"3980509cd4db3f1150ad9c9e6a2a746fc8d4738291f82a01d31490d4be47dc2f","migration":"47550e1debfea9356f10748b937ca13d088dd9d31b175325ee38dbfd9062d47b"},"magieduchaos":{"pack":"ae0786062934254585f06b91cb7704590a741a34930d56515b0ffa0b36c294b1","migration":"94839f93ffe60cc2128486eaf450833bcc3425b36dea63947bb25c9f7f592b1c"},"magiedumythe":{"pack":"acc070f87573a73815ca5b43e29c4430742cd38461c95ef9389a49e01c0edf0a","migration":"f4e7e355c121fd388f37aafebe67e01853fd3ab29917d353be13bd69034a31ef"},"magiedusang":{"pack":"2cfd497c5fd7ae2f3ee353bf30d4544c713db297a324d08dfe3154fdffc5bcce","migration":"ab33bfcd7354787dccaef904089ad03e3a488dc291211fae07d1ac10806e5b01"},"magieduvide":{"pack":"33971a165a7ca8d4f22b365210a6eb7a83aea73ca41c31513e0145ce196c7e11","migration":"3d10c4b9e1e0da97df09b2a1837df82776e4021bcb9ef8d5199a9ce021a644bc"},"magiefielonne":{"pack":"00c4360d0e3423aa1f0f118e3ed6f2d1e57a017310eead99b7a29d17c49600ea","migration":"6d1327dc6e7b8754e6cf390c2dddaf9920f0a3dabfacbec95e90b0c4b414c450"},"magiehieroglyphique":{"pack":"46bb81b789660d05e61de36ae874893ad510762c3850160ff1db75feb5c3fa33","migration":"42eb9e5449fd2d448e5f86412fae0f3a49fbae993457eb68e5d726093e71c9bf"},"magiehivernale":{"pack":"61016c46077c767d1d803bc54b6d39cc1ca56db0bac8b27ce1c5d4412d2d257c","migration":"d861968c6a365dc1550cfb55bb68b1c3b84bfd4d1c2e6cc802a06ce7c14a4ce8"},"magiemecanique":{"pack":"950d1f63d972ab02501bdaec0c664a94927add3f5f1208c0e3efb2b40fce2c56","migration":"30fd6ebff97d8de0dc6202c181a58f0010a3766b0f6acb2c8bd84db036f3216a"},"magierunique":{"pack":"2d8858004f7dced50f49a47d3132ff9cc79f48ffe8091946f845694a1c1531e9","migration":"d740c4a8180929dced809e56efae69861f33b9aea66627021cfecf886d537024"},"magietemporelle":{"pack":"418145c9330f4fa884ee7a76ee137046721f28640085895b46b855918b3d7775","migration":"d1a311b996b1fc408c91813566337e546984a564cd1ae9e52cae920022812266"},"rituelselfiques":{"pack":"02ad1dfe75c4611840906ac9ffa9d75bfdd52417fc14219cd67f070a0ea6c503","migration":"3a9cc67a26c1e97f470d3b205d49faa6fee287528588c656c5845670bc2ef503"},"variantesdesorts":{"pack":"c0493bb14be3eec6f164ebf2877c02ed763c1552ca9e137d1b12b574abbb228e","migration":"489f6b00f26e8752d481e2945d7ebe55a76d0c4d1c784b02c5b7c2f5d4737255"}};
 const key=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('œ','oe').toLowerCase().replace(/[^a-z0-9]/g,'');
 const ids=()=>new Set(special.map(x=>key(x[0])));
 const known=s=>ids().has(key(s));
 const normalized=r=>[...new Set([...(r.traditions||[]).filter(known).map(key),...(r.type==='Rune'?['magierunique']:r.type==='Hiéroglyphe'?['magiehieroglyphique']:[])])];
 const requires=r=>normalized(r).length>0;
 const unlocked=id=>packs.has(key(id));
 const discovered=()=>special.filter(x=>unlocked(x[0])).map(x=>x[0]);
 const grantNames=()=>Object.keys(grants);
 const pending=id=>!!grants[key(id)]&&!unlocked(id);
 const accessible=r=>!requires(r)||normalized(r).some(unlocked);
 const project=r=>({...r,traditions:(r.traditions||[]).filter(t=>!known(t)||unlocked(t))});
 function catalogue(base,personal=[]){
  const found=new Map();
  for(const [,p] of packs)for(const r of p.records)if(!found.has(r.id))found.set(r.id,r);
  for(const r of [...base,...legacy,...personal])if(accessible(r)&&!found.has(r.id))found.set(r.id,r);
  const names=new Set(found.keys());
  return [...found.values()].map(r=>{let v=project(r);if(v.homonymes)v.homonymes=v.homonymes.filter(id=>names.has(id));return v});
 }
 function split(records){return {ordinary:records.filter(r=>!requires(r)),sealed:records.filter(requires)}}
 function setLegacy(records){legacy=Array.isArray(records)?records:[]}
 const getLegacy=()=>legacy;
 function guide(name){return packs.get(key(name))?.guide}
 function dossier(name){return packs.get(key(name))?.dossier}
 function password(s){return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().replace(/[^A-Z0-9]/g,'')}
 const unpack=raw=>{const bytes=new Uint8Array(raw);if(bytes.length<45)throw Error('Grimoire incomplet.');return {raw:bytes,salt:bytes.slice(0,16),iv:bytes.slice(16,28),encrypted:bytes.slice(28)}};
 function decode64(encoded){if(typeof encoded!=='string')return null;try{const raw=atob(encoded),out=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)out[i]=raw.charCodeAt(i);return out}catch{return null}}
 function embedded(id,kind){return decode64(importedArchives[id]?.[kind]||globalThis.ARK_SEALED_TRANSPORT?.[id]?.[kind])}
 function archiveCount(){return [...ids()].filter(id=>importedArchives[id]?.pack||globalThis.ARK_SEALED_TRANSPORT?.[id]?.pack).length}
 function setArchives(value){importedArchives=value&&typeof value==='object'?value:{}}
 const getArchives=()=>importedArchives;
 async function validateArchives(value){
  if(!value||typeof value!=='object'||Array.isArray(value)||Object.keys(value).length!==ids().size)throw Error('Base incomplète : les 20 archives chiffrées sont requises.');
  const out={};for(const id of ids()){
   if(!Object.prototype.hasOwnProperty.call(value,id))throw Error('Archive manquante : '+id);
   const entry=value[id],clean={};for(const kind of ['pack','migration']){
    const encoded=entry?.[kind];if(typeof encoded!=='string'||encoded.length>4_000_000)throw Error('Archive invalide : '+id);
    const bytes=decode64(encoded);if(!bytes||(kind==='migration'?bytes.length!==60:bytes.length<45))throw Error('Archive incomplète : '+id);
    const digest=[...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(x=>x.toString(16).padStart(2,'0')).join('');
    if(digest!==archiveHashes[id][kind])throw Error('Archive altérée ou incompatible : '+id);
    clean[kind]=encoded;
   }out[id]=clean;
  }return out;
 }
 function exportArchives(){const out={};for(const id of ids()){const item=importedArchives[id]||globalThis.ARK_SEALED_TRANSPORT?.[id];if(!item?.pack||!item?.migration)return undefined;out[id]={pack:item.pack,migration:item.migration}}return out}
 async function retryRestoration(){if(Object.keys(grants).some(pending))await restore({...grants})}
 async function transport(id,kind){
  const local=embedded(id,kind);if(local&&(kind==='pack'?local.length>=45:local.length===60))return local;
  const path='secrets/'+(kind==='pack'?'packs-v2':'migration-v2')+'/'+id+'.bin';
  // Retain direct binary retrieval for older and source-only distributions.
  try{const response=await fetch(path,{credentials:'same-origin',cache:'reload'});if(response.ok&&!response.redirected&&!/text\/html/i.test(response.headers.get('content-type')||'')){const bytes=new Uint8Array(await response.arrayBuffer());if(kind==='pack'?bytes.length>=45:bytes.length===60)return bytes}}catch{}
  throw Error('Les archives de cette tradition sont absentes. Importe la base Arkanum 1.1.2 complète (avec archives chiffrées) ; ta clé reste valable.');
 }
 async function read(id){if(!ids().has(id))throw Error('Sceau inconnu.');return unpack(await transport(id,'pack'))}
 async function derive(code,salt){
  const input=await crypto.subtle.importKey('raw',encoder.encode(password(code)),'PBKDF2',false,['deriveKey']);
  return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:310000,hash:'SHA-256'},input,{name:'AES-GCM',length:256},false,['decrypt']);
 }
 async function decrypt(id,bytes,k){
  let clear;try{clear=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.iv,additionalData:encoder.encode('arkanum-sanctuary-v2:'+id)},k,bytes.encrypted)}catch{throw Error('La clé ne correspond pas à ce sceau.')}
  const p=JSON.parse(decoder.decode(clear));
  if(p.schema!==2||!p.dossier||!Array.isArray(p.dossier.sections)||!Array.isArray(p.dossier.tables)||p.id!==id||key(p.name)!==id||!Array.isArray(p.records)||!p.records.every(r=>normalized(r).includes(id)))throw Error('Grimoire invalide.');
  return p;
 }
 async function migrate(id,oldKey){
  const bytes=await transport(id,'migration');
  if(bytes.length!==60)throw Error('Clé de migration invalide.');
  const raw=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(0,12),additionalData:encoder.encode('arkanum-sanctuary-migrate-v2:'+id)},oldKey,bytes.slice(12));
  if(raw.byteLength!==32)throw Error('Clé de migration invalide.');
  return crypto.subtle.importKey('raw',raw,{name:'AES-GCM'},false,['decrypt']);
 }
 async function saveGrants(next,previous={}){
  try{await arkWrite({sanctuaryGrants:next});return next}catch(error){
   if(error?.name!=='QuotaExceededError')throw error;
   // If the device has insufficient disk space, retain durable keys and previous payloads first.
   const compact=Object.fromEntries(Object.entries(next).map(([id,v])=>[id,v?.version===2&&v.payload?(previous[id]?.payload&&previous[id]?.key===v.key?previous[id]:{version:2,key:v.key}):v]));
   await arkWrite({sanctuaryGrants:compact});return compact;
  }
 }
 async function restore(saved){
  grants={};packs.clear();
  if(!saved||typeof saved!=='object')return;
  let changed=false;
  for(const [id,value] of Object.entries(saved)){if(!ids().has(id))continue;grants[id]=value;
   try{
    const k=value?.version===2?value.key:await migrate(id,value);
    let bytes,p;
    if(value?.version===2&&value.payload){try{bytes=unpack(value.payload);p=await decrypt(id,bytes,k)}catch{bytes=null;p=null}}
    if(!p){bytes=await read(id);p=await decrypt(id,bytes,k);grants[id]={version:2,key:k,payload:bytes.raw};changed=true}
    packs.set(id,p);
   }catch(e){console.warn('Savoir conservé mais indisponible à ce chargement',id)}
  }
  if(changed)try{grants=await saveGrants(grants,saved)}catch(e){console.warn('Migration non enregistrée, nouvelle tentative au prochain démarrage.');grants={...saved}}
 }
 // Separate GM envelope: authenticated ciphertext only. The key stays with the GM.
 const masterEnvelope="ADGd3T871sfVq2RiOKV3bwL+IofdDLfSP++alnUUFhrz8p7Q6bOSc2T0x+SzUbSG16FSa6qJyNdt24sv2WS5t0LDFpE2HSxYya9e7Sq9OlksZ2+ekvvijbTRxmKL9i8cWChSVnpWc6lGOzT81J6scQjVC/4BN9uB+APU1iTn/1UIpjLbNKwpLweWkKWcrHksbZbn3RsPEyu0lndQL+Vn3dc3x0p/IGXQV37jNmATBnFxNgTGGn99XDSqtttXoEc3xfhTaWF53I8rC+cl7gEXQWFubTwRV8ck503y5B6dd1LAoQYY28gEqJ6iCiXuG3wBGAKwlyP7dEgLUIaGphlii/H/iCwxDUOWVZXXBJFAcFV5GWXVT5vRNNm5C7U+6ADoUu8oH4wVSJTCZ0a4XmYsU9yJFvW5f767oRDAqj7dJAb57bthUAIMiigbgghNs7oPIWAhSKH7N8PHAsShkVPAgODay7tN7gZ0+PANEeXeKeiK55YiOkG3w+GSoHxfIhxHiOFxEhVNd0FyzjecXEd97kCgCU23pnG7tKkFa7D5+lNRnDtfaYQpzXRZh8RCgyXuCfIdgIdhYLzilZGL2UtOGLY2eOp//DIraYdnVJ4zaBz6BSaow3WmoaA7iI+XZot3wpjp/qYjfymtN3BNOPeM5OYvLJwGPuNIVjY0RiEWuPe+rCqFrI1HLbNm65ipHChaBRmqx2hWNXCN8Z7iem0adVtLf2vs+6m7gkdInofJm8NgcdnE9XUfzFvkoShg6VGMSa/f2RvCIXC06hrpGzEnmr+YtePbN/SreFeTrEUqSfKFeqK9AYAsxGaj5eMJTxj0Ouucrg5ysKyIR4MG648XKJLmpcvlGAJ/EDrG82EzAGSFv/8c6/bStmOSEc74e3rTzoCr5Cd1Sfkqjbo6Q9S5Py5YtTyfnAaE24LUjU2plpEX6rVxlSgBZC8wc2pdH+WfdLsKn7KGfeN6I0QIf3cVOWydDNyeVHQLXHKQW6SNp8ECpz68mTTq6+csNL1VKENvMcsbVkX9n2BEBIibMHv6lRsuaT02TyavXiN2GjQ9MccKn49dMNkxqBLx7fDZwIQUBwUmOhDm/TSOxyLzmUsAb7iFGvZL8eB1I8+6DEfnl0CJ5wOYy47ukoPjLvLCC00KqtjFtRVWks+0uuvquwS+TUWR1nFfBa4UrpCrYlpLiGuVhKMgFRxmomr0LiqfAGZ2zIw0edQh/Xi3XFAElrFQacyv4u2MAxflkVmbV9MAj70yBxJhq4FhBpspLLEsUf1bfQ9aZ4V9VgH/P6jwu5KEJuljPTWGdzshot4du6/udwDcSKIRw3CYfEIKaSq/RvL7D62v6EP498Va4ygc1mZlP92eQBMyyPlkPI7HQnI6vSo9NpWP9xPHZ68diFLJhS9ZRQopwqKseud3OghGOZhBuRBo/nWblfGaykbDcmonTLQXcAijHOdXgAhAwA5qUa8I8TJpcBmVI2nFfumMUTh6KGGBreb5Q5mYJvPvwGAbTCLKjH4/FmOsZi/rF2Nn5CtuchR/S8g6mojBu1a8OfETMNgBWvC9ytFD8gGoKy3zxcfsyS6LN5uKS2U8df+T6uqEPrLjeHzkRo36hDTkM61XFSAVekBT5gjvJm9U/ZW9hwvxFVBm3Uj4ppbkffRcFFgL/CHOYgeAuhBCJwC8HUwwPTvTNKfNSZ6fnF6dL/OcjTR94NMqwdoF6WVbJ9H1XocF9v6OOmf5fF+YR+/q4ZewrVeukcBk+BhllauJHjaaMSYE0crmi1mw6AVRMA==";
 async function openMaster(code){
  let keys;
  try{
   const bytes=unpack(decode64(masterEnvelope)),k=await derive(code,bytes.salt);
   const clear=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.iv,additionalData:encoder.encode('arkanum-mj-v1')},k,bytes.encrypted);
   keys=JSON.parse(decoder.decode(clear));
  }catch{return null}
  const all=[...ids()];
  if(Object.keys(keys).length!==all.length||!all.every(id=>typeof keys[id]==='string'&&decode64(keys[id])?.length===32))throw Error('Enveloppe d’initiation invalide.');
  // Stage all new grants first. No partial unlock or overwrite on a failed archive.
  const next={...grants},staged=new Map();
  for(const id of all){
   if(packs.has(id))continue;
   const bytes=await read(id),k=await crypto.subtle.importKey('raw',decode64(keys[id]),{name:'AES-GCM'},false,['decrypt']);
   const p=await decrypt(id,bytes,k);
   next[id]={version:2,key:k,payload:bytes.raw};staged.set(id,p);
  }
  if(staged.size){grants=await saveGrants(next,grants);for(const [id,p] of staged)packs.set(id,p);arkRequestPersistent()}
  return {master:true,count:all.length};
 }
 async function open(id,code){
  id=key(id);if(packs.has(id)&&id!=='magieangelique')return packs.get(id);
  if(!globalThis.crypto?.subtle)throw Error('Ce navigateur ne permet pas de déchiffrer les grimoires.');
  if(!arkReady||!arkDb||arkBusy)throw Error('Le stockage local doit être disponible. Réessaie après le chargement.');
  if(!/^(?=.*[0-9])[A-Z0-9]{10,24}$/.test(password(code)))throw Error('Saisis les initiales de la prophétie et ses nombres (10 à 24 caractères).');
  arkBusy=true;
  try{
   if(id==='magieangelique'&&password(code).length===24){const result=await openMaster(code);if(result)return result}
   const bytes=await read(id),k=await derive(code,bytes.salt),p=await decrypt(id,bytes,k),next={...grants,[id]:{version:2,key:k,payload:bytes.raw}};
   // The non-extractable CryptoKey is structured-cloned by IndexedDB; never persist the password.
   grants=await saveGrants(next,grants);
   packs.set(id,p);arkRequestPersistent();return p;
  }finally{arkBusy=false}
 }
 return {archiveCount,setArchives,getArchives,validateArchives,exportArchives,retryRestoration,key,known,requires,unlocked,discovered,grantNames,pending,accessible,project,catalogue,split,setLegacy,getLegacy,guide,dossier,restore,open};
})();
