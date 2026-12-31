/* Arkanum 0.9.5 — responsive navigation and reading.
   No changes to the catalogue, spell IDs or IndexedDB schema. */
(()=>{
'use strict';
const body=document.body, workspace=$('workspace'), panel=workspace.querySelector('.detail-panel'), list=$('list'), actions=$('touch-record-actions'), header=$('touch-record-header'), focus=$('touch-focus');
const tablet=matchMedia('(min-width: 720px) and (min-height: 500px)');
const isCompact=()=>!tablet.matches;
const returnToList=()=>{actions.querySelector('.record-actions')?.removeAttribute('open');body.classList.remove('reading','touch-focus');focus.setAttribute('aria-pressed','false');focus.textContent='Plein écran';if(isCompact()){const row=list.querySelector('.row.on');if(row){row.focus({preventScroll:true});row.scrollIntoView({block:'nearest',behavior:'instant'})}}};
$('back').onclick=returnToList;
focus.onclick=()=>{const on=body.classList.toggle('touch-focus');focus.setAttribute('aria-pressed',String(on));focus.textContent=on?'Vue double':'Plein écran'};
$('touch-record-top').onclick=()=>panel.scrollTo({top:0,behavior:'instant'});
tablet.addEventListener?.('change',()=>{body.classList.remove('touch-focus');focus.setAttribute('aria-pressed','false');focus.textContent='Plein écran'});
const openBooksButton=document.createElement('button');openBooksButton.type='button';openBooksButton.id='touch-books';openBooksButton.textContent='Grimoires';openBooksButton.onclick=()=>$('open-books').click();document.querySelector('.masthead>.nav').append(openBooksButton);
const originalDetail=detail;let rendered=null,renderedTab=null;
detail=function(x){const oldScroll=panel.scrollTop,same=x&&x.id===rendered&&renderedTab===tab;actions.replaceChildren();originalDetail(x);const tools=$('sheet').querySelector('.catalog-tools');if(tools){actions.append(tools);tools.setAttribute('aria-label','Actions de la fiche');const a=$('font-record');if(a){a.setAttribute('aria-label','Agrandir ou réduire le texte');a.setAttribute('aria-pressed',String(body.classList.contains('large-reading')));a.addEventListener('click',()=>a.setAttribute('aria-pressed',String(body.classList.contains('large-reading'))))}const prev=$('prev-record'),next=$('next-record');if(prev)prev.textContent='‹ Préc.';if(next)next.textContent='Suiv. ›';const fav=$('fav-record');if(fav){fav.textContent=favorites.has(x.id)?'★':'☆';fav.setAttribute('aria-label',favorites.has(x.id)?'Retirer des favoris':'Ajouter aux favoris');fav.title=fav.getAttribute('aria-label')}}const n=x?results.findIndex(r=>r.id===x.id):-1;$('touch-record-position').textContent=n>=0?(n+1)+' / '+results.length:'';header.hidden=!x;rendered=x?.id||null;renderedTab=tab;if(same)panel.scrollTop=oldScroll;else panel.scrollTop=0};
const originalGo=go;go=function(...args){body.classList.remove('touch-focus');focus.setAttribute('aria-pressed','false');focus.textContent='Plein écran';originalGo(...args);if(isCompact()&&!workspace.classList.contains('filters-collapsed'))$('filter-toggle').click();drawChips()};
const specs=[['src','Source'],['lvl','Niveau'],['school','École'],['cls','Classe'],['trad','Tradition'],['ritual','Rituel'],['concentration','Concentration']];
function drawChips(){const box=$('touch-filter-chips');box.replaceChildren();for(const [id,label] of specs){const e=$(id);if(e.type==='checkbox'?!e.checked:!e.value)continue;const b=document.createElement('button');b.type='button';b.textContent=(e.type==='checkbox'?label:e.value)+' ×';if(['lvl','school','trad'].includes(id)){const src=ArkanumGlyphs.fromLabel(e.value);if(src){const im=document.createElement('img');im.className='ui-glyph';im.src=src;im.alt='';b.prepend(im)}}b.setAttribute('aria-label','Retirer le filtre '+label);b.onclick=()=>{if(e.type==='checkbox')e.checked=false;else e.value='';render()};box.append(b)}box.hidden=!box.children.length}
const originalRender=render;render=function(){originalRender();drawChips();if(!results.length){body.classList.remove('reading','touch-focus');focus.setAttribute('aria-pressed','false');focus.textContent='Plein écran'}};
$('touch-filter-done').onclick=()=>{if(!workspace.classList.contains('filters-collapsed'))$('filter-toggle').click();list.focus({preventScroll:true})};
list.tabIndex=-1;
$('q').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();e.target.blur();if(!workspace.classList.contains('filters-collapsed')&&isCompact())$('filter-toggle').click()}});
// Use native search and native back/forward navigation inside the catalogue without duplicating history entries.
document.addEventListener('click',e=>{const row=e.target.closest('#list .row');if(row&&isCompact()){document.activeElement?.blur();panel.scrollTop=0;requestAnimationFrame(()=>header.focus({preventScroll:true}))}});
header.tabIndex=-1;document.addEventListener('pointerdown',e=>{const menu=actions.querySelector('.record-actions[open]');if(menu&&!menu.contains(e.target))menu.open=false});
// A swipe between spells never starts on a table, control, link or near iOS's system edge gesture.
let swipe=null;panel.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&isCompact()&&e.clientX>25&&e.clientX<innerWidth-25&&!e.target.closest('button,input,textarea,select,summary,a,table,.scroll,.reader-table,details'))swipe={id:e.pointerId,x:e.clientX,y:e.clientY}});
panel.addEventListener('pointercancel',()=>swipe=null);panel.addEventListener('pointerup',e=>{if(swipe?.id===e.pointerId&&Math.abs(e.clientX-swipe.x)>85&&Math.abs(e.clientY-swipe.y)<40){const b=$(e.clientX<swipe.x?'next-record':'prev-record');if(b&&!b.disabled)b.click()}swipe=null});
panel.addEventListener('keydown',e=>{if(e.key==='Escape'&&(isCompact()||body.classList.contains('touch-focus'))&&!e.target.closest('input,textarea,select'))returnToList()});
// Mobile grimoire: the table of contents becomes a deliberate, collapsible panel.
const bookReader=$('book-reader'), bookDialog=$('books-dialog'), tocToggle=$('reader-index-toggle');
function readerIndex(open){bookReader.classList.toggle('touch-index-open',open);tocToggle.setAttribute('aria-expanded',String(open));tocToggle.textContent=open?'Masquer le sommaire':'Sommaire et filtres'}
tocToggle.onclick=()=>readerIndex(!bookReader.classList.contains('touch-index-open'));
$('reader-toc').addEventListener('click',e=>{if(e.target.closest('button')){readerIndex(false);if(isCompact())bookDialog.scrollTop=0}});
for(const id of ['reader-prev','reader-next','reader-cover'])$(id).addEventListener('click',()=>{if(isCompact())bookDialog.scrollTop=0});
new MutationObserver(()=>{if(bookReader.hidden)readerIndex(false)}).observe(bookReader,{attributes:true,attributeFilter:['hidden']});
readerIndex(false);
// Leave breathing room for the onscreen keyboard; do not resize the layout on pinch zoom.
if(window.visualViewport){const viewport=window.visualViewport;const update=()=>{if(viewport.scale===1){const obscured=Math.max(0,innerHeight-viewport.height-viewport.offsetTop);document.documentElement.style.setProperty('--keyboard-inset',Math.round(obscured)+'px');body.classList.toggle('touch-keyboard',obscured>110)}};viewport.addEventListener('resize',update);viewport.addEventListener('scroll',update);update()}
if(!workspace.hidden&&current)detail(data.find(x=>x.id===current));drawChips();
})();
