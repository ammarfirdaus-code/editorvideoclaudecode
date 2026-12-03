import { chromium } from 'playwright';
import { spawn } from 'child_process';
import fs from 'fs';
const TL = JSON.parse(fs.readFileSync('timeline.json'));
const ids = process.argv.slice(2);
const browser = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
page.on('pageerror', e => console.log('PAGEERR', e.message));
await page.goto('http://localhost:8766/index.html');
await page.waitForFunction('window.ready===true', null, { timeout: 60000 });
await page.evaluate(() => document.fonts.ready);
for (const id of ids) {
  const sd = TL.scenes.find(s => s.id === id);
  const n = Math.round(sd.dur * 30);
  const tmp = `scenes/${id}.tmp.mp4`;
  const ff = spawn('ffmpeg', ['-y','-loglevel','error','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-c:v','libx264','-crf','18','-preset','veryfast','-pix_fmt','yuv420p','-r','30',tmp]);
  const t0 = Date.now();
  for (let k = 0; k < n; k++) {
    await page.evaluate(T => window.renderAt(T), sd.start + k / 30 + 0.0001);
    let buf = await page.screenshot({ type: 'jpeg', quality: 92 });
    if (globalThis.prevLen && buf.length < 0.6 * globalThis.prevLen) { await page.evaluate(T => window.renderAt(T), sd.start + k / 30 + 0.0001); const b2 = await page.screenshot({ type: 'jpeg', quality: 92 }); console.log('RECHECK', id, k, buf.length, b2.length); buf = b2; }
    globalThis.prevLen = buf.length;
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (k % 150 === 0) console.log(id, k, '/', n, Math.round((Date.now() - t0) / 1000) + 's');
  }
  ff.stdin.end();
  const code = await new Promise(r => ff.on('close', r));
  if (code === 0) { fs.renameSync(tmp, `scenes/${id}.mp4`); console.log('DONE', id, Math.round((Date.now() - t0) / 1000) + 's'); }
  else console.log('FFFAIL', id, code);
}
await browser.close();
