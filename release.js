/* 1.0 — Offline installation and source-based tradition guides. */
(()=>{

function guide(){const g=SecretVault.guide($('trad').value),el=$('tradition-guide');el.hidden=!g;if(g){$('tradition-rules').textContent=g[1];$('tradition-source').textContent='Deep Magic, p. '+g[0]+' · Repères introductifs, consulter le chapitre pour les règles complètes.'}}
const goOld=go;go=function(...args){const result=goOld.apply(this,args);guide();return result};$('trad').addEventListener('change',guide);document.addEventListener('click',()=>{if(!$('trad').value)guide()});
const status=$('offline-status'),update=$('offline-update');if(!status||!update)return;
if(!('serviceWorker' in navigator)){status.textContent='Mode hors ligne non disponible dans ce navigateur.';return}
let applying=false,reg=null;
const warm=()=>{if(navigator.onLine===false){status.textContent='Hors connexion — les ressources déjà conservées restent disponibles.';return}const worker=navigator.serviceWorker.controller||reg?.active;if(worker){status.textContent='Vérification du catalogue hors ligne…';worker.postMessage('ARK_WARM')}};
navigator.serviceWorker.addEventListener('message',e=>{if(e.data?.type==='ARK_WARM_RESULT')status.textContent=e.data.ok?'Catalogue hors ligne prêt.':'Cache hors ligne incomplet ; tes données locales sont conservées. Réessaie en ligne.'});
navigator.serviceWorker.addEventListener('controllerchange',()=>{if(applying){location.reload();return}warm()});
navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(r=>{
 reg=r;
 const show=()=>{update.hidden=!reg.waiting;if(reg.waiting)status.textContent='Une mise à jour est prête.';};
 show();
 navigator.serviceWorker.ready.then(warm).catch(()=>{});
 reg.addEventListener('updatefound',()=>reg.installing?.addEventListener('statechange',()=>{show();if(reg.installing?.state==='redundant')status.textContent='Installation hors ligne incomplète ; réessaie en ligne.'}));
 update.onclick=()=>{if(arkBusy||editionBusy||($('scriptorium').open&&draft)||($('books-dialog').open&&bookDraft)){status.textContent='Enregistre ou termine ton travail avant de mettre à jour.';return}if(reg.waiting){applying=true;reg.waiting.postMessage('ARK_ACTIVATE')}else{reg.update().catch(()=>{});warm()}};
 window.addEventListener('online',()=>{reg.update().catch(()=>{});warm()});
 window.addEventListener('pageshow',()=>{if(navigator.onLine!==false)reg.update().catch(()=>{})});
 reg.update().catch(()=>{});
}).catch(()=>{status.textContent='Mode hors ligne indisponible sur cet hébergement. Les données locales restent conservées.'});
})();
