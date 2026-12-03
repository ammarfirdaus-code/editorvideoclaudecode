import { chromium } from 'playwright';
const times = process.argv.slice(2).map(Number);
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
page.on('console', m => { if (m.type() === 'error') console.log('ERR', m.text()) });
page.on('pageerror', e => console.log('PAGEERR', e.message));
await page.goto('http://localhost:8765/index.html');
await page.waitForFunction('window.ready===true', null, { timeout: 60000 });
await page.evaluate(() => document.fonts.ready);
for (const T of times) {
  const t0 = Date.now();
  const id = await page.evaluate(T => window.renderAt(T), T);
  await page.screenshot({ path: `stills/t${T}.jpg`, type: 'jpeg', quality: 85 });
  console.log(T, id, Date.now() - t0, 'ms');
}
await browser.close();
