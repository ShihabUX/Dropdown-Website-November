const assert = require('node:assert/strict');
const {chromium} = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = process.env.TEST_URL || 'http://127.0.0.1:8090';

(async () => {
  const browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH || undefined, args:['--no-sandbox']});
  try {
    for (const colorScheme of ['dark','light']) {
      const page = await browser.newPage({colorScheme, reducedMotion:'reduce'});
      page.setDefaultTimeout(5000);
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      await page.route('https://**', route => route.abort());
      const theme = () => page.locator('html').getAttribute('data-theme');
      const toggle = page.locator('.theme-switch');
      for (const path of ['/','/works']) {
        await page.goto(base+path);
        assert.equal(await theme(), colorScheme);
        for (const width of [375,390,768,1024,1440]) {
          await page.setViewportSize({width,height:850});
          assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
          assert(await toggle.isVisible());
          if (width < 1024) {
            await page.click('.nav-toggle');
            await toggle.click();
            assert.notEqual(await theme(), colorScheme);
            await toggle.click();
            await page.keyboard.press('Escape');
          }
        }
      }
      const projects = await page.locator('[data-project]').evaluateAll(links => links.map(link => link.href));
      assert.equal(projects.length,12);
      for (const url of projects) {
        await page.goto(url);
        await page.waitForSelector('.wx-dialog[open] .wx-demo:not([aria-busy]) > *');
        assert.equal(await theme(),colorScheme);
        assert.equal(await page.locator('.wx-dialog').evaluate(el => getComputedStyle(el).backgroundColor),colorScheme==='dark'?'rgb(24, 24, 24)':'rgb(254, 254, 254)');
      }
      await page.goto(base+'/');
      await page.emulateMedia({reducedMotion:'no-preference'});
      await page.waitForTimeout(1100);
      await page.evaluate(() => scrollTo({top:420,behavior:'instant'}));
      assert.equal(await page.evaluate(()=>scrollY),420);
      // Locator.click scrolls the sticky header into view before dispatching the click.
      const box = await toggle.boundingBox();
      await page.mouse.click(box.x + box.width/2, box.y + box.height/2);
      await page.waitForSelector('html.revealing',{state:'attached'});
      await page.waitForSelector('html.revealing',{state:'detached'});
      assert.equal(await page.evaluate(()=>scrollY),420);
      assert.notEqual(await theme(),colorScheme);
      await page.reload();
      assert.notEqual(await theme(),colorScheme);
      await page.goto(base+'/works');
      assert.notEqual(await theme(),colorScheme);
      const missing = await page.goto(base+'/missing/test');
      assert.equal(missing.status(),404);
      assert.notEqual(await theme(),colorScheme);
      await page.evaluate(() => { document.startViewTransition = undefined; });
      await toggle.click();
      assert.equal(await theme(),colorScheme);
      await page.waitForSelector('html.switching',{state:'detached'});
      assert.deepEqual(errors,[]);
      console.log('PASS', colorScheme, 'responsive navigation, project routes, scroll, reload and persistence');
      await page.close();
    }
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode=1; });
