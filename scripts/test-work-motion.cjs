const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.TEST_URL||'http://127.0.0.1:8090';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});
 try{
 const page=await browser.newPage({viewport:{width:1440,height:1000}}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto(base+'/works');
 await page.click('[data-layout=compact]');
 await page.locator('#work-gallery').scrollIntoViewIfNeeded();
 const state=()=>page.evaluate(()=>[...document.querySelectorAll('[data-entry]')].map(card=>({id:card.dataset.entry,paused:card.querySelector('[data-preview]').classList.contains('motion-paused'),time:card.querySelector('video')?.currentTime,phase:card.querySelector('.live-preview')?.dataset.phase})));
 await page.waitForTimeout(1000);const before=await state();await page.waitForTimeout(2100);const after=await state();
 assert(after.filter((v,i)=>!v.paused&&(v.time>before[i].time+.5||v.phase!==before[i].phase)).length>=3,'multiple previews must advance together');
 for(const card of await page.locator('[data-entry]').all()){
  await card.scrollIntoViewIfNeeded();await page.waitForTimeout(250);
  const id=await card.getAttribute('data-entry'),a=(await state()).find(s=>s.id===id);
  await page.waitForTimeout(1800);const b=(await state()).find(s=>s.id===id);
  assert(!b.paused&&((b.time!==undefined&&b.time!==a.time)||b.phase!==a.phase),'preview advances '+id);
 }
 await page.evaluate(()=>scrollTo(0,0));await page.waitForTimeout(400);
 assert((await state()).filter(s=>s.paused).length>0,'offscreen previews paused');
 await page.click('#preview-pause');const paused=await state();await page.waitForTimeout(800);const still=await state();
 assert(still.every(s=>s.paused));assert.deepEqual(still.map(s=>s.time),paused.map(s=>s.time));
 await page.click('#preview-pause');
 await page.click('[data-project="01"]');await page.waitForSelector('.wx-reset:enabled');
 assert((await state()).every(s=>s.paused),'overlay pauses gallery');
 await page.click('[data-presentation="Laptop"]');await page.waitForFunction(()=>document.querySelector('.wx-demo').scrollTop>30,{},{timeout:10000});
 assert(await page.locator('.wx-demo').evaluate(el=>el.scrollTop)>30,'laptop scrolls');
 await page.click('[data-play]');const scroll=await page.locator('.wx-demo').evaluate(el=>el.scrollTop);await page.waitForTimeout(700);
 assert.equal(await page.locator('.wx-demo').evaluate(el=>el.scrollTop),scroll,'explicit pause');
 await page.click('[data-presentation="Mobile"]');await page.waitForTimeout(700);
 assert(await page.locator('.wx-frame').evaluate(el=>el.getBoundingClientRect().width)<=391);
 await page.click('[data-presentation="Explore"]');await page.locator('.wx-modes button').getByText('Product detail',{exact:true}).click();
 await page.click('[data-act=add]');await page.locator('.wx-modes button').getByText('Shopping cart',{exact:true}).click();
 assert.match(await page.locator('.ed-total').innerText(),/\d/);
 await page.keyboard.press('Escape');await page.waitForSelector('dialog[open]',{state:'hidden'});await page.waitForTimeout(500);
 assert((await state()).some(s=>!s.paused),'gallery resumes');
 await page.emulateMedia({reducedMotion:'reduce'});await page.waitForTimeout(200);assert((await state()).every(s=>s.paused));
 assert.deepEqual(errors,[]);
 await page.screenshot({path:'/tmp/work-motion-gallery.png'});
 const saver=await browser.newPage();await saver.addInitScript(()=>Object.defineProperty(navigator,'connection',{value:{saveData:true,addEventListener(){}}}));await saver.goto(base+'/works');await saver.waitForTimeout(500);
 assert(await saver.locator('video').evaluateAll(v=>v.every(x=>x.paused&&!x.dataset.loaded)),'data saver avoids loading video');
 console.log('PASS all 12 moving previews, simultaneous playback, offscreen pause, global pause, overlay pause/resume, laptop scrolling, responsive mobile, manual commerce, reduced motion and data saver.');
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
