/* Arkanum 0.9.0 — repères de jeu. Analyse locale, sans mutation du référentiel. */
'use strict';
const CodexSpell=(()=>{
 const dice='\\d+\\s*d\\s*\\d+(?:\\s*[+−-]\\s*\\d+)?';
 const types='acide|feu|froid|foudre|tonnerre|force|radiants?|n[ée]crotiques?|psychiques?|poison|perforants?|tranchants?|contondants?';
 const abilities='Force|Dextérité|Constitution|Intelligence|Sagesse|Charisme';
 const rxDamage=new RegExp('('+dice+'|\\d+)\\s*(?:(?:points? de|de)\\s+)?d[ée]g[âa]ts(?:\\s+(?:de|d[’\u0027])\\s*)?\\s*('+types+')?','gi');
 const rxSave=new RegExp('(?:jet(?:s)? de )?sauvegarde(?:s)?\\s+(?:de\\s+|d[’\u0027]\\s*)('+abilities+')','gi');
 const dicePattern=new RegExp('\\b'+dice+'\\b','gi');
 const unique=(arr,key)=>[...new Map(arr.map(v=>[key(v),v])).values()];
 const textOf=b=>String(b?.texte||'');
 const cleanDice=s=>s.replace(/\s+/g,'').replace(/D/g,'d');
 function context(text,pos){let start=Math.max(text.lastIndexOf('. ',pos-1),text.lastIndexOf('\n',pos-1));let end=text.indexOf('. ',pos);return text.slice(start<0?0:start+1,end<0?text.length:end+1).trim()}
 function extract(x){
  const blocks=(x.blocs||[]).filter(b=>b.type!=='evolution'&&b.type!=='profil'&&b.type!=='statblock');
  const damage=[],saves=[],attacks=[],heals=[],restrictions=[];
  for(const b of blocks){let t=textOf(b);
   for(const m of t.matchAll(rxDamage)){
    // A numeric reference embedded inside a word or preceding decimal is not a roll.
    if(m.index>0&&/[\w.,]/.test(t[m.index-1]))continue;
    const after=t.slice(m.index+m[0].length,m.index+m[0].length+90);
    const kind=m[2]||(/^(?:\s+du type|\s+de votre choix|\s+de type)/i.test(after)?'type selon le sort':'');
    if(!kind&&!/d/i.test(m[1]))continue;
    damage.push({value:cleanDice(m[1]),kind:kind||'type non précisé',context:context(t,m.index)});
   }
   for(const m of t.matchAll(/(?:^|[.!?]\s+)(?:Ce sort (?:ne peut (?:pas|être)|n[’']a (?:aucun|pas d[’']) effet|ne fonctionne (?:pas|que))|La cible doit être)[^.!?\n]*(?:[.!?]|$)/gi))restrictions.push(m[0].replace(/^[.!?]\s*/, '').trim());
   for(const m of t.matchAll(rxSave))saves.push({value:m[1],context:context(t,m.index)});
   for(const m of t.matchAll(/attaque (?:au corps [àa] corps|[àa] distance) (?:avec|de) un?\s*sort|attaque (?:au corps [àa] corps|[àa] distance) de sort/gi))attacks.push({value:/distance/i.test(m[0])?'Attaque de sort à distance':'Attaque de sort au corps à corps',context:context(t,m.index)});
   for(const m of t.matchAll(new RegExp('(?:points de vie (?:[ée]gal(?:s)? [àa]|[ée]gaux [àa])|r[ée]cup[èe]re(?:nt)?|regagne(?:nt)?)\\s*(?:un nombre de points de vie [ée]gal [àa]\\s*)?('+dice+')','gi')))heals.push({value:cleanDice(m[1]),context:context(t,m.index)});
  }
  const comp=String(x.composantes||''),hasM=(x.composantes_codes||[]).includes('M')||/\bM\b/.test(comp);
  const costs=unique([...comp.matchAll(/\b\d[\d\s\u00a0\u202f.,]*\s*(?:po|pa|pc|pp|pe|pièces? d[’']or|pièces? d[’']argent)\b/gi)].map(m=>m[0].trim()),s=>s);
  const consumption=hasM?(/(?:non consomm[ée]|ne (?:sont|sera|seront|les)?\s?consomm|n[’']est pas consomm|ne (?:le|la|les) consomme pas|pas consomm[ée])/i.test(comp)?'Non consommée (mention explicite)':/consomm|d[ée]truit|d[ée]pens[ée]/i.test(comp)?'Consommation mentionnée':'Consommation non précisée'):null;
  return {restrictions:unique(restrictions,v=>v),damage:unique(damage,v=>v.value+'|'+v.kind+'|'+v.context),saves:unique(saves,v=>v.value),attacks:unique(attacks,v=>v.value),heals:unique(heals,v=>v.value),material:hasM?{costs,consumption,raw:comp}:null};
 }
 function evolution(x,info){
  const lvl=x.niveau;
  if(x.type!=='Sort'||!Number.isInteger(lvl)||lvl<0||lvl>9)return null;
  let blocks=(x.blocs||[]).filter(b=>b.type==='evolution'||(lvl===0&&/niveau\s+5\b/i.test(textOf(b))&&/niveau\s+11\b/i.test(textOf(b))&&/niveau\s+17\b/i.test(textOf(b))));
  const rule=blocks.map(textOf).filter(Boolean).join('\n\n');
  const explicit=x.progression||x.progression_personnage;
  if(explicit&&Object.keys(explicit).length)return {kind:'explicit',label:x.progression?'Emplacement':'Niveau du personnage',rows:Object.entries(explicit).map(([l,value])=>({level:l,value:String(value)})),rule};
  if(!rule)return null;
  if(lvl===0){
   const map=new Map();
   for(const m of rule.matchAll(/niveau\s+(5|11|17)\s*\(\s*(\d+\s*d\s*\d+)\s*\)/gi))map.set(Number(m[1]),cleanDice(m[2]));
   for(const m of rule.matchAll(/(\d+\s*d\s*\d+)\s*(?:d[ée]g[âa]ts\s*)?au niveau\s+(5|11|17)\b/gi))map.set(Number(m[2]),cleanDice(m[1]));
   if([5,11,17].every(k=>map.has(k))){
    const vals=unique(info.damage,v=>v.value);
    const base=vals.length===1&&/^\d+d\d+$/.test(vals[0].value)?vals[0].value:null;
    return {kind:'cantrip',label:'Niveau du personnage',rows:[{level:'1–4',value:base||'Voir effet de base'},...[[5,'5–10'],[11,'11–16'],[17,'17–20']].map(([n,l])=>({level:l,value:map.get(n)}))],rule};
   }
   return {kind:'rule',label:'Niveau du personnage',rows:[{level:'1–4',value:'Effet de base'},...['5–10','11–16','17–20'].map(l=>({level:l,value:'Voir la règle'}))],rule};
  }
  const values=unique(info.damage,v=>v.value+'|'+v.kind);
  // Only calculate a single simple dice progression with a matching base and an explicit per-slot increment.
  const inc=rule.match(/(?:les dégâts (?:supplémentaires )?(?:augmentent|sont augmentés) de\s*|\+\s*)(\d+)\s*d\s*(\d+)\s*(?:dégâts\s*)?(?:(?:pour )?chaque niveau d[’']emplacement|par niveau d[’']emplacement)\s+au-delà du\s+(?:niveau\s+)?(\d+)/i);
  const base=values.length===1&&values[0].value.match(/^(\d+)d(\d+)$/);
  if(inc&&base&&Number(inc[3])===lvl&&inc[2]===base[2]&&!/(?:et les|ainsi que|en outre|ou bien|en plus|également)/i.test(rule)){
   return {kind:'calculated',label:'Emplacement',rows:Array.from({length:10-lvl},(_,i)=>({level:String(lvl+i),value:(Number(base[1])+i*Number(inc[1]))+'d'+base[2]+(values[0].kind==='type non précisé'?'':' · '+values[0].kind)})),rule};
  }
  // Calculate only an explicitly stated increment, not a guessed total.
  // This also handles spells whose base damage depends on a choice or saving throw.
  const delta=rule.match(/^(?:À plus haut niveau\s*:\s*)?\+\s*(\d+)\s*d\s*(\d+)\s*(?:(?:de )?dégâts\s*)?(?:par|pour chaque) niveau d[’']emplacement au-delà du (?:niveau\s+)?(\d+)(?:e|er)?\.?\s*$/i);
  if(delta&&Number(delta[3])===lvl){
   return {kind:'calculated-delta',label:'Emplacement',rows:Array.from({length:10-lvl},(_,i)=>({level:String(lvl+i),value:i?'+'+(Number(delta[1])*i)+'d'+delta[2]+' · en plus de l’effet de base':'Effet de base'})),rule};
  }
  const count=rule.match(/(?:^À plus haut niveau\s*:\s*|vous pouvez (?:cibler|charmer) )(?:(un|une|deux|trois|quatre|\d+)\s+)(créatures?|cibles?|bêtes?|alliés?|bénéficiaires?|voyageurs?(?: autorisés?)?) supplémentaire[s]?\s*(?:par|pour chaque) niveau d[’']emplacement au-delà du (?:niveau\s+)?(\d+)(?:e|er)?\b/i);
  if(count&&Number(count[3])===lvl){const n=({un:1,une:1,deux:2,trois:3,quatre:4})[count[1].toLowerCase()]||Number(count[1]);return {kind:'calculated-delta',label:'Emplacement',rows:Array.from({length:10-lvl},(_,i)=>({level:String(lvl+i),value:i?'+'+(n*i)+' · '+count[2]+' (en plus de la base)':'Effet de base'})),rule}}
  const step=rule.match(/(?:pour chaque|par) niveau d[’']emplacement\s+au-delà du\s+(?:niveau\s+)?(\d+)/i);
  return {kind:'rule',label:'Emplacement',rows:Array.from({length:10-lvl},(_,i)=>({level:String(lvl+i),value:i===0?'Effet de base':step&&Number(step[1])===lvl?'+'+i+' palier'+(i>1?'s':'')+' · appliquer la règle':'Voir la règle'})),rule};
 }
 function options(t){
  // Split only visible enumeration markers, not arbitrary prose or dice.
  const marks=[...t.matchAll(/(?:^|\s)(\d{1,2})\.\s+([A-ZÀÂÉÈÊÎÔÙÛÇ])/g)];
  if(!marks.length)return null;
  if(marks.length===1&&marks[0].index>1)return null;
  if(marks.length>1&&!marks.slice(1).every((m,i)=>Number(m[1])===Number(marks[i][1])+1))return null;
  const start=m=>m.index+(m[0][0].trim()?0:1);
  return {intro:t.slice(0,start(marks[0])),parts:marks.map((m,i)=>({n:m[1],text:t.slice(start(m),i+1<marks.length?start(marks[i+1]):t.length).trim()}))};
 }
 return {extract,evolution,options,dicePattern};
})();
function codexEl(tag,cls,text){let e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e}
function codexHighlight(root){
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
 const pattern=/\b\d+\s*d\s*\d+(?:\s*[+−-]\s*\d+)?\b|(?:jet(?:s)? de )?sauvegarde(?:s)?\s+(?:de\s+|d[’']\s*)(?:Force|Dextérité|Constitution|Intelligence|Sagesse|Charisme)\b|\bd[ée]g[âa]ts\s+(?:(?:de|d[’'])\s*)?(?:acide|feu|froid|foudre|tonnerre|force|radiants?|n[ée]crotiques?|psychiques?|poison|perforants?|tranchants?|contondants?)\b/gi;
 for(const n of nodes){let text=n.nodeValue,ms=[...text.matchAll(pattern)];if(!ms.length)continue;let f=document.createDocumentFragment(),last=0;for(const m of ms){f.append(document.createTextNode(text.slice(last,m.index)));let k=/^\d/.test(m[0])?'dice':/sauvegarde/i.test(m[0])?'save':'damage';f.append(codexEl('mark','codex-mark '+k,m[0]));last=m.index+m[0].length}f.append(document.createTextNode(text.slice(last)));n.replaceWith(f)}
}
function codexCard(label,entries,kind){
 const div=codexEl('div','codex-metric '+kind);div.append(codexEl('span','codex-label',label));
 const list=codexEl('div','codex-values');
 for(const e of entries){let details=codexEl('details','codex-reference'),s=codexEl('summary','',e.value+(e.kind?' · '+e.kind:''));details.append(s,codexEl('p','',e.context));list.append(details)}
 div.append(list);return div;
}
function codexProgress(p){
 const box=codexEl('section','codex-progression'),head=codexEl('div','codex-progress-top');
 head.append(codexEl('h3','','Niveaux supérieurs'));
 const label=codexEl('label','codex-select-label',p.label),select=codexEl('select');select.setAttribute('aria-label',p.label);
 for(const r of p.rows){let opt=codexEl('option','',r.level);opt.value=r.level;select.append(opt)}label.append(select);head.append(label);box.append(head);
 const value=codexEl('div','codex-progress-value');box.append(value);
 const hint=codexEl('div','codex-progress-hint',p.kind==='rule'?'Règle d’évolution à appliquer selon le niveau choisi ; aucun calcul non vérifié.':p.kind==='calculated-delta'?'Supplément calculé à ajouter à l’effet de base ; les autres conditions restent applicables.':p.kind==='calculated'?'Calcul dérivé de la règle d’évolution. Les autres conditions du sort restent applicables.':'Valeurs indiquées par la fiche ou sa table de progression.');box.append(hint);
 if(p.rule){const d=codexEl('details','codex-prog-table'),rule=codexEl('p','codex-evolution-rule',p.rule);d.open=p.kind==='rule';d.append(codexEl('summary','','Règle d’évolution complète'),rule);box.append(d);codexHighlight(rule)}
 if(p.kind!=='rule'){
  const d=codexEl('details','codex-prog-table'),sum=codexEl('summary','','Voir tous les niveaux'),table=codexEl('table'),thead=codexEl('thead'),tr=codexEl('tr'),tbody=codexEl('tbody');['Niveau','Effet indiqué'].forEach(s=>tr.append(codexEl('th','',s)));thead.append(tr);
  for(const r of p.rows){const row=codexEl('tr');row.dataset.level=r.level;row.append(codexEl('td','',r.level),codexEl('td','',r.value));tbody.append(row)}table.append(thead,tbody);d.append(sum,table);box.append(d);
 }
 function update(){const r=p.rows.find(r=>r.level===select.value)||p.rows[0];value.textContent=(p.label==='Emplacement'?'Niveau ':'Palier ')+r.level+' · '+r.value;box.querySelectorAll('tr[data-level]').forEach(row=>row.classList.toggle('selected',row.dataset.level===r.level))}
 select.addEventListener('change',update);update();return box;
}
function codexEnhance(x){
 const sheet=$('sheet');if(!x||!sheet||x.type!=='Sort')return;
 const info=CodexSpell.extract(x),progress=CodexSpell.evolution(x,info);
 const traits=sheet.querySelector('.traits');if(traits)for(const e of traits.children){if(e.textContent==='Rituel')e.classList.add('codex-ritual');if(e.textContent==='Concentration')e.classList.add('codex-concentration')}
 const metrics=[];
 if(info.damage.length)metrics.push(codexCard('Dégâts mentionnés',info.damage,'damage'));
 if(info.heals.length)metrics.push(codexCard('Soins mentionnés',info.heals,'heal'));
 if(info.saves.length)metrics.push(codexCard('Jets de sauvegarde',info.saves,'save'));
 if(info.attacks.length)metrics.push(codexCard('Jet d’attaque',info.attacks,'attack'));
 if(info.material&&(info.material.costs.length||info.material.consumption!=='Consommation non précisée')){
  const m=codexEl('div','codex-metric material');m.append(codexEl('span','codex-label','Composante matérielle'));
  if(info.material.costs.length)m.append(codexEl('strong','codex-material-value',info.material.costs.join(' · ')));
  m.append(codexEl('span','codex-consumption',info.material.consumption));metrics.push(m);
 }
 if(metrics.length){let s=codexEl('section','codex-quick'),title=codexEl('h3','','Repères de jeu');s.append(title);let grid=codexEl('div','codex-metrics');grid.append(...metrics);s.append(grid);s.append(codexEl('small','codex-hint','Repères extraits du texte. Ouvre une valeur pour son contexte ; les conditions complètes figurent ci-dessous.'));sheet.querySelector('.meta')?.after(s)}
 if(x.restriction){for(const n of sheet.querySelectorAll('.note'))if(n.textContent.trim()===x.restriction.trim()){n.classList.add('codex-restriction');n.prepend(codexEl('strong','codex-label','Restrictions et accès'));break}}
 if(progress){let old=sheet.querySelector('.calc');if(old)old.remove();let p=codexProgress(progress);let heading=[...sheet.querySelectorAll(':scope > h3')].find(h=>h.textContent==='Effet du sort');if(heading)heading.before(p);else sheet.insertBefore(p,sheet.querySelector('footer'))}
 if(info.restrictions.length){let d=codexEl('details','note codex-restriction');d.append(codexEl('summary','codex-label','Conditions explicitement mentionnées'));for(const r of info.restrictions)d.append(codexEl('p','',r));const heading=[...sheet.querySelectorAll(':scope > h3')].find(h=>h.textContent==='Effet du sort');if(heading)heading.before(d);else sheet.append(d)}
 // Preserve the text and explicit ordering of every numbered option, including long enumerations.
 for(const p of [...sheet.querySelectorAll(':scope > p')]){const split=CodexSpell.options(p.textContent);if(!split){codexHighlight(p);continue}const wrap=codexEl('div','codex-options');if(split.intro.trim()){let intro=codexEl('p','',split.intro.trim());codexHighlight(intro);wrap.append(intro)}
  for(const part of split.parts){let item=codexEl('div','codex-option');let body=codexEl('p','',part.text);codexHighlight(body);item.append(body);wrap.append(item)}p.replaceWith(wrap)}
 for(const cell of sheet.querySelectorAll('.scroll th,.scroll td'))codexHighlight(cell);
 // Existing titled blocks become visually identifiable without rewriting their contents.
 for(const h of sheet.querySelectorAll(':scope > h3')){if(h.textContent==='Effet du sort')continue; if(h.nextElementSibling?.tagName==='P'){h.classList.add('codex-subtitle');h.nextElementSibling.classList.add('codex-named-effect')}}
}
const codexOriginalDetail=detail;
detail=function(x){codexOriginalDetail(x);try{codexEnhance(x)}catch(e){console.warn('Repères de jeu indisponibles pour cette fiche',x?.id,e)}};
