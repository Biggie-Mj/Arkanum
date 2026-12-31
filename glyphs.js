/* Arkanum 1.0.2 — original, approved navigation glyphs. */
const ArkanumGlyphs=(()=>{
 const key=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('œ','oe').toLowerCase().replace(/[^a-z0-9]/g,'');
 const schools=new Set(['abjuration','divination','enchantement','evocation','illusion','invocation','necromancie','transmutation']);
 const traditions=new Set(['magierunique','magiehieroglyphique','magiedesanneaux','magiehivernale','magiedraconique','magiedesombres','magiemecanique','magieduchaos','magietemporelle','magiedelapocalypse','magiedusang','magiedumythe','magiealchimique','magiedeslabyrinthes','magiedelillumination','magieduvide','variantesdesorts','magiefielonne','rituelselfiques','magieangelique']);
 const path=n=>'assets/glyphs/'+n+'.webp';
 const rank=n=>Number.isInteger(n)&&n>=0&&n<=9?path('level-'+n):'';
 const category=t=>{let k=key(t);if(schools.has(k))return path('school-'+k);if(traditions.has(k))return path('tradition-'+k);if(k==='rune')return path('tradition-magierunique');if(k==='hieroglyphe')return path('tradition-magiehieroglyphique');return ''};
 const fromLabel=t=>t==='Sort mineur'?rank(0):/^Niveau [1-9]$/.test(t)?rank(Number(t.slice(-1))):category(t);
 const record=x=>x?.type==='Sort'?rank(x.niveau):category(x?.type);
 const img=(src,cls='')=>src?'<img class="ui-glyph '+cls+'" alt="" aria-hidden="true" loading="lazy" decoding="async" data-arcane-glyph src="'+src+'">':'';
 const label=n=>n===0?'Sort mineur':'Niveau '+n;
 const roman=['✦','I','II','III','IV','V','VI','VII','VIII','IX'];
 return {rank,category,fromLabel,record,img,label,roman};
})();
