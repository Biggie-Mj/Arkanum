/* Arkanum 1.1.1 — sealed catalogue, resilient embedded transport and local encrypted persistence. */
const SecretVault=(()=>{
 'use strict';
 const packs=new Map(), encoder=new TextEncoder(), decoder=new TextDecoder();
 let grants={},legacy=[];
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
 function embedded(id,kind){try{const encoded=globalThis.ARK_SEALED_TRANSPORT?.[id]?.[kind];if(typeof encoded!=='string')return null;const raw=atob(encoded),out=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)out[i]=raw.charCodeAt(i);return out}catch{return null}}
 async function transport(id,kind){
  const local=embedded(id,kind);if(local&&(kind==='pack'?local.length>=45:local.length===60))return local;
  const path='secrets/'+(kind==='pack'?'packs-v2':'migration-v2')+'/'+id+'.bin';
  // Retain direct binary retrieval for older and source-only distributions.
  try{const response=await fetch(path,{credentials:'same-origin',cache:'reload'});if(response.ok&&!response.redirected&&!/text\/html/i.test(response.headers.get('content-type')||'')){const bytes=new Uint8Array(await response.arrayBuffer());if(kind==='pack'?bytes.length>=45:bytes.length===60)return bytes}}catch{}
  throw Error('Les archives chiffrées ne sont pas encore chargées. Ouvre Arkanum en ligne, puis réessaie sans effacer tes données.');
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
 async function open(id,code){
  id=key(id);if(packs.has(id))return packs.get(id);
  if(!globalThis.crypto?.subtle)throw Error('Ce navigateur ne permet pas de déchiffrer les grimoires.');
  if(!arkReady||!arkDb||arkBusy)throw Error('Le stockage local doit être disponible. Réessaie après le chargement.');
  if(!/^(?=.*[0-9])[A-Z0-9]{10,24}$/.test(password(code)))throw Error('Saisis les initiales de la prophétie et ses nombres (10 à 24 caractères).');
  arkBusy=true;
  try{
   const bytes=await read(id),k=await derive(code,bytes.salt),p=await decrypt(id,bytes,k),next={...grants,[id]:{version:2,key:k,payload:bytes.raw}};
   // The non-extractable CryptoKey is structured-cloned by IndexedDB; never persist the password.
   grants=await saveGrants(next,grants);
   packs.set(id,p);arkRequestPersistent();return p;
  }finally{arkBusy=false}
 }
 return {key,known,requires,unlocked,discovered,grantNames,pending,accessible,project,catalogue,split,setLegacy,getLegacy,guide,dossier,restore,open};
})();
