/* The Sanctuary — a tactile carousel built from the existing 20 original glyphs. */
(()=>{
'use strict';
const host=$('sanctuary'),track=$('sanctuary-track'),heading=$('sanctuary-title'),prev=$('sanctuary-prev'),next=$('sanctuary-next'),counter=$('sanctuary-counter');
let active=0,rendered=false,scrollTimer=0,busy=false;
const archivesInfo=document.createElement('div');archivesInfo.className='sanctuary-archives-info';archivesInfo.hidden=true;archivesInfo.style.cssText='max-width:680px;margin:12px auto 16px;padding:12px;border:1px solid var(--border,#77684b);border-radius:12px;text-align:center';
const archivesNotice=document.createElement('p');archivesNotice.style.margin='0 0 8px';archivesNotice.textContent='Les archives secrètes ne sont pas importées. Utilise la base complète Arkanum 1.1.2 ; les traditions resteront scellées jusqu’à leur initiation.';const archivesImport=document.createElement('button');archivesImport.type='button';archivesImport.className='primary';archivesImport.textContent='Importer la base complète';archivesImport.onclick=()=>{$('import').click()};archivesInfo.append(archivesNotice,archivesImport);track.before(archivesInfo);

const seal=()=>'<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/></svg>';
// Keep the ordinary heading as a fallback until the original transparent artwork decodes.
function illustrateTitle(heading,index,name){
 if(!heading||index<0||index>=special.length)return;
 const image=new Image();image.className='tradition-title-art';image.alt=name;image.decoding='async';
 image.onload=()=>{heading.replaceChildren(image);heading.classList.add('has-title-art')};
 image.onerror=()=>{heading.textContent=name;heading.classList.remove('has-title-art')};
 image.src='assets/tradition-titles/'+String(index).padStart(2,'0')+'.webp';
}
function card(i){
 const [name,color]=special[i],id=SecretVault.key(name),open=SecretVault.unlocked(name),guide=SecretVault.guide(name),dossier=SecretVault.dossier(name),article=document.createElement('article');
 article.className='sanctuary-card'+(open?' revealed':' sealed');article.dataset.index=i;article.style.setProperty('--secret-color',color);article.style.setProperty('--secret-art',artURL(name));article.setAttribute('aria-label',name);
 article.innerHTML='<div class="sanctuary-visual"><span class="seal-state">'+(open?'✦ Savoir découvert':seal()+' Savoir scellé')+'</span><div class="sanctuary-orbit" aria-hidden="true"></div><img class="sanctuary-glyph" src="'+ArkanumGlyphs.category(name)+'" alt="" aria-hidden="true" loading="eager"></div><div class="sanctuary-content"><h2>'+esc(name)+'</h2>'+(open?'<p>'+esc(dossier?.intro||guide?.[1]||'Les connaissances de cette tradition sont désormais accessibles.')+'</p><div class="sanctuary-known"><strong>'+data.filter(x=>x.traditions.includes(name)).length+' fiches accessibles</strong><small>Deep Magic · p. '+esc(dossier?.source||guide?.[0]||'—')+'</small></div><button class="sanctuary-open primary" type="button">Consulter les connaissances</button><button class="sanctuary-spells" type="button">Voir les sorts et pouvoirs</button>':'<p>'+(SecretVault.pending(id)?'Savoir déjà acquis. Si ses archives sont absentes, importe la base complète pour le retrouver.':'Ce savoir nécessite une initiation.')+'</p><form class="sanctuary-form"><label>Clé d’initiation<input type="password" maxlength="32" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Inscris la clé du sceau…" required></label><div class="sanctuary-form-actions"><button type="button" class="sanctuary-eye" aria-label="Afficher ou masquer la clé">Afficher</button><button type="submit" class="sanctuary-unseal" data-academy-art="unseal">Lever le sceau</button></div><p class="sanctuary-feedback" role="status" aria-live="polite"></p></form>')+'</div>';
 illustrateTitle(article.querySelector('h2'),i,name);
 if(open){
  article.querySelector('.sanctuary-open').onclick=()=>showDossier(name);
  article.querySelector('.sanctuary-spells').onclick=()=>go('all',{trad:name});
  if(id==='magieangelique'&&SecretVault.discovered().length<special.length){
   const other=document.createElement('details');other.className='angelic-extra-key';
   other.innerHTML='<summary>Inscrire une autre clé</summary><form class="sanctuary-form"><label>Clé d’initiation<input type="password" maxlength="32" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Inscris la clé du sceau…" required></label><div class="sanctuary-form-actions"><button type="button" class="sanctuary-eye" aria-label="Afficher ou masquer la clé">Afficher</button><button type="submit" class="sanctuary-unseal" data-academy-art="unseal">Lever le sceau</button></div><p class="sanctuary-feedback" role="status" aria-live="polite"></p></form>';
   article.querySelector('.sanctuary-content').append(other);
  }else{return article}
 }
 window.ArkanumAcademyArt?.apply(article);
 const form=article.querySelector('form'),input=form.querySelector('input'),submit=form.querySelector('[type=submit]'),msg=form.querySelector('.sanctuary-feedback'),eye=form.querySelector('.sanctuary-eye');
 eye.onclick=()=>{const show=input.type==='password';input.type=show?'text':'password';eye.textContent=show?'Masquer':'Afficher'};
 form.onsubmit=async e=>{
  e.preventDefault();if(busy)return;busy=true;submit.disabled=true;input.disabled=true;eye.disabled=true;msg.textContent='Le sceau réagit…';article.classList.add('awakening');
  try{const result=await SecretVault.open(id,input.value);input.value='';msg.textContent=result.master?'Tous les sceaux sont levés.':'Le sceau est levé.';arkInitialize(arkBase());go('sanctuary');display(i,false);const element=track.children[i];element?.classList.add('newly-revealed');element?.querySelector('.sanctuary-open')?.focus({preventScroll:true});$('sanctuary-live').textContent=result.master?'Les vingt traditions sont désormais accessibles et enregistrées sur cet appareil.':name+' découverte. Connaissances ajoutées et enregistrées sur cet appareil.';if(result.master)message('Initiation suprême : les 20 magies sont désormais découvertes.')}
  catch(e){article.classList.remove('awakening');msg.textContent=e.message||'La clé n’a pas fonctionné.';input.disabled=false;eye.disabled=false;submit.disabled=false;input.focus({preventScroll:true})}
  finally{busy=false}
 };
 return article;
}
const reader=$('sanctuary-dossier');
function closeDossier(){reader.hidden=true;reader.replaceChildren();host.classList.remove('dossier-mode')}
function make(tag,cls,text){const el=document.createElement(tag);if(cls)el.className=cls;if(text!==undefined)el.textContent=text;return el}
function rollDie(n){const range=0x100000000,limit=range-range%n,a=new Uint32Array(1);do{crypto.getRandomValues(a)}while(a[0]>=limit);return a[0]%n+1}
function matchingRow(value,num){const bounds=String(value).split(/[–—-]/).map(Number);return num>=bounds[0]&&num<=(bounds[1]??bounds[0])}
function renderTable(spec){
 const section=make('section','dossier-table-section'),h=make('h3','',spec.title);section.append(h);
 const wrap=make('div','dossier-table-wrap'),table=make('table','dossier-table'),thead=make('thead'),tr=make('tr'),tbody=make('tbody');
 for(const heading of spec.headers){const th=make('th','',heading);th.scope='col';tr.append(th)}thead.append(tr);table.append(thead,tbody);
 for(const row of spec.rows){const tr=make('tr');row.forEach((value,i)=>{const td=make('td','',String(value));td.dataset.label=spec.headers[i];tr.append(td)});tbody.append(tr)}
 if(spec.die){const tools=make('div','dossier-roll-tools'),button=make('button','dossier-roll','Lancer le d'+spec.die),result=make('p','dossier-roll-result');button.type='button';result.setAttribute('role','status');button.onclick=()=>{const n=rollDie(spec.die),idx=spec.rows.findIndex(row=>matchingRow(row[0],n));[...tbody.rows].forEach((row,i)=>row.classList.toggle('rolled',i===idx));result.textContent=idx>=0?'Résultat : '+n+' — '+spec.rows[idx].slice(1).join(' · '):'Résultat : '+n};tools.append(button,result);section.append(tools)}
 wrap.append(table);section.append(wrap);return section
}
function showDossier(name){
 const d=SecretVault.dossier(name);if(!d||!SecretVault.unlocked(name))return;
 const [label,color]=special.find(row=>row[0]===name);
 reader.replaceChildren();reader.hidden=false;host.classList.add('dossier-mode');reader.style.setProperty('--secret-color',color);
 const back=make('button','dossier-back','Retour aux Savoirs interdits');back.type='button';back.onclick=()=>{closeDossier();draw();display(active,false);window.scrollTo(0,0)};
 const hero=make('header','dossier-hero');hero.style.setProperty('--dossier-art',artURL(name));const icon=make('img','dossier-glyph');icon.src=ArkanumGlyphs.category(name);icon.alt='';const heading=make('div','dossier-hero-copy');heading.append(make('p','dossier-kicker','Tradition initiée'),make('h1','',label),make('p','dossier-intro',d.intro));illustrateTitle(heading.querySelector('h1'),special.findIndex(x=>x[0]===name),name);hero.append(icon,heading);
 const actions=make('div','dossier-actions'),spells=make('button','primary','Consulter les '+data.filter(x=>x.traditions.includes(name)).length+' fiches'),rule=make('a','dossier-jump','Règles et tableaux');spells.type='button';spells.onclick=()=>go('all',{trad:name});rule.href='#dossier-body';actions.append(spells,rule);reader.append(back,hero,actions);
 const access=make('aside','dossier-access');access.append(make('h2','','Accès et apprentissage'),make('p','',d.access),make('small','','Débloquer un dossier dans Arkanum ne confère pas automatiquement les pouvoirs en jeu.'));reader.append(access);
 const body=make('div','dossier-body');body.id='dossier-body';
 const toc=make('nav','dossier-toc');toc.setAttribute('aria-label','Sommaire du dossier');
 d.sections.forEach((spec,i)=>{const link=make('a','',spec.title);link.href='#dossier-section-'+i;toc.append(link)});
 if(d.tables.length){const link=make('a','','Tableaux de référence');link.href='#dossier-tables';toc.append(link)}
 reader.append(toc,body);
 for(const [i,spec] of d.sections.entries()){const section=make('section','dossier-section');section.id='dossier-section-'+i;section.append(make('h2','',spec.title));for(const p of spec.paragraphs)section.append(make('p','',p));body.append(section)}
 if(d.tables.length){const tableArea=make('div','dossier-tables');tableArea.id='dossier-tables';tableArea.append(make('h2','','Tableaux de référence'));for(const t of d.tables)tableArea.append(renderTable(t));body.append(tableArea)}
 const source=make('footer','dossier-source','Référence : Deep Magic 5e, p. '+d.source+' · Synthèse française des règles et renvoi aux fiches individuelles.');reader.append(source);window.scrollTo(0,0);back.focus({preventScroll:true});
}
window.openTraditionDossier=name=>{if(SecretVault.unlocked(name)){go('sanctuary');active=special.findIndex(x=>x[0]===name);showDossier(name)}};
function activeState(i){active=Math.min(special.length-1,Math.max(0,i));counter.textContent=(active+1)+' / '+special.length;prev.disabled=active===0;next.disabled=active===special.length-1;for(const [j,c] of [...track.children].entries())c.classList.toggle('is-current',j===active);$('sanctuary-progress').value=active}
function display(i,animate=true){activeState(i);const c=track.children[active];if(c){track.scrollTo({left:c.offsetLeft-(track.clientWidth-c.offsetWidth)/2,behavior:animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&document.documentElement.dataset.arcaneMotion!=='off'?'smooth':'instant'})}}
function draw(){archivesInfo.hidden=SecretVault.archiveCount()===special.length;track.replaceChildren(...special.map((_,i)=>card(i)));rendered=true;activeState(active);requestAnimationFrame(()=>display(active,false))}
track.addEventListener('scroll',()=>{clearTimeout(scrollTimer);scrollTimer=setTimeout(()=>{if(host.hidden)return;let mid=track.scrollLeft+track.clientWidth/2,closest=0,d=Infinity;[...track.children].forEach((c,i)=>{const dx=Math.abs(c.offsetLeft+c.offsetWidth/2-mid);if(dx<d){d=dx;closest=i}});activeState(closest)},90)},{passive:true});
prev.onclick=()=>display(active-1);next.onclick=()=>display(active+1);$('sanctuary-progress').oninput=e=>display(+e.target.value,false);
track.addEventListener('keydown',e=>{if(e.target===track&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();display(active+(e.key==='ArrowRight'?1:-1))}});
const oldGo=go;go=function(next,filters={}){closeDossier();if(next==='sanctuary'){oldGo('home');tab='sanctuary';$('home').hidden=true;$('workspace').hidden=true;host.hidden=false;document.querySelectorAll('nav button').forEach(b=>{b.classList.toggle('on',b.dataset.tab==='sanctuary');if(b.dataset.tab==='sanctuary')b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});draw();window.scrollTo(0,0);return}host.hidden=true;return oldGo(next,filters)};
$('all-hidden').onclick=()=>go('sanctuary');
window.addEventListener('resize',()=>{if(rendered&&!host.hidden)display(active,false)},{passive:true});
})();

