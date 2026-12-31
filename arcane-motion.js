/* Arkanum • Arcane Motion / React Bits integration.
 * Adapted from the interaction techniques of React Bits (David Haz).
 * License and upstream sources: LICENSE-REACT-BITS.md and docs/ARCANE-MOTION.md.
 * Native, dependency-free; installed after the existing navigation and touch modules. */
(()=>{
'use strict';
const root=document.documentElement,body=document.body;
const pref=document.getElementById('motion-enabled'),quality=document.getElementById('am-quality');
const note=document.getElementById('am-quality-note');
const reduce=matchMedia('(prefers-reduced-motion: reduce)'),fine=matchMedia('(hover: hover) and (pointer: fine)');
const modes=['minimal','balanced','immersive'];
let mode='balanced';
try{const saved=localStorage.getItem('arkanum:motion-quality');if(modes.includes(saved))mode=saved}catch{}
const active=new Set(),byElement=new WeakMap(),transients=new Set(),timeouts=new Set();
let paused=document.hidden,observer;
const canRun=()=>!reduce.matches&&pref.checked&&!paused;
const rich=()=>canRun()&&mode!=='minimal';
const immersive=()=>rich()&&mode==='immersive';
const ease='cubic-bezier(.2,.72,.24,1)';
const $m=id=>document.getElementById(id);
function later(fn,ms){const id=setTimeout(()=>{timeouts.delete(id);fn()},ms);timeouts.add(id);return id}
function removeTransient(el){el.remove();transients.delete(el)}
function stop(){
 for(const a of active)a.cancel();active.clear();
 for(const el of transients)el.remove();transients.clear();
 for(const id of timeouts)clearTimeout(id);timeouts.clear();
 document.querySelectorAll('.am-shine').forEach(el=>el.classList.remove('am-shine'));
}
function sync(){
 root.dataset.amLevel=mode;
 root.toggleAttribute('data-am-paused',paused||reduce.matches||!pref.checked);
 quality.value=mode;quality.disabled=!pref.checked||reduce.matches;
 note.textContent=reduce.matches?'Le réglage système Réduire les animations est prioritaire.':!pref.checked?'Les effets sont désactivés.':{
  minimal:'Transitions courtes, sans particules ni flux continu.',
  balanced:'Effets ciblés, halo du sort, réactions tactiles.',
  immersive:'Ambiance animée, détails lumineux et particules supplémentaires.'
 }[mode];
 if(!canRun()||mode==='minimal')stop();
}
quality.addEventListener('change',()=>{mode=modes.includes(quality.value)?quality.value:'balanced';stop();try{localStorage.setItem('arkanum:motion-quality',mode)}catch{}sync()});
pref.addEventListener('change',sync);reduce.addEventListener?.('change',sync);
document.addEventListener('visibilitychange',()=>{paused=document.hidden;sync()});
sync();
function motion(el,keyframes,options){
 if(!canRun()||!el?.isConnected||!el.animate)return null;
 const prev=byElement.get(el);if(prev)prev.cancel();
 const a=el.animate(keyframes,{fill:'backwards',easing:ease,...options});
 byElement.set(el,a);active.add(a);
 const done=()=>{active.delete(a);if(byElement.get(el)===a)byElement.delete(el)};
 a.finished.then(done,done);return a;
}
function isVisible(el){if(!el?.isConnected||!el.getClientRects().length)return false;const r=el.getBoundingClientRect();return r.bottom>0&&r.right>0&&r.top<innerHeight&&r.left<innerWidth}
function make(cls){const el=document.createElement('span');el.className=cls;el.setAttribute('aria-hidden','true');return el}
function transient(parent,cls,ms){const el=make(cls);parent.append(el);transients.add(el);later(()=>removeTransient(el),ms);return el}
function tint(el){
 // Spell art's sampled hue is authoritative; never substitute its school colour.
 const glyph=el.querySelector?.('img[data-arcane-glyph]')||el.closest('.sigil-frame')?.querySelector('img[data-arcane-glyph]');
 if(glyph)return getComputedStyle(glyph).getPropertyValue('--glyph-glow').trim()||'#e6e5dc';
 if(el.matches('.row')||el.closest('.reader-spell-head,.sigil-frame'))return '#e6e5dc';
 if(el.closest('#touch-record-header,#sheet,#reader-page,.reader-toolbar')){
  const img=$m('reader-page')?.closest('dialog[open]')?.querySelector('.reader-spell-head img[data-arcane-glyph]')||$m('sheet')?.querySelector('img[data-arcane-glyph]');
  if(img)return getComputedStyle(img).getPropertyValue('--glyph-glow').trim()||'#e6e5dc';
 }
 return getComputedStyle(el).getPropertyValue('--accent').trim()||'#e0bf85';
}
function surface(button,color){
 // Only decorate buttons whose layout already supports an overlay.
 if(getComputedStyle(button).position==='static')button.classList.add('am-surface');
 const old=button.querySelectorAll(':scope > .am-glare,:scope > .am-light,:scope > .am-wave,:scope > .am-border');
 old.forEach(removeTransient);button.style.setProperty('--am-energy',color);
}
function localPoint(el,event){
 const r=el.getBoundingClientRect(),keyboard=event.detail===0;
 return {x:keyboard?r.width/2:Math.max(0,Math.min(r.width,event.clientX-r.left)),y:keyboard?r.height/2:Math.max(0,Math.min(r.height,event.clientY-r.top)),cx:keyboard?r.left+r.width/2:event.clientX,cy:keyboard?r.top+r.height/2:event.clientY};
}
function ripple(el,pt,color){
 surface(el,color);const wave=transient(el,'am-wave',450);wave.style.setProperty('--am-x',pt.x+'px');wave.style.setProperty('--am-y',pt.y+'px');
}
function glare(el,color,pt,withBorder=false){
 surface(el,color);
 const layer=transient(el,'am-glare am-running',720);
 if(immersive()&&pt){const light=transient(el,'am-light',420);light.style.setProperty('--am-x',pt.x+'px');light.style.setProperty('--am-y',pt.y+'px');motion(light,[{opacity:.16},{opacity:0}],{duration:380})}
 if(withBorder&&CSS.supports('mask-composite','exclude')){const border=transient(el,'am-border',1050);motion(border,[{opacity:.85},{opacity:0}],{duration:1000})}
}
// ClickSpark: radial line geometry and cubic ease-out adapted from React Bits.
// A bounded group of DOM particles replaces its continuously managed canvas.
const sparkEase=t=>1-Math.pow(1-t,3);
function sparks(el,pt,color,celebrate=false){
 if(!rich())return;
 // Dialogs are in the browser's top layer; append there, not behind the backdrop.
 const host=el.closest('dialog[open]')||body;
 if(host!==body&&getComputedStyle(host).transform!=='none')return;
 while(host.querySelectorAll(':scope > .am-spark').length>=3)removeTransient(host.querySelector(':scope > .am-spark'));
 const layer=transient(host,'am-spark',690);
 layer.style.left=pt.cx+'px';layer.style.top=pt.cy+'px';layer.style.setProperty('--am-energy',color);
 const count=celebrate?(immersive()?12:8):(immersive()?8:5),radius=celebrate?38:24,duration=celebrate?540:380;
 for(let i=0;i<count;i++){
  const angle=i*360/count+(celebrate?15:0),rad=angle*Math.PI/180;
  const item=make(i%3===0&&celebrate?'am-star':'');const reach=radius*(.75+(i%3)*.14);
  item.style.setProperty('--am-w',(5+i%3*3)+'px');layer.append(item);
  const frames=[0,.24,.58,1].map(t=>({offset:t,transform:'translate('+Math.cos(rad)*reach*sparkEase(t)+'px,'+Math.sin(rad)*reach*sparkEase(t)+'px) rotate('+angle+'deg) scaleX('+Math.max(.15,1-t)+')',opacity:1-t}));
  motion(item,frames,{duration,easing:'linear'});
 }
 if(celebrate){const ring=make('am-spark-ring');layer.append(ring);motion(ring,[{transform:'scale(.4)',opacity:.7},{transform:'scale(3.2)',opacity:0}],{duration:420})}
}
// Primary controls only; row clicks and school transitions stay responsive.
const controls='button:not(:disabled),details>summary';
document.addEventListener('click',e=>{
 if(!canRun()||!e.isTrusted)return;
 const el=e.target.closest?.(controls);if(!el||el.getAttribute('aria-disabled')==='true'||el.id==='motion-enabled')return;
 const pt=localPoint(el,e),color=tint(el),isCard=el.matches('.school-card,.book-cover,.theme-tile'),primary=el.matches('.primary,#fav-record,#book-save,#ed-save,#book-add-confirm,#reader-prep,#open-books,#touch-books'),celebrate=el.matches('#fav-record[aria-pressed=false]');
 if(el.matches('summary'))return;
 if(isCard||primary){if(rich())glare(el,color,pt,true);else motion(el,[{opacity:.82},{opacity:1}],{duration:150})}
 else if(el.matches('.row,.nav button,#filter-toggle,#touch-filter-done,#touch-focus,#reader-prev,#reader-next,#prev-record,#next-record')){if(rich())ripple(el,pt,color)}
 else motion(el,[{opacity:.86},{opacity:1}],{duration:140});
 if(primary||isCard){sparks(el,pt,color,celebrate)}
},true);
// Spotlight + Magnet: only the decorative icon moves on mouse/trackpad;
// touch receives the same light at its contact point without a fake hover.
let hovered=null,hoverLight=null,hoverFrame=0,pending=null;
function leave(){if(hoverFrame)cancelAnimationFrame(hoverFrame);hoverFrame=0;pending=null;if(hoverLight)removeTransient(hoverLight);hoverLight=null;if(hovered){const img=hovered.querySelector('img[data-arcane-glyph]');if(img)img.style.removeProperty('translate')}hovered=null}
document.addEventListener('pointermove',e=>{
 if(!immersive()||!fine.matches||e.pointerType!=='mouse'){if(hovered)leave();return}
 const card=e.target.closest?.('.school-card,.book-cover');if(!card){if(hovered)leave();return}
 if(card!==hovered){leave();hovered=card;surface(card,tint(card));hoverLight=make('am-light');card.append(hoverLight);transients.add(hoverLight)}
 pending={card,x:e.clientX,y:e.clientY};if(hoverFrame)return;
 hoverFrame=requestAnimationFrame(()=>{hoverFrame=0;if(!pending||!hoverLight?.isConnected||!canRun()){leave();return}const {card,x,y}=pending,r=card.getBoundingClientRect();hoverLight.style.setProperty('--am-x',x-r.left+'px');hoverLight.style.setProperty('--am-y',y-r.top+'px');hoverLight.style.opacity='.13';const img=card.querySelector('img[data-arcane-glyph]');if(img)img.style.translate=(Math.max(-3,Math.min(3,(x-r.left-r.width/2)/r.width*6)))+'px '+(Math.max(-3,Math.min(3,(y-r.top-r.height/2)/r.height*6)))+'px'});
},{passive:true});
document.addEventListener('pointerout',e=>{if(hovered&&!hovered.contains(e.relatedTarget))leave()},{passive:true});pref.addEventListener('change',leave);quality.addEventListener('change',leave);reduce.addEventListener?.('change',leave);document.addEventListener('visibilitychange',leave);
// IntersectionObserver keeps the only infinite loops offscreen and bounds card reveals.
const continuous='.hero,.sigil-frame';
function watch(el){if(el.dataset.amWatched)return;el.dataset.amWatched='true';if(observer)observer.observe(el);else el.classList.add('am-visible')}
if('IntersectionObserver' in window)observer=new IntersectionObserver(entries=>{
 for(const entry of entries){
  const el=entry.target;el.classList.toggle('am-visible',entry.isIntersecting);
  if(entry.isIntersecting&&el.matches('.school-card')){
   if(rich())motion(el,[{opacity:.64,translate:'0 7px'},{opacity:1,translate:'0 0'}],{duration:260,delay:Math.min(Number(el.dataset.amOrder)||0,5)*26});
   observer.unobserve(el);
  }
 }
},{threshold:.08});
function decorate(el){
 if(el.matches('.sigil-frame')&&!el.querySelector('.am-orbit')){el.append(make('am-orbit'));watch(el)}
 if(el.matches('.school-card'))watch(el);
}
function scan(el){if(!(el instanceof Element))return;if(el.matches('.sigil-frame,.school-card'))decorate(el);el.querySelectorAll('.sigil-frame,.school-card').forEach(decorate)}
const hero=document.querySelector('.hero');
if(hero){const ambient=make('am-ambient');for(let i=0;i<8;i++){const mote=make('am-mote');mote.style.left=(49+i*17%43)+'%';mote.style.top=(18+i*19%65)+'%';mote.style.setProperty('--am-life',(5+i%4)+'s');mote.style.setProperty('--am-delay',(-i*.83)+'s');ambient.append(mote)}hero.prepend(ambient);watch(hero)}
function schoolOrder(){document.querySelectorAll('.school-grid,.special-grid').forEach(grid=>[...grid.children].forEach((el,i)=>el.dataset.amOrder=i%6))}
schoolOrder();scan(body);
new MutationObserver(records=>{
 for(const r of records){for(const node of r.removedNodes){if(node instanceof Element){if(node.matches('.sigil-frame,.school-card')){observer?.unobserve(node);delete node.dataset.amWatched}node.querySelectorAll('.sigil-frame,.school-card').forEach(el=>{observer?.unobserve(el);delete el.dataset.amWatched})}}for(const node of r.addedNodes)scan(node)}
}).observe(body,{childList:true,subtree:true});
// FadeContent, AnimatedContent and BlurText: no split text or hidden
// content. Animate small existing headings and never rerender imported data.
function reveal(el,duration=260,offset=8){
 if(!isVisible(el)||!canRun())return;
 motion(el,[{opacity:.64,translate:'0 '+(mode==='minimal'?3:offset)+'px'},{opacity:1,translate:'0 0'}],{duration:mode==='minimal'?150:duration});
}
function shine(el){if(!rich()||!el)return;el.classList.remove('am-shine');requestAnimationFrame(()=>{if(canRun()&&el.isConnected&&isVisible(el)){el.classList.add('am-shine');later(()=>el.classList.remove('am-shine'),1000)}})}
function softenHeading(el){if(!immersive()||!isVisible(el))return;motion(el,[{opacity:.68,filter:'blur(2px)'},{opacity:1,filter:'blur(0px)'}],{duration:260})}
const originalGo=go;
go=function(...args){const previous=tab;const value=originalGo.apply(this,args);if(previous!==tab)requestAnimationFrame(()=>{const target=tab==='home'?hero?.querySelector('.hero-body'):document.querySelector('.panel-caption');reveal(target,300);if(tab==='home')shine(document.querySelector('.brand-word'))});return value};
const originalDetail=detail;let lastRecord=null;
detail=function(record){const key=record?.id||null,changed=key!==lastRecord;const value=originalDetail.apply(this,arguments);lastRecord=key;
 if(changed&&key)requestAnimationFrame(()=>{const head=$m('sheet')?.querySelector('.top');reveal(head,290);if(immersive()&&isVisible(head)){const title=head?.querySelector('h2');softenHeading(title);shine(title)}});
 return value;
};
// Mobile "back to list" and filters: no delayed input, no transition snapshots.
$m('back').addEventListener('click',()=>requestAnimationFrame(()=>reveal($m('list')?.querySelector('.row.on'),200,4)));
$m('filter-toggle').addEventListener('click',()=>requestAnimationFrame(()=>{if(!$m('workspace').classList.contains('filters-collapsed'))reveal($m('filters'),220,5)}));
function staggerRows(){
 if(!rich()||!isVisible($m('list')))return;
 const rows=[...$m('list').querySelectorAll(':scope > .row')].slice(0,6);
 rows.forEach((row,i)=>{if(isVisible(row))motion(row,[{opacity:.67,translate:'0 5px'},{opacity:1,translate:'0 0'}],{duration:200,delay:i*20})});
}
let lastList=null;
new MutationObserver(()=>{const first=$m('list').firstElementChild;if(first===lastList)return;lastList=first;requestAnimationFrame(staggerRows)}).observe($m('list'),{childList:true});
// Dialog and grimoire: animate page heads, not entire scrollable reading panels.
const page=$m('reader-page');let readerKey='';
new MutationObserver(()=>{const head=page.querySelector('.reader-spell-head,.reader-front-inner');const key=(page.className+'|'+(head?.querySelector('h2')?.textContent||'')+'|'+$m('reader-position')?.textContent);if(key===readerKey)return;readerKey=key;requestAnimationFrame(()=>reveal(head,270,6))}).observe(page,{childList:true});
document.addEventListener('toggle',e=>{const el=e.target;if(el instanceof HTMLDetailsElement&&el.open&&el.matches('.utility-menu,.record-actions'))reveal(el.querySelector('.utility-panel,.record-actions-panel'),200,4)},true);
new MutationObserver(records=>{for(const r of records){const el=r.target;if(el.open&&rich())requestAnimationFrame(()=>{reveal(el.querySelector('header.s-actions,h2'),190,4);if(el.matches('#books-dialog')&&isVisible($m('book-shelf'))){[...el.querySelectorAll('.book-cover')].slice(0,6).forEach((card,i)=>{if(isVisible(card))motion(card,[{opacity:.72,scale:.98,translate:'0 6px'},{opacity:1,scale:1,translate:'0 0'}],{duration:240,delay:i*25})})}});else if(!el.open)el.querySelectorAll('.am-spark').forEach(removeTransient)}root.toggleAttribute('data-am-modal',!!document.querySelector('dialog[open]'))}).observe(body,{subtree:true,attributes:true,attributeFilter:['open']});
document.addEventListener('DOMContentLoaded',()=>{schoolOrder();if(rich())shine(document.querySelector('.brand-word'))},{once:true});
})();
