import { chromium } from 'playwright';
import { spawn } from 'child_process';
const [name, start, dur] = [process.argv[2], +process.argv[3], +process.argv[4]];
const browser = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
await page.goto('http://localhost:8766/index.html?clean=1');
await page.waitForFunction('window.ready===true', null, { timeout: 60000 });
const n = Math.round(dur * 30);
const ff = spawn('ffmpeg', ['-y','-loglevel','error','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-c:v','libx264','-crf','18','-preset','veryfast','-pix_fmt','yuv420p','-r','30',`clips/${name}.mp4`]);
for (let k = 0; k < n; k++) { await page.evaluate(T => window.renderAt(T), start + k / 30 + 0.0001); const buf = await page.screenshot({ type: 'jpeg', quality: 92 }); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)); }
ff.stdin.end(); await new Promise(r => ff.on('close', r)); console.log('DONE', name); await browser.close();
