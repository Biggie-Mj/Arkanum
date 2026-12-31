/* Arkanum 1.1.2 — persistent catalogue and locally imported sealed archives. */
'use strict';
const ARK_DB='arkanum-local-v1', ARK_STORE='state';
let arkDb=null, arkReady=false, arkBusy=false, arkSaveUrl=null, arkImported=false;
const arkStatus=t=>{$('storage-status').textContent=t};
const arkClean=x=>{const {index,...rest}=x;return rest};
const arkBase=()=>baseRecords.filter(x=>!x.id.startsWith('P-')).map(arkClean);
const ARK_REVISION='1.1-alpha';
const arkCanonical=arkBase();
const arkCatalogue=(records)=>arkMerge(arkCanonical,SecretVault.split(records).ordinary).map(x=>typeof arkApplyRevision==='function'?arkApplyRevision(x):x);
const arkPrefs=()=>({largeReading:document.body.classList.contains('large-reading'),motionEnabled:$('motion-enabled').checked,motionQuality:$('am-quality')?.value||'balanced'});
function arkApplyPrefs(p){document.body.classList.toggle('large-reading',!!p.largeReading);if(typeof p.motionEnabled==='boolean'){ $('motion-enabled').checked=p.motionEnabled;$('motion-enabled').dispatchEvent(new Event('change'))}if(['minimal','balanced','immersive'].includes(p.motionQuality)&&$('am-quality')){$('am-quality').value=p.motionQuality;$('am-quality').dispatchEvent(new Event('change'))}}
const arkLegacyKeys={personal:personalKey,books:bookKey,favorites:'arkanum:favorites',preferences:'arkanum:preferences:v1'};
function arkMirror(key,value){try{localStorage.setItem(arkLegacyKeys[key],JSON.stringify(value));return true}catch{return false}}
function arkOpen(){
 return new Promise((resolve,reject)=>{
  let req,settled=false;
  const fail=e=>{if(settled)return;settled=true;clearTimeout(timer);reject(e)};
  const timer=setTimeout(()=>fail(Error('Ouverture du stockage trop longue.')),7000);
  try{req=indexedDB.open(ARK_DB,1)}catch(e){fail(e);return}
  req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains(ARK_STORE))req.result.createObjectStore(ARK_STORE)};
  req.onerror=()=>fail(req.error||Error('Stockage local indisponible.'));
  req.onblocked=()=>fail(Error('Ferme les autres onglets Arkanum puis réessaie.'));
  req.onsuccess=()=>{if(settled){req.result.close();return}settled=true;clearTimeout(timer);const db=req.result;db.onversionchange=()=>{db.close();arkDb=null;arkStatus('Stockage fermé — recharge Arkanum.');};resolve(db)};
 });
}
function arkRead(keys){
 return new Promise((resolve,reject)=>{
  const tx=arkDb.transaction(ARK_STORE,'readonly'),s=tx.objectStore(ARK_STORE),out={};
  for(const key of keys){let r=s.get(key);r.onsuccess=()=>out[key]=r.result}
  tx.oncomplete=()=>resolve(out);tx.onerror=tx.onabort=()=>reject(tx.error||Error('Lecture impossible.'));
 });
}
function arkWrite(values){
 return new Promise((resolve,reject)=>{
  const tx=arkDb.transaction(ARK_STORE,'readwrite'),s=tx.objectStore(ARK_STORE);
  try{for(const [k,v] of Object.entries(values))s.put(v,k)}catch(e){try{tx.abort()}catch{}reject(e);return}
  tx.oncomplete=()=>resolve();tx.onerror=tx.onabort=()=>reject(tx.error||Error('Écriture impossible.'));
 });
}
function arkRequestPersistent(){
 try{navigator.storage?.persist?.().then(ok=>{ $('storage-persistence').textContent=ok?'Stockage persistant accordé par le navigateur.':'Stockage local actif ; conserve une sauvegarde externe.'; }).catch(()=>{})}catch{}
}
function arkMerge(first,second){const m=new Map(first.map(x=>[x.id,x]));for(const x of second)if(!m.has(x.id))m.set(x.id,x);return [...m.values()]}
function arkValidateRecords(records,kind='all',allowEmpty=false){
 if(!Array.isArray(records)||(!allowEmpty&&!records.length))throw Error('Catalogue vide ou invalide.');
 const ids=new Set();
 for(const x of records){
  if(!x||typeof x.id!=='string'||!x.id.trim()||ids.has(x.id)||typeof x.nom!=='string'||!x.nom.trim()||!Array.isArray(x.blocs)||!x.blocs.every(b=>b&&typeof b.type==='string'&&(b.type!=='tableau'||(Array.isArray(b.colonnes)&&Array.isArray(b.lignes)&&b.lignes.every(r=>Array.isArray(r)&&r.length===b.colonnes.length))))|| (kind==='personal'&&!x.id.startsWith('P-')) || (kind==='base'&&x.id.startsWith('P-')) || ![x.classes,x.traditions].every(a=>a===undefined||Array.isArray(a)&&a.every(v=>typeof v==='string')))throw Error('Fiche invalide ou identifiant en double.');
  ids.add(x.id);
 }
 return records.map(arkClean);
}
function arkValidateBackup(p){
 if(!p||p.format!=='Arkanum-Global'||p.version!==1)throw Error('Format de sauvegarde Arkanum non reconnu.');
 const catalogue=arkValidateRecords(p.catalogue,'base',true),pers=arkValidateRecords(p.personal,'personal',true);
 if(!Array.isArray(p.books)||!p.books.every(validBook)||new Set(p.books.map(b=>b.id)).size!==p.books.length||!Array.isArray(p.favorites)||!p.favorites.every(f=>typeof f==='string')||!p.preferences||typeof p.preferences.largeReading!=='boolean')throw Error('Sauvegarde globale incomplète ou invalide.');
 return {...p,catalogue,personal:pers};
}
function arkInitialize(records){if(records.length||personal.length)initialize(records);else{baseRecords=[];data=[];configure();go('home')}}
function arkDisplay(){
 const n=data.length;
 arkStatus(arkDb?(n?(arkCanonical.length?'Catalogue intégré automatiquement : ':arkImported?'Base importée conservée sur cet appareil : ':'Catalogue disponible : ')+n+' fiches.':'Aucune base importée. Importe ton catalogue une seule fois.'):'Stockage IndexedDB indisponible. Recharge la page ou utilise un autre navigateur.');
}
async function arkSaveUser(key,value){
 if(!arkReady||arkBusy)return false;
 arkBusy=true;
 try{
  if(arkDb){await arkWrite({[key]:value});arkMirror(key,value);return true}
  // Preserve the previous localStorage behavior if IndexedDB is disabled.
  return arkMirror(key,value);
 }catch(e){message('Enregistrement impossible : les données précédentes ont été conservées.');return false}
 finally{arkBusy=false}
}
// Replace the legacy persistence functions; commit first, mutate live state only on success.
persistPersonal=async function(next){if(await arkSaveUser('personal',next)){personal=next;return true}message('Fiche non enregistrée. Réessaie ou exporte tes données.');return false};
saveBooks=async function(next){if(await arkSaveUser('books',next)){books=next;return true}bookStatus('Grimoire non enregistré : stockage indisponible ou occupé.');return false};
toggleFavorite=async function(id){const next=new Set(favorites);if(next.has(id))next.delete(id);else next.add(id);if(!(await arkSaveUser('favorites',[...next]))){message('Favori non enregistré. Réessaie.');return}favorites=next;if(tab==='favorites')render();else detail(data.find(x=>x.id===id))};
document.addEventListener('click',e=>{if(e.target.closest('#font-record'))void arkSaveUser('preferences',arkPrefs())});
document.addEventListener('change',e=>{if(arkReady&&['motion-enabled','am-quality'].includes(e.target.id))void arkSaveUser('preferences',arkPrefs())});
async function arkLoadFile(file){
 if(!file||!arkReady||arkBusy)return;
 arkBusy=true;$('import').disabled=true;$('storage-restore').disabled=true;
 try{
  if(!arkDb)throw Error('Stockage IndexedDB indisponible : import annulé pour éviter de perdre la base.');
  const raw=await file.text();let incoming;
  if(file.name.toLowerCase().endsWith('.html')){const m=raw.match(/(?:const|let) data\s*=\s*(\[[\s\S]*?\]);\s*\n(?:const \$|\/\* ARKANUM_DATA_END \*\/)/);if(!m)throw Error('Catalogue introuvable dans ce fichier HTML.');incoming=JSON.parse(m[1])}else incoming=JSON.parse(raw);
  let catalogue,pers,nextBooks,nextFavorites,prefs,archiveUpdate;
  if(incoming?.sanctuaryArchives!==undefined)archiveUpdate=await SecretVault.validateArchives(incoming.sanctuaryArchives);
  if(incoming?.format==='Arkanum-Global'){
   const p=arkValidateBackup(incoming);
   // Merge instead of replacing existing data; current records win on conflicts.
   catalogue=arkImported?arkMerge(arkBase(),p.catalogue):arkMerge(p.catalogue,arkBase());pers=arkMerge(personal,p.personal);nextBooks=arkMerge(books,p.books);nextFavorites=[...new Set([...favorites,...p.favorites])];prefs=p.preferences;
  }else if(incoming?.format==='Arkanum-Catalogue'&&incoming.version===2){
   if(!archiveUpdate)throw Error('Base incomplète : les archives chiffrées sont manquantes.');
   const records=arkValidateRecords(incoming.catalogue,'base',true);catalogue=arkMerge(records,arkBase());pers=personal;nextBooks=books;nextFavorites=[...favorites];prefs=arkPrefs();
  }else{
   const records=arkValidateRecords(incoming);
   catalogue=arkMerge(records.filter(x=>!x.id.startsWith('P-')),arkBase());pers=arkMerge(personal,records.filter(x=>x.id.startsWith('P-')));nextBooks=books;nextFavorites=[...favorites];prefs=arkPrefs();
  }
  const priorLegacy=SecretVault.getLegacy(),newLegacy=arkMerge(priorLegacy,SecretVault.split(catalogue).sealed);catalogue=arkCatalogue(catalogue);
  await arkWrite({catalogue,legacySealed:newLegacy,catalogueRevision:ARK_REVISION,personal:pers,books:nextBooks,favorites:nextFavorites,preferences:prefs,...(archiveUpdate?{sanctuaryArchives:archiveUpdate}:{})});
  SecretVault.setLegacy(newLegacy);if(archiveUpdate){SecretVault.setArchives(archiveUpdate);await SecretVault.retryRestoration()}arkImported=true;personal=pers;books=nextBooks;favorites=new Set(nextFavorites);
  arkApplyPrefs(prefs);
  for(const [k,v] of Object.entries({personal:pers,books:nextBooks,favorites:nextFavorites,preferences:prefs}))arkMirror(k,v);
  arkInitialize(catalogue);arkDisplay();message('Base enregistrée : '+data.length+' fiches accessibles.'+(archiveUpdate?' Les 20 archives secrètes sont prêtes à être déverrouillées.':''));if($('storage-dialog').open)arkStatus('Restauration réussie. '+data.length+' fiches disponibles. Données existantes préservées.');
 }catch(e){message(e.message||'Restauration impossible.');arkStatus(e.message||'Restauration impossible.')}
 finally{arkBusy=false;$('import').disabled=false;$('storage-restore').disabled=false;$('file').value='';$('storage-file').value=''}
}
$('file').onchange=e=>arkLoadFile(e.target.files[0]);
$('import').onclick=()=>{arkRequestPersistent();$('file').click()};
$('storage-restore').onclick=()=>{arkRequestPersistent();$('storage-file').click()};
$('storage-file').onchange=e=>arkLoadFile(e.target.files[0]);
$('storage-open').onclick=()=>{arkDisplay();$('storage-dialog').showModal();arkRequestPersistent()};
$('storage-close').onclick=()=>$('storage-dialog').close();
$('storage-export').onclick=()=>{
 if(!arkReady||arkBusy){arkStatus('Attends la fin de l’enregistrement.');return}
 try{
  const payload={format:'Arkanum-Global',version:1,catalogueRevision:ARK_REVISION,createdAt:new Date().toISOString(),catalogue:arkBase(),personal:personal.map(arkClean),books,favorites:[...favorites],preferences:arkPrefs(),sanctuaryDiscoveries:SecretVault.discovered(),sanctuaryArchives:SecretVault.exportArchives()};
  const blob=new Blob([JSON.stringify(payload)],{type:'application/json'});
  if(arkSaveUrl)URL.revokeObjectURL(arkSaveUrl);arkSaveUrl=URL.createObjectURL(blob);
  const a=$('storage-download');a.href=arkSaveUrl;a.download='Arkanum-Sauvegarde-'+new Date().toISOString().slice(0,10)+'.json';a.hidden=false;
  arkStatus('Sauvegarde prête (les clés d’initiation restent sur cet appareil) : '+(blob.size/1048576).toFixed(1)+' Mo. Télécharge-la et conserve-la dans Fichiers.');
 }catch(e){arkStatus('Impossible de préparer la sauvegarde.')}
};
async function arkBoot(){
 document.body.inert=true;
 try{
  arkDb=await arkOpen();const saved=await arkRead(['catalogue','catalogueRevision','personal','books','favorites','preferences','sanctuaryGrants','legacySealed','sanctuaryArchives']);
  let migration={};const oldSealed=Array.isArray(saved.legacySealed)?saved.legacySealed:[];const storedSealed=Array.isArray(saved.catalogue)?SecretVault.split(saved.catalogue).sealed:[];SecretVault.setLegacy(arkMerge(oldSealed,storedSealed));if(storedSealed.length)migration.legacySealed=SecretVault.getLegacy();SecretVault.setArchives(saved.sanctuaryArchives);await SecretVault.restore(saved.sanctuaryGrants);
  if(saved.personal===undefined)migration.personal=personal;else personal=arkValidateRecords(saved.personal,'personal',true);
  if(saved.books===undefined)migration.books=books;else if(Array.isArray(saved.books)&&saved.books.every(validBook))books=saved.books;else throw Error('Grimoires stockés invalides.');
  if(saved.favorites===undefined)migration.favorites=[...favorites];else if(Array.isArray(saved.favorites)&&saved.favorites.every(x=>typeof x==='string'))favorites=new Set(saved.favorites);else throw Error('Favoris stockés invalides.');
  let prefs=saved.preferences;
  if(prefs===undefined){try{prefs=JSON.parse(localStorage.getItem(arkLegacyKeys.preferences)||'null')}catch{};prefs=prefs||{largeReading:false};migration.preferences=prefs}
  arkApplyPrefs(prefs);
  if(saved.catalogue!==undefined){const stored=arkValidateRecords(saved.catalogue,'base',true);arkImported=true;const merged=arkCatalogue(stored);arkInitialize(merged);if(saved.catalogueRevision!==ARK_REVISION||merged.length!==stored.length){migration.catalogue=merged;migration.catalogueRevision=ARK_REVISION}}else{const merged=arkCatalogue(arkBase());arkInitialize(merged);if(arkCanonical.length){migration.catalogue=merged;migration.catalogueRevision=ARK_REVISION}}
  if(Object.keys(migration).length)await arkWrite(migration);
  arkDisplay();
  try{if(await navigator.storage?.persisted?.())$('storage-persistence').textContent='Stockage persistant accordé par le navigateur.'}catch{}
 }catch(e){console.warn('Arkanum storage boot:',e);if(arkDb)arkDb.close();arkDb=null;arkStatus(e.message||'Stockage indisponible.');message('Stockage non disponible. Recharge la page ; tes anciennes sauvegardes ne sont pas supprimées.')}
 finally{arkReady=true;document.body.inert=false}
}
void arkBoot();
