// Frame-accurate renderer: node render.js [--stills 1,5,9] [--fps 30]
// Seeks the paused GSAP timeline per frame, pipes JPEG frames to ffmpeg, then adds music.wav.
const { chromium } = require('playwright');
const { spawn, execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const dir = __dirname;
const args = process.argv.slice(2);
const stillsArg = args.includes('--stills') ? args[args.indexOf('--stills') + 1] : null;
const fps = args.includes('--fps') ? +args[args.indexOf('--fps') + 1] : 30;

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  page.on('pageerror', (e) => console.error('PAGE ERROR', e.message));
  page.on('console', (m) => m.type() === 'error' && console.error('CONSOLE', m.text()));
  await page.goto('file://' + path.join(dir, 'index.html'));
  await page.waitForFunction(() => window.READY === true, null, { timeout: 60000 });
  const duration = await page.evaluate(() => window.DURATION);

  if (stillsArg) {
    fs.mkdirSync(path.join(dir, 'stills'), { recursive: true });
    for (const t of stillsArg.split(',').map(Number)) {
      await page.evaluate((t) => window.seek(t), t);
      await page.evaluate(() => window.waitImages());
      await page.screenshot({ path: path.join(dir, 'stills', `t${t.toFixed(2).padStart(6, '0')}.jpg`), type: 'jpeg', quality: 85 });
    }
    await browser.close();
    console.log('stills done');
    return;
  }

  const silent = path.join(dir, 'silent.mp4');
  if (!(args.includes('--remix') && fs.existsSync(silent))) {
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-',
      '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', String(fps), silent], { stdio: ['pipe', 'inherit', 'inherit'] });
    const frames = Math.ceil(duration * fps);
    for (let i = 0; i < frames; i++) {
      await page.evaluate((t) => window.seek(t), i / fps);
      await page.evaluate(() => window.waitImages());
      const buf = await page.screenshot({ type: 'jpeg', quality: 92 });
      if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
      if (i % 150 === 0) console.log(`frame ${i}/${frames}`);
    }
    ff.stdin.end();
    await new Promise((r) => ff.on('close', r));
  }
  await browser.close();

  // one MP4 per music_<name>.wav
  for (const f of fs.readdirSync(dir).filter((f) => /^music_.+\.wav$/.test(f))) {
    const tag = f.slice(6, -4);
    const out = path.join(dir, `hayyan-thalhah-1212-${tag}.mp4`);
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', silent, '-i', path.join(dir, f),
      '-filter_complex', '[1:a]loudnorm=I=-14:TP=-1.5:LRA=11[a]',
      '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out]);
    console.log('done', out);
  }
})();
