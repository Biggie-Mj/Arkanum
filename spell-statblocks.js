/* Arkanum 0.9.1 — bestiaire lié aux sorts, profils variables et exports. */
'use strict';
const ArkanumStats=(()=>{
 const byId=new Map(ARKANUM_BESTIARY.map(c=>[c.id,c]));
 const types={beast:'Bête',celestial:'Céleste',fey:'Fée',fiend:'Fiélon',elemental:'Élémentaire',aberration:'Aberration',dragon:'Dragon',construct:'Artificiel',undead:'Mort-vivant',humanoid:'Humanoïde',giant:'Géant',monstrosity:'Monstruosité',plant:'Plante',ooze:'Vase'};
 const sizes={Tiny:'TP',Small:'P',Medium:'M',Large:'G',Huge:'TG',Gargantuan:'Gig'};
 const align={'unaligned':'Non aligné','neutral':'Neutre','lawful good':'Loyal bon','lawful neutral':'Loyal neutre','lawful evil':'Loyal mauvais','neutral good':'Neutre bon','neutral evil':'Neutre mauvais','chaotic good':'Chaotique bon','chaotic neutral':'Chaotique neutre','chaotic evil':'Chaotique mauvais'};
 const names=['FOR','DEX','CON','INT','SAG','CHA'];
 const state=new Map();
 const list=(...ids)=>({ids});
 const group=(types,max,opts={})=>({types,max,...opts});
 const rules={
  'DD-372':{...list('awakened-tree'),mode:'grove',note:'Jusqu’à quatre gardiens. Profil de l’arbre éveillé, sans parole ; les gardiens ne peuvent pas quitter le bosquet.'},
  'DM-222':{...list('giant-bat','giant-weasel','giant-spider','giant-crab','giant-octopus','giant-rat','giant-frog','giant-lizard','giant-poisonous-snake','giant-sea-horse','giant-owl','reef-shark'),mode:'familiar',note:'Choisir la version géante de l’espèce du familier ; le quipper devient un requin de récif. Les formes géantes non fournies restent à compléter.'},
  'DD-048':{...list('spider','weasel','cat','bat','owl','raven','crab','hawk','sea-horse','frog','lizard','octopus','rat','quipper','poisonous-snake'),mode:'familiar',note:'Le familier ne peut pas attaquer. Les autres actions restent possibles.'},
  'DD-122':{...list('warhorse','pony','camel','elk','mastiff'),mode:'mount',note:'Autres formes possibles avec accord du MJ.'},
  'DD-208':group(['fiend'],1,{sub:'demon',note:'Le jet sur le tableau du sort détermine le nombre et le FP (1, 1/2 ou 1/4) ; seuls les démons disponibles dans le SRD sont proposés.'}),
  'DD-382':{...list('ghoul','ghast','wight','mummy'),slotOptions:{6:['ghoul'],7:['ghoul'],8:['ghoul','ghast','wight'],9:['ghoul','ghast','wight','mummy']},note:'Goules au niveau 6 ; blêmes ou nécrophages au niveau 8 ; momies au niveau 9, selon le nombre de cadavres prévu par le sort.'},
  'DD-193':{...list('skeleton','zombie'),note:'Ossements : squelette ; cadavre : zombie.'},
  'DD-231':group(['beast'],2,{quantity:true,note:'Chaque bête est également une fée. Choisissez l’option d’invocation ; le MJ décide des créatures.'}),
  'DD-239':{...list('riding-horse'),mode:'phantom',note:'Vitesse remplacée par 30 m. Le sort cesse si la monture est blessée.'},
  'DD-261':{...list('griffon','pegasus','peryton','dire-wolf','rhinoceros','saber-toothed-tiger'),mode:'mount',note:'Le péryton n’est pas inclus dans le SRD ; utiliser son profil provenant du Manuel des monstres.'},
  'DD-277':group(['fiend'],5,{sub:'demon',growth:true,note:'Démon uniquement. Contrôle et sauvegardes selon le sort.'}),
  'DD-286':{...list('giant-centipede','giant-spider','giant-wasp','giant-scorpion'),note:'Jusqu’à 10 mille-pattes, 3 araignées, 5 guêpes ou 1 scorpion.'},
  'DD-288':group(['elemental'],2,{quantity:true,note:'Choisissez l’option d’invocation ; le MJ décide des créatures.'}),
  'DD-289':group(['fey'],2,{quantity:true,note:'Choisissez l’option d’invocation ; le MJ décide des créatures.'}),
  'DD-294':group(['beast'],1,{target:true,note:'FP maximal = FP ou niveau de la cible. Les caractéristiques mentales sont également remplacées.'}),
  'DD-314':group(['fiend'],6,{sub:'devil',growth:true,note:'Diable uniquement ; la négociation et le contrôle sont détaillés dans le sort.'}),
  'DD-346':group(['elemental'],5,{growth:true,note:'Choisir la créature compatible avec l’environnement de l’invocation.'}),
  'DD-381':{...list('homunculus'),note:'Les PV peuvent être modifiés par le transfert décrit dans le sort ; le profil affiché est celui de base.'},
  'DD-391':group(['fey','beast'],6,{growth:true,note:'Fée ou esprit féerique sous forme de bête : le MJ choisit le profil approprié.'}),
  'DD-426':group(['celestial'],4,{slot9:true,note:'FP 4 maximum, ou 5 au niveau 9.'}),
  'DD-435':group(['beast','humanoid'],30,{mode:'simulacrum',note:'Sélection facultative d’un profil type. Pour un personnage réel, utiliser ses propres statistiques. Pas d’équipement initial ; les emplacements ne se régénèrent pas.'}),
  'DD-457':group(['beast'],4,{sizeMax:true,note:'Taille G ou inférieure. INT, SAG, CHA et alignement de la cible conservés ; les valeurs affichées sont celles de la bête de référence.'}),
  'DD-466':group(null,1,{target:true,exclude:['construct','undead'],note:'FP ≤ niveau du lanceur ; uniquement une créature déjà vue, sans capacité d’incantation ou niveaux de classe. Appliquer les autres restrictions du texte. Profil de référence, non fusionné avec le personnage.'}),
  'DD-473':group(['beast'],1,{target:true,note:'FP maximal déterminé séparément pour chaque cible.'}),
  'DD-474':group(null,1,{target:true,truePoly:true,note:'Créature vers créature : FP ≤ FP/niveau de la cible. Objet vers créature : FP ≤ 9 et limite de taille. Créature vers objet : pas de profil de créature à sélectionner.'}),
  'DM-005':group(['beast'],0,{note:'Forme de papier : profil de bête FP 0, assorti des modifications du sort.'}),
  'DM-084':group(['beast'],2,{quantity:true,note:'Apparences animales illusoires : vérifier les effets exacts dans la description.'}),
  'DM-169':{...list('ghoul','ghast'),slotOptions:{2:['ghoul'],3:['ghoul'],4:['ghoul','ghast']},note:'Goule de base ; blême uniquement au niveau 4 et plus avec l’onyx requis. La taille G possible à niveau 3 selon le sort.'},
  'DM-200':{...list('swarm-of-insects'),note:'Deux nuées de scarabées ; appliquer les particularités de la variante du bestiaire.'},
  'DM-201':{...list('specter','will-o-wisp'),slotOptions:{2:[],3:['specter'],4:['specter','will-o-wisp']},note:'Linceul spectral (Tome of Beasts p. 348) non disponible ; spectre au niveau 3, feu follet au niveau 4 et plus.'},
  'DM-324':{...list('shadow','wight','ghost'),slotOptions:{3:['shadow'],4:['shadow','wight'],5:['shadow','wight','ghost']},note:'Les formes varient suivant l’emplacement utilisé.'},
  'DM-537':{ids:[],note:'Profil requis : chien de la nuit féerique, Tome of Beasts p. 251 (non fourni).'},
  'DM-539':{...list('nightmare'),note:'Monture de type fiélon ; les règles de contrôle figurent dans le sort.'},
  'DM-587':{ids:[],note:'Profils requis : blême de Leng, shantak ou chien de Tindalos (Creature Codex). Les profils source n’ont pas été fournis.'},
  'DM-643':{...list('wraith','ghost'),slotOptions:{7:['wraith'],8:['wraith'],9:['wraith','ghost']},note:'Autres profils nécessaires : gardien spectral et essaim d’esprits de loups (Tome of Beasts), lueur mortelle au niveau 9.'},
  'DM-712':{ids:[],note:'Profils spécifiques nécessaires : profond, voix obscure, homme-chèvre ou humain modifié. Les profils source des créatures ne sont pas fournis.'},
  'DM-248':group(['undead'],1,{mode:'tenhp',note:'10 PV par mort-vivant ; commence à terre. Le reste du profil vient du bestiaire.'}),
  'DM-332':group(['fiend'],4,{sub:'demon',note:'Démon de FP 4 ou moins, selon les conditions du sort.'}),
  'DM-369':{...list('swarm-of-poisonous-snakes'),note:'Profil de référence : appliquer la vitesse d’escalade et les autres modifications de la légion d’écureuils décrites dans le sort.'},
  'DM-442':group(['fiend'],2,{quantity:true,note:'Choisissez l’option d’invocation.'}),
  'DM-538':group(['fiend','aberration'],2,{quantity:true,note:'Créatures hostiles si les conditions de contrôle cessent ; vérifier le texte.'}),
  'DM-597':{...list('minotaur-skeleton','ogre-zombie'),note:'Profil de référence ; un autre profil peut être plus adapté au cadavre choisi.'},
  'DM-640':group(['dragon'],10,{note:'Forme de dragon de FP 10 ou moins ; appliquer les règles de transformation du sort.'}),
  'DM-644':{...list('stone-giant'),note:'Titan d’ombre : camouflage en lumière faible et projectiles d’ombre de froid. Le profil de géant de pierre est la référence, modifiée par le sort.'},
  'DM-645':group(['fiend','aberration'],6,{growth:true,note:'FP maximum augmenté de 1 par niveau au-delà du 7e.'}),
  'DM-695':{...list('hydra'),note:'Hydre de référence ; ajouter la faculté Fléau et les effets spécifiques du sort.'},
  'DM-697':{...list('deva'),note:'L’étoile applique le profil du déva et son effet de charme décrit dans le sort.'},
  'DM-715':{...list('stone-golem'),note:'Appliquer les conditions d’enragement de la statue, décrites dans le sort.'}
 };
 function fp(v){return ({0.125:'1/8',0.25:'1/4',0.5:'1/2'})[v]??String(v??'—')}
 function mod(v){if(v===null||v===undefined)return '—';let n=Math.floor((Number(v)-10)/2);return (n>=0?'+':'')+n}
 function el(tag,cl,content){let n=document.createElement(tag);if(cl)n.className=cl;if(content!==undefined)n.textContent=content;return n}
 function row(label,value){if(value===null||value===undefined||value==='')return null;let n=el('div','sb-property');n.append(el('strong','',label),el('span','',String(value)));return n}
 function add(p,n){if(n)p.append(n)}
 function select(label,choices,value,fn){let n=el('label','sb-control',label),s=el('select');s.setAttribute('aria-label',label);for(let c of choices){let o=el('option','',c.label);o.value=c.value;s.append(o)}s.value=String(value);s.addEventListener('change',()=>fn(s.value));n.append(s);return n}
 function numeric(label,value,min,max,step,fn){let n=el('label','sb-control',label),s=el('input');s.type='number';s.min=min;s.max=max;s.step=step;s.value=value??'';s.placeholder='À renseigner';s.setAttribute('aria-label',label);s.addEventListener('change',()=>{if(s.value===''){fn(null);return}let v=Math.min(max,Math.max(min,Number(s.value)));s.value=v;fn(v)});n.append(s);return n}
 function block(section,name,desc){return {section,name,desc}}
 const trTerms={acid:'acide',fire:'feu',cold:'froid',lightning:'foudre',thunder:'tonnerre',poison:'poison',psychic:'psychique',radiant:'radiant',necrotic:'nécrotique',force:'force',piercing:'perforants',slashing:'tranchants',bludgeoning:'contondants',blinded:'aveuglé',charmed:'charmé',deafened:'assourdi',frightened:'effrayé',grappled:'agrippé',paralyzed:'paralysé',petrified:'pétrifié',poisoned:'empoisonné',prone:'à terre',restrained:'entravé',stunned:'étourdi',unconscious:'inconscient',exhaustion:'épuisement',incapacitated:'neutralisé'};
 const trNames={'Bite':'Morsure','Claw':'Griffe','Claws':'Griffes','Talons':'Serres','Multiattack':'Attaques multiples','Slam':'Coup','Hooves':'Sabots','Hoof':'Sabot','Sting':'Dard','Beak':'Bec','Ram':'Coup de tête','Gore':'Encornement','Tail':'Queue','Tail Attack':'Coup de queue','Constrict':'Constriction','Tentacles':'Tentacules','Web':'Toile','Pounce':'Bond','Charge':'Charge','Pack Tactics':'Tactique de groupe','Keen Hearing':'Ouïe aiguë','Keen Smell':'Odorat aiguisé','Keen Sight':'Vue aiguisée','Keen Hearing and Smell':'Ouïe et odorat aiguisés','Keen Hearing and Sight':'Ouïe et vue aiguisées','Echolocation':'Écholocalisation','Flyby':'Vol agile','Amphibious':'Amphibie','Water Breathing':'Respiration aquatique','Hold Breath':'Retenir son souffle','Spider Climb':'Escalade d’araignée','Web Walker':'Marche sur toile','Web Sense':'Sens des toiles','Standing Leap':'Saut sans élan','Sure-Footed':'Pied sûr','Trampling Charge':'Charge piétinante','Blood Frenzy':'Frénésie sanguinaire','Rampage':'Carnage','Poisoned':'Empoisonné'};
 const distText=s=>String(s).replace(/(\d+) ft\.?/g,(_,n)=>String(Math.round(Number(n)*3)/10).replace('.',',')+' m');
 function trArr(a){return (a||[]).map(v=>trTerms[String(v).toLowerCase()]||v)}
 function trSense(o){return Object.entries(o||{}).map(([k,v])=>({darkvision:'Vision dans le noir',blindsight:'Vision aveugle',tremorsense:'Perception des vibrations',truesight:'Vision véritable',passive_perception:'Perception passive'})[k]+' '+distText(v)).join(' · ')}
 function srdProfile(raw,mode,formType){let c={...raw,stats:raw.stats.slice(),blocks:raw.blocks?.map(b=>({...b}))||[],properties:[],name:raw.name,ac:raw.ac,hp:raw.hp,fp:fp(raw.fp),speed:Object.entries(raw.speed||{}).map(([k,v])=>({walk:'',swim:'nage ',fly:'vol ',climb:'escalade ',burrow:'fouissement '})[k]+String(v).replace(/(\d+) ft\./g,(_,n)=>String(Math.round(Number(n)*3)/10).replace('.',',')+' m').replace(/\(hover\)/g,'(stationnaire)')).join(' · '),meta:raw.meta||[types[raw.type]||raw.type,sizes[raw.size]||raw.size,align[raw.alignment]||raw.alignment].join(' · '),source:'SRD 5.1 (2014) · CC BY 4.0',sourceUrl:raw.sourceUrl||'https://github.com/5e-bits/5e-database',fallback:!raw.blocks};
  if(raw.attrs){for(let [k,v] of Object.entries(raw.attrs))if(!/^(Classe d.armure|Points de vie|Vitesse|Facteur de puissance)/i.test(k))c.properties.push([k,v]);c.ac=Object.entries(raw.attrs).find(([k])=>k.startsWith('Classe'))?.[1]||c.ac;c.hp=Object.entries(raw.attrs).find(([k])=>k.startsWith('Points'))?.[1]||c.hp;c.speed=raw.attrs.Vitesse||c.speed;c.fp=Object.entries(raw.attrs).find(([k])=>k.startsWith('Facteur'))?.[1]||c.fp}
  else {for(let [k,v] of [['Maitrises',raw.profs],['Sens',trSense(raw.sense)],['Langues',raw.languages],['Résistances',trArr(raw.resist)],['Immunités',trArr(raw.immune)],['Vulnérabilités',trArr(raw.vuln)],['Immunités aux états',trArr(raw.conditions)]])if(v?.length)c.properties.push([k,Array.isArray(v)?v.join(', '):v]);for(let [sec,arr] of [['Traits',raw.traits],['Actions',raw.actions],['Réactions',raw.reactions],['Actions légendaires',raw.legendary]])for(let b of arr||[])c.blocks.push(block(sec,trNames[b.name]||b.name,distText(b.desc)))}
  if(mode==='familiar'||mode==='mount'){c.meta=formType+' · '+(sizes[raw.size]||raw.size)+' · forme de '+c.name;c.note=mode==='familiar'?'Ne peut pas attaquer. Les actions d’attaque du profil de référence ne sont pas utilisables.':'Comprend une de vos langues ; télépathie selon le sort.';if(mode==='mount')c.stats[3]=Math.max(6,c.stats[3]);if(mode==='familiar')c.blocks=c.blocks.filter(b=>!/^Actions(?: légendaires)?$/.test(b.section)||!/(?:attaque|attack|morsure|bite|griffes|claws|talons|sting|serres)/i.test(b.name+' '+b.desc))}
  if(mode==='grove'){c.properties=c.properties.filter(([k])=>k!=='Langues');c.properties.push(['Langues','Ne peut pas parler']);c.note='Gardien du bosquet : ne peut pas parler ni quitter la zone ; contrôle selon le sort.'}
  if(mode==='phantom'){c.speed='30 m';c.note='Disparaît si elle subit des dégâts.'}
  if(mode==='tenhp'){c.hp=10;c.note='Commence à terre.'}
  if(mode==='simulacrum'){c.hp=Math.floor(raw.hp/2);c.meta='Artificiel · '+(sizes[raw.size]||raw.size);c.note='Profil de référence du simulacre. Pas d’équipement initial ni récupération des emplacements.'}
  return c
 }
 function dynamicProfile(d,v,L,attackBonus,dc){let a=v.attack||d.attack,p={name:d.name+' · '+v.name,meta:d.type,ac:d.ac+L+(v.acExtra||0),hp:v.hp+(L-d.base)*d.hpStep,speed:v.speed||d.speed,stats:d.stats,fp:'— (profil d’invocation)',properties:[['Sens',d.sense],['Langues',d.lang],['Résistances',[d.resist,v.resist].filter(Boolean).join(' ; ')],['Immunités',[d.immune,v.immune].filter(Boolean).join(' ; ')],['Bonus de maîtrise','Celui du lanceur']],blocks:[],source:'D&D 5e (2014) · synthèse des mécaniques',sourceUrl:d.src,notes:'Les profils n’ont pas de FP. Utilisez le DD et le bonus d’attaque du lanceur.'};
  for(let t of v.traits||[])p.blocks.push(block('Traits','',t));for(let t of d.common||[])p.blocks.push(block(d.breath&&t.startsWith('Souffle')?'Actions':'Traits','',t));
  p.blocks.push(block('Actions','Attaques multiples',Math.floor(L/2)+' attaque(s)'+(d.breath?' + le souffle':'')+'.'));
  if(a)p.blocks.push(block('Actions',a[0],(attackBonus===null||attackBonus===undefined?'Bonus d’attaque du lanceur':(attackBonus>=0?'+':'')+attackBonus+' au toucher')+' · '+(a[4]||'1,5 m')+' · '+a[1]+' + '+(a[2]+L)+' dégâts '+a[3]+'. '+(v.extra||'')));
  if(d.heal)p.blocks.push(block('Actions','Soins (1/jour)','Contact, une autre créature récupère 2d8 + '+L+' PV.'));
  if(v.death)p.blocks.push(block('Traits','Explosion finale','À 0 PV ou fin du sort : rayon 3 m, JS de Dextérité contre votre DD ; 2d10 + '+L+' feu, moitié si réussi.'));
  if(v.bonus)p.blocks.push(block('Action bonus','',v.bonus));if(v.reaction)p.blocks.push(block('Réaction','',v.reaction));
  if(dc!=null)for(let b of p.blocks)b.desc=b.desc.replace(/(?:votre DD|DD du lanceur)/g,'DD '+dc);
  return p
 }
 function inlineProfiles(x){
  const out=[],bs=x.blocs||[];
  for(let i=0;i<bs.length;i++){let b=bs[i],t=String(b.texte||'');if(!['profil','statblock'].includes(b.type)&&!(x.id==='DM-706'&&/^Avatar\s*:/i.test(t)))continue;
   let stats=names.map((n,j)=>{let m=t.match(new RegExp('(?:\\b'+n+'\\b|'+['Force','Dextérité','Constitution','Intelligence','Sagesse','Charisme'][j]+')\\s*:?\\s*(\\d+)','i'));return b.valeurs?.[n]??(m?Number(m[1]):null)});
   let hp=b.valeurs?.PV||t.match(/\bPV\s*:?\s*(\d+(?:\s*\([^)]*\))?)|\b(\d+)\s*PV\b/i)?.slice(1).find(Boolean)||'—';
   let p={name:b.titre?.trim()&&b.titre.trim()!=='Profil'?b.titre.trim():x.id==='DM-706'?'Avatar divin':x.nom,meta:'Profil fourni dans le texte du sort',ac:b.valeurs?.CA||t.match(/\bCA\s*:?\s*(\d+)/i)?.[1]||'—',hp,stats,speed:t.match(/(?:vitesse|marche et escalade)\s+([^;.]+)/i)?.[1]||'—',fp:t.match(/\bFP\s*([\d/]+(?:\s*\([^)]*\))?)/i)?.[1]||'—',blocks:[block('Profil complet','',t)],properties:[],source:x.source+' · données importées'};
   for(let j=i+1;j<bs.length&&(['capacite','pouvoir','action'].includes(bs[j].type)||x.id==='DM-706'&&/^Actions\s*:/i.test(bs[j].texte||''));j++)p.blocks.push(block('Capacités',bs[j].titre||'',bs[j].texte||''));
   out.push(p)
  }
  if(x.id==='DD-311'){let table=bs.find(b=>b.type==='tableau'&&b.colonnes?.includes('PV'));if(table)for(let r of table.lignes)out.push({name:'Objet animé · '+r[0],meta:'Artificiel '+r[0],ac:r[2],hp:r[1],speed:'9 m · vol stationnaire si nécessaire · 0 si fixé',stats:[Number(r[4]),Number(r[5]),10,3,3,1],fp:'—',properties:[['Sens','Vision aveugle 9 m ; aveugle au-delà']],blocks:[block('Actions','Coup',r[3]+' · contondants, allonge 1,5 m ; le MJ peut modifier le type selon l’objet.')],source:'D&D · tableau du sort'})}
  if(x.id==='DD-253')out.push({name:'Serviteur miniature',meta:'Artificiel TP · non aligné',ac:15,hp:'10 (4d4)',speed:'9 m · escalade 9 m',stats:[4,16,10,2,10,1],fp:'—',properties:[['Immunités','Poison, psychique ; aveuglé, charmé, assourdi, épuisement, effrayé, paralysé, pétrifié, empoisonné'],['Sens','Vision aveugle 18 m ; aveugle au-delà ; Perception passive 10']],blocks:[block('Actions','Coup','+5 au toucher · 1,5 m · 1d4 + 3 contondants.')],source:'D&D 5e (2014) · synthèse',sourceUrl:'https://5e.tools/bestiary/tiny-servant-xge.html'})
  if(x.id==='DD-350')out.push({name:'Main de force',meta:'Objet G',ac:20,hp:'Maximum du lanceur',speed:'18 m par commande',stats:[26,10,null,null,null,null],fp:'—',properties:[],blocks:[block('Actions','Options','Poing, poussée, agrippement, interposition : voir les règles détaillées du sort.')],source:'D&D · données du sort'})
  return out
 }
 function profileCard(p){let c=el('div','sb-card');c.append(el('h4','sb-name',p.name),el('p','sb-meta',p.meta||''));if(p.note)c.append(el('div','sb-warning',p.note));
  const top=el('div','sb-vitals');for(let [l,v] of [['CA',p.ac],['PV',p.hp],['FP',p.fp],['Vitesse',p.speed]]){let b=el('div','sb-vital');b.append(el('span','',l),el('strong','',String(v??'—')));top.append(b)}c.append(top);
  const attr=el('div','sb-abilities');names.forEach((n,i)=>{let v=p.stats?.[i];let b=el('div','sb-ability');b.append(el('span','',n),el('strong','',v==null?'—':String(v)),el('small','',mod(v)));attr.append(b)});c.append(attr);
  if(p.properties?.length){let box=el('div','sb-properties');for(let [l,v] of p.properties)add(box,row(l,v));c.append(box)}
  if(p.fallback)c.append(el('p','sb-warning','Profil chiffré du SRD : titres courants et distances adaptés ; texte détaillé d’origine en anglais lorsque non traduit.'));
  let sec;for(let b of p.blocks||[]){if(b.section!==sec){sec=b.section;c.append(el('h5','sb-section',sec))}let node=el('p','sb-action');if(b.name)node.append(el('strong','',b.name.replace(/\.$/,'')+' · '));node.append(document.createTextNode(b.desc||''));if(typeof codexHighlight==='function')codexHighlight(node);c.append(node)}
  if(p.notes)c.append(el('p','sb-meta',p.notes));let src=el('div','sb-source',p.source||'Source non indiquée');if(p.sourceUrl){let a=el('a','','Consulter la référence');a.href=p.sourceUrl;a.target='_blank';a.rel='noopener noreferrer';src.append(document.createTextNode(' · '),a)}c.append(src);
  return c
 }
 function available(r,s,x){
  let max=r.max;
  if(r.target)max=s.target??0;if(r.truePoly&&s.poly==='Objet → créature')max=9;
  if(r.growth)max+=Math.max(0,s.slot-x.niveau);if(r.slot9&&s.slot===9)max=5;
  if(r.quantity)max=[2,1,0.5,0.25][s.qty||0];
  let ids=r.ids;if(r.slotOptions){let n=Object.keys(r.slotOptions).map(Number).filter(n=>n<=s.slot).sort((a,b)=>b-a)[0];ids=r.slotOptions[n]||[]}return ids?ids.map(id=>byId.get(id)).filter(Boolean):ARKANUM_BESTIARY.filter(c=>(!r.types||r.types.includes(c.type))&&c.fp<=max&&(!r.sub||c.subtype?.includes(r.sub)||/demon|devil/.test(c.id)&&c.id.includes(r.sub))&&(!r.sizeMax||['Tiny','Small','Medium','Large'].includes(c.size))&&(!r.exclude||!r.exclude.includes(c.type)))
 }
 function view(x){let d=ARKANUM_SUMMONS[x.id],r=rules[x.id],inline=inlineProfiles(x);if(!d&&!r&&!inline.length)return null;
  let s=state.get(x.id)||{slot:Math.max(0,x.niveau||0),variant:0,qty:0,target:1,query:'',formType:'Fée',selected:null,poly:'Créature → créature',attack:null,dc:null};state.set(x.id,s);
  const section=el('section','sb-panel'), title=el('h3','','Profils de créatures'), controls=el('div','sb-controls'), output=el('div','sb-output');section.append(title,controls,output);let licence=el('a','sb-source','Sources et licence du bestiaire SRD 5.1');licence.href='bestiary/LICENSE-SRD.txt';licence.target='_blank';licence.rel='noopener noreferrer';section.append(licence);
  const redraw=()=>{controls.replaceChildren();output.replaceChildren();let current=null;
   if(d){controls.append(select('Forme',d.variants.map((v,i)=>({label:v.name,value:i})),s.variant,v=>{s.variant=Number(v);redraw()}),select('Emplacement',Array.from({length:10-d.base},(_,i)=>({label:String(d.base+i),value:d.base+i})),s.slot,v=>{s.slot=Number(v);redraw()}),numeric('Bonus d’attaque magique',s.attack,-20,30,1,v=>{s.attack=v;redraw()}),numeric('DD du lanceur',s.dc,1,40,1,v=>{s.dc=v;redraw()}));current=dynamicProfile(d,d.variants[s.variant]||d.variants[0],s.slot,s.attack,s.dc)}
   else if(inline.length){if(inline.length>1)controls.append(select('Profil',inline.map((p,i)=>({label:p.name,value:i})),s.variant,v=>{s.variant=Number(v);redraw()}));current=inline[s.variant]||inline[0]}
   else if(r){
    if(r.truePoly)controls.append(select('Transformation', ['Créature → créature','Objet → créature','Créature → objet'].map(q=>({label:q,value:q})),s.poly,v=>{s.poly=v;s.selected=null;redraw()}));
    if(r.target&&(!r.truePoly||s.poly==='Créature → créature'))controls.append(select('FP / niveau maximal', [0,0.125,0.25,0.5,...Array.from({length:30},(_,i)=>i+1)].map(n=>({label:fp(n),value:n})),s.target,v=>{s.target=Number(v);s.selected=null;redraw()}));
    if(r.growth||r.slot9||r.quantity||r.slotOptions)controls.append(select('Emplacement',Array.from({length:10-x.niveau},(_,i)=>({label:String(x.niveau+i),value:x.niveau+i})),s.slot,v=>{s.slot=Number(v);s.selected=null;redraw()}));
    if(r.quantity){let factor=1;let rule=(x.blocs||[]).filter(b=>b.type==='evolution').map(b=>b.texte).join(' ');if((x.id==='DD-231'||x.id==='DD-288'||x.id==='DD-289'||x.id==='DM-442'||x.id==='DM-538')&&s.slot>x.niveau){if(x.id==='DD-231')factor=s.slot>=9?4:s.slot>=7?3:s.slot>=5?2:1;else if(x.id==='DM-538')factor=s.slot>=9?3:s.slot>=7?2:1;else factor=s.slot>=8?3:s.slot>=6?2:1}
     controls.append(select('Option d’invocation',[2,1,0.5,0.25].map((n,i)=>({label:(2**i*factor)+' × FP ≤ '+fp(n),value:i})),s.qty,v=>{s.qty=Number(v);s.selected=null;redraw()}))}
    if(r.mode==='familiar'||r.mode==='mount')controls.append(select('Nature magique',['Céleste','Fée','Fiélon'].map(v=>({label:v,value:v})),s.formType,v=>{s.formType=v;redraw()}));
    if(r.truePoly&&s.poly==='Créature → objet'){output.append(el('p','sb-warning','Cette option ne nécessite pas de statblock de créature.'));s.profile=null;return}
    let choices=available(r,s,x);if(choices.length===1&&!s.selected)s.selected=choices[0].id;if(r.ids&&!r.slotOptions&&r.ids.length>choices.length)output.append(el('p','sb-warning','Certaines formes ne sont pas disponibles dans le SRD ; elles nécessitent leur profil source.'));
    if(r.note)output.append(el('p','sb-warning',r.note));
    if(!choices.length){output.append(el('p','sb-warning','Aucun profil disponible pour cette sélection. Consulter la source du sort.'));s.profile=null;return}
    if(choices.length>15){let n=el('label','sb-control','Rechercher une créature'),input=el('input');input.type='search';input.placeholder='Nom français ou anglais';input.value=s.query;n.append(input);controls.append(n);input.addEventListener('input',()=>{s.query=input.value;updatePicker()});const host=el('div','sb-picker');controls.append(host);
      function updatePicker(){let q=String(s.query).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();let filtered=choices.filter(c=>(c.name+' '+c.id).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().includes(q));host.replaceChildren(select('Créature ('+filtered.length+')',[{label:'Choisir un profil',value:''},...filtered.map(c=>({label:c.name+' · FP '+fp(c.fp),value:c.id}))],s.selected||'',v=>{s.selected=v||null;redraw()}))}
      updatePicker();
    }else controls.append(select('Créature',[{label:'Choisir un profil',value:''},...choices.map(c=>({label:c.name+' · FP '+fp(c.fp),value:c.id}))],s.selected||'',v=>{s.selected=v||null;redraw()}));
    if(choices.length===1&&!s.selected)s.selected=choices[0].id;
    let c=choices.find(c=>c.id===s.selected);if(c)current=srdProfile(c,r.mode,s.formType);else output.append(el('p','sb-meta',choices.length+' profils de référence disponibles. Choisissez une créature.'));
   }
   s.profile=current;if(current)output.append(profileCard(current))
  };
  section.addEventListener('change',()=>{let other=section.closest('.sheet')?.querySelector('.codex-select-label select');if(other&&[...other.options].some(o=>o.value===String(s.slot))&&other.value!==String(s.slot)){other.value=String(s.slot);other.dispatchEvent(new Event('change'))}});redraw();return section
 }
 function exportProfile(x){let p=state.get(x.id)?.profile;if(!p){let d=ARKANUM_SUMMONS[x.id];if(d)p=dynamicProfile(d,d.variants[0],d.base,null,null);else {let arr=inlineProfiles(x);if(arr.length===1)p=arr[0];else if(rules[x.id]?.ids?.length===1){let raw=byId.get(rules[x.id].ids[0]);if(raw)p=srdProfile(raw,rules[x.id].mode,'Fée')}}}
  if(!p)return [];let out=[{kind:'heading',text:'Profil · '+p.name},{kind:'meta',text:p.meta||''},{kind:'meta',text:'CA '+p.ac+' · PV '+p.hp+' · FP '+p.fp+' · Vitesse '+p.speed},{kind:'table',columns:names,rows:[(p.stats||[]).map((v)=>v==null?'—':v+' ('+mod(v)+')')]}];if(p.note)out.push({kind:'body',text:p.note});for(let [k,v] of p.properties||[])if(v)out.push({kind:'meta',text:k+' : '+v});for(let b of p.blocks||[])out.push({kind:'body',text:b.section+' — '+[b.name,b.desc].filter(Boolean).join(' : ')});out.push({kind:'meta',text:p.source+(p.fallback?' · Texte original en anglais':'')});return out
 }
 return {view,exportProfile,inlineProfiles,available,rules,dynamicProfile,byId}
})();
const statDetailOriginal=detail;
detail=function(x){statDetailOriginal(x);if(!x||x.type!=='Sort')return;try{let panel=ArkanumStats.view(x);if(panel){let sheet=$('sheet');if(ARKANUM_SUMMONS[x.id]){let old=sheet.querySelector('.codex-progression');if(old)old.remove()}else{let old=sheet.querySelector('.codex-select-label select');old?.addEventListener('change',()=>{let other=panel.querySelector('select[aria-label=Emplacement]');if(other&&other.value!==old.value){other.value=old.value;other.dispatchEvent(new Event('change',{bubbles:true}))}})}for(const n of sheet.querySelectorAll('.note'))if(n.textContent.startsWith('À relier au bestiaire'))n.remove();let heading=[...sheet.querySelectorAll(':scope > h3')].find(h=>h.textContent==='Effet du sort');if(heading)heading.before(panel);else sheet.insertBefore(panel,sheet.querySelector('footer'))}}catch(e){console.warn('Profil de créature indisponible',x.id,e)}};
const statExportOriginal=exportUnits;
exportUnits=function(x,notes){return statExportOriginal(x,notes).concat(ArkanumStats.exportProfile(x))};
