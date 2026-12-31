/* The Sanctuary — a tactile carousel built from the existing 20 original glyphs. */
(()=>{
'use strict';
const host=$('sanctuary'),track=$('sanctuary-track'),heading=$('sanctuary-title'),prev=$('sanctuary-prev'),next=$('sanctuary-next'),counter=$('sanctuary-counter');
let active=0,rendered=false,scrollTimer=0,busy=false;
const seal=()=>'<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/></svg>';
function card(i){
 const [name,color]=special[i],id=SecretVault.key(name),open=SecretVault.unlocked(name),guide=SecretVault.guide(name),article=document.createElement('article');
 article.className='sanctuary-card'+(open?' revealed':' sealed');article.dataset.index=i;article.style.setProperty('--secret-color',color);article.style.setProperty('--secret-art',artURL(name));article.setAttribute('aria-label',name);
 article.innerHTML='<div class="sanctuary-visual"><span class="seal-state">'+(open?'✦ Savoir découvert':seal()+' Savoir scellé')+'</span><div class="sanctuary-orbit" aria-hidden="true"></div><img class="sanctuary-glyph" src="'+ArkanumGlyphs.category(name)+'" alt="" aria-hidden="true" loading="eager"></div><div class="sanctuary-content"><h2>'+esc(name)+'</h2>'+(open?'<p>'+esc(guide?.[1]||'Les connaissances de cette tradition sont désormais accessibles.')+'</p><div class="sanctuary-known"><strong>'+data.filter(x=>x.traditions.includes(name)).length+' fiches accessibles</strong><small>Deep Magic · p. '+esc(guide?.[0]||'—')+'</small></div><button class="sanctuary-open primary" type="button">Consulter les connaissances</button><small class="sanctuary-note">Dossier complet en préparation.</small>':'<p>Ce savoir nécessite une initiation.</p><form class="sanctuary-form"><label>Clé d’initiation<input type="password" maxlength="24" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="XXXX-XXXX-XXXX-XXXX" required></label><div class="sanctuary-form-actions"><button type="button" class="sanctuary-eye" aria-label="Afficher ou masquer la clé">Afficher</button><button type="submit" class="sanctuary-unseal">Lever le sceau</button></div><p class="sanctuary-feedback" role="status" aria-live="polite"></p></form>')+'</div>';
 if(open){article.querySelector('.sanctuary-open').onclick=()=>go('all',{trad:name});return article}
 const form=article.querySelector('form'),input=form.querySelector('input'),submit=form.querySelector('[type=submit]'),msg=form.querySelector('.sanctuary-feedback'),eye=form.querySelector('.sanctuary-eye');
 eye.onclick=()=>{const show=input.type==='password';input.type=show?'text':'password';eye.textContent=show?'Masquer':'Afficher'};
 form.onsubmit=async e=>{
  e.preventDefault();if(busy)return;busy=true;submit.disabled=true;input.disabled=true;eye.disabled=true;msg.textContent='Le sceau réagit…';article.classList.add('awakening');
  try{await SecretVault.open(id,input.value);input.value='';msg.textContent='Le sceau est levé.';arkInitialize(arkBase());go('sanctuary');display(i,false);const element=track.children[i];element?.classList.add('newly-revealed');element?.querySelector('.sanctuary-open')?.focus({preventScroll:true});$('sanctuary-live').textContent=name+' découverte. Connaissances ajoutées et enregistrées sur cet appareil.'}
  catch(e){article.classList.remove('awakening');msg.textContent=e.message||'La clé n’a pas fonctionné.';input.disabled=false;eye.disabled=false;submit.disabled=false;input.focus({preventScroll:true})}
  finally{busy=false}
 };
 return article;
}
function activeState(i){active=Math.min(special.length-1,Math.max(0,i));counter.textContent=(active+1)+' / '+special.length;prev.disabled=active===0;next.disabled=active===special.length-1;for(const [j,c] of [...track.children].entries())c.classList.toggle('is-current',j===active);$('sanctuary-progress').value=active}
function display(i,animate=true){activeState(i);const c=track.children[active];if(c){track.scrollTo({left:c.offsetLeft-(track.clientWidth-c.offsetWidth)/2,behavior:animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&document.documentElement.dataset.arcaneMotion!=='off'?'smooth':'instant'})}}
function draw(){track.replaceChildren(...special.map((_,i)=>card(i)));rendered=true;activeState(active);requestAnimationFrame(()=>display(active,false))}
track.addEventListener('scroll',()=>{clearTimeout(scrollTimer);scrollTimer=setTimeout(()=>{if(host.hidden)return;let mid=track.scrollLeft+track.clientWidth/2,closest=0,d=Infinity;[...track.children].forEach((c,i)=>{const dx=Math.abs(c.offsetLeft+c.offsetWidth/2-mid);if(dx<d){d=dx;closest=i}});activeState(closest)},90)},{passive:true});
prev.onclick=()=>display(active-1);next.onclick=()=>display(active+1);$('sanctuary-progress').oninput=e=>display(+e.target.value,false);
track.addEventListener('keydown',e=>{if(e.target===track&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();display(active+(e.key==='ArrowRight'?1:-1))}});
const oldGo=go;go=function(next,filters={}){if(next==='sanctuary'){oldGo('home');tab='sanctuary';$('home').hidden=true;$('workspace').hidden=true;host.hidden=false;document.querySelectorAll('nav button').forEach(b=>{b.classList.toggle('on',b.dataset.tab==='sanctuary');if(b.dataset.tab==='sanctuary')b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});draw();window.scrollTo(0,0);return}host.hidden=true;return oldGo(next,filters)};
$('all-hidden').onclick=()=>go('sanctuary');
window.addEventListener('resize',()=>{if(rendered&&!host.hidden)display(active,false)},{passive:true});
})();
