// Frame-accurate renderer: node render.js <themeDir> [--stills 1,5,9] [--fps 30] [--size 1920x1080] [--blur 4]
// Seeks the paused GSAP timeline per frame, pipes JPEG frames to ffmpeg, then mixes VO + music.
const { chromium } = require('playwright');
const { spawn, execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const http = require('http');

const dir = path.resolve(process.argv[2]);
const args = process.argv.slice(3);
const stillsArg = args.includes('--stills') ? args[args.indexOf('--stills') + 1] : null;
const fps = args.includes('--fps') ? +args[args.indexOf('--fps') + 1] : 30;
const N = args.includes('--blur') ? +args[args.indexOf('--blur') + 1] : 1; // subframes per frame (motion blur)
const SHUTTER = 0.5; // fraction of frame interval the shutter is open
const [W, H] = (args.includes('--size') ? args[args.indexOf('--size') + 1] : '1080x1920').split('x').map(Number);
const name = path.basename(dir);

if (fs.existsSync(path.join(dir, 'timeline.json')))
  fs.writeFileSync(path.join(dir, 'timeline.js'), 'window.TL=' + fs.readFileSync(path.join(dir, 'timeline.json'), 'utf8') + ';');

(async () => {
  // serve the project folder over http so ES modules (three.js) load
  const root = path.dirname(dir);
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff': 'font/woff', '.woff2': 'font/woff2', '.wav': 'audio/wav' };
  const server = http.createServer((req, res) => {
    const f = path.join(root, decodeURIComponent(req.url.split('?')[0]));
    if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' });
    fs.createReadStream(f).pipe(res);
  }).listen(0);
  const port = server.address().port;
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  page.on('pageerror', (e) => console.error('PAGE ERROR', e.message));
  await page.goto(`http://127.0.0.1:${port}/${name}/index.html`);
  await page.waitForFunction(() => window.READY === true, null, { timeout: 90000 });
  const duration = await page.evaluate(() => window.DURATION);

  if (stillsArg) {
    fs.mkdirSync(path.join(dir, 'stills'), { recursive: true });
    for (const t of stillsArg.split(',').map(Number)) {
      await page.evaluate((t) => window.seek(t), t);
      await page.screenshot({ path: path.join(dir, 'stills', `t${String(t).padStart(5, '0')}.jpg`), type: 'jpeg', quality: 80 });
    }
    await browser.close(); server.close();
    console.log('stills done');
    return;
  }

  const silent = path.join(dir, 'silent.mp4');
  const remixOnly = args.includes('--remix') && fs.existsSync(silent);
  if (!remixOnly) {
  // with --blur N: N subframes per frame are averaged (tmix) into one frame = real motion blur
  const vf = N > 1 ? ['-vf', `tmix=frames=${N},select='eq(mod(n,${N}),${N - 1})',setpts=N/${fps}/TB`] : [];
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps * N), '-c:v', 'mjpeg', '-i', '-',
    ...vf, '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', String(fps), silent], { stdio: ['pipe', 'inherit', 'inherit'] });
  const frames = Math.ceil(duration * fps);
  for (let i = 0; i < frames; i++) {
    for (let k = 0; k < N; k++) {
      const t = (i + (N > 1 ? (k / (N - 1) - 0.5) * SHUTTER : 0)) / fps;
      await page.evaluate((t) => window.seek(t), Math.max(0, t));
      const buf = await page.screenshot({ type: 'jpeg', quality: 94 });
      if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
    }
    if (i % 150 === 0) console.log(`${name}: frame ${i}/${frames}`);
  }
  ff.stdin.end();
  await new Promise((r) => ff.on('close', r));
  }
  await browser.close(); server.close();

  // mix: VO (delayed 0) + music ducked under VO via sidechain, loudness-normalised
  const out = path.join(dir, `ammarcreava-promo-${name}.mp4`);
  if (!fs.existsSync(path.join(dir, 'vo.wav'))) {
    // music-only theme (no voice-over)
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', silent, '-i', path.join(dir, 'music.wav'),
      '-filter_complex', '[1:a]loudnorm=I=-14:TP=-1.5:LRA=11[a]', '-map', '0:v', '-map', '[a]',
      '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out]);
  } else {
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', silent, '-i', path.join(dir, 'vo.wav'), '-i', path.join(dir, 'music.wav'),
    '-filter_complex',
    '[1:a]aresample=44100,highpass=f=70,acompressor=threshold=-18dB:ratio=3:attack=5:release=80,volume=1.6,apad,asplit=2[vo][sc];' +
    '[2:a]volume=0.32[m];[m][sc]sidechaincompress=threshold=0.05:ratio=6:attack=20:release=300[md];' +
    '[vo][md]amix=inputs=2:duration=shortest:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[a]',
    '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out]);
  }
  console.log('done', out);
})();
