
/* Edition 0.6. Canvas layout in logical units; JPEG, stored ZIP, raster PDF. */
const exportFormats={'mobile':[1080,1920],'tablet':[1536,2048],'a4':[2480,3508]};
let editionRequest=null,editionPages=[],editionIndex=0,editionBusy=false,editionGeneration=0;
const editionDialog=$('edition-dialog');
const encoder=new TextEncoder();
const exportText=x=>x==null?'':typeof x==='object'?JSON.stringify(x):String(x);
const exportSlug=s=>String(s||'Arkanum').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-zA-Z0-9_-]+/g,'-').slice(0,90)||'Arkanum';
function exportUnits(x,notes=''){
 const u=[],add=(text,kind='body')=>{if(exportText(text).trim())u.push({kind,text:exportText(text)})};
 if(x.type==='Sort')for(const [k,v] of [['Incantation',x.incantation],['Portée',x.portee],['Durée',x.duree],['Composantes',x.composantes]])add(k+' : '+(v||'Non renseigné'),'meta');
 add([x.rituel?'Rituel':'',x.concentration?'Concentration':'',...(x.traditions||[])].filter(Boolean).join(' · '),'meta');
 if(x.classes?.length)add('Classes : '+x.classes.join(', '),'meta');
 if(x.source==='D&D')add('Associations de classes à vérifier.','meta');
 for(const [k,v] of [['Signification',x.sens],['Accès',x.acces],['Règles particulières',x.regle],['Restrictions',x.restriction]])if(v){add(k,'heading');add(v)}
 for(const b of x.blocs||[]){
  if(b.titre||['bénéfice','maîtrise','pouvoir','statblock'].includes(b.type))add((b.titre||b.type)+(b.niveau_min?' · niveau '+b.niveau_min:''),'heading');
  if(b.type==='tableau'){u.push({kind:'table',columns:b.colonnes||[],rows:b.lignes||[]});if(b.texte)add(b.texte);continue}
  if(b.valeurs)for(const [k,v] of Object.entries(b.valeurs))add(k+' : '+exportText(v),'meta');
  if(b.texte)add(b.texte);
 }
 for(const [title,values] of [['Emplacement supérieur',x.progression],['Progression du personnage',x.progression_personnage]])if(values){add(title,'heading');u.push({kind:'table',columns:['Niveau','Effet'],rows:Object.entries(values)})}
 if(x.profils_attendus?.length)add('Profils à compléter : '+x.profils_attendus.join(', '),'meta');
 if(x.controle?.length)add(x.controle.join(' · '),'meta');
 if(x.homonymes?.length)add('Homonymes : '+x.homonymes.join(', '),'meta');
 if(notes){add('Notes personnelles','heading');add(notes)}
 return u;
}
function wrapExport(ctx,value,width){
 const lines=[];for(const paragraph of exportText(value).split(/\r?\n/)){
 let line='';for(const word of paragraph.split(/\s+/).filter(Boolean)){
 if(line&&ctx.measureText(line+' '+word).width>width){lines.push(line);line=''}
 if(ctx.measureText(word).width>width){for(const char of Array.from(word)){if(line&&ctx.measureText(line+char).width>width){lines.push(line);line=''}line+=char}}
 else line+=(line?' ':'')+word;
 }lines.push(line);
 }return lines;
}
const editionStyles={
 arcane:{margin:38,body:20,head:23,meta:16,leading:1.36,space:9},
 compact:{margin:30,body:18,head:20,meta:15,leading:1.26,space:6},
 print:{margin:38,body:20,head:23,meta:16,leading:1.36,space:9}
};
const editionRank=x=>x.type==='Sort'?(Number.isInteger(x.niveau)&&x.niveau>=0&&x.niveau<=9?(x.niveau===0?'NIVEAU 0 · SORT MINEUR':'NIVEAU '+x.niveau):'NIVEAU NON RENSEIGNÉ'):String(x.type||'Pouvoir').toUpperCase();
const editionReference=x=>[x.nom_en,x.source,x.id].filter(Boolean).join(' • ');
const editionMeta=x=>({glyph:x.src,accent:accent(x),art:recordArt(x),rank:editionRank(x),school:x.ecole||'',reference:editionReference(x),rankGlyph:ArkanumGlyphs.record(x),schoolGlyph:ArkanumGlyphs.category(x.ecole),traditionGlyphs:(x.traditions||[]).map(t=>({name:t,src:ArkanumGlyphs.category(t)}))});
const editionFont=(size,bold=false,serif=false)=>(bold?'bold ':'')+size+'px '+(serif?'"Arkanum Cormorant", Georgia, serif':'Arial, sans-serif');
function pageLayout(title,units,format,style='arcane',extra={}){
 const [w,h]=exportFormats[format],W=760,H=Math.round(760*h/w),st=editionStyles[style],M=st.margin,R=W-2*M;
 const ctx=document.createElement('canvas').getContext('2d'),pages=[];let p,y,top;
 const font=(size,bold=false,serif=false)=>ctx.font=editionFont(size,bold,serif);
 const footerSize=12; font(footerSize,true);const footerX=M+ctx.measureText('ARKANUM').width+17;
 font(footerSize);const footerLines=extra.reference?wrapExport(ctx,extra.reference,W-M-footerX-76):[];
 const footerTop=H-36-Math.max(0,footerLines.length-1)*15,B=footerTop-11;
 if(footerLines.length*15>H*.2)throw Error('Référence trop longue : raccourcis le nom original ou la source de la fiche.');
 function page(){
  const first=!pages.length, glyphSize=extra.glyph?(first?68:54):0, titleX=M+(glyphSize?glyphSize+19:0), titleWidth=W-M-titleX;
  font(first?31:21,true,true);let size=first?31:21,lines=wrapExport(ctx,title,titleWidth);
  if(first&&lines.length*size*1.12>H*.28){size=24;font(size,true,true);lines=wrapExport(ctx,title,titleWidth)}
  if(lines.length*size*1.12>H*.42)throw Error('Titre trop long : raccourcis le nom de la fiche.');
  const glyphY=first?37:30, titleY=first?37:30, rankY=titleY+lines.length*size*1.12+6, rankSize=first?15:13;
  const rankIcon=extra.rankGlyph?29:0,schoolIcon=extra.schoolGlyph?26:0;
  font(rankSize,true); let rankLines=extra.rank?wrapExport(ctx,extra.rank,titleWidth-18-rankIcon):[],rankW=rankLines.length?Math.max(...rankLines.map(t=>ctx.measureText(t).width))+18+rankIcon:0,rankH=rankLines.length?Math.max(rankLines.length*(rankSize+3)+10,rankIcon):0;
  font(rankSize);const inlineSchool=!!extra.school&&rankW+12+schoolIcon+ctx.measureText(extra.school).width<=titleWidth;
  const schoolLines=extra.school?(inlineSchool?[extra.school]:wrapExport(ctx,extra.school,titleWidth-schoolIcon)):[];
  const schoolY=inlineSchool?rankY+5:rankY+rankH+4;
  let rankEnd=Math.max(rankY+rankH,schoolLines.length?schoolY+Math.max(schoolIcon,schoolLines.length*(rankSize+3)):0);
  const traditionPositions=[];font(13);let tx=titleX,ty=rankEnd+5;
  for(const tr of extra.traditionGlyphs||[]){const iw=tr.src?23:0,w=Math.min(titleWidth,ctx.measureText(tr.name).width+iw+12);if(tx+w>W-M&&tx>titleX){tx=titleX;ty+=25}traditionPositions.push({...tr,x:tx,y:ty,iw});tx+=w}
  if(traditionPositions.length)rankEnd=ty+25;
  const headerEnd=Math.max(extra.rank?rankEnd+13:titleY+lines.length*size*1.12+12,glyphSize?glyphY+glyphSize+15:0);
  top=headerEnd+13;y=top;
  p={title,W,H,M,commands:[],first,titleX,glyphSize,glyphY,titleY,titleLines:lines,titleSize:size,headerEnd,rankY,rankSize,rankLines,rankW,rankH,rankIcon,schoolIcon,schoolLines,schoolY,inlineSchool,traditionPositions,footerLines,footerX,footerTop,footerSize,style,...extra};pages.push(p)
 }
 function ensure(n){if(y+n>B&&y>top)page()}
 function textLines(lines,size,kind,lh=size*st.leading,x=M,maxW=R){for(let line of lines){ensure(lh);p.commands.push({type:'text',x,y,text:line,size,kind,maxW});y+=lh}}
 function table(u){
 let columns=(u.columns||[]).map(exportText),rows=u.rows||[];const count=Math.max(1,columns.length,...rows.map(r=>Array.isArray(r)?r.length:1));while(columns.length<count)columns.push('');let cw=R/count;
 const fs=style==='compact'?15:16,lh=Math.ceil(fs*(style==='compact'?1.22:1.32)),pad=style==='compact'?4:7;
 function labeled(){for(let [i,row] of rows.entries()){row=Array.isArray(row)?row:[row];ensure(66);font(18,true);textLines(wrapExport(ctx,'Entrée '+(i+1),R),18,'heading');for(let j=0;j<count;j++){font(fs);textLines(wrapExport(ctx,(columns[j]?columns[j]+' : ':'')+exportText(row[j]),R),fs,'body')}y+=8}}
 if(cw<67){labeled();return}
 function cells(row,bold){font(fs,bold);return Array.from({length:count},(_,i)=>wrapExport(ctx,row[i]??'',cw-pad*2))}
 let head=cells(columns,true),headN=Math.max(...head.map(a=>a.length)),headH=headN*lh+pad*2;
 if(headH>(B-top)/3){labeled();return}
 function rowPart(ls,start,n,header){const height=n*lh+pad*2;p.commands.push({type:'rect',x:M,y,w:R,h:height,header,columns:count});for(let j=0;j<count;j++)for(let k=0;k<n;k++){let t=ls[j][start+k];if(t!==undefined)p.commands.push({type:'text',x:M+j*cw+pad,y:y+pad+k*lh,text:t,size:fs,kind:header?'tablehead':'body',maxW:cw-pad*2})}y+=height}
 ensure(headH+lh+pad*2);rowPart(head,0,headN,true);
 for(const row of rows){let ls=cells(Array.isArray(row)?row:[row],false),n=Math.max(...ls.map(a=>a.length)),off=0;
 if(n*lh+pad*2<=B-top-headH && y+n*lh+pad*2>B){page();rowPart(head,0,headN,true)}
 while(off<n){let fit=Math.floor((B-y-pad*2)/lh);if(fit<1){page();rowPart(head,0,headN,true);fit=Math.floor((B-y-pad*2)/lh)}let take=Math.min(n-off,fit);if(take<1)throw Error('Tableau impossible à paginer.');rowPart(ls,off,take,false);off+=take;if(off<n){page();rowPart(head,0,headN,true)}}
 }y+=st.space;
 }
 function facts(u){
 const fs=st.meta,labelSize=13,pad=style==='compact'?7:10,gap=style==='compact'?6:8,cw=(R-gap)/2;let items=u.items;
 for(let i=0;i<items.length;i+=2){
  let group=items.slice(i,i+2).map(([label,value])=>{font(fs);return {label,lines:wrapExport(ctx,value,cw-pad*2)}});
  let h=labelSize+8+Math.max(...group.map(a=>a.lines.length))*Math.ceil(fs*1.25)+pad*2;
  if(h>B-top){for(let cell of group){font(fs);textLines(wrapExport(ctx,cell.label+' : '+cell.lines.join(' '),R),fs,'meta')}continue}
  ensure(h);group.forEach((g,j)=>{let x=M+j*(cw+gap);p.commands.push({type:'fact',x,y,w:cw,h});p.commands.push({type:'text',x:x+pad,y:y+pad,text:g.label.toUpperCase(),size:labelSize,kind:'label',maxW:cw-pad*2});g.lines.forEach((t,k)=>p.commands.push({type:'text',x:x+pad,y:y+pad+labelSize+8+k*Math.ceil(fs*1.25),text:t,size:fs,kind:'body',maxW:cw-pad*2}))});y+=h+gap;
 }
 }
 page();
 for(const u of units){if(u.kind==='table'){table(u);continue}if(u.kind==='facts'){facts(u);continue}
 let size=u.kind==='heading'?st.head:u.kind==='meta'?st.meta:st.body,lh=Math.ceil(size*st.leading);font(size,u.kind==='heading',u.kind==='heading');let lines=wrapExport(ctx,u.text,R);
 if(u.kind==='heading')ensure(Math.min(lines.length*lh+st.body*st.leading*2+st.space,B-top));textLines(lines,size,u.kind,lh);y+=u.kind==='meta'?4:st.space
 }
 return pages;
}
const editionGlyphCache=new Map();
async function editionGlyph(src){if(!/^assets\/glyphs\/[a-z0-9-]+\.webp$/.test(src||''))return null;if(!editionGlyphCache.has(src)){editionGlyphCache.set(src,(async()=>{const im=new Image();im.src=src;try{await im.decode();return im}catch{return null}})())}return editionGlyphCache.get(src)}
async function drawEditionGlyph(ctx,src,x,y,n){const im=await editionGlyph(src);if(!im)return;ctx.save();ctx.shadowColor=typeof ArcaneGlow!=='undefined'?ArcaneGlow.color(im):'#e2c89b';ctx.shadowBlur=6;ctx.drawImage(im,x,y,n,n);ctx.restore()}
async function editionImage(src){if(!safeImage({src}))return null;let im=new Image();im.src=src;try{await im.decode();return im}catch{return null}}
const editionArtCache=new Map();
async function editionAbstract(p,request){
 if(p.cover&&safeImage({src:request.cover}))return editionImage(request.cover);
 if(!p.cover&&safeImage({src:request.background}))return editionImage(request.background);
 let label=(!request.book||request.theme==='Arkanum'?p.art:null)||({Arkanum:'repertoire',Académique:'repertoire',Glacial:'Magie hivernale',Infernal:'Magie du sang',Céleste:'Magie angélique',Draconique:'Magie draconique',Sylvestre:'Transmutation',Nécromantique:'Nécromancie',Astral:'Divination',Abyssal:'Magie du vide',Runique:'Magie runique',Hiéroglyphique:'Magie hiéroglyphique'}[request.theme]||'repertoire');
 let key=artKeys.has(norm(label))?norm(label):'repertoire',url='assets/interface/'+key+'.webp';
 if(!editionArtCache.has(url)){if(editionArtCache.size>=3)editionArtCache.delete(editionArtCache.keys().next().value);editionArtCache.set(url,(async()=>{let im=new Image();im.src=url;try{await im.decode();return im}catch{return null}})())}
 return editionArtCache.get(url);
}
function editionCrop(ctx,im,x,y,w,h){if(!im)return;ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();let scale=Math.max(w/im.width,h/im.height);ctx.drawImage(im,x+(w-im.width*scale)/2,y+(h-im.height*scale)/2,im.width*scale,im.height*scale);ctx.restore()}
async function renderEditionPage(p,i,total,request,format,quality,preview=false){
 const [fw,fh]=exportFormats[format],scale=preview?Math.min(1,1050/Math.max(fw,fh)):1,w=Math.round(fw*scale),h=Math.round(fh*scale),c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d');ctx.scale(w/p.W,h/p.H);let W=p.W,H=p.H,M=p.M||38;
 const theme=bookThemes[request.theme]||bookThemes.Arkanum,style=p.style||'arcane',light=style==='print',arcane=style==='arcane',ink=light?'#17232b':p.accent||theme[2],body=light?'#20252a':'#f1f1ef',meta=light?'#4c545b':'#c3cdd0',paper=light?'#ffffff':arcane?'#10191e':'#171e22';
 ctx.textBaseline='top';ctx.fillStyle=paper;ctx.fillRect(0,0,W,H);
 const bg=arcane?await editionAbstract(p,request):null;
 if(p.cover){
  if(bg){editionCrop(ctx,bg,0,0,W,H);ctx.fillStyle='rgba(5,12,17,.53)';ctx.fillRect(0,0,W,H)}
  ctx.fillStyle=ink;ctx.fillRect(M,H*.23,5,H*.47);
  ctx.font=editionFont(15,true);ctx.fillText('ARKANUM  /  GRIMOIRE',M+25,H*.25);
  let size=50,lines;do{ctx.font=editionFont(size,true,true);lines=wrapExport(ctx,p.title,W-2*M-40);if(lines.length*size*1.18<H*.40||size<=22)break;size--}while(true);
  if(lines.length*size*1.18>H*.45)throw Error('Titre du grimoire trop long.');
  ctx.fillStyle=body;lines.forEach((s,j)=>ctx.fillText(s,M+25,H*.32+j*size*1.18));
  ctx.fillStyle=meta;ctx.font=editionFont(19);ctx.fillText(request.items.length+' '+(request.items.length===1?'entrée':'entrées'),M+25,H*.77);
 }else{
  if(bg&&safeImage({src:request.background})){editionCrop(ctx,bg,0,0,W,H);ctx.fillStyle='rgba(12,21,26,.92)';ctx.fillRect(0,0,W,H)}
  if(bg){let header=Math.min(p.headerEnd+4,H*.45);editionCrop(ctx,bg,0,0,W,header);let grad=ctx.createLinearGradient(0,0,W,0);grad.addColorStop(0,'rgba(9,16,21,.94)');grad.addColorStop(.7,'rgba(9,16,21,.74)');grad.addColorStop(1,'rgba(9,16,21,.30)');ctx.fillStyle=grad;ctx.fillRect(0,0,W,header)}
  ctx.fillStyle=ink;ctx.fillRect(M,p.headerEnd+2,W-2*M,2);
  ctx.font=editionFont(12,true);ctx.fillStyle=meta;ctx.fillText(p.first?'ARKANUM  /  '+'ARCHIVES ARCANIQUES':'ARKANUM  /  SUITE',M,p.first?21:13);
  ctx.fillStyle=body;ctx.font=editionFont(p.titleSize,true,true);p.titleLines.forEach((t,j)=>ctx.fillText(t,p.titleX||M,p.titleY+j*p.titleSize*1.12));
  if(p.rankLines?.length){
   ctx.fillStyle=light?'#e7ebed':'#26343a';ctx.fillRect(p.titleX,p.rankY,p.rankW,p.rankH);
   ctx.strokeStyle=ink;ctx.lineWidth=1;ctx.strokeRect(p.titleX,p.rankY,p.rankW,p.rankH);
   ctx.fillStyle=light?'#17232b':'#f1f1ef';ctx.font=editionFont(p.rankSize,true);p.rankLines.forEach((t,j)=>ctx.fillText(t,p.titleX+9+p.rankIcon,p.rankY+5+j*(p.rankSize+3)));
   ctx.fillStyle=meta;ctx.font=editionFont(p.rankSize);p.schoolLines.forEach((t,j)=>ctx.fillText(t,(p.inlineSchool?p.titleX+p.rankW+12:p.titleX)+p.schoolIcon,p.schoolY+j*(p.rankSize+3)));
  }
  if(p.rankGlyph)await drawEditionGlyph(ctx,p.rankGlyph,p.titleX+3,p.rankY+1,27);
  if(p.schoolGlyph&&p.schoolLines.length)await drawEditionGlyph(ctx,p.schoolGlyph,p.inlineSchool?p.titleX+p.rankW+12:p.titleX,p.schoolY-5,24);
  for(const tr of p.traditionPositions||[]){if(tr.src)await drawEditionGlyph(ctx,tr.src,tr.x,tr.y,22);ctx.fillStyle=meta;ctx.font=editionFont(13);ctx.fillText(tr.name,tr.x+tr.iw,tr.y+4)}
  if(p.glyph){const glyph=await editionImage(p.glyph);if(glyph){
   const g=p.glyphSize||68,x=M,y=p.glyphY||31,cx=x+g/2,cy=y+g/2,glow=typeof ArcaneGlow!=='undefined'?ArcaneGlow.color(glyph):'#e6e5dc';
   ctx.save();
   if(light){ctx.fillStyle='#18252c';ctx.beginPath();ctx.arc(cx,cy,g*.55,0,Math.PI*2);ctx.fill()}
   const aura=ctx.createRadialGradient(cx,cy,g*.12,cx,cy,g*.70);aura.addColorStop(0,glow);aura.addColorStop(1,'transparent');ctx.globalAlpha=.30;ctx.fillStyle=aura;ctx.fillRect(cx-g*.70,cy-g*.70,g*1.40,g*1.40);ctx.globalAlpha=1;
   ctx.shadowColor=glow;ctx.shadowBlur=g*.24;ctx.drawImage(glyph,x,y,g,g);ctx.shadowBlur=g*.10;ctx.drawImage(glyph,x,y,g,g);ctx.shadowBlur=0;ctx.drawImage(glyph,x,y,g,g);ctx.restore();
  }}
  for(const d of p.commands){
   if(d.type==='rect'||d.type==='fact'){ctx.fillStyle=light?(d.header?'#e7ebed':d.type==='fact'?'#f2f4f4':'#fafafa'):(d.header?'#304047':d.type==='fact'?'#202e34':'#1a252b');ctx.fillRect(d.x,d.y,d.w,d.h);ctx.strokeStyle=light?'#c6cdd0':'#3e5057';ctx.lineWidth=.8;ctx.strokeRect(d.x,d.y,d.w,d.h);if(d.columns)for(let k=1;k<d.columns;k++){ctx.beginPath();ctx.moveTo(d.x+d.w*k/d.columns,d.y);ctx.lineTo(d.x+d.w*k/d.columns,d.y+d.h);ctx.stroke()}continue}
   ctx.font=editionFont(d.size,['heading','tablehead','label'].includes(d.kind),d.kind==='heading');ctx.fillStyle=d.kind==='heading'||d.kind==='label'?ink:d.kind==='meta'?meta:body;if(!light&&d.kind==='body'){let pos=0,xx=d.x;for(const m of d.text.matchAll(/\b\d+\s*d\s*\d+(?:\s*[+−-]\s*\d+)?\b/gi)){let prefix=d.text.slice(pos,m.index);ctx.fillStyle=body;ctx.fillText(prefix,xx,d.y);xx+=ctx.measureText(prefix).width;ctx.fillStyle=ink;ctx.fillText(m[0],xx,d.y);xx+=ctx.measureText(m[0]).width;pos=m.index+m[0].length}ctx.fillStyle=body;ctx.fillText(d.text.slice(pos),xx,d.y)}else ctx.fillText(d.text,d.x,d.y);
  }
  ctx.strokeStyle=light?'#c6cdd0':'#33444d';ctx.beginPath();ctx.moveTo(M,p.footerTop);ctx.lineTo(W-M,p.footerTop);ctx.stroke();
  const fy=p.footerTop+9;ctx.font=editionFont(12,true);ctx.fillStyle=meta;ctx.fillText('ARKANUM',M,fy);
  if(p.footerLines?.length){ctx.font=editionFont(p.footerSize);p.footerLines.forEach((t,j)=>ctx.fillText(t,p.footerX,fy+j*15));}
  ctx.font=editionFont(12,true);ctx.textAlign='right';ctx.fillText((i+1)+' / '+total,W-M,fy);
 }
 try{return await new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(Error('JPEG indisponible')),'image/jpeg',quality))}finally{c.width=c.height=1}
}
function editionUnits(x,notes){
 let units=exportUnits(x,notes);
 if(x.type==='Sort'){
  const facts=[['Incantation',x.incantation],['Portée',x.portee],['Durée',x.duree],['Composantes',x.composantes]].map(([k,v])=>[k,v||'Non renseigné']);
  units=units.filter(u=>!(u.kind==='meta'&&facts.some(([k])=>u.text.startsWith(k+' : '))));
  units.unshift({kind:'facts',items:facts});
  if(typeof CodexSpell!=='undefined'){
   const info=CodexSpell.extract(x),rep=[];
   if(info.damage.length)rep.push('Dégâts : '+[...new Set(info.damage.map(d=>d.value+' · '+d.kind))].join(' / '));
   if(info.saves.length)rep.push('Sauvegarde : '+info.saves.map(d=>d.value).join(' / '));
   if(info.attacks.length)rep.push(...info.attacks.map(a=>a.value));
   if(info.material?.costs.length)rep.push('Coût : '+info.material.costs.join(' / '));
   if(info.material?.consumption)rep.push(info.material.consumption);
   if(rep.length)units.splice(1,0,{kind:'heading',text:'Repères de jeu'},{kind:'meta',text:rep.join('  •  ')});
   const prog=CodexSpell.evolution(x,info);if(prog&&['calculated','calculated-delta','cantrip'].includes(prog.kind))units.push({kind:'heading',text:'Progression calculée'},{kind:'table',columns:[prog.label,'Effet'],rows:prog.rows.map(r=>[r.level,r.value])});
  }
 }
 return units;
}
function buildEdition(request,format,style='arcane'){
 let pages=[];const add=(title,units,extra={})=>pageLayout(title,units,format,style,extra);
 if(request.book){let [w,h]=exportFormats[format];pages.push({title:request.title,W:760,H:Math.round(760*h/w),commands:[],cover:true,style});if(request.description)pages.push(...add('Présentation',[{kind:'body',text:request.description}]))}
 const spellPages=request.items.map(item=>add(item.record.nom,[...(item.chapter?[{kind:'meta',text:item.chapter}]:[]),...editionUnits(item.record,item.notes)],editionMeta(item.record)));
 if(request.book){let tocCount=1,toc;for(let pass=0;pass<6;pass++){let offset=pages.length+tocCount+1;let rows=request.items.map((x,j)=>{let row=[(x.chapter?x.chapter+' — ':'')+x.record.nom,String(offset)];offset+=spellPages[j].length;return row});toc=add('Sommaire',[{kind:'table',columns:['Sort / chapitre','Page'],rows}]);if(toc.length===tocCount)break;tocCount=toc.length}pages.push(...toc)}
 for(const group of spellPages)pages.push(...group);
 return pages;
}
function editionStatus(s){$('edition-status').textContent=s}
let editionPreviewUrl='';
const editionVisited=new Set();
function clearEditionDownload(){if(preparedDownload)URL.revokeObjectURL(preparedDownload);preparedDownload=null;$('edition-download').hidden=true}
function editionNav(){
 $('edition-counter').textContent=(editionIndex+1)+' / '+editionPages.length;
 $('edition-page').value=String(editionIndex+1);$('edition-prev').disabled=editionBusy||editionIndex===0;$('edition-next').disabled=editionBusy||editionIndex===editionPages.length-1;
 $('edition-reviewed').textContent=editionVisited.size+' / '+editionPages.length+' pages consultées';
}
async function showEditionPage(){
 const p=editionPages[editionIndex];if(!p)return;const gen=++editionGeneration,index=editionIndex;editionNav();$('edition-preview').style.opacity='.35';editionStatus('Rendu de l’aperçu…');try{let b=await renderEditionPage(p,index,editionPages.length,editionRequest,$('edition-format').value,Number($('edition-quality').value),true);if(gen!==editionGeneration)return;if(editionPreviewUrl)URL.revokeObjectURL(editionPreviewUrl);editionPreviewUrl=URL.createObjectURL(b);$('edition-preview').src=editionPreviewUrl;$('edition-preview').style.opacity='1';editionVisited.add(index);editionNav();editionStatus(p.title+' · '+editionPages.length+' page(s) au total.')}catch(e){if(gen===editionGeneration)editionStatus(e.message)}
}
async function planEdition(){if(!editionRequest||editionBusy)return;const generation=++editionGeneration;editionPages=[];clearEditionDownload();editionStatus("Préparation de la typographie…");try{if(document.fonts)await document.fonts.load('700 31px "Arkanum Cormorant"');}catch{}if(generation!==editionGeneration||!editionRequest)return;try{editionVisited.clear();editionPages=buildEdition(editionRequest,$('edition-format').value,$('edition-style').value);editionIndex=0;$('edition-page').innerHTML=editionPages.map((p,i)=>'<option value="'+(i+1)+'">'+(i+1)+' · '+esc(p.title)+(p.first===false?' (suite)':'')+'</option>').join('');$('edition-from').value=1;$('edition-to').value=editionPages.length;$('edition-from').max=$('edition-to').max=editionPages.length;showEditionPage()}catch(e){editionPages=[];editionStatus(e.message)}}
function openEdition(request){if(!request.items.length){message('Aucun sort à exporter.');return}editionRequest=request;$('edition-title').textContent=request.title;editionDialog.showModal();planEdition()}
const crcTable=Uint32Array.from({length:256},(_,i)=>{let c=i;for(let j=0;j<8;j++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c>>>0});
function crc32(bytes){let c=0xffffffff;for(let b of bytes)c=crcTable[(c^b)&255]^(c>>>8);return(c^0xffffffff)>>>0}
function zipStored(files){
 let chunks=[],directory=[],offset=0,centralSize=0;
 for(const f of files){let name=encoder.encode(f.name),n=f.blob.size,crc=f.crc,l=new Uint8Array(30+name.length),v=new DataView(l.buffer);v.setUint32(0,0x04034b50,true);v.setUint16(4,20,true);v.setUint16(6,0x800,true);v.setUint32(14,crc,true);v.setUint32(18,n,true);v.setUint32(22,n,true);v.setUint16(26,name.length,true);l.set(name,30);chunks.push(l,f.blob);
 let d=new Uint8Array(46+name.length),a=new DataView(d.buffer);a.setUint32(0,0x02014b50,true);a.setUint16(4,20,true);a.setUint16(6,20,true);a.setUint16(8,0x800,true);a.setUint32(16,crc,true);a.setUint32(20,n,true);a.setUint32(24,n,true);a.setUint16(28,name.length,true);a.setUint32(42,offset,true);d.set(name,46);directory.push(d);centralSize+=d.length;offset+=l.length+n}
 let e=new Uint8Array(22),v=new DataView(e.buffer);v.setUint32(0,0x06054b50,true);v.setUint16(8,files.length,true);v.setUint16(10,files.length,true);v.setUint32(12,centralSize,true);v.setUint32(16,offset,true);return new Blob([...chunks,...directory,e],{type:'application/zip'});
}
function rasterPdf(files,w,h){
 let chunks=[],offset=0,refs=[0];const put=b=>{if(typeof b==='string')b=encoder.encode(b);chunks.push(b);offset+=(b.size??b.length)};const obj=(i,body)=>{refs[i]=offset;put(i+' 0 obj\n');for(let b of body)put(b);put('\nendobj\n')};put('%PDF-1.4\n');let pw=595,ph=pw*h/w;obj(1,['<< /Type /Catalog /Pages 2 0 R >>']);obj(2,['<< /Type /Pages /Count '+files.length+' /Kids ['+files.map((_,i)=>(3+i*3)+' 0 R').join(' ')+'] >>']);
 files.forEach((f,i)=>{let n=3+i*3,stream='q '+pw+' 0 0 '+ph+' 0 0 cm /Im0 Do Q\n';obj(n,['<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+pw+' '+ph+'] /Resources << /XObject << /Im0 '+(n+1)+' 0 R >> >> /Contents '+(n+2)+' 0 R >>']);obj(n+1,['<< /Type /XObject /Subtype /Image /Width '+w+' /Height '+h+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+f.blob.size+' >>\nstream\n',f.blob,'\nendstream']);obj(n+2,['<< /Length '+encoder.encode(stream).length+' >>\nstream\n',stream,'endstream'])});
 let xref=offset;put('xref\n0 '+refs.length+'\n0000000000 65535 f \n');for(let i=1;i<refs.length;i++)put(String(refs[i]).padStart(10,'0')+' 00000 n \n');put('trailer\n<< /Size '+refs.length+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n');return new Blob(chunks,{type:'application/pdf'});
}
let preparedDownload=null,editionCancelled=false;
const editionControls=['edition-jpeg','edition-zip','edition-pdf','edition-close','edition-format','edition-quality','edition-style','edition-prev','edition-next','edition-page','edition-from','edition-to'];
async function generateEdition(mode){
 if(editionBusy||!editionPages.length)return;const from=Number($('edition-from').value),to=Number($('edition-to').value);
 if(mode!=='jpeg'&&(!Number.isInteger(from)||!Number.isInteger(to)||from<1||to>editionPages.length||from>to)){editionStatus('Intervalle de pages invalide.');return}
 clearEditionDownload();editionGeneration++;editionBusy=true;editionCancelled=false;const format=$('edition-format').value,quality=Number($('edition-quality').value),pages=editionPages,req=editionRequest;let files=[],bytes=0;
 for(const id of editionControls)$(id).disabled=true;$('edition-cancel').hidden=false;
 try{const indices=mode==='jpeg'?[editionIndex]:Array.from({length:to-from+1},(_,i)=>from-1+i);if(indices.length>500)throw Error('Maximum 500 pages par volume. Choisis un intervalle plus court.');
 for(let i of indices){if(editionCancelled)throw Error('Export annulé.');editionStatus('Génération '+(files.length+1)+' / '+indices.length+'…');let blob=await renderEditionPage(pages[i],i,pages.length,req,format,quality);if(editionCancelled)throw Error('Export annulé.');bytes+=blob.size;if(bytes>90*1024*1024)throw Error('Volume supérieur à 90 Mo : choisis un intervalle plus court ou une qualité légère.');let crc=mode==='zip'?crc32(new Uint8Array(await blob.arrayBuffer())):0;files.push({name:String(i+1).padStart(4,'0')+'-'+exportSlug(pages[i].title)+'.jpg',blob,crc});await new Promise(r=>setTimeout(r,0))}
 if(editionCancelled)throw Error('Export annulé.');
 let blob=mode==='jpeg'?files[0].blob:mode==='zip'?zipStored(files):rasterPdf(files,...exportFormats[format]);
 preparedDownload=URL.createObjectURL(blob);let a=$('edition-download');a.href=preparedDownload;let suffix=mode==='jpeg'?'-'+(editionIndex+1)+'.jpg':(from===1&&to===pages.length?'':'-'+from+'-'+to)+'.'+mode;a.download=exportSlug(req.title)+'-'+$('edition-style').value+suffix;a.hidden=false;editionStatus('Fichier prêt : '+(blob.size/1048576).toFixed(1)+' Mo. Utilise Télécharger.');
 }catch(e){editionStatus(e.message)}finally{files=[];editionBusy=false;$('edition-preview').style.opacity='1';for(const id of editionControls)$(id).disabled=false;$('edition-cancel').hidden=true;editionNav()}
}
$('edition-format').onchange=planEdition;$('edition-style').onchange=planEdition;$('edition-quality').onchange=()=>{clearEditionDownload();editionVisited.clear();showEditionPage()};$('edition-prev').onclick=()=>{if(!editionBusy&&editionIndex>0){editionIndex--;showEditionPage()}};$('edition-next').onclick=()=>{if(!editionBusy&&editionIndex<editionPages.length-1){editionIndex++;showEditionPage()}};$('edition-page').onchange=()=>{editionIndex=Number($('edition-page').value)-1;showEditionPage()};$('edition-cancel').onclick=()=>{editionCancelled=true;editionStatus('Annulation…')};
$('edition-jpeg').onclick=()=>generateEdition('jpeg');$('edition-zip').onclick=()=>generateEdition('zip');$('edition-pdf').onclick=()=>generateEdition('pdf');$('edition-close').onclick=()=>{if(!editionBusy)editionDialog.close()};editionDialog.oncancel=e=>{if(editionBusy)e.preventDefault()};editionDialog.onclose=()=>{editionGeneration++;if(editionPreviewUrl)URL.revokeObjectURL(editionPreviewUrl);editionPreviewUrl='';clearEditionDownload();$('edition-preview').removeAttribute('src');editionPages=[];editionRequest=null};
const editionDetail=detail;
detail=function(x){editionDetail(x);if(!x)return;let bar=document.querySelector('.catalog-tools');if(!bar)return;let b=document.createElement('button');b.textContent='Exporter la fiche';b.onclick=()=>openEdition({title:x.nom,theme:'Arkanum',items:[{record:x}]});bar.append(b)};
const editionSelected=new Set();let editionFilterSnapshot=[],editionPickerLimit=100;
function editionPicker(){
 const query=$('edition-search').value.trim().split(/\s+/).map(norm).filter(Boolean),scope=$('edition-picked-only').checked?data.filter(x=>editionSelected.has(x.id)):$('edition-scope').value==='filtered'?editionFilterSnapshot:data;
 const found=scope.filter(x=>query.every(q=>x.index.includes(q))),list=$('edition-picker-list');list.replaceChildren();
 for(const x of found.slice(0,editionPickerLimit)){const label=document.createElement('label'),check=document.createElement('input'),name=document.createElement('span');check.type='checkbox';check.checked=editionSelected.has(x.id);name.textContent=x.nom+' · '+level(x)+' · '+x.source;label.append(check,name);check.onchange=()=>{check.checked?editionSelected.add(x.id):editionSelected.delete(x.id);editionPickerCount();if($('edition-picked-only').checked)editionPicker()};list.append(label)}
 $('edition-picker-more').hidden=found.length<=editionPickerLimit;$('edition-picker-found').textContent=found.length+' résultats';editionPickerCount();return found;
}
function editionPickerCount(){$('edition-picked-count').textContent=editionSelected.size+' sélectionné(s)';$('edition-picker-open').disabled=!editionSelected.size}
$('edition-results').onclick=()=>{editionFilterSnapshot=results.slice();for(const id of [...editionSelected])if(!data.some(x=>x.id===id))editionSelected.delete(id);editionPickerLimit=100;$('edition-search').value='';$('edition-scope').value='filtered';$('edition-picked-only').checked=false;editionPicker();$('edition-picker-dialog').showModal()};
for(const id of ['edition-search','edition-scope','edition-picked-only'])$(id).oninput=()=>{editionPickerLimit=100;editionPicker()};
$('edition-picker-more').onclick=()=>{editionPickerLimit+=100;editionPicker()};$('edition-select-found').onclick=()=>{for(const x of editionPicker())editionSelected.add(x.id);editionPicker()};$('edition-clear-picked').onclick=()=>{editionSelected.clear();editionPicker()};$('edition-picker-close').onclick=()=>$('edition-picker-dialog').close();
$('edition-picker-open').onclick=()=>{let items=[...editionSelected].map(id=>data.find(x=>x.id===id)).filter(Boolean).map(record=>({record}));$('edition-picker-dialog').close();openEdition({title:'Sélection arcanique',theme:'Arkanum',items})};
$('book-edition').onclick=()=>{collectBook();let items=[],missing=[];for(let c of bookDraft.chapters)for(let e of c.entries){let record=data.find(r=>r.id===e.id);if(record)items.push({record,chapter:c.name,notes:e.notes});else missing.push(e.id)}if(missing.length){bookStatus('Export bloqué : '+missing.length+' fiche(s) absente(s). Réimporte le catalogue.');return}if(!items.length){bookStatus('Ajoute au moins un sort.');return}openEdition({book:true,title:bookDraft.name||'Grimoire',description:bookDraft.description,theme:bookDraft.theme,cover:bookDraft.cover,background:bookDraft.background,items})};

