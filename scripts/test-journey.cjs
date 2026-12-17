const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.TEST_URL||'http://127.0.0.1:8090';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
 try {
  const page=await browser.newPage({reducedMotion:'reduce'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const xml=await (await page.request.get(base+'/sitemap.xml')).text();
  const paths=Array.from(xml.matchAll(/<loc>(.*?)<\/loc>/g),m=>new URL(m[1]).pathname);
  assert.equal(paths.length,11);
  const titles=new Set();
  for(const path of paths){
   const response=await page.goto(base+path);
   assert.equal(response.status(),200);
   assert.equal(new URL(await page.locator('link[rel=canonical]').getAttribute('href')).pathname,path);
   titles.add(await page.title());
   assert.equal(await page.locator('h1').count(),1);
   await page.reload();
   for(const link of await page.locator('a[href*="wa.me"]').evaluateAll(links=>links.map(a=>a.href))){
    const url=new URL(link);
    assert.equal(url.pathname,'/8801679121214');
    assert(url.searchParams.get('text').startsWith('Hello Dropdown Digital'));
   }
   assert(!(await page.content()).includes('@gmail.com'));
   for(const theme of ['light','dark']){
    await page.emulateMedia({colorScheme:theme});
    await page.waitForSelector(`html[data-theme="${theme}"]`,{state:"attached",timeout:2500});
    assert.equal(await page.locator('html').getAttribute('data-theme'),theme);
    for(const width of [320,375,390,430,768,1024,1280,1440,1920,2560]){
     await page.setViewportSize({width,height:900});
     assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width,path+' '+width);
    }
   }
   if(path.startsWith('/services/')||path==='/agency-partnership'){
    await page.locator('.lead .action').click();
    await page.waitForSelector('#inquiry-service');
    assert(await page.locator('#inquiry-service').evaluate(el=>el.selectedIndex>0));
   }
   console.log('PASS',path);
  }
  assert.equal(titles.size,paths.length);
  await page.goto(base+'/works');
  await page.selectOption('#classification','internal_project');
  assert.equal(await page.locator('[data-entry]:visible').count(),1);
  const links=await page.locator('[data-project]').evaluateAll(list=>list.map(a=>a.href));
  const expected=[2,8,6,7,4,6,6,6,7,6,7,8];
  for(const [i,link] of links.entries()){
   await page.goto(link);
   await page.locator('.wx-cta').click();
   await page.waitForSelector('#inquiry-service');
   assert.equal(await page.locator('#inquiry-service').evaluate(el=>el.selectedIndex),expected[i]);
   assert((await page.inputValue('[name=goal]')).includes('experience'));
  }
  assert.deepEqual(errors,[]);
  console.log('PASS all inquiry mappings');
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
