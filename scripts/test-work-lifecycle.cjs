const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});
 try{
 const page=await browser.newPage({viewport:{width:1440,height:1000}});
 await page.addInitScript(()=>{
   const original=HTMLMediaElement.prototype.play,failed=new WeakSet();
   HTMLMediaElement.prototype.play=function(){if(!failed.has(this)){failed.add(this);return Promise.reject(new DOMException('Test autoplay restriction','NotAllowedError'));}return original.call(this);};
 });
 await page.goto((process.env.TEST_URL||'http://127.0.0.1:8090')+'/works');
 await page.waitForTimeout(500);
 const video=page.locator('[data-entry="01"] video');
 assert(await video.evaluate(v=>v.paused),'rejected autoplay stays paused');
 await page.mouse.click(800,180);await page.waitForTimeout(600);
 assert(await video.evaluate(v=>!v.paused&&v.currentTime>0),'gesture retries autoplay');
 await page.evaluate(()=>{Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'));});
 assert(await video.evaluate(v=>v.paused),'hidden document pauses');
 await page.evaluate(()=>{Object.defineProperty(document,'hidden',{value:false,configurable:true});document.dispatchEvent(new Event('visibilitychange'));});
 await page.waitForTimeout(300);assert(await video.evaluate(v=>!v.paused),'visible document resumes');
 await page.click('[data-project="01"]');await page.waitForSelector('.wx-reset:enabled');
 await page.click('.wx-demo [data-act="item"][value="linen"]');
 await page.locator('[data-act=size]').focus();
 await page.waitForTimeout(7500);
 assert.equal(await page.locator('[data-play]').innerText(),'Play','active form editing stays paused');
 await page.locator('[data-act=add]').click();
 await page.waitForTimeout(7300);
 assert.equal(await page.locator('[data-play]').innerText(),'Pause','idle interaction resumes presentation');
 await page.click('[data-play]');
 await page.locator('.wx-demo').hover();await page.mouse.wheel(0,80);await page.waitForTimeout(7300);
 assert.equal(await page.locator('[data-play]').innerText(),'Play','explicit pause survives manual input and inactivity');
 await page.click('[data-presentation=SEO]');
 assert.match(await page.locator('.wx-insight').innerText(),/not a performance audit/);
 assert.equal(await page.locator('.wx-insight article').count(),4);
 await page.click('[data-play]');
 assert(await page.locator('.wx-insight').evaluate(el=>el.getAnimations({subtree:true}).every(a=>a.playState==='paused')));
 await page.keyboard.press('Escape');await page.waitForSelector('dialog[open]',{state:'hidden'});
 assert.equal(await page.locator('.wx-insight').evaluate(el=>el.getAnimations({subtree:true}).length),0,'close cleans up fact animations');
 await page.route('**/demos/02.js',async route=>{await new Promise(resolve=>setTimeout(resolve,700));await route.continue();});
 await page.click('[data-project="01"]');await page.waitForSelector('.wx-reset:enabled');
 for(let i=0;i<3;i++)await page.click('[data-step="1"]');
 await page.waitForTimeout(1200);
 assert.equal(await page.locator('#wx-title').innerText(),'Orbit');
 assert.match(await page.locator('.wx-demo').innerText(),/orbit/i,'late imports do not overwrite a newer project');
 console.log('PASS rapid navigation, autoplay rejection/retry, document visibility, editing protection, seven-second idle resume, explicit pause, factual SEO presentation and animation cleanup.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
