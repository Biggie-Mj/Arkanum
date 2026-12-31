
/* Scriptorium 0.4 — personal records, never overwrite source records. */
const personalKey='arkanum:personal:v1';
let personal=[],draft=null,baseRecords=data.slice();
try{const p=JSON.parse(localStorage.getItem(personalKey)||'[]');if(Array.isArray(p))personal=p.filter(x=>x.id?.startsWith('P-')&&Array.isArray(x.blocs));}catch{}
const originalInitialize=initialize;
initialize=function(records){baseRecords=records.filter(x=>!personal.some(p=>p.id===x.id));originalInitialize(SecretVault.catalogue(baseRecords,personal));};
function persistPersonal(next){try{localStorage.setItem(personalKey,JSON.stringify(next));personal=next;return true}catch(e){message('Stockage saturé ou indisponible : aucune modification enregistrée.');return false}}
function refreshPersonal(id){initialize(baseRecords);current=id;go('all');const x=data.find(r=>r.id===id);if(x){detail(x);document.body.classList.add('reading')}}
const cloneRecord=x=>JSON.parse(JSON.stringify(x));
const field=(id,label,value='',type='text')=>'<label class="s-field">'+esc(label)+'<input id="'+id+'" type="'+type+'" value="'+esc(value)+'"></label>';
const area=(id,label,value='')=>'<label class="s-field">'+esc(label)+'<textarea id="'+id+'" rows="4">'+esc(value)+'</textarea></label>';
const selectField=(id,label,values,value)=>'<label class="s-field">'+esc(label)+'<select id="'+id+'">'+values.map(v=>'<option '+(String(v)===String(value)?'selected':'')+'>'+esc(v)+'</option>').join('')+'</select></label>';
function editRecord(x=null,copy=false){
 if(draft&&!confirm('Abandonner la fiche en cours de modification ?'))return;
 draft=x?cloneRecord(x):{type:'Sort',niveau:0,ecole:'Abjuration',nom:'',classes:[],traditions:[],blocs:[{type:'texte',texte:''}]};
 if(!x||copy||!x.id.startsWith('P-')){draft.id='P-'+(globalThis.crypto?.randomUUID?.()||Date.now()+'-'+Math.random().toString(36).slice(2));draft.original_id=x?.original_id||x?.id;draft.source='Personnel';delete draft.index;delete draft.pilote;delete draft.page;delete draft.page_fin;delete draft.page_grimoire;delete draft.homonymes;delete draft.controle;if(copy&&x)draft.nom=x.nom+' — variante';}
 $('scriptorium').showModal();drawEditor();
}
function drawEditor(){
 const x=draft;
 $('editor-fields').innerHTML='<div class="s-grid">'+field('ed-name','Nom français',x.nom)+field('ed-en','Nom anglais',x.nom_en)+selectField('ed-type','Type',['Sort',...['Rune','Hiéroglyphe'].filter(t=>t===x.type||SecretVault.unlocked(t==='Rune'?'Magie runique':'Magie hiéroglyphique'))],x.type)+selectField('ed-level','Niveau',Array.from({length:10},(_,i)=>i),x.niveau??0)+selectField('ed-school','École',['',...Object.keys(palette)],x.ecole)+field('ed-classes','Classes (séparées par ;)',(x.classes||[]).join('; '))+field('ed-trads','Traditions (séparées par ;)',(x.traditions||[]).join('; '))+field('ed-cast','Incantation',x.incantation)+field('ed-range','Portée',x.portee)+field('ed-duration','Durée',x.duree)+field('ed-comp','Composantes',x.composantes)+field('ed-restrict','Restrictions',x.restriction)+'</div><div class="s-actions"><label><input id="ed-ritual" type="checkbox" '+(x.rituel?'checked':'')+'> Rituel</label><label><input id="ed-conc" type="checkbox" '+(x.concentration?'checked':'')+'> Concentration</label></div>'+area('ed-sens','Signification du pouvoir',x.sens)+area('ed-access','Conditions d’accès',x.acces)+area('ed-rule','Règles particulières',x.regle);
 drawBlocks();drawIcon();
}
function collect(){
 const v=id=>$(id).value;const split=s=>[...new Set(s.split(';').map(t=>t.trim()).filter(Boolean))];
 Object.assign(draft,{nom:v('ed-name').trim(),nom_en:v('ed-en'),type:v('ed-type'),niveau:v('ed-type')==='Sort'?Number(v('ed-level')):null,ecole:v('ed-school'),classes:split(v('ed-classes')),traditions:split(v('ed-trads')),incantation:v('ed-cast'),portee:v('ed-range'),duree:v('ed-duration'),composantes:v('ed-comp'),restriction:v('ed-restrict'),rituel:$('ed-ritual').checked,concentration:$('ed-conc').checked,sens:v('ed-sens'),acces:v('ed-access'),regle:v('ed-rule')});
 draft.blocs=draft.blocs.map((b,i)=>{const a={...b,titre:$('bt'+i).value};if(b.type==='tableau'){a.colonnes=$('bc'+i).value.split('|').map(t=>t.trim());a.lignes=$('bv'+i).value.split('\n').filter(t=>t.trim()).map(t=>t.split('|').map(c=>c.trim()));}else{a.texte=$('bv'+i).value;if(b.type==='statblock')a.valeurs=Object.fromEntries($('bc'+i).value.split('\n').filter(t=>t.includes(':')).map(t=>{let j=t.indexOf(':');return[t.slice(0,j).trim(),t.slice(j+1).trim()]}));}return a;});
}
function drawBlocks(){
 $('editor-blocks').innerHTML=draft.blocs.map((b,i)=>'<section class="s-block"><div class="s-actions"><strong>'+esc(b.type)+' · '+(i+1)+'</strong><button type="button" data-move="-1" data-i="'+i+'" '+(!i?'disabled':'')+'>↑</button><button type="button" data-move="1" data-i="'+i+'" '+(i===draft.blocs.length-1?'disabled':'')+'>↓</button><button type="button" data-remove="'+i+'">Retirer</button></div>'+field('bt'+i,'Titre',b.titre)+(b.type==='tableau'?field('bc'+i,'Colonnes séparées par |',(b.colonnes||[]).join(' | '))+area('bv'+i,'Une ligne par résultat, cellules séparées par |',(b.lignes||[]).map(r=>r.join(' | ')).join('\n')):(b.type==='statblock'?area('bc'+i,'Caractéristiques : une par ligne (ex. CA : 15)',Object.entries(b.valeurs||{}).map(([k,v])=>k+': '+v).join('\n')):'')+area('bv'+i,'Description et règles',b.texte))+'</section>').join('');
 $('editor-blocks').querySelectorAll('button').forEach(btn=>btn.onclick=()=>{collect();if(btn.dataset.remove!==undefined)draft.blocs.splice(+btn.dataset.remove,1);else{let i=+btn.dataset.i,j=i+Number(btn.dataset.move);[draft.blocs[i],draft.blocs[j]]=[draft.blocs[j],draft.blocs[i]]}drawBlocks()});
}
function drawIcon(){ $('ed-preview').innerHTML=icon(draft,'editor-sigil');$('ed-preview').style.setProperty('--accent',accent(draft)); }
let cropImage=null, cropX=0,cropY=0,cropZoom=1;
function cropDraw(){if(!cropImage)return;let c=$('crop-canvas'),ctx=c.getContext('2d');ctx.clearRect(0,0,144,144);let scale=Math.max(144/cropImage.width,144/cropImage.height)*cropZoom,w=cropImage.width*scale,h=cropImage.height*scale;cropX=Math.min((w-144)/2,Math.max((144-w)/2,cropX));cropY=Math.min((h-144)/2,Math.max((144-h)/2,cropY));ctx.drawImage(cropImage,(144-w)/2+cropX,(144-h)/2+cropY,w,h);}
$('ed-image').onchange=async e=>{const f=e.target.files[0];if(!f)return;if(f.size>20*1024*1024){message('Image limitée à 20 Mo.');return}const url=URL.createObjectURL(f);try{const img=new Image();img.src=url;await img.decode();cropImage=img;cropX=cropY=0;cropZoom=1;$('crop-zoom').value=1;$('crop-panel').hidden=false;cropDraw()}catch{message('Image non lisible.')}finally{URL.revokeObjectURL(url);e.target.value=''}};
$('crop-zoom').oninput=e=>{cropZoom=Number(e.target.value);cropDraw()};
let drag=null;
$('crop-canvas').onpointerdown=e=>{drag={x:e.clientX,y:e.clientY};e.target.setPointerCapture(e.pointerId)};
$('crop-canvas').onpointermove=e=>{if(!drag)return;const ratio=144/e.target.getBoundingClientRect().width;cropX+=(e.clientX-drag.x)*ratio;cropY+=(e.clientY-drag.y)*ratio;drag={x:e.clientX,y:e.clientY};cropDraw()};
$('crop-canvas').onpointerup=$('crop-canvas').onpointercancel=()=>drag=null;
$('crop-apply').onclick=()=>{if(!cropImage)return;draft.src=$('crop-canvas').toDataURL('image/webp',.94);$('crop-panel').hidden=true;drawIcon()};
$('ed-add').onclick=()=>{collect();let type=$('ed-block-type').value;draft.blocs.push(type==='tableau'?{type,titre:'',colonnes:['d6','Effet'],lignes:[['1','']]}:{type,titre:'',texte:'',...(type==='statblock'?{valeurs:{}}:{})});drawBlocks()};
$('ed-save').onclick=async()=>{collect();if(SecretVault.requires(draft)&&!SecretVault.accessible(draft)){message('Cette tradition doit être initiée avant de créer une fiche associée.');return}if(!draft.nom){$('ed-name').focus();message('Le nom est obligatoire.');return}if(draft.blocs.some(b=>b.type==='tableau'&&(!b.colonnes.every(Boolean)||b.lignes.some(r=>r.length!==b.colonnes.length)))){message('Chaque ligne de tableau doit avoir autant de cellules que les colonnes.');return}let id=draft.id;if(!await persistPersonal([...personal.filter(x=>x.id!==id),cloneRecord(draft)]))return;draft=null;$('scriptorium').close();refreshPersonal(id);message('Fiche personnelle enregistrée.')};
$('ed-cancel').onclick=()=>{if(confirm('Fermer sans enregistrer ?')){draft=null;$('scriptorium').close()}};
$('scriptorium').oncancel=e=>{e.preventDefault();$('ed-cancel').click()};
$('new-spell').onclick=()=>editRecord();
const originalDetail=detail;
detail=function(x){originalDetail(x);if(!x)return;const tools=document.querySelector('.catalog-tools');if(!tools)return;for(const [label,action] of [[x.id.startsWith('P-')?'Modifier':'Créer une version personnelle',()=>editRecord(x)],['Dupliquer',()=>editRecord(x,true)]]){let b=document.createElement('button');b.textContent=label;b.onclick=action;tools.append(b)}if(x.id.startsWith('P-')){let b=document.createElement('button');b.textContent='Supprimer';b.onclick=async()=>{if(confirm('Supprimer cette fiche personnelle ?')&&await persistPersonal(personal.filter(p=>p.id!==x.id)))refreshPersonal('')};tools.append(b)}};
$('export-personal').onclick=()=>{let blob=new Blob([JSON.stringify({version:1,records:personal},null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='Arkanum-Scriptorium.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
$('restore-personal').onclick=()=>$('personal-file').click();
$('personal-file').onchange=async e=>{try{let p=JSON.parse(await e.target.files[0].text());if(p.version!==1||!Array.isArray(p.records)||!p.records.every(x=>typeof x.id==='string'&&x.id.startsWith('P-')&&typeof x.nom==='string'&&Array.isArray(x.blocs)&&Array.isArray(x.classes)&&Array.isArray(x.traditions)))throw Error('Sauvegarde invalide.');const merged=new Map(personal.map(x=>[x.id,x]));for(const x of p.records)if(!merged.has(x.id))merged.set(x.id,x);if(await persistPersonal([...merged.values()])){refreshPersonal('');message('Sauvegarde fusionnée, fiches existantes préservées.')}}catch(e){message(e.message)}finally{$('personal-file').value=''}};
if(personal.length)initialize(baseRecords);

