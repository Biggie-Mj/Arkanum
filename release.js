/* 1.0 — Offline installation and source-based tradition guides. */
(()=>{

function guide(){const g=SecretVault.guide($('trad').value),el=$('tradition-guide');el.hidden=!g;if(g){$('tradition-rules').textContent=g[1];$('tradition-source').textContent='Deep Magic, p. '+g[0]+' · Repères introductifs, consulter le chapitre pour les règles complètes.'}}
const goOld=go;go=function(...args){const result=goOld.apply(this,args);guide();return result};$('trad').addEventListener('change',guide);document.addEventListener('click',()=>{if(!$('trad').value)guide()});
const status=$('offline-status'),update=$('offline-update');if(!status||!update)return;
if(!('serviceWorker' in navigator)){status.textContent='Mode hors ligne non disponible dans ce navigateur.';return}
let applying=false;
navigator.serviceWorker.addEventListener('controllerchange',()=>{if(applying)location.reload()});
navigator.serviceWorker.register('./sw.js').then(reg=>{
 const show=()=>{update.hidden=!reg.waiting;status.textContent=reg.waiting?'Une mise à jour est prête.':navigator.serviceWorker.controller?'Mode hors ligne installé.':'Préparation du mode hors ligne…'};
 show();navigator.serviceWorker.ready.then(()=>{if(!reg.waiting)status.textContent='Mode hors ligne disponible après le premier chargement complet.'});
 reg.addEventListener('updatefound',()=>reg.installing?.addEventListener('statechange',()=>{show();if(reg.installing?.state==='redundant')status.textContent='Installation hors ligne incomplète ; réessaie en ligne.'}));
 update.onclick=()=>{if(arkBusy||editionBusy||($('scriptorium').open&&draft)||($('books-dialog').open&&bookDraft)){status.textContent='Enregistre ou termine ton travail avant de mettre à jour.';return}if(reg.waiting){applying=true;reg.waiting.postMessage('ARK_ACTIVATE')}};
 reg.update().catch(()=>{});
}).catch(()=>{status.textContent='Mode hors ligne indisponible sur cet hébergement. Les données locales restent conservées.'});
})();
