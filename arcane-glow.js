/* Arkanum 0.9.3 — the glyph emits its own colour, independently of school. */
const ArcaneGlow=(()=>{
 const NEUTRAL='#e6e5dc', cache=new Map();
 function hue(r,g,b,max,min){let d=max-min;if(!d)return 0;let h=max===r?(g-b)/d:max===g?2+(b-r)/d:4+(r-g)/d;return (h*60+360)%360}
 function rgbHex(r,g,b){return '#'+[r,g,b].map(v=>Math.round(Math.max(0,Math.min(255,v))).toString(16).padStart(2,'0')).join('')}
 function hsl(h,s,l){const a=s*Math.min(l,1-l),f=n=>{let k=(n+h/30)%12;return l-a*Math.max(-1,Math.min(k-3,9-k,1))};return rgbHex(f(0)*255,f(8)*255,f(4)*255)}
 function fromPixels(bytes){
  const bins=Array.from({length:36},()=>({w:0,x:0,y:0,s:0,v:0}));let lit=0,chromatic=0,light=0;
  for(let i=0;i<bytes.length;i+=4){let [r,g,b,a]=[bytes[i],bytes[i+1],bytes[i+2],bytes[i+3]],mx=Math.max(r,g,b),mn=Math.min(r,g,b),delta=mx-mn;if(a<25||mx<45)continue;
   let alpha=a/255,v=mx/255,s=delta/mx,w=alpha*v*v;lit+=w;light+=v*w;
   if(s<.105||delta<16)continue;
   let h=hue(r,g,b,mx,mn),k=Math.floor(h/10)%36,weight=w*Math.pow(s,.8)*Math.min(1,delta/60);chromatic+=weight;
   let bin=bins[k];bin.w+=weight;bin.x+=Math.cos(h*Math.PI/180)*weight;bin.y+=Math.sin(h*Math.PI/180)*weight;bin.s+=s*weight;bin.v+=v*weight;
  }
  if(!lit||chromatic/lit<.025)return NEUTRAL;
  let best=0,score=-1;for(let i=0;i<36;i++){let sum=bins[(i+35)%36].w+bins[i].w+bins[(i+1)%36].w;if(sum>score){best=i;score=sum}}
  let group=[bins[(best+35)%36],bins[best],bins[(best+1)%36]],w=group.reduce((n,b)=>n+b.w,0),x=group.reduce((n,b)=>n+b.x,0),y=group.reduce((n,b)=>n+b.y,0);
  let h=(Math.atan2(y,x)*180/Math.PI+360)%360,s=group.reduce((n,b)=>n+b.s,0)/w;
  // Preserve hue; lift dark source colours so the emitted light remains readable.
  return hsl(h,Math.max(.38,Math.min(.95,s*.78+.23)),.64);
 }
 function color(img){
  const key=img.currentSrc||img.src;if(key&&cache.has(key))return cache.get(key);
  if(!img.naturalWidth&&!img.width)return NEUTRAL;
  try{const c=document.createElement('canvas');c.width=c.height=36;const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0,36,36);let value=fromPixels(ctx.getImageData(0,0,36,36).data);c.width=c.height=1;
   if(key){if(cache.size>=1500)cache.delete(cache.keys().next().value);cache.set(key,value)}return value;
  }catch{return NEUTRAL}
 }
 function apply(img){
  if(!(img instanceof HTMLImageElement)||!img.matches('[data-arcane-glyph]')||!img.complete||!img.naturalWidth)return;
  let glow=color(img);img.style.setProperty('--glyph-glow',glow);img.closest('.sigil-frame')?.style.setProperty('--glyph-glow',glow);img.dataset.glowReady='true';
 }
 function scan(root){if(root instanceof HTMLImageElement)apply(root);root.querySelectorAll?.('img[data-arcane-glyph]').forEach(apply)}
 document.addEventListener('load',e=>apply(e.target),true);
 document.addEventListener('DOMContentLoaded',()=>{scan(document);new MutationObserver(records=>{for(let r of records)for(let n of r.addedNodes)if(n.nodeType===1)scan(n)}).observe(document.body,{childList:true,subtree:true})},{once:true});
 return {color,fromPixels,apply};
})();
