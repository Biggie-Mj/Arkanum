/* Illustrated academic calligraphy with live accessible text as a load-failure fallback. */
(()=>{
'use strict';
const names={arkanum:'ARKANUM',school:'ÉCOLE DE MAGIE D’EREDHEN',archives:'LES ARCHIVES DE L’ARKANUM',intro:'Explorez les arts arcaniques et les connaissances des huit écoles de magie.',sanctuary:'LES SAVOIRS INTERDITS',unseal:'Lever le sceau'};
function apply(root=document){
 for(const el of root.querySelectorAll('[data-academy-art]')){
  const key=el.dataset.academyArt;
  if(!names[key]||el.dataset.academyLoaded)continue;
  el.dataset.academyLoaded='pending';
  const image=new Image();image.alt=names[key];image.className='academy-wordmark';image.decoding='async';
  let visual=image;
  if(key==='intro'||key==='sanctuary'){
   const picture=document.createElement('picture'),source=document.createElement('source');source.media='(max-width: 719px)';source.srcset='assets/academy/'+key+'-mobile.webp';picture.append(source,image);visual=picture;
  }
  image.onload=()=>{if(el.dataset.academyLoaded==='true')return;el.replaceChildren(visual);el.classList.add('has-academy-art');el.dataset.academyLoaded='true'};
  image.onerror=()=>{delete el.dataset.academyLoaded};
  image.src='assets/academy/'+key+'.webp';
 }
}
window.ArkanumAcademyArt={apply};
apply();
})();
