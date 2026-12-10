// node render.js [--stills 1,5,9] [--half] : seek GSAP per frame via a local http server, pipe to ffmpeg, add audio.
const { chromium } = require('playwright');
const { spawn, execFileSync } = require('child_process');
const http = require('http'), fs = require('fs'), path = require('path');
const dir = __dirname, args = process.argv.slice(2), fps = 30;
const stills = args.includes('--stills') ? args[args.indexOf('--stills') + 1].split(',').map(Number) : null;
const half = args.includes('--half');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => {
  const f = path.join(dir, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); r.end(d); });
}).listen(0);
(async () => {
  const port = srv.address().port;
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: half ? .5 : 1 });
  page.on('pageerror', (e) => console.error('PAGE ERROR', e.message));
  await page.goto(`http://127.0.0.1:${port}/index.html`);
  await page.waitForFunction(() => window.READY === true, null, { timeout: 30000 });
  const dur = await page.evaluate(() => window.DURATION);
  if (stills) {
    fs.mkdirSync(path.join(dir, 'stills'), { recursive: true });
    for (const t of stills) { await page.evaluate((t) => { window.seek(t); }, t); await page.screenshot({ path: path.join(dir, 'stills', `t${t.toFixed(2)}.jpg`), type: 'jpeg', quality: 80 }); }
    await browser.close(); srv.close(); return console.log('stills done');
  }
  fs.mkdirSync(path.join(dir, 'renders'), { recursive: true });
  const silent = path.join(dir, 'renders', 'silent.mp4');
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-',
    '-vf', 'scale=1920:1080:flags=lanczos', '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-pix_fmt', 'yuv420p', '-r', String(fps), silent], { stdio: ['pipe', 'inherit', 'inherit'] });
  const frames = Math.round(dur * fps);
  for (let i = 0; i < frames; i++) {
    await page.evaluate((t) => { window.seek(t); }, i / fps);
    const buf = await page.screenshot({ type: 'jpeg', quality: 95 });
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
    if (i % 100 === 0) console.log(`frame ${i}/${frames}`);
  }
  ff.stdin.end(); await new Promise((r) => ff.on('close', r));
  await browser.close(); srv.close();
  const out = path.join(dir, 'renders', '2026-12-10_VOQAB_Logo-Reveal.mp4');
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', silent, '-i', path.join(dir, 'renders', 'audio.wav'),
    '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-shortest', '-movflags', '+faststart', out]);
  console.log('done', out);
})();
