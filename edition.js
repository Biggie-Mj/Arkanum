
/* Edition 0.6. Canvas layout in logical units; JPEG, stored ZIP, raster PDF. */
const exportFormats={'mobile':[1080,1920],'tablet':[1536,2048],'a4':[2480,3508]};
let editionRequest=null,editionPages=[],editionIndex=0,editionBusy=false,editionGeneration=0;
const editionDialog=$('edition-dialog');
const encoder=new TextEncoder();
const exportText=x=>x==null?'':typeof x==='object'?JSON.stringify(x):String(x);
const exportSlug=s=>String(s||'Arkanum').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-zA-Z0-9_-]+/g,'-').slice(0,90)||'Arkanum';
function exportUnits(x,notes=''){
 const u=[],add=(text,kind='body')=>{if(exportText(text).trim())u.push({kind,text:exportText(text)})};
 add([level(x),x.ecole,x.nom_en,x.source,x.id].filter(Boolean).join(' · '),'meta');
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
 add([x.source,x.page?'p. '+x.page+(x.page_fin&&x.page_fin!==x.page?'–'+x.page_fin:''):'',x.page_grimoire?'Grimoire français p. '+x.page_grimoire:''].filter(Boolean).join(' · '),'meta');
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
function pageLayout(title,units,format){
 const [w,h]=exportFormats[format],W=760,H=Math.round(760*h/w),M=100,B=Math.round(H*.79),R=W-2*M,top=Math.round(H*.23);
 const ctx=document.createElement('canvas').getContext('2d'),pages=[];let p,y;
 const font=(size,bold=false)=>ctx.font=(bold?'bold ':'')+size+'px Georgia, serif';
 function page(){p={title,W,H,commands:[]};pages.push(p);y=top}
 function ensure(n){if(y+n>B)page()}
 function textLines(lines,size,kind,lh=size*1.36,x=M){for(let line of lines){ensure(lh);p.commands.push({type:'text',x,y,text:line,size,kind});y+=lh}}
 function table(u){
 let columns=u.columns.map(exportText);const count=Math.max(1,columns.length,...u.rows.map(r=>Array.isArray(r)?r.length:1));while(columns.length<count)columns.push('');let cw=R/count;
 // For very wide tables, use labeled rows rather than illegibly tiny cells.
 if(cw<70){for(let [i,row] of u.rows.entries()){ensure(64);font(18,true);textLines(wrapExport(ctx,'Entrée '+(i+1),R),18,'heading');for(let j=0;j<count;j++){font(17);textLines(wrapExport(ctx,(columns[j]?columns[j]+' : ':'')+exportText(row[j]),R),17,'body')}y+=10}return}
 const fs=16,lh=22,pad=8;
 function cells(row,bold){font(fs,bold);return Array.from({length:count},(_,i)=>wrapExport(ctx,row[i]??'',cw-pad*2))}
 let head=cells(columns,true),headN=Math.max(...head.map(a=>a.length)),headH=headN*lh+pad*2;
 // Extremely long headers also use the lossless labeled representation.
 if(headH>(B-top)/3){for(let [i,row] of u.rows.entries()){font(18,true);textLines(wrapExport(ctx,'Entrée '+(i+1),R),18,'heading');for(let j=0;j<count;j++){font(17);textLines(wrapExport(ctx,columns[j]+' : '+exportText(row[j]),R),17,'body')}}return}
 function rowPart(ls,start,n,header){const height=n*lh+pad*2;ensure(height);p.commands.push({type:'rect',x:M,y,w:R,h:height,header});for(let j=0;j<count;j++)for(let k=0;k<n;k++){let t=ls[j][start+k];if(t!==undefined)p.commands.push({type:'text',x:M+j*cw+pad,y:y+pad+k*lh,text:t,size:fs,kind:header?'heading':'body'})}y+=height}
 ensure(headH+lh+pad*2);rowPart(head,0,headN,true);
 for(const row of u.rows){let ls=cells(Array.isArray(row)?row:[row],false),n=Math.max(...ls.map(a=>a.length)),off=0;
 if(n*lh+pad*2<=B-top-headH && y+n*lh+pad*2>B){page();rowPart(head,0,headN,true)}
 while(off<n){let fit=Math.floor((B-y-pad*2)/lh);if(fit<1){page();rowPart(head,0,headN,true);fit=Math.floor((B-y-pad*2)/lh)}let take=Math.min(n-off,fit);if(take<1)throw Error('Tableau impossible à paginer.');rowPart(ls,off,take,false);off+=take;if(off<n){page();rowPart(head,0,headN,true)}}
 }y+=14;
 }
 page();
 for(const u of units){if(u.kind==='table'){table(u);continue}let size=u.kind==='heading'?23:u.kind==='meta'?17:20;let lh=Math.ceil(size*1.42);font(size,u.kind==='heading');let lines=wrapExport(ctx,u.text,R);if(u.kind==='heading')ensure(Math.min(lines.length*lh+32,B-top));textLines(lines,size,u.kind,lh);y+=u.kind==='meta'?5:12}
 return pages;
}
async function editionImage(src){if(!safeImage({src}))return null;let im=new Image();im.src=src;try{await im.decode();return im}catch{return null}}
const editionArtCache=new Map();
async function editionThemeImage(theme,kind,custom){
 if(safeImage({src:custom}))return editionImage(custom);
 const url=themeAsset(theme,kind);
 if(!editionArtCache.has(url)){
  if(editionArtCache.size>=4)editionArtCache.delete(editionArtCache.keys().next().value);
  editionArtCache.set(url,(async()=>{let im=new Image();im.src=url;try{await im.decode();return im}catch{editionArtCache.delete(url);return null}})());
 }
 return editionArtCache.get(url);
}
function drawCoverImage(ctx,im,w,h){if(!im)return;let s=Math.max(w/im.width,h/im.height);ctx.drawImage(im,(w-im.width*s)/2,(h-im.height*s)/2,im.width*s,im.height*s)}
async function renderEditionPage(p,i,total,request,format,quality){
 const [w,h]=exportFormats[format],c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d');ctx.scale(w/p.W,h/p.H);let W=p.W,H=p.H;
 const theme=bookThemes[request.theme]||bookThemes.Arkanum;
 let grad=ctx.createLinearGradient(0,0,W,H);grad.addColorStop(0,theme[0]);grad.addColorStop(1,theme[1]);ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);
 const custom=p.cover?request.cover:request.background,bg=await editionThemeImage(request.theme,p.cover?'cover':'background',custom);
 const light=!p.cover&&bg&&!safeImage({src:custom})&&lightThemePage(request.theme),ink=light?'#543b23':theme[2],body=light?'#211d19':'#f1efe6',meta=light?'#40342b':'#d8d5c9';
 ctx.textBaseline='top';
 if(p.cover){
  if(bg)drawCoverImage(ctx,bg,W,H);
  let titleY=H*.25, band=ctx.createLinearGradient(0,H*.13,0,H*.46);band.addColorStop(0,'rgba(0,0,0,0)');band.addColorStop(.38,'rgba(0,0,0,.60)');band.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=band;ctx.fillRect(0,H*.13,W,H*.33);
  ctx.textAlign='center';ctx.shadowColor='#000';ctx.shadowBlur=10;ctx.fillStyle='#ffecc5';ctx.font='16px Georgia';ctx.fillText('A R K A N U M',W/2,titleY-30);
  let size=42,lines=[];do{ctx.font='bold '+size+'px Georgia';lines=wrapExport(ctx,p.title,W*.78);if(lines.length<=3||size<=18)break;size--}while(true);
  if(lines.length>3)lines=lines.slice(0,2).concat('Voir la présentation');
  lines.forEach((s,j)=>ctx.fillText(s,W/2,titleY+j*(size*1.14)));
  ctx.font='17px Georgia';ctx.fillText(request.items.length+(request.items.length===1?' entrée':' entrées'),W/2,titleY+lines.length*size*1.14+12);ctx.shadowBlur=0;
 }else{
  if(bg){ctx.drawImage(bg,0,0,W,H);if(safeImage({src:custom})){ctx.fillStyle='rgba(8,12,14,.82)';ctx.fillRect(0,0,W,H)}}
  else {ctx.strokeStyle=ink;ctx.lineWidth=1.5;ctx.strokeRect(21,21,W-42,H-42)}
  const M=100, top=Math.round(H*.23),headerY=Math.round(H*.125);
  ctx.fillStyle=ink;ctx.font='15px Georgia';ctx.fillText('A R K A N U M   ·   Archives arcaniques',M,headerY);
  const glyph=await editionImage(p.glyph);let titleWidth=glyph?W-2*M-90:W-2*M;let titleSize=27,titleLines;
  do{ctx.font='bold '+titleSize+'px Georgia';titleLines=wrapExport(ctx,p.title,titleWidth);if(titleLines.length<=2||titleSize<=12)break;titleSize--}while(true);
  if(titleLines.length>2)titleLines=[titleLines[0],'Voir le titre intégral ci-dessous'];
  titleLines.forEach((s,j)=>ctx.fillText(s,M,headerY+24+j*(titleSize+3)));
  if(glyph){ctx.shadowColor=p.accent||theme[2];ctx.shadowBlur=14;ctx.drawImage(glyph,W-M-62,headerY+4,62,62);ctx.shadowBlur=0}
  ctx.strokeStyle=ink;ctx.beginPath();ctx.moveTo(M,top-12);ctx.lineTo(W-M,top-12);ctx.stroke();
  for(const d of p.commands){if(d.type==='rect'){ctx.fillStyle=light?(d.header?'rgba(130,100,45,.18)':'rgba(255,255,255,.16)'):(d.header?'rgba(255,255,255,.12)':'rgba(0,0,0,.20)');ctx.fillRect(d.x,d.y,d.w,d.h);ctx.strokeStyle=light?'rgba(75,55,30,.4)':'rgba(220,205,170,.35)';ctx.strokeRect(d.x,d.y,d.w,d.h);continue}
   ctx.font=(d.kind==='heading'?'bold ':'')+d.size+'px Georgia';ctx.fillStyle=d.kind==='heading'?ink:d.kind==='meta'?meta:body;ctx.fillText(d.text,d.x,d.y);
  }
  ctx.font='14px Georgia';ctx.fillStyle=meta;ctx.textAlign='right';ctx.fillText((i+1)+' / '+total,W-M,Math.round(H*.815));
 }
 const blob=await new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(Error('JPEG indisponible')),'image/jpeg',quality));c.width=c.height=1;return blob;
}
function buildEdition(request,format){
 let pages=[];const add=(title,units,extra={})=>{pages.push(...pageLayout(title,[{kind:'heading',text:title},...units],format).map(p=>({...p,...extra})))};
 if(request.book){const [w,h]=exportFormats[format];pages.push({title:request.title,W:760,H:Math.round(760*h/w),commands:[],cover:true});if(request.description||request.title.length>80)add('Présentation',[{kind:'heading',text:request.title},{kind:'body',text:request.description||''}]);add('Sommaire',request.items.map((x,i)=>({kind:'body',text:(i+1)+'. '+(x.chapter?x.chapter+' — ':'')+x.record.nom})))}
 for(const item of request.items)add(item.record.nom,[...(item.chapter?[{kind:'meta',text:item.chapter}]:[]),...exportUnits(item.record,item.notes)],{glyph:item.record.src,accent:accent(item.record)});
 return pages;
}
function editionStatus(s){$('edition-status').textContent=s}
let editionPreviewUrl='';
async function showEditionPage(){
 const p=editionPages[editionIndex];if(!p)return;const gen=++editionGeneration;editionStatus('Rendu de l’aperçu…');try{let b=await renderEditionPage(p,editionIndex,editionPages.length,editionRequest,$('edition-format').value,.82);if(gen!==editionGeneration)return;if(editionPreviewUrl)URL.revokeObjectURL(editionPreviewUrl);editionPreviewUrl=URL.createObjectURL(b);$('edition-preview').src=editionPreviewUrl;$('edition-counter').textContent=(editionIndex+1)+' / '+editionPages.length;$('edition-prev').disabled=editionIndex===0;$('edition-next').disabled=editionIndex===editionPages.length-1;editionStatus(editionPages.length+' page(s) calculées.')}catch(e){if(gen===editionGeneration)editionStatus(e.message)}
}
function planEdition(){if(!editionRequest)return;try{editionPages=buildEdition(editionRequest,$('edition-format').value);editionIndex=0;showEditionPage()}catch(e){editionPages=[];editionStatus(e.message)}}
function openEdition(request){if(!request.items.length){message('Aucun sort à exporter.');return}editionRequest=request;$('edition-title').textContent=request.title;editionDialog.showModal();planEdition()}
const crcTable=Uint32Array.from({length:256},(_,i)=>{let c=i;for(let j=0;j<8;j++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c>>>0});
function crc32(bytes){let c=0xffffffff;for(let b of bytes)c=crcTable[(c^b)&255]^(c>>>8);return(c^0xffffffff)>>>0}
function zipStored(files){
 let chunks=[],directory=[],offset=0,centralSize=0;
 for(const f of files){let name=encoder.encode(f.name),n=f.bytes.length,crc=crc32(f.bytes),l=new Uint8Array(30+name.length),v=new DataView(l.buffer);v.setUint32(0,0x04034b50,true);v.setUint16(4,20,true);v.setUint16(6,0x800,true);v.setUint32(14,crc,true);v.setUint32(18,n,true);v.setUint32(22,n,true);v.setUint16(26,name.length,true);l.set(name,30);chunks.push(l,f.bytes);
 let d=new Uint8Array(46+name.length),a=new DataView(d.buffer);a.setUint32(0,0x02014b50,true);a.setUint16(4,20,true);a.setUint16(6,20,true);a.setUint16(8,0x800,true);a.setUint32(16,crc,true);a.setUint32(20,n,true);a.setUint32(24,n,true);a.setUint16(28,name.length,true);a.setUint32(42,offset,true);d.set(name,46);directory.push(d);centralSize+=d.length;offset+=l.length+n}
 let e=new Uint8Array(22),v=new DataView(e.buffer);v.setUint32(0,0x06054b50,true);v.setUint16(8,files.length,true);v.setUint16(10,files.length,true);v.setUint32(12,centralSize,true);v.setUint32(16,offset,true);return new Blob([...chunks,...directory,e],{type:'application/zip'});
}
function rasterPdf(files,w,h){
 let chunks=[],offset=0,refs=[0];const put=b=>{if(typeof b==='string')b=encoder.encode(b);chunks.push(b);offset+=b.length};const obj=(i,body)=>{refs[i]=offset;put(i+' 0 obj\n');for(let b of body)put(b);put('\nendobj\n')};put('%PDF-1.4\n');let pw=595,ph=pw*h/w;obj(1,['<< /Type /Catalog /Pages 2 0 R >>']);obj(2,['<< /Type /Pages /Count '+files.length+' /Kids ['+files.map((_,i)=>(3+i*3)+' 0 R').join(' ')+'] >>']);
 files.forEach((f,i)=>{let n=3+i*3,stream='q '+pw+' 0 0 '+ph+' 0 0 cm /Im0 Do Q\n';obj(n,['<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+pw+' '+ph+'] /Resources << /XObject << /Im0 '+(n+1)+' 0 R >> >> /Contents '+(n+2)+' 0 R >>']);obj(n+1,['<< /Type /XObject /Subtype /Image /Width '+w+' /Height '+h+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+f.bytes.length+' >>\nstream\n',f.bytes,'\nendstream']);obj(n+2,['<< /Length '+encoder.encode(stream).length+' >>\nstream\n',stream,'endstream'])});
 let xref=offset;put('xref\n0 '+refs.length+'\n0000000000 65535 f \n');for(let i=1;i<refs.length;i++)put(String(refs[i]).padStart(10,'0')+' 00000 n \n');put('trailer\n<< /Size '+refs.length+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n');return new Blob(chunks,{type:'application/pdf'});
}
let preparedDownload=null;
async function generateEdition(mode){
 if(editionBusy||!editionPages.length)return;editionBusy=true;const format=$('edition-format').value,quality=Number($('edition-quality').value),pages=editionPages.slice(),req=editionRequest;let files=[],bytes=0;
 for(const id of ['edition-jpeg','edition-zip','edition-pdf','edition-close','edition-format','edition-quality'])$(id).disabled=true;
 try{const indices=mode==='jpeg'?[editionIndex]:pages.map((_,i)=>i);if(indices.length>500)throw Error('Limite de 500 pages par export : divise le grimoire en volumes.');
 for(let i of indices){editionStatus('Génération '+(files.length+1)+' / '+indices.length+'…');let b=await renderEditionPage(pages[i],i,pages.length,req,format,quality);let arr=new Uint8Array(await b.arrayBuffer());bytes+=arr.length;if(bytes>180*1024*1024)throw Error('Export trop volumineux pour la mémoire : choisis une résolution inférieure ou divise le grimoire.');files.push({name:String(i+1).padStart(4,'0')+'-'+exportSlug(pages[i].title)+'.jpg',bytes:arr});await new Promise(r=>setTimeout(r,0))}
 let blob=mode==='jpeg'?new Blob([files[0].bytes],{type:'image/jpeg'}):mode==='zip'?zipStored(files):rasterPdf(files,...exportFormats[format]);
 if(preparedDownload)URL.revokeObjectURL(preparedDownload);preparedDownload=URL.createObjectURL(blob);let a=$('edition-download');a.href=preparedDownload;a.download=exportSlug(req.title)+(mode==='jpeg'?'-'+(editionIndex+1)+'.jpg':'.'+mode);a.hidden=false;editionStatus('Fichier prêt : '+(blob.size/1048576).toFixed(1)+' Mo. Utilise Télécharger.');
 }catch(e){editionStatus(e.message)}finally{editionBusy=false;for(const id of ['edition-jpeg','edition-zip','edition-pdf','edition-close','edition-format','edition-quality'])$(id).disabled=false}
}
$('edition-format').onchange=planEdition;$('edition-prev').onclick=()=>{if(!editionBusy&&editionIndex>0){editionIndex--;showEditionPage()}};$('edition-next').onclick=()=>{if(!editionBusy&&editionIndex<editionPages.length-1){editionIndex++;showEditionPage()}};
$('edition-jpeg').onclick=()=>generateEdition('jpeg');$('edition-zip').onclick=()=>generateEdition('zip');$('edition-pdf').onclick=()=>generateEdition('pdf');$('edition-close').onclick=()=>{if(!editionBusy)editionDialog.close()};editionDialog.oncancel=e=>{if(editionBusy)e.preventDefault()};editionDialog.onclose=()=>{editionGeneration++;if(editionPreviewUrl)URL.revokeObjectURL(editionPreviewUrl);editionPreviewUrl='';if(preparedDownload)URL.revokeObjectURL(preparedDownload);preparedDownload=null;$('edition-download').hidden=true;$('edition-preview').removeAttribute('src');editionPages=[];editionRequest=null};
const editionDetail=detail;
detail=function(x){editionDetail(x);if(!x)return;let bar=document.querySelector('.catalog-tools');if(!bar)return;let b=document.createElement('button');b.textContent='Exporter la fiche';b.onclick=()=>openEdition({title:x.nom,theme:'Arkanum',items:[{record:x}]});bar.append(b)};
$('edition-results').onclick=()=>{if(!results.length){message('Aucun résultat.');return}if(!confirm('Exporter les '+results.length+' fiches correspondant aux filtres ?'))return;openEdition({title:'Sélection arcanique',theme:'Arkanum',items:results.map(record=>({record}))})};
$('book-edition').onclick=()=>{collectBook();let items=[],missing=[];for(let c of bookDraft.chapters)for(let e of c.entries){let record=data.find(r=>r.id===e.id);if(record)items.push({record,chapter:c.name,notes:e.notes});else missing.push(e.id)}if(missing.length){bookStatus('Export bloqué : '+missing.length+' fiche(s) absente(s). Réimporte le catalogue.');return}if(!items.length){bookStatus('Ajoute au moins un sort.');return}openEdition({book:true,title:bookDraft.name||'Grimoire',description:bookDraft.description,theme:bookDraft.theme,cover:bookDraft.cover,background:bookDraft.background,items})};
