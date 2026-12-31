/* Arkanum 1.1 — sealed catalogue. No password or plaintext pack is shipped. */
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
 async function read(id){
  if(!ids().has(id))throw Error('Sceau inconnu.');
  let response;try{response=await fetch('secrets/packs-v2/'+id+'.bin')}catch{throw Error('Le grimoire chiffré est indisponible. Recharge une fois en ligne.')}
  if(!response.ok)throw Error('Le grimoire chiffré est indisponible. Recharge une fois en ligne.');
  const bytes=new Uint8Array(await response.arrayBuffer());if(bytes.length<45)throw Error('Grimoire incomplet.');
  return {salt:bytes.slice(0,16),iv:bytes.slice(16,28),encrypted:bytes.slice(28)}
 }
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
  const res=await fetch('secrets/migration-v2/'+id+'.bin');
  if(!res.ok)throw Error('Migration indisponible.');
  const bytes=new Uint8Array(await res.arrayBuffer());
  if(bytes.length!==60)throw Error('Clé de migration invalide.');
  const raw=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(0,12),additionalData:encoder.encode('arkanum-sanctuary-migrate-v2:'+id)},oldKey,bytes.slice(12));
  if(raw.byteLength!==32)throw Error('Clé de migration invalide.');
  return crypto.subtle.importKey('raw',raw,{name:'AES-GCM'},false,['decrypt']);
 }
 async function restore(saved){
  grants={};packs.clear();
  if(!saved||typeof saved!=='object')return;
  let changed=false;
  for(const [id,value] of Object.entries(saved)){if(!ids().has(id))continue;grants[id]=value;
   try{
    const k=value?.version===2?value.key:await migrate(id,value);
    const p=await decrypt(id,await read(id),k);packs.set(id,p);
    if(value?.version!==2){grants[id]={version:2,key:k};changed=true}
   }catch(e){console.warn('Savoir conservé mais indisponible à ce chargement',id)}
  }
  if(changed)try{await arkWrite({sanctuaryGrants:grants})}catch(e){console.warn('Migration non enregistrée, nouvelle tentative au prochain démarrage.')}
 }
 async function open(id,code){
  id=key(id);if(packs.has(id))return packs.get(id);
  if(!globalThis.crypto?.subtle)throw Error('Ce navigateur ne permet pas de déchiffrer les grimoires.');
  if(!arkReady||!arkDb||arkBusy)throw Error('Le stockage local doit être disponible. Réessaie après le chargement.');
  if(!/^(?=.*[0-9])[A-Z0-9]{10,24}$/.test(password(code)))throw Error('Saisis les initiales de la prophétie et ses nombres (10 à 24 caractères).');
  arkBusy=true;
  try{
   const bytes=await read(id),k=await derive(code,bytes.salt),p=await decrypt(id,bytes,k),next={...grants,[id]:{version:2,key:k}};
   // The non-extractable CryptoKey is structured-cloned by IndexedDB; never persist the password.
   await arkWrite({sanctuaryGrants:next});
   grants=next;packs.set(id,p);arkRequestPersistent();return p;
  }finally{arkBusy=false}
 }
 return {key,known,requires,unlocked,discovered,grantNames,pending,accessible,project,catalogue,split,setLegacy,getLegacy,guide,dossier,restore,open};
})();
