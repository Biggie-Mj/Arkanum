const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 for(const [w,h] of [[390,844],[820,1180],[1180,820],[1440,900]]){
 const context=await browser.newContext({viewport:{width:w,height:h},hasTouch:w<=1180,isMobile:w===390,deviceScaleFactor:1});
 const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(process.env.ARKANUM_URL||'http://127.0.0.1:8765/');await page.waitForTimeout(600);
 await page.evaluate(()=>{
 const c=document.createElement('canvas');c.width=c.height=64;const ctx=c.getContext('2d');ctx.fillStyle='#ff3030';ctx.fillRect(10,10,44,44);
 const src=c.toDataURL();const names=['Braise de test','Brume de test','Lueur de test','Onde de test','Rune de test','Souffle de test','Orbe de test'];
 initialize(names.map((nom,i)=>({id:'T-'+i,nom,nom_en:'Test',type:'Sort',niveau:i%5,source:'Test',ecole:i%2?'Abjuration':'Invocation',src,classes:['Magicien'],traditions:[],blocs:[{type:'texte',texte:'Texte fictif pour les tests.'}]})));
 });
 await page.waitForTimeout(400);
 assert.equal(await page.locator('html').getAttribute('data-am-level'),'balanced');
 assert.equal(await page.locator('.am-ambient').count(),1);
 await page.locator('#utility-menu summary').click();await page.locator('#am-quality').selectOption('immersive');assert.equal(await page.locator('html').getAttribute('data-am-level'),'immersive');
 await page.locator('#utility-menu summary').click();
 await page.locator('.nav [data-tab=all]').click();
 await page.waitForTimeout(350);
 await page.locator('#list .row').first().click();await page.waitForTimeout(350);
 assert.equal(await page.locator('#sheet .sigil-frame .am-orbit').count(),1);
 const hue=await page.locator('#sheet .sigil-frame').evaluate(e=>getComputedStyle(e).getPropertyValue('--glyph-glow').trim());
 assert.match(hue,/^#(?:[0-9a-f]{6})$/i);assert.notEqual(hue,'#48d8c8');assert.notEqual(hue,'#76bfff');assert.notEqual(hue,'#e6e5dc');
 await page.locator('#fav-record').click();assert.equal(await page.locator('#fav-record').getAttribute('aria-pressed'),'true');
 assert.ok(await page.locator('.am-spark').count()<=3);
 await page.waitForTimeout(750);assert.equal(await page.locator('.am-spark').count(),0);
 await page.locator('#next-record').click();assert.equal(await page.locator('#sheet h2').first().innerText(),'Brume de test');
 if(w<720)await page.locator('#back').click();
 await page.locator('#utility-menu summary').click();await page.locator('#motion-enabled').uncheck();
 assert.equal(await page.locator('html').getAttribute('data-arcane-motion'),'off');
 assert.equal(await page.locator('#am-quality').isDisabled(),true);
 assert.equal(await page.locator('.am-orbit').first().evaluate(e=>getComputedStyle(e).display),'none');
 await page.locator('#motion-enabled').check();await page.locator('#am-quality').selectOption('minimal');await page.locator('#utility-menu summary').click();
 await page.emulateMedia({reducedMotion:'reduce'});await page.waitForTimeout(80);assert.equal(await page.locator('#am-quality').isDisabled(),true);
 await page.emulateMedia({reducedMotion:'no-preference'});await page.waitForTimeout(80);assert.equal(await page.locator('#am-quality').isDisabled(),false);
 await page.reload();assert.equal(await page.locator('html').getAttribute('data-am-level'),'minimal');
 assert.deepEqual(errors,[]);
 console.log(w,h,'PASS hue',hue,'errors',errors);
 await context.close();
 }
 await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
