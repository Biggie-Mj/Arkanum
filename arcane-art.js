/* Arkanum 0.9.3 — progressive visual and navigational enhancement. */
(()=>{
 const root=document.documentElement,body=document.body,utility=$('utility-menu'),motion=$('motion-enabled'),filter=$('filter-toggle'),workspace=$('workspace');
 function motionState(on){root.dataset.arcaneMotion=on?'on':'off';motion.checked=on}
 let motionPref=true;try{motionPref=localStorage.getItem('arkanum:motion')!=='off'}catch{}
 motionState(motionPref);motion.addEventListener('change',()=>{motionState(motion.checked);try{localStorage.setItem('arkanum:motion',motion.checked?'on':'off')}catch{}});
 utility.addEventListener('click',e=>{if(e.target.closest('button'))utility.open=false});document.addEventListener('pointerdown',e=>{if(utility.open&&!utility.contains(e.target))utility.open=false});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&utility.open){utility.open=false;utility.querySelector('summary').focus()}});
 const mq=matchMedia('(min-width:1000px)');
 let userFilterChoice=false;
 function setFilters(open){workspace.classList.toggle('filters-collapsed',!open);filter.setAttribute('aria-expanded',String(open));filter.textContent=open?'Masquer les filtres':'Filtres';filter.title=open?'Masquer les filtres':'Afficher les filtres'}
 setFilters(mq.matches);
 filter.onclick=()=>{userFilterChoice=true;setFilters(workspace.classList.contains('filters-collapsed'));filterCount()};
 mq.addEventListener?.('change',()=>{if(!userFilterChoice){setFilters(mq.matches);filterCount()}});
 // An active filter stays visible in the count even while the rail is closed.
 function filterCount(){let n=[...$('filters').querySelectorAll('select,input[type=checkbox]')].filter(el=>el.type==='checkbox'?el.checked:!!el.value).length;filter.textContent=(workspace.classList.contains('filters-collapsed')?'Filtres':'Masquer les filtres')+(n?' · '+n:'')}
 const originalRender=render;render=function(){originalRender();filterCount()};
 const originalGo=go;go=function(...args){utility.open=false;originalGo(...args);filterCount()};
 // Secondary actions are retained as real original buttons, not duplicates.
 const originalDetail=detail;detail=function(x){originalDetail(x);const bar=$('sheet').querySelector('.catalog-tools');if(!bar)return;
 const secondary=[...bar.querySelectorAll('button')].filter(b=>!['prev-record','next-record','fav-record','font-record'].includes(b.id));
 if(secondary.length){const actions=document.createElement('details');actions.className='record-actions';const summary=document.createElement('summary');summary.textContent='Actions';const panel=document.createElement('div');panel.className='record-actions-panel';secondary.forEach(b=>panel.append(b));actions.append(summary,panel);bar.append(actions);panel.addEventListener('click',e=>{if(e.target.closest('button'))actions.open=false})}
 const sheet=$('sheet');sheet.classList.remove('art-reveal');requestAnimationFrame(()=>{if(sheet.isConnected)sheet.classList.add('art-reveal')});
 };
 // Existing startup may have rendered a record before the wrapper was installed.
 if(!$('workspace').hidden&&current)detail(data.find(x=>x.id===current));
})();
