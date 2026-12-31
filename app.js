const $=id=>document.getElementById(id);
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;");
const norm=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('œ','oe').toLowerCase().replace(/[^a-z0-9]/g,'');
const level=x=>x.niveau===null?x.type:x.niveau?'Niveau '+x.niveau:'Sort mineur';
const palette={'Abjuration':['#76bfff','DD-054','Protection et défense'],'Divination':['#efd078','DD-069','Perception et clairvoyance'],'Enchantement':['#ef9bdf','DD-058','Esprit et influence'],'Évocation':['#ff9671','DD-199','Énergies et forces'],'Illusion':['#aa9bff','DD-154','Apparences et mirages'],'Invocation':['#48d8c8','DD-438','Création et passage'],'Nécromancie':['#a0d46f','DD-193','Vie, mort et âme'],'Transmutation':['#e4ad55','DD-294','Matière et métamorphose']};
const special=[["Magie runique","#66c7ff","Runique","Rune"],["Magie hiéroglyphique","#e9c286","Hiéroglyphique","Hiéroglyphe"],["Magie des anneaux","#c7b1ff","Anneaux","Sort"],["Magie hivernale","#95d9ff","Hivernale","Sort"],["Magie draconique","#ffac72","Draconique","Sort"],["Magie des ombres","#ba8cf0","Ombres","Sort"],["Magie mécanique","#9cdbd6","Mécanique","Sort"],["Magie du chaos","#e5a1ff","Chaos","Sort"],["Magie temporelle","#d7ca9d","Temporelle","Sort"],["Magie de l’apocalypse","#ff8a7a","Apocalypse","Sort"],["Magie du sang","#ff768d","Sang","Sort"],["Magie du Mythe","#e9c9ad","Mythe","Sort"],["Magie alchimique","#d8e394","Alchimique","Sort"],["Magie des labyrinthes","#e8c38b","Labyrinthes","Sort"],["Magie de l’illumination","#fff1c2","Illumination","Sort"],["Magie du Vide","#a4a7f9","Vide","Sort"],["Variantes de sorts","#b1b8ff","Variantes de sorts","Sort"],["Magie fiélonne","#ff987f","Fiélonne","Sort"],["Rituels elfiques","#a4e7a5","Rituels elfiques","Sort"],["Magie angélique","#ffe5b1","Angélique","Sort"]];
const artKeys=new Set([...Object.keys(palette),...special.map(t=>t[0]),'repertoire','accueil','scriptorium','grimoires'].map(norm));
const artURL=label=>'url("assets/interface/'+(artKeys.has(norm(label))?norm(label):'repertoire')+'.webp")';
const traditionTheme=x=>special.find(t=>t[0]===x);
function recordArt(x){if(x.type==='Rune')return 'Magie runique';if(x.type==='Hiéroglyphe')return 'Magie hiéroglyphique';const active=$('trad')?.value;if(active&&x.traditions?.includes(active))return active;return x.ecole||x.traditions?.[0]||'repertoire'}

const accent=x=>x.type==='Rune'?'#66c7ff':x.type==='Hiéroglyphe'?'#e9c286':palette[x.ecole]?.[0]||traditionTheme(x.traditions?.[0])?.[1]||'#e3c18b';
const safeImage=x=>typeof x?.src==='string'&&/^data:image\/(?:webp|png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(x.src);
const icon=(x,cls='')=>safeImage(x)?'<img alt="" decoding="async" data-arcane-glyph loading="'+(cls==='sigil'?'eager':'lazy')+'" class="'+cls+'" src="'+x.src+'">':'<span class="placeholder" aria-hidden="true">✦</span>';
const meta=(k,v)=>'<div><small>'+esc(k)+'</small>'+esc(v||'—')+'</div>',note=t=>'<div class="note">'+esc(t)+'</div>',chips=a=>'<div class="chips">'+a.map(c=>'<span>'+esc(c)+'</span>').join('')+'</div>';
let favorites=new Set();try{favorites=new Set(JSON.parse(localStorage.getItem('arkanum:favorites')||'[]'))}catch{};
function toggleFavorite(id){if(favorites.has(id))favorites.delete(id);else favorites.add(id);try{localStorage.setItem('arkanum:favorites',JSON.stringify([...favorites]))}catch{message('Favori conservé pour cette session seulement.')}if(tab==='favorites')render();else detail(data.find(x=>x.id===id));}
let tab='home',current='DD-199',results=[],shown=0,searchTimer;
function initialize(records){
 if(!Array.isArray(records)||!records.length||!records.every(x=>typeof x.id==='string'&&typeof x.nom==='string'&&Array.isArray(x.blocs)))throw Error('Le fichier ne contient pas un catalogue Arkanum valide.');
 data=records.map(x=>({...x,classes:Array.isArray(x.classes)?x.classes:[],traditions:Array.isArray(x.traditions)?x.traditions:[],index:norm([x.id,x.nom,x.nom_en,x.sens,...x.blocs.map(b=>b.texte||JSON.stringify(b.lignes))].join(' '))}));
 configure();go('home');
}
const unique=k=>[...new Set(data.flatMap(x=>x[k]).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'fr'));
function configure(){
 for(let [id,label,arr] of [['src','Sources',unique('source')],['lvl','Niveaux et pouvoirs',['Sort mineur',...Array.from({length:9},(_,i)=>'Niveau '+(i+1)),'Rune','Hiéroglyphe']],['school','Écoles',Object.keys(palette)],['cls','Classes',unique('classes')],['trad','Toutes les traditions',unique('traditions')]])$(id).innerHTML='<option value="">'+label+'</option>'+arr.map(t=>'<option>'+esc(t)+'</option>').join('');
 $('home').querySelector('#no-data').hidden=data.length>0;
 $('hero-facts').innerHTML='<span><strong>'+data.length+'</strong> fiches</span><span><strong>8</strong> écoles</span><span><strong>'+data.filter(x=>x.traditions.length).length+'</strong> magies cachées</span>';
 for(let [container,items] of [['school-grid',Object.entries(palette).map(([name,[color,id,desc]])=>({name,color,desc,art:name,record:data.find(x=>x.id===id)||data.find(x=>x.ecole===name),count:data.filter(x=>x.ecole===name).length,action:()=>go('all',{school:name})}))],['special-grid',[...special,...unique('traditions').filter(t=>!special.some(s=>s[0]===t)).map(t=>[t,'#d7c6a5',t,'Sort'])].map(([trad,color,name,type])=>({name:trad,color,desc:'',art:trad,record:data.find(x=>x.traditions.includes(trad)&&x.type===type)||data.find(x=>x.traditions.includes(trad)),count:data.filter(x=>x.traditions.includes(trad)).length,action:()=>go('hidden',{trad})}))]]){
  $(container).replaceChildren();
  for(let item of items){let b=document.createElement('button');b.className='school-card';b.style.setProperty('--accent',item.color);b.style.setProperty('--card-art',artURL(item.art));b.innerHTML=icon(item.record)+'<div><h3>'+esc(item.name)+'</h3>'+(item.desc?'<small>'+esc(item.desc)+'</small>':'')+'<small class="card-count">'+item.count+' fiche'+(item.count===1?'':'s')+'</small></div>';b.onclick=item.action;$(container).append(b)}
 }
}
function go(next,filters={}){
 tab=next;document.body.classList.remove('reading');$('home').hidden=next!=='home';$('workspace').hidden=next==='home';document.querySelectorAll('nav button').forEach(b=>{b.classList.toggle('on',b.dataset.tab===tab);if(b.dataset.tab===tab)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
 if(next==='home'){window.scrollTo(0,0);return}
 $('panel-title').textContent={all:'Répertoire',hidden:'Magies cachées',pilot:'Fiches pilotes',audit:'Contrôle',favorites:'Favoris'}[tab];clearFilters();for(let [k,v] of Object.entries(filters))$(k).value=v;render();
}
function clearFilters(){document.querySelectorAll('#filters input,#filters select').forEach(e=>{if(e.type==='checkbox')e.checked=false;else e.value=''})}
function detail(x){
 const sheet=$('sheet');if(!x){sheet.style.removeProperty('--spell-art');sheet.style.removeProperty('--accent');sheet.innerHTML='<h2>Aucun résultat</h2><p>Modifiez la recherche ou importez votre catalogue.</p>';return}
 current=x.id;sheet.style.setProperty('--accent',accent(x));sheet.style.setProperty('--spell-art',artURL(recordArt(x)));
 let html='<div class="eyebrow"><span>'+esc(x.source)+'</span><span>'+esc(x.id)+'</span></div><div class="top"><div class="sigil-frame">'+icon(x,'sigil')+'</div><div><h2>'+esc(x.nom)+'</h2><div class="sub">'+[level(x),x.nom_en].filter(Boolean).map(esc).join(' · ')+'</div></div></div>';
 html+='<div class="traits">'+[x.ecole||x.type,x.rituel?'Rituel':'',x.concentration?'Concentration':'',...x.traditions].filter(Boolean).map((t,i)=>'<span class="'+(i===0?'accent':'')+'">'+esc(t)+'</span>').join('')+'</div>';
 if(x.type==='Sort')html+='<div class="meta">'+meta('Incantation',x.incantation)+meta('Portée',x.portee)+meta('Durée',x.duree)+meta('Composantes',x.composantes)+'</div><div class="label-line">Classes</div>'+chips(x.classes)+(x.source==='D&D'?'<small>Classes à vérifier</small>':'');
 else html+='<p>'+esc(x.sens)+'</p>'+note([x.acces,x.regle].filter(Boolean).join(' '));
 if(x.restriction)html+=note(x.restriction);
 if(x.type==='Sort')html+='<h3>Effet du sort</h3>';
 for(let b of x.blocs){
  if(b.type==='tableau'){html+=(b.titre?'<h3>'+esc(b.titre)+'</h3>':'')+'<div class="scroll"><table><thead><tr>'+b.colonnes.map(c=>'<th scope="col">'+esc(c)+'</th>').join('')+'</tr></thead><tbody>'+b.lignes.map(r=>'<tr>'+r.map(c=>'<td>'+esc(c)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';continue}
  if(b.titre||['bénéfice','maîtrise','pouvoir'].includes(b.type))html+='<h3>'+esc(b.titre||b.type[0].toUpperCase()+b.type.slice(1))+(b.niveau_min?' · niveau '+esc(b.niveau_min):'')+'</h3>';
  if(b.valeurs)html+=chips(Object.entries(b.valeurs).map(([k,v])=>k+' '+v));
  html+='<p>'+esc(b.texte).replace(/^(Aux niveaux supérieurs\.|Évolution|À plus haut niveau|Focalisateur rituel|Incantation collective)/,'<strong>$1</strong>')+'</p>';
 }
 let prog=x.progression||x.progression_personnage;if(prog)html+='<div class="calc"><label for="slot">'+(x.progression?'Emplacement':'Palier du personnage')+'</label><select id="slot">'+Object.keys(prog).map(k=>'<option>'+esc(k)+'</option>').join('')+'</select><strong id="dice">'+esc(Object.values(prog)[0])+'</strong></div>';
 if(x.profils_attendus)html+=note('À relier au bestiaire — '+x.profils_attendus.join(', '));else if(x.controle?.length)html+=note(x.controle.join(' · '));
 if(x.homonymes)html+=note('Même nom dans une autre source — '+x.homonymes.join(', '));
 html+='<footer class="sub">'+esc(x.source==='D&D'?'Liste Sorts D&D 5 · p. '+x.page+(x.page_fin!==x.page?'–'+x.page_fin:''):x.source+' · p. '+(x.page??'—')+(x.page_grimoire?' · Grimoire français p. '+x.page_grimoire:''))+'</footer>';
 sheet.innerHTML='<div class="catalog-tools"><button id="prev-record" aria-label="Fiche précédente">‹ Précédent</button><button id="fav-record" aria-pressed="'+favorites.has(x.id)+'">'+(favorites.has(x.id)?'★ Favori':'☆ Favori')+'</button><button id="next-record" aria-label="Fiche suivante">Suivant ›</button><button id="font-record">Aa</button></div>'+html;let pos=results.findIndex(r=>r.id===x.id);$('prev-record').disabled=pos<=0;$('next-record').disabled=pos<0||pos>=results.length-1;$('prev-record').onclick=()=>detail(results[pos-1]);$('next-record').onclick=()=>detail(results[pos+1]);$('fav-record').onclick=()=>toggleFavorite(x.id);$('font-record').onclick=()=>document.body.classList.toggle('large-reading');if(prog)$('slot').onchange=()=>$('dice').textContent=prog[$('slot').value];document.querySelector('article').scrollTop=0;document.querySelectorAll('.row').forEach(el=>{el.classList.toggle('on',el.dataset.id===current);el.setAttribute('aria-pressed',el.dataset.id===current?'true':'false')});
}
function more(){let frag=document.createDocumentFragment();for(let x of results.slice(shown,shown+60)){let b=document.createElement('button');b.className='row'+(x.id===current?' on':'');b.dataset.id=x.id;b.style.setProperty('--accent',accent(x));b.setAttribute('aria-pressed',x.id===current?'true':'false');b.innerHTML=icon(x)+'<span>'+esc(x.nom)+'<small>'+[x.ecole,x.source,x.type!=='Sort'?x.type:level(x)].filter(Boolean).map(esc).join(' · ')+'</small></span><i class="lv">'+esc(x.type==='Sort'?x.niveau:'✦')+'</i>';b.onclick=()=>{detail(x);document.body.classList.add('reading')};frag.append(b)}shown+=60;$('list').append(frag)}
function render(){document.querySelector('.panel-caption').style.setProperty('--section-art',artURL($('trad').value||$('school').value||'repertoire'));const q=norm($('q').value);results=data.filter(x=>(tab==='all'||tab==='favorites'&&favorites.has(x.id)||tab==='pilot'&&x.pilote||tab==='hidden'&&x.traditions.length||tab==='audit'&&(x.controle?.length||x.homonymes||x.restriction))&&(!$('src').value||x.source===$('src').value)&&(!$('lvl').value||level(x)===$('lvl').value)&&(!$('school').value||x.ecole===$('school').value)&&(!$('cls').value||x.classes.includes($('cls').value))&&(!$('trad').value||x.traditions.includes($('trad').value))&&(!$('ritual').checked||x.rituel)&&(!$('concentration').checked||x.concentration)&&(!q||$('q').value.trim().split(/\s+/).map(norm).filter(Boolean).every(t=>x.index.includes(t)))).sort((a,b)=>Number(norm(b.nom).startsWith(q))-Number(norm(a.nom).startsWith(q))||a.nom.localeCompare(b.nom,'fr'));
 $('num').textContent=results.length+' fiche'+(results.length===1?'':'s');$('list').innerHTML='';$('list').scrollTop=0;shown=0;more();if(!results.length)$('list').innerHTML='<div class="empty">Aucune fiche correspondante.</div>';detail(results.find(x=>x.id===current)||results[0])
}
function message(text){$('message').textContent=text;$('message').hidden=false;setTimeout(()=>$('message').hidden=true,5500)}
async function importFile(file){if(!file)return;try{let raw=await file.text(),records;if(file.name.toLowerCase().endsWith('.html')){let m=raw.match(/(?:const|let) data\s*=\s*(\[[\s\S]*?\]);\s*\n(?:const \$|\/\* ARKANUM_DATA_END \*\/)/);if(!m)throw Error('Catalogue introuvable dans ce fichier HTML.');records=JSON.parse(m[1])}else records=JSON.parse(raw);initialize(records);message(data.length+' fiches chargées dans cette session.')}catch(e){message(e.message||'Import impossible.')}finally{$('file').value=''}}
$('brand').onclick=()=>go('home');$('home-back').onclick=()=>go('home');$('all-schools').onclick=()=>go('all');$('all-hidden').onclick=()=>go('hidden');$('hero-search').onsubmit=e=>{e.preventDefault();go('all',{q:$('hero-q').value})};
$('list').onscroll=()=>{let b=$('list');if(b.scrollHeight-b.scrollTop-b.clientHeight<450&&shown<results.length)more()};$('filters').oninput=e=>{if(e.target.id==='q'){clearTimeout(searchTimer);searchTimer=setTimeout(render,100)}else render()};$('reset').onclick=()=>{clearFilters();render()};document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>go(b.dataset.tab));$('back').onclick=()=>document.body.classList.remove('reading');
$('import').onclick=()=>$('file').click();$('file').onchange=e=>importFile(e.target.files[0]);
if(typeof ResizeObserver==='function'){const mast=document.querySelector('.masthead');new ResizeObserver(()=>document.documentElement.style.setProperty('--masthead-height',Math.ceil(mast.getBoundingClientRect().height)+'px')).observe(mast)}
if(data.length)initialize(data);else{configure();go('home')}

