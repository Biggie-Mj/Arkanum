/* 1.0 — Offline installation and source-based tradition guides. */
(()=>{
const guides={
'Magie alchimique':['161–172','Six essences, alchimiste, élixirs et objets. Consulte les exigences de la fiche et les règles de fabrication du chapitre.'],
'Magie angélique':['173–179','Noms véritables, sceaux et protections célestes. Les conditions propres aux noms et aux sceaux sont indiquées dans le chapitre.'],
'Magie du chaos':['180–194','Entropie et magie imprévisible. La table de sursauts et les capacités de la tradition s’appliquent lorsque la règle les prévoit.'],
'Magie draconique':['195–207','Langue draconique, éléments et forces des dragons. Vérifie les conditions d’accès indiquées dans la fiche.'],
'Rituels elfiques':['208–213','Sorts exclusivement rituels ; le chapitre prévoit focalisation et incantation collective.'],
'Magie hiéroglyphique':['214–220','21 signes. Pouvoirs distincts des sorts, associés aux dons de graveur et de sage. Respecte les conditions propres à chaque signe.'],
'Magie de l’illumination':['221–228','Lumière, astronomie et phénomènes célestes. Consulte les conditions particulières de chaque sort.'],
'Magie des anneaux':['229–235','12 sorts, deux dons et spécialisation de Gardien. Vérifie les conditions liées à l’anneau et au porteur.'],
'Magie runique':['236–243','25 runes, connaissance et maîtrise, pieu de malédiction. Les pouvoirs de base et de maîtrise figurent dans les fiches ; ce ne sont pas des sorts.'],
'Magie des ombres':['244–253','Ombres et ténèbres extraplanaires. Vérifie les conditions d’éclairage et de milieu de la fiche.'],
'Magie temporelle':['254–264','Manipulation du temps ; recoupements avec la magie mécanique. Consulte les restrictions de chaque effet.'],
'Magie hivernale':['265–279','Froid, glace, neige et saisons. Les conditions de terrain et de température dépendent de la fiche.'],
'Magie mécanique':['301–303','Engrenages, mécanismes et familiers mécaniques ; certains sorts sont également temporels.'],
'Magie des labyrinthes':['304–305','Désorientation, dimensions et traditions minotaures.'],
'Magie de l’apocalypse':['306–315','Destruction et fin des temps ; appartient aussi au groupe des magies sombres.'],
'Magie du sang':['316–322','Vitalité et énergie du sang ; relève des magies sombres. Respecte les coûts et restrictions de chaque sort.'],
'Magie fiélonne':['323–329','Interactions avec les fiélons et pouvoirs infernaux ; relève des magies sombres.'],
'Magie du Vide':['329–335','Vide, forces cosmiques et parole du Vide ; relève des magies sombres.'],
'Magie du Mythe':['335–343','Mystères des Grands Anciens et essence du Vide ; relève des magies sombres.'],
'Variantes de sorts':['347–353','Variantes de Charme-personne, Rappel à la vie et Boule de feu. Chaque variante doit être traitée comme une fiche distincte.']
};
function guide(){const g=guides[$('trad').value],el=$('tradition-guide');el.hidden=!g;if(g){$('tradition-rules').textContent=g[1];$('tradition-source').textContent='Deep Magic, p. '+g[0]+' · Repères introductifs, consulter le chapitre pour les règles complètes.'}}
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
