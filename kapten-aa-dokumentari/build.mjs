// Menjana index.html (gaya "PAS 75 tahun") daripada data di bawah. Jalankan: node build.mjs
import { writeFileSync } from "node:fs";

const CARD = 2.4; // tempoh kad bab
// Titik potong dalam fail suara asal (tengah jeda) di mana kad bab disisipkan
const CUTS = [13.64, 29.66, 46.73, 58.34, 72.26];
const VO_END = 109.71;
const TAIL = 3.7; // kad akhir
const shift = (t) => t + CARD * CUTS.filter((c) => t >= c).length;
const TOTAL = +(shift(VO_END) + 0.6 + TAIL).toFixed(2);
const r = (n) => +n.toFixed(3);

// Ayat: [mula, tamat, teks] bagi setiap pecahan antara jeda (masa fail suara asal)
const SUBS = [
  [0, 2.46, "Enam lima puluh lapan petang"], [2.94, 3.66, "di Muscat,"], [4.03, 4.47, "Oman."],
  [5.24, 6.32, "Selepas Maghrib,"], [6.89, 7.8, "malam Jumaat,"],
  [8.74, 13.16, "seorang pengembara Malaysia menghembuskan nafas terakhir."],
  [14.12, 16.86, "Namanya Muhammad Akhmal Asyraf."],
  [17.5, 19.73, "Lahir pada 21 Oktober,"], [20.08, 22.45, "1987."],
  [23.2, 26.12, "Penonton mengenalinya sebagai Kapten AA,"], [26.7, 29.31, "pengacara saluran kembara RareTV."],
  [30.01, 35.06, "RareTV bernaung di bawah Rumah Pengasih Warga Prihatin di Kajang."],
  [35.7, 37.75, "Pada tahun 2022,"], [38.19, 41.89, "saluran itu meraih hampir dua juta tontonan sebulan."],
  [42.68, 46.35, "Pendapatannya menampung operasi rumah kebajikan tersebut."],
  [47.11, 49.11, "Ogos 2022."],
  [49.78, 54.3, "Beliau mengetuai pasukan ke Norway dan Svalbard dalam Kembara Artik."],
  [55.03, 55.88, "Dua puluh hari"], [56.21, 57.94, "di hujung utara dunia."],
  [58.74, 60.9, "Mac 2026."],
  [61.6, 63.06, "Dalam perjalanan ke Oman,"], [63.45, 67.32, "beliau menulis bahawa dirinya dan Oman seperti sudah berjodoh."],
  [68.01, 71.89, "Seolah-olah ada satu rahsia yang Allah mahu khabarkan."],
  [72.64, 74.96, "November 2026."],
  [75.64, 81.07, "Beliau kembali ke Oman untuk penggambaran Kembara Wahyu Ramadan 2027."],
  [81.82, 82.95, "Pada hari keenam,"], [83.28, 84.83, "selepas tiga hari demam,"], [85.34, 87.68, "beliau dimasukkan ke hospital di Nizwa."],
  [88.38, 91.81, "Jangkitan paru-paru memaksa beliau dipindahkan ke Muscat."],
  [92.7, 94.21, "Satu dua puluh pagi,"], [94.59, 95.83, "beliau ditidurkan."],
  [96.71, 100.89, "Enam lima puluh lapan petang, beliau pergi buat selama-lamanya."],
  [101.87, 104.23, "Kata sahabatnya, Saiful Nang:"], [104.71, 106.09, "arwah baik orangnya."],
  [106.9, 107.67, "Al-Fatihah"], [108.07, 109.39, "buat Akhmal Asyraf."],
];

// Pecah setiap pecahan kepada ketulan <= 5 perkataan, masa ikut panjang aksara
const caps = [];
for (const [a, b, text] of SUBS) {
  const w = text.split(" ");
  const n = Math.ceil(w.length / 5), per = Math.ceil(w.length / n);
  const chunks = [];
  for (let i = 0; i < w.length; i += per) chunks.push(w.slice(i, i + per).join(" "));
  const tot = chunks.reduce((s, c) => s + c.length, 0);
  let t = a;
  for (const c of chunks) { const d = ((b - a) * c.length) / tot; caps.push([t, t + d, c]); t += d; }
}
// Regangkan setiap sari kata sehingga yang berikutnya (maks 0.9 s selepas tamat)
const capHtml = caps.map(([a, b, c], i) => {
  const next = caps[i + 1] ? caps[i + 1][0] : VO_END + 0.5;
  const cut = CUTS.find((x) => x > a && x < next + 0.01);
  const end = Math.min(next, b + 0.9, cut ?? Infinity);
  return `<div id="cap${i}" class="clip cap" data-start="${r(shift(a))}" data-duration="${r(end - a)}" data-track-index="20"><span>${c}</span></div>`;
}).join("\n        ");

// Babak
const B = [0, ...CUTS, 101.4, VO_END + 0.6]; // sempadan babak (masa suara)
const sceneStart = (i) => shift(B[i]);
const sceneEnd = (i) => B[i + 1] + CARD * CUTS.filter((c) => c < B[i + 1]).length;
const cardStart = (i) => CUTS[i] + CARD * i;
const T = (t) => r(shift(t));                                           // masa suara -> masa filem

const CARDS = [
  ["1987 – 2026", "KAPTEN AA"],
  ["SALURAN KEMBARA", "RARETV"],
  ["OGOS 2022", "KE HUJUNG UTARA DUNIA"],
  ["MAC 2026", "“BERJODOH” DENGAN OMAN"],
  ["NOVEMBER 2026", "HARI KEENAM"],
];
const YEARS = ["2026", "1987", "2022", "2022", "2026", "2026", "2026"];
const X0 = 300, X1 = 1820, yrX = (y) => r(X0 + ((y - 1987) / 39) * (X1 - X0));
const TICKS = [1987, 1997, 2007, 2017, 2022, 2026];

const tl = []; // baris GSAP
const frameIn = (id, t, rot) => tl.push(
  `tl.fromTo("#${id}", { opacity: 0, scale: 0.94, rotation: ${rot - 2} }, { opacity: 1, scale: 1, rotation: ${rot}, duration: 0.6, ease: "expo.out" }, ${r(t)});`);
const ken = (id, t, d, from = 1, to = 1.08) => tl.push(
  `tl.fromTo("#${id}", { scale: ${from} }, { scale: ${to}, duration: ${r(d)}, ease: "none" }, ${r(t)});`);
const wipe = (id, t) => tl.push(
  `tl.fromTo("#${id}", { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 0.45, ease: "expo.out" }, ${r(t)});`);
const fade = (id, t) => tl.push(
  `tl.fromTo("#${id}", { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.35, ease: "power3.out" }, ${r(t)});`);
const out = (id, t) => tl.push(`tl.to("#${id}", { opacity: 0, duration: 0.2, ease: "power2.in" }, ${r(t - 0.22)});`);
const pop = (id, t) => tl.push(`tl.fromTo("#${id}", { scale: 0 }, { scale: 1, duration: 0.5, ease: "back.out(1.6)" }, ${r(t)});`);

const scenes = [];
const scene = (i, inner) => {
  const s = sceneStart(i), e = sceneEnd(i);
  if (i === 0) { scenes.push(`<div id="sc0" class="scene">${inner}</div>`); tl.push(`tl.set("#sc0", { opacity: 0 }, ${r(e + 0.05)});`); }
  else scenes.push(`<div id="sc${i}" class="clip scene" data-start="${r(s)}" data-duration="${r(e - s)}" data-track-index="1">${inner}</div>`);
  return { s, e };
};
const frame = (id, cls, style, media, credit, extra = "") =>
  `<div id="${id}" class="frame ${cls}" style="${style}"><div class="tape"></div><div class="win" data-layout-allow-overflow>${media}${extra}</div></div><div class="credit" style="${credit[1]}" data-layout-ignore>${credit[0]}</div>`;

// --- Babak 0: pembuka ---
{
  const { s, e } = scene(0,
    frame("f0", "land", "left:120px;top:190px", `<video id="v0" class="clip" data-start="0" data-duration="${r(sceneEnd(0))}" data-track-index="2" data-playback-rate="0.66" src="assets/maps/globe-muscat.mp4" muted playsinline></video>`, ["Imej: Esri, Maxar, Earthstar Geographics", "left:124px;top:766px"]) +
    `<div class="col" style="left:1120px;top:250px;width:700px">
      <div id="a0" class="kicker">Muscat, Oman</div>
      <div id="b0" class="big">6.58<br />PETANG</div>
      <div id="c0" class="strip">Khamis, 26 November 2026 · malam Jumaat</div>
    </div>`);
  frameIn("f0", 0.1, -1.5); fade("a0", T(2.9)); wipe("b0", T(0.3)); fade("c0", T(5.3));
}
// --- Babak 1: siapa ---
{
  const { s } = scene(1,
    frame("f1", "land", "left:120px;top:190px", `<img id="i1" src="assets/photos/sinar.jpg" alt="" />`, ["Foto: Sinar Harian", "left:124px;top:766px"]) +
    `<div class="col" style="left:1120px;top:220px;width:700px">
      <div id="a1" class="slab">Muhammad Akhmal Asyraf</div>
      <div id="b1" class="strip">Lahir 21 Oktober 1987</div>
      <div id="c1" class="slab" style="margin-top:34px">“Kapten AA”</div>
      <div id="d1" class="strip">Pengacara saluran kembara RareTV</div>
    </div>`);
  frameIn("f1", s + 0.1, 1.2); ken("i1", s, 16, 1, 1.1); wipe("a1", T(14.3)); fade("b1", T(17.6)); wipe("c1", T(24.6)); fade("d1", T(26.7));
}
// --- Babak 2: RareTV ---
{
  const { s } = scene(2,
    frame("f2", "land", "left:120px;top:190px", `<img id="i2" src="assets/photos/artik-pelancaran.jpg" alt="" />`, ["Pelancaran Kembara Artik RareTV, Julai 2022 · Foto: Rarecation", "left:124px;top:766px"]) +
    `<div class="col" style="left:1120px;top:170px;width:700px">
      <div id="a2" class="slab">RareTV</div>
      <div id="b2" class="strip">Di bawah Rumah Pengasih Warga Prihatin, Kajang</div>
      <div id="c2" class="big" style="margin-top:18px;font-size:104px">HAMPIR<br />2 JUTA</div>
      <div id="d2" class="strip">tontonan sebulan pada 2022</div>
      <div id="e2" class="strip">Pendapatan menampung rumah kebajikan itu</div>
    </div>`);
  frameIn("f2", s + 0.1, -1.2); ken("i2", s, 17.5, 1.25, 1.12); wipe("a2", T(30.1)); fade("b2", T(31.6)); wipe("c2", T(38.9)); fade("d2", T(40.6)); fade("e2", T(42.8));
}
// --- Babak 3: Artik ---
{
  const { s } = scene(3,
    frame("f3", "land", "left:120px;top:190px", `<img id="i3" src="assets/maps/artik.jpg" alt="" />`, ["Imej: Esri, Maxar, Earthstar Geographics · Fakta: Sinar Harian, Rarecation", "left:124px;top:766px"],
      `<div class="pin" style="left:450px;top:253px"><div id="p3"></div></div><div id="l3" class="maplbl" style="left:476px;top:234px">Svalbard, 78° U</div>`) +
    `<div class="col" style="left:1120px;top:230px;width:700px">
      <div id="a3" class="slab">Kembara Artik</div>
      <div id="b3" class="strip">Mengetuai pasukan ke Norway dan Svalbard</div>
      <div id="c3" class="big" style="margin-top:30px">20 HARI</div>
      <div id="d3" class="strip">13 episod</div>
    </div>`);
  frameIn("f3", s + 0.1, 1.5); wipe("a3", T(51.9)); fade("b3", T(49.9)); pop("p3", T(50.9)); fade("l3", T(51.2)); wipe("c3", T(55.1)); fade("d3", T(56.6));
}
// --- Babak 4: hantaran Mac 2026 ---
{
  const { s } = scene(4,
    frame("f4", "port", "left:300px;top:130px", `<img id="i4" src="assets/photos/fb-oman.jpg" alt="" />`, ["Sumber: Facebook Akhmal Asyraf", "left:304px;top:800px"]) +
    `<div class="col" style="left:900px;top:260px;width:900px">
      <div id="a4" class="slab">3 Mac 2026</div>
      <div id="b4" class="strip">Hantaran beliau dalam perjalanan ke Oman</div>
      <div id="c4" class="slab" style="margin-top:34px;font-size:54px">“Saya dan Oman berjodoh sudah”</div>
      <div id="d4" class="strip">Petikan hantaran Facebook beliau</div>
    </div>`);
  frameIn("f4", s + 0.1, -1.5); wipe("a4", T(58.9)); fade("b4", T(61.7)); wipe("c4", T(64.6)); fade("d4", T(68.2));
}
// --- Babak 5: Oman ---
{
  const k = 900 / 1920, px = (x) => r(x * k), py = (y) => r(y * k);
  const st = [["KEMBARA WAHYU", "Penggambaran Ramadan 2027 · hari ke-6 daripada 14", 72.8, 81.7],
    ["NIZWA", "Demam tiga hari. Dimasukkan ke hospital", 81.9, 88.3],
    ["KE MUSCAT", "Jangkitan paru-paru. Dipindahkan ke hospital lain", 88.45, 92.6],
    ["1.20 PAGI", "Sukar bernafas. Beliau ditidurkan", 92.75, 96.6],
    ["6.58 PETANG", "Beliau meninggal dunia", 96.8, 0]];
  const { s } = scene(5,
    frame("f5", "land", "left:120px;top:190px", `<img id="i5" src="assets/maps/oman.jpg" alt="" />`, ["Imej: Esri, Maxar, Earthstar Geographics · Fakta: Kosmo, Sinar Harian, Siakap Keli", "left:124px;top:766px"],
      `<svg class="route" viewBox="0 0 1920 1080"><path id="r5a" d="M909 815 Q 1180 470 1550 296" fill="none" stroke="#111" stroke-width="22" pathLength="100" stroke-dasharray="100 120" stroke-dashoffset="100" /><path id="r5b" d="M909 815 Q 1180 470 1550 296" fill="none" stroke="#1f9d55" stroke-width="10" pathLength="100" stroke-dasharray="100 120" stroke-dashoffset="100" /></svg>
       <div class="pin" style="left:${px(909)}px;top:${py(815)}px"><div id="p5a"></div></div><div id="l5a" class="maplbl" style="left:${px(909) + 26}px;top:${py(815) - 19}px">Nizwa</div>
       <div class="pin" style="left:${px(1550)}px;top:${py(296)}px"><div id="p5b"></div></div><div id="l5b" class="maplbl" style="left:${px(1550) + 26}px;top:${py(296) - 19}px">Muscat</div>`) +
    `<div class="col stack" style="left:1120px;top:300px;width:700px">` +
    st.map(([h, p], i) => `<div id="s5${i}" class="state"><div id="h5${i}" class="slab${i === 4 ? " hot" : ""}">${h}</div><div id="t5${i}" class="strip">${p}</div></div>`).join("") + `</div>`);
  frameIn("f5", s + 0.1, -1.2); ken("i5", s, 30, 1, 1.05);
  st.forEach(([, , a, b], i) => { wipe(`h5${i}`, T(a)); fade(`t5${i}`, T(a) + 0.25); if (b) out(`s5${i}`, T(b)); });
  pop("p5a", T(86.4)); fade("l5a", T(86.6));
  tl.push(`tl.fromTo(["#r5a", "#r5b"], { attr: { "stroke-dashoffset": 100 } }, { attr: { "stroke-dashoffset": 0 }, duration: 1.6, ease: "power2.inOut" }, ${T(89.6)});`);
  pop("p5b", T(91.1)); fade("l5b", T(91.3));
}
// --- Babak 6: penutup ---
{
  const { s } = scene(6,
    frame("f6", "port45", "left:260px;top:120px", `<img id="i6" src="assets/photos/alhijrah-takziah.jpg" alt="" />`, ["Poster takziah: TV AlHijrah", "left:264px;top:790px"]) +
    `<div class="col" style="left:960px;top:250px;width:860px">
      <div id="a6" class="slab" style="font-size:76px">“Arwah baik orangnya.”</div>
      <div id="b6" class="strip">Saiful Nang, pengasas bersama RareTV, di Threads</div>
      <div id="c6" class="slab hot" style="margin-top:40px;font-size:96px">Al-Fatihah</div>
      <div id="d6" class="strip">Muhammad Akhmal Asyraf · 1987 – 2026</div>
    </div>`);
  frameIn("f6", s + 0.1, 1.2); ken("i6", s, 12, 1.0, 1.06); wipe("a6", T(104.75)); fade("b6", T(102.0)); wipe("c6", T(106.9)); fade("d6", T(108.1));
}

// Kad bab + kad akhir
const cardHtml = CARDS.map(([chip, title], i) => {
  const s = cardStart(i);
  tl.push(`tl.fromTo("#kc${i}", { opacity: 0, y: -12 }, { opacity: 1, y: 0, duration: 0.3, ease: "power3.out" }, ${r(s + 0.15)});`);
  tl.push(`tl.fromTo("#kt${i}", { opacity: 0, filter: "blur(12px)" }, { opacity: 1, filter: "blur(0px)", duration: 0.35, ease: "power4.out" }, ${r(s + 0.3)});`);
  return `<div id="card${i}" class="clip card" data-start="${r(s)}" data-duration="${CARD}" data-track-index="5"><div id="kc${i}" class="chip">${chip}</div><div id="kt${i}" class="ctitle">${title}</div></div>`;
}).join("\n      ");
const endS = r(shift(VO_END) + 0.6);
tl.push(`tl.fromTo("#end > *", { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.4, ease: "power3.out", stagger: 0.04 }, ${endS + 0.1});`);

// Garis masa tahun
const yearHtml = YEARS.map((y, i) => {
  const s = sceneStart(i), e = sceneEnd(i);
  return `<div id="yr${i}" class="clip year" data-start="${r(s)}" data-duration="${r(e - s)}" data-track-index="10">${y}</div>`;
}).join("\n      ");
tl.push(`tl.set("#dot", { x: ${yrX(2026)} }, 0);`);
YEARS.forEach((y, i) => { if (i) tl.push(`tl.to("#dot", { x: ${yrX(+y)}, duration: 0.9, ease: "power2.inOut" }, ${r(sceneStart(i) + 0.1)});`); });

// Audio: suara dipotong pada setiap kad; muzik sepanjang filem
const VB = [0, ...CUTS, VO_END];
const pieces = VB.slice(0, -1).map((a, i) => {
  const b = VB[i + 1];
  return `<audio id="vo${i}" class="clip" data-start="${r(shift(a))}" data-duration="${r(b - a)}" data-media-start="${a}" data-track-index="30" data-volume="1" src="assets/audio/vo.wav"></audio>`;
}).join("\n      ");

const html = `<!doctype html>
<html lang="ms">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1920, height=1080" />
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      html, body { width: 1920px; height: 1080px; overflow: hidden; background: #c9c6bf; }
      #root { position: relative; width: 1920px; height: 1080px; overflow: hidden; font-family: Inter, sans-serif; color: #111; }
      #bg { position: absolute; inset: 0; background: radial-gradient(ellipse at 50% 45%, #d6d3cc 0%, #c4c1ba 60%, #a9a69f 100%); }
      #brand { position: absolute; left: 60px; top: 34px; font: 700 22px "IBM Plex Mono", monospace; letter-spacing: 0.18em; display: flex; align-items: center; gap: 14px; }
      #brand i { width: 26px; height: 26px; background: #1f9d55; border-radius: 4px; display: block; }
      #handle { position: absolute; right: 60px; top: 34px; font: 400 22px "IBM Plex Mono", monospace; letter-spacing: 0.12em; color: #6b6861; }
      .scene { position: absolute; inset: 0; }
      .frame { position: absolute; background: #f4f1ea; padding: 18px; box-shadow: 0 18px 40px rgba(0,0,0,0.28); }
      .frame .win { position: relative; overflow: hidden; background: #222; }
      .frame.land .win { width: 900px; height: 506px; }
      .frame.port .win { width: 360px; height: 610px; }
      .frame.port45 .win { width: 496px; height: 620px; }
      .frame img, .frame video { position: absolute; left: 0; top: 0; width: 100%; height: 100%; object-fit: cover; }
      .frame .tape { position: absolute; left: 50%; top: -22px; width: 170px; height: 44px; margin-left: -85px; background: rgba(226, 211, 150, 0.9); z-index: 3; }
      .credit { position: absolute; font: 400 20px "IBM Plex Mono", monospace; color: #6b6861; }
      .col { position: absolute; display: flex; flex-direction: column; align-items: flex-start; gap: 12px; }
      .kicker { font: 700 30px "IBM Plex Mono", monospace; letter-spacing: 0.2em; text-transform: uppercase; color: #3a3833; }
      .big { font-family: "Archivo Black", sans-serif; font-size: 150px; line-height: 0.95; letter-spacing: -0.01em; }
      .slab { background: #111; color: #f4f1ea; font-family: "Archivo Black", sans-serif; font-size: 62px; line-height: 1.08; padding: 14px 26px 18px; text-transform: uppercase; }
      .slab.hot { background: #1f9d55; }
      .strip { background: #f4f1ea; font: 500 29px/1.35 "IBM Plex Mono", monospace; padding: 12px 20px; box-shadow: 0 4px 10px rgba(0,0,0,0.12); }
      .stack { display: block; }
      .state { position: absolute; left: 0; top: 0; display: flex; flex-direction: column; align-items: flex-start; gap: 12px; width: 700px; }
      .route { position: absolute; left: 0; top: 0; width: 100%; height: 100%; }
      .pin { position: absolute; width: 26px; height: 26px; margin: -13px 0 0 -13px; }
      .pin > div { width: 100%; height: 100%; border-radius: 50%; background: #1f9d55; box-shadow: 0 0 0 5px #111; }
      .maplbl { position: absolute; background: #111; color: #f4f1ea; font: 700 28px "IBM Plex Mono", monospace; padding: 5px 12px; white-space: nowrap; }
      .card { position: absolute; inset: 0; background: #111; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 34px; z-index: 50; }
      .chip { background: #f4f1ea; color: #111; font: 700 32px "IBM Plex Mono", monospace; letter-spacing: 0.14em; padding: 10px 24px; border-radius: 6px; }
      .ctitle { color: #f4f1ea; font-family: "Archivo Black", sans-serif; font-size: 130px; line-height: 1; text-align: center; max-width: 1500px; }
      #end { position: absolute; inset: 0; background: #111; z-index: 60; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 26px; color: #f4f1ea; }
      #end h2 { font-family: "Archivo Black", sans-serif; font-size: 84px; font-weight: 400; }
      #end p { font: 400 28px/1.5 "IBM Plex Mono", monospace; text-align: center; max-width: 1400px; color: #cfccc5; }
      #line { position: absolute; left: ${X0}px; top: 986px; width: ${X1 - X0}px; height: 3px; background: #111; }
      .tick { position: absolute; top: 978px; width: 3px; height: 19px; background: #111; }
      .tickl { position: absolute; top: 1004px; width: 80px; margin-left: -40px; text-align: center; font: 400 20px "IBM Plex Mono", monospace; color: #6b6861; }
      #dot { position: absolute; left: -13px; top: 974px; width: 26px; height: 26px; border-radius: 50%; background: #1f9d55; box-shadow: 0 0 0 4px #f4f1ea; }
      .year { position: absolute; left: 60px; top: 948px; width: 190px; text-align: center; background: #f4f1ea; font-family: "Archivo Black", sans-serif; font-size: 50px; padding: 8px 0 12px; border-radius: 6px; box-shadow: 0 4px 10px rgba(0,0,0,0.15); }
      .cap { position: absolute; left: 0; width: 1920px; top: 856px; display: flex; justify-content: center; z-index: 40; }
      .cap span { background: rgba(17, 17, 17, 0.92); color: #f4f1ea; font: 700 38px Inter, sans-serif; padding: 12px 26px; border-radius: 8px; }
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="${TOTAL}" data-width="1920" data-height="1080">
      <div id="bg"></div>
      <div id="brand" data-layout-ignore><i></i>KAPTEN AA · 1987 – 2026</div>
      <div id="handle" data-layout-ignore>ammarfirdaus</div>
      <div id="line"></div>
      ${TICKS.map((y) => `<div class="tick" style="left:${yrX(y)}px"></div><div class="tickl" style="left:${yrX(y)}px" data-layout-ignore>${y}</div>`).join("")}
      <div id="dot"></div>
      ${yearHtml}
      ${scenes.join("\n      ")}
      <div id="caps" data-track-kind="captions">
        ${capHtml}
      </div>
      ${cardHtml}
      <div id="end" class="clip" data-start="${endS}" data-duration="${r(TOTAL - endS)}" data-track-index="6">
        <h2>Al-Fatihah</h2>
        <p>Sumber: Sinar Harian · Kosmo · Siakap Keli · Kisah Dunia · Berita Harian · Rarecation · TV AlHijrah</p>
        <p>Suara: Google AI Studio · Muzik: “Sad Story” oleh AlexGrohl (Pixabay) · Peta: Esri, Maxar, Earthstar Geographics</p>
        <p>Suntingan: ammarfirdaus</p>
      </div>
      ${pieces}
      <audio id="muzik" class="clip" data-start="0" data-duration="${Math.min(TOTAL, 126)}" data-track-index="31" data-volume="0.2" data-fade-in="0.4" data-fade-out="3" src="assets/audio/muzik.mp3"></audio>
    </div>
    <script>
      window.__timelines = window.__timelines || {};
      const tl = gsap.timeline({ paused: true });
      ${tl.join("\n      ")}
      window.__timelines["main"] = tl;
    </script>
  </body>
</html>
`;
writeFileSync("index.html", html);
console.log("index.html ditulis · tempoh", TOTAL, "s ·", caps.length, "sari kata");
