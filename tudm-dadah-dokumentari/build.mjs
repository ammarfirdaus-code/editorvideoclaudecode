// Menjana index.html (gaya sama seperti video Kapten AA) daripada data di bawah. Jalankan: node build.mjs
import { readFileSync, writeFileSync } from "node:fs";

const PINS = JSON.parse(readFileSync("assets/maps/pins.json", "utf8"));
const SUBS = JSON.parse(readFileSync("assets/audio/subs.json", "utf8")); // [mula, tamat, teks, blok]

const CARD = 2.4; // tempoh kad bab
const CUTS = [22.19, 33.33, 51.85, 61.99]; // tengah jeda di mana kad bab disisipkan (masa suara)
const VO_END = 92.26;
const TAIL = 4.2; // kad akhir (sumber)
const CTA = 6; // kad CTA ebook
const shift = (t) => t + CARD * CUTS.filter((c) => t >= c).length;
const TOTAL = +(shift(VO_END) + 0.6 + TAIL + CTA).toFixed(2);
const r = (n) => +n.toFixed(3);
const T = (t) => r(shift(t)); // masa suara -> masa filem

// Sari kata: pecah setiap frasa kepada ketulan <= 6 perkataan
const caps = [];
for (const [a, b, text] of SUBS) {
  const w = text.split(" ");
  const n = Math.ceil(w.length / 6), per = Math.ceil(w.length / n);
  const chunks = [];
  for (let i = 0; i < w.length; i += per) chunks.push(w.slice(i, i + per).join(" "));
  const tot = chunks.reduce((s, c) => s + c.length, 0);
  let t = a;
  for (const c of chunks) { const d = ((b - a) * c.length) / tot; caps.push([t, t + d, c]); t += d; }
}
const capHtml = caps.map(([a, b, c], i) => {
  const next = caps[i + 1] ? caps[i + 1][0] : VO_END + 0.5;
  const cut = CUTS.find((x) => x > a && x < next + 0.01);
  const end = Math.min(next, b + 0.9, cut ?? Infinity);
  return `<div id="cap${i}" class="clip cap" data-start="${r(shift(a))}" data-duration="${r(end - a)}" data-track-index="20"><span>${c}</span></div>`;
}).join("\n        ");

// Babak: sempadan dalam masa suara (85.44 = babak penutup tanpa kad)
const B = [0, ...CUTS, 85.44, VO_END + 0.6];
const sceneStart = (i) => shift(B[i]);
const sceneEnd = (i) => B[i + 1] + CARD * CUTS.filter((c) => c < B[i + 1]).length;
const cardStart = (i) => CUTS[i] + CARD * i;

const CARDS = [
  ["SEJAK JULAI 2026", "LALUAN UDARA"],
  ["17 – 20 NOVEMBER", "13 DITAHAN"],
  ["22 – 27 NOVEMBER", "“KHIANAT KEPADA NEGARA”"],
  ["JUMAAT, 27 NOVEMBER", "SEKSYEN 39B"],
];
// Garis masa tarikh (hentian sama jarak)
const TICKS = ["JUL", "17 NOV", "20 NOV", "22 NOV", "27 NOV", "23 FEB"];
const STOP = [1, 0, 2, 3, 4, 5]; // hentian bagi setiap babak
const DATE = ["17 NOV", "JUL", "20 NOV", "22 NOV", "27 NOV", "2027"];
const X0 = 300, X1 = 1820, tx = (i) => r(X0 + (i / (TICKS.length - 1)) * (X1 - X0));

const tl = [];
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
const draw = (ids, t, d = 1.4) => tl.push(
  `tl.fromTo(${JSON.stringify(ids.map((x) => "#" + x))}, { attr: { "stroke-dashoffset": 100 } }, { attr: { "stroke-dashoffset": 0 }, duration: ${d}, ease: "power2.inOut" }, ${r(t)});`);

const k = 900 / 1920, px = (v) => r(v * k);
const pin = (id, [x, y], label, side = 1) =>
  `<div class="pin" style="left:${px(x)}px;top:${px(y)}px"><div id="p${id}"></div></div>` +
  `<div id="l${id}" class="maplbl" data-layout-allow-occlusion style="${side > 0 ? `left:${px(x) + 24}px` : `right:${r(900 - px(x) + 24)}px`};top:${px(y) - 20}px">${label}</div>`;
const route = (id, d, dashed = false) =>
  `<path id="${id}k" d="${d}" fill="none" stroke="#111" stroke-width="20" pathLength="100" stroke-dasharray="100 120" stroke-dashoffset="100" />` +
  `<path id="${id}" d="${d}" fill="none" stroke="#c8102e" stroke-width="9" pathLength="100" stroke-dasharray="100 120" stroke-dashoffset="100" ${dashed ? 'opacity="0.85"' : ""}/>`;

const scenes = [];
const scene = (i, inner) => {
  const s = sceneStart(i), e = sceneEnd(i);
  if (i === 0) { scenes.push(`<div id="sc0" class="scene">${inner}</div>`); tl.push(`tl.set("#sc0", { opacity: 0 }, ${r(e + 0.05)});`); }
  else scenes.push(`<div id="sc${i}" class="clip scene" data-start="${r(s)}" data-duration="${r(e - s)}" data-track-index="1">${inner}</div>`);
  return { s, e };
};
const frame = (id, img, credit, extra = "") =>
  `<div id="${id}" class="frame land" style="left:120px;top:190px"><div class="tape"></div><div class="win" data-layout-allow-overflow><img id="${id}i" src="${img}" alt="" />${extra}</div></div><div id="${id}c" class="credit" style="left:124px;top:766px" data-layout-ignore>${credit}</div>`;
// Gambar berita sebenar yang muncul di atas peta (bingkai sama, condong lain)
const photo = (id, img, credit, tag, objPos = "center") =>
  `<div id="${id}" class="frame land" style="left:150px;top:176px;z-index:5"><div class="tape"></div><div class="win" data-layout-allow-overflow><img id="${id}i" src="${img}" alt="" style="object-position:${objPos}" />` +
  (tag ? `<div class="ptag">${tag}</div>` : "") + `</div></div><div id="${id}c" class="credit" style="left:124px;top:766px" data-layout-ignore>${credit}</div>`;
const photoIn = (mapId, id, t, rot, dur) => {
  frameIn(id, t, rot); ken(`${id}i`, t, dur, 1.0, 1.06);
  tl.push(`tl.set("#${mapId}c", { opacity: 0 }, ${r(t)});`); fade(`${id}c`, t + 0.2);
};
// Tindanan teks berganti (satu keadaan pada satu masa) di lajur kanan
const states = (sid, list, top = 300) =>
  `<div class="col stack" style="left:1120px;top:${top}px;width:700px">` +
  list.map((st, i) => `<div id="${sid}s${i}" class="state">${st.html}</div>`).join("") + `</div>`;
const runStates = (sid, list) => list.forEach((st, i) => {
  st.anim();
  if (list[i + 1]) out(`${sid}s${i}`, list[i + 1].at);
});
const MAP = "Imej: Esri, Maxar, Earthstar Geographics";

// --- Babak 0: Subang, 17 Nov ---
{
  const L = [
    { at: T(0), html: `<div id="a0" class="kicker">Selasa · Pangkalan Udara Subang</div><div id="b0" class="big">17 NOV<br />2026</div><div id="c0" class="strip">Pemeriksaan rutin bagasi pesawat tentera</div>`,
      anim: () => { wipe("b0", 0.3); fade("a0", T(4.2)); fade("c0", T(6.3)); } },
    { at: T(9.77), html: `<div id="a1" class="slab">5 beg + 1 kotak</div><div id="b1" class="strip">Tanpa pelekat saringan keselamatan</div>`,
      anim: () => { wipe("a1", T(9.8)); fade("b1", T(11.8)); } },
    { at: T(14.06), html: `<div id="a2" class="big">96.64 KG</div><div id="b2" class="strip">Syabu, menurut polis</div><div id="c2" class="slab hot" style="margin-top:26px">RM4.83 juta</div><div id="d2" class="strip">Anggaran nilai</div>`,
      anim: () => { wipe("a2", T(15.0)); fade("b2", T(16.8)); wipe("c2", T(19.7)); fade("d2", T(18.5)); } },
  ];
  scene(0, frame("f0", "assets/maps/subang.jpg", `${MAP} · Fakta: FMT, SAYS, Utusan`, pin("0", PINS.subang.subang, "Pangkalan Udara Subang")) +
    photo("g0", "assets/photos/bukti-rampasan.png", "Bukti rampasan · Foto: New Straits Times (via SAYS)", "", "center 30%") + states("z0", L, 230));
  frameIn("f0", 0.1, -1.5); ken("f0i", 0, sceneEnd(0), 1, 1.12); pop("p0", T(4.3)); fade("l0", T(4.5));
  runStates("z0", L); photoIn("f0", "g0", T(9.9), 1.6, 12.4);
}
// --- Babak 1: laluan sejak Julai ---
{
  const P = PINS.laluan;
  const d1 = `M${P.subang} Q 700 520 ${P.labuan}`, d2 = `M${P.labuan} Q 1240 560 ${P.tawau}`;
  const d3 = `M${P.tawau} Q 1500 500 ${P.filipina}`, d4 = `M${P.tawau} Q 1340 850 ${P.indonesia}`;
  const svg = `<svg class="route" viewBox="0 0 1920 1080">${route("r1a", d1)}${route("r1b", d2)}${route("r1c", d3, true)}${route("r1d", d4, true)}</svg>`;
  const { s } = scene(1, frame("f1", "assets/maps/laluan.jpg", `${MAP} · Fakta: FMT, SAYS, RTM`,
    svg + pin("1a", P.subang, "Subang") + pin("1b", P.labuan, "Labuan", -1) + pin("1c", P.tawau, "Tawau") +
    `<div id="l1d" class="maplbl soft" style="left:${px(P.filipina[0]) - 40}px;top:${px(P.filipina[1]) - 60}px">Filipina</div>` +
    `<div id="l1e" class="maplbl soft" style="left:${px(P.indonesia[0]) + 20}px;top:${px(P.indonesia[1]) - 52}px">Indonesia</div>`) +
    `<div class="col" style="left:1120px;top:210px;width:700px">
      <div id="a3" class="slab">Sejak Julai</div>
      <div id="b3" class="strip">Sindiket dipercayai aktif, menurut polis</div>
      <div id="c3" class="slab hot" style="margin-top:30px">Subang → Labuan → Tawau</div>
      <div id="d3" class="strip">Menaiki pesawat tentera</div>
      <div id="e3" class="strip">Kemudian ke pasaran Filipina dan Indonesia</div>
    </div>`);
  frameIn("f1", s + 0.1, 1.2); ken("f1i", s, 14, 1, 1.06);
  wipe("a3", T(22.6)); fade("b3", T(23.4)); pop("p1a", T(25.7)); fade("l1a", T(25.9));
  draw(["r1ak", "r1a"], T(27.0), 1.3); pop("p1b", T(28.2)); fade("l1b", T(28.4)); wipe("c3", T(27.6)); fade("d3", T(28.6));
  draw(["r1bk", "r1b"], T(28.9), 0.8); pop("p1c", T(29.6)); fade("l1c", T(29.8));
  draw(["r1ck", "r1c", "r1dk", "r1d"], T(30.6), 1.6); fade("l1d", T(31.6)); fade("l1e", T(32.0)); fade("e3", T(30.8));
}
// --- Babak 2: tangkapan ---
{
  const P = PINS.sabah;
  const L = [
    { at: T(33.33), html: `<div id="a4" class="slab">Lembah Klang + Labuan</div><div id="b4" class="strip">Serbuan 17 – 19 November</div>`,
      anim: () => { wipe("a4", T(34.9)); fade("b4", T(35.4)); } },
    { at: T(37.34), html: `<div id="a5" class="slab">Tawau · 20 Nov</div><div id="b5" class="strip">Dua lagi anggota TUDM ditahan</div>`,
      anim: () => { wipe("a5", T(37.4)); fade("b5", T(38.9)); } },
    { at: T(41.69), html: `<div id="a6" class="big">13</div><div id="b6" class="slab">ditahan</div><div id="c6" class="strip">7 anggota TUDM · 6 orang awam</div>`,
      anim: () => { wipe("a6", T(42.5)); wipe("b6", T(42.9)); fade("c6", T(43.9)); } },
    { at: T(46.44), html: `<div id="a7" class="slab hot">Seorang juruterbang TUDM</div><div id="b7" class="strip">Koordinator dan pengangkut, menurut polis</div>`,
      anim: () => { wipe("a7", T(47.5)); fade("b7", T(49.2)); } },
  ];
  const { s } = scene(2, frame("f2", "assets/maps/sabah.jpg", `${MAP} · Fakta: Kosmo, FMT, SAYS, RTM`,
    pin("2a", P.labuan, "Labuan") + pin("2b", P.tawau, "Tawau", -1)) +
    photo("g2", "assets/photos/suspek-reman.png", "Suspek dibawa untuk reman · Foto: Abdul Rahemang Taiming / NST", "Suspek · belum didakwa", "center 25%") + states("z2", L, 260));
  frameIn("f2", s + 0.1, -1.2); ken("f2i", s, 21, 1, 1.07);
  pop("p2a", T(35.8)); fade("l2a", T(36.0)); pop("p2b", T(39.9)); fade("l2b", T(40.1));
  runStates("z2", L); photoIn("f2", "g2", T(41.8), 1.5, 5);
  // gambar suspek hilang sebelum baris juruterbang supaya tiada yang dikaitkan dengan wajah dalam gambar
  tl.push(`tl.to(["#g2", "#g2c"], { opacity: 0, duration: 0.3, ease: "power2.in" }, ${T(46.1)});`);
  tl.push(`tl.to("#f2c", { opacity: 1, duration: 0.3 }, ${T(46.3)});`);
}
// --- Babak 3: reaksi kerajaan ---
{
  const L = [
    { at: T(51.85), html: `<div id="a8" class="slab">Menteri Pertahanan</div><div id="b8" class="strip">Siasatan dalaman, 22 November</div><div id="c8" class="slab" style="margin-top:26px;font-size:52px">Terpencil atau budaya?</div>`,
      anim: () => { wipe("a8", T(52.3)); fade("b8", T(53.3)); wipe("c8", T(55.0)); } },
    { at: T(58.65), html: `<div id="a9" class="slab hot" style="font-size:64px">“Ini khianat kepada negara”</div><div id="b9" class="strip">Perdana Menteri, 27 November</div>`,
      anim: () => { wipe("a9", T(59.6)); fade("b9", T(60.4)); } },
  ];
  const { s } = scene(3, frame("f3", "assets/maps/putrajaya.jpg", `${MAP} · Fakta: FMT, Utusan, Bernama`,
    pin("3", PINS.putrajaya.perdana, "Putrajaya")) + states("z3", L, 280));
  frameIn("f3", s + 0.1, 1.2); ken("f3i", s, 13, 1.1, 1.0); pop("p3", T(52.3)); fade("l3", T(52.5));
  runStates("z3", L);
}
// --- Babak 4: mahkamah ---
{
  const L = [
    { at: T(61.99), html: `<div id="a10" class="kicker">Jumaat · Mahkamah Majistret</div><div id="b10" class="big">27 NOV</div>`,
      anim: () => { wipe("b10", T(63.1)); fade("a10", T(64.7)); } },
    { at: T(66.8), html: `<div id="a11" class="slab">2 leftenan · 1 kapten</div><div id="b11" class="strip">Dan 3 orang awam, didakwa</div>`,
      anim: () => { wipe("a11", T(66.85)); fade("b11", T(68.4)); } },
    { at: T(70.2), html: `<div id="a12" class="slab hot" style="font-size:84px">Seksyen 39B</div><div id="b12" class="strip">Akta Dadah Berbahaya 1952</div>`,
      anim: () => { wipe("a12", T(70.3)); fade("b12", T(72.0)); } },
    { at: T(73.8), html: `<div id="a13" class="slab">Mati atau penjara<br />seumur hidup</div><div id="b13" class="strip">Hukuman jika sabit kesalahan</div>`,
      anim: () => { wipe("a13", T(75.1)); fade("b13", T(74.0)); } },
    { at: T(78.19), html: `<div id="a14" class="slab">Tiada jaminan</div><div id="b14" class="strip">Tiada pengakuan direkodkan</div>`,
      anim: () => { fade("b14", T(78.25)); wipe("a14", T(79.95)); } },
    { at: T(81.28), html: `<div id="a15" class="big" style="font-size:132px">23 FEB<br />2027</div><div id="b15" class="strip">Pengurusan kes</div>`,
      anim: () => { fade("b15", T(81.4)); wipe("a15", T(83.0)); } },
  ];
  const { s } = scene(4, frame("f4", "assets/maps/shahalam.jpg", `${MAP} · Fakta: Kosmo, FMT, SAYS`,
    pin("4", PINS.shahalam.mahkamah, "Mahkamah Shah Alam")) +
    photo("g4", "assets/photos/mahkamah-tertuduh.jpg", "Tertuduh tiba di mahkamah, 27 Nov · Foto: Berita Harian & NST (via SAYS)", "Tertuduh · belum disabitkan", "center 35%") + states("z4", L, 250));
  frameIn("f4", s + 0.1, -1.5); ken("f4i", s, 26, 1, 1.1); pop("p4", T(64.8)); fade("l4", T(65.0));
  runStates("z4", L); photoIn("f4", "g4", T(66.85), -1.0, 19);
}
// --- Babak 5: penutup ---
{
  const { s } = scene(5, frame("f5", "assets/maps/laluan.jpg", `${MAP} · Fakta: SAYS, Buletin TV3`) +
    `<div class="col" style="left:1120px;top:260px;width:700px">
      <div id="a16" class="slab hot" style="font-size:76px">Dalang masih diburu</div>
      <div id="b16" class="strip">Menurut polis</div>
      <div id="c16" class="strip" style="margin-top:30px">Setiap tertuduh dianggap tidak bersalah sehingga dibuktikan sebaliknya</div>
    </div>`);
  frameIn("f5", s + 0.1, 1.2); ken("f5i", s, 8, 1.15, 1.0); wipe("a16", T(85.9)); fade("b16", T(86.6)); fade("c16", T(88.1));
}

// Kad bab + kad akhir
const cardHtml = CARDS.map(([chip, title], i) => {
  const s = cardStart(i);
  tl.push(`tl.fromTo("#kc${i}", { opacity: 0, y: -12 }, { opacity: 1, y: 0, duration: 0.3, ease: "power3.out" }, ${r(s + 0.15)});`);
  tl.push(`tl.fromTo("#kt${i}", { opacity: 0, filter: "blur(12px)" }, { opacity: 1, filter: "blur(0px)", duration: 0.35, ease: "power4.out" }, ${r(s + 0.3)});`);
  return `<div id="card${i}" class="clip card" data-start="${r(s)}" data-duration="${CARD}" data-track-index="5"><div id="kc${i}" class="chip">${chip}</div><div id="kt${i}" class="ctitle">${title}</div></div>`;
}).join("\n      ");
const endS = r(shift(VO_END) + 0.6);
const ctaS = r(endS + TAIL);
tl.push(`tl.fromTo("#cta .chip", { opacity: 0, y: -12 }, { opacity: 1, y: 0, duration: 0.35, ease: "power3.out" }, ${ctaS + 0.15});`);
tl.push(`tl.fromTo("#cta h2", { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 0.5, ease: "expo.out" }, ${ctaS + 0.4});`);
tl.push(`tl.fromTo("#cta .sub", { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.35, ease: "power3.out" }, ${ctaS + 1.0});`);
tl.push(`tl.fromTo("#cta .url", { opacity: 0, scale: 0.92 }, { opacity: 1, scale: 1, duration: 0.5, ease: "back.out(1.6)" }, ${ctaS + 1.5});`);
tl.push(`tl.fromTo("#end > *", { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.4, ease: "power3.out", stagger: 0.05 }, ${endS + 0.1});`);

// Garis masa tarikh
const dateHtml = DATE.map((d, i) => {
  const s = sceneStart(i), e = sceneEnd(i);
  return `<div id="yr${i}" class="clip year" data-start="${r(s)}" data-duration="${r(e - s)}" data-track-index="10">${d}</div>`;
}).join("\n      ");
tl.push(`tl.set("#dot", { x: ${tx(STOP[0])} }, 0);`);
STOP.forEach((st, i) => { if (i) tl.push(`tl.to("#dot", { x: ${tx(st)}, duration: 0.9, ease: "power2.inOut" }, ${r(sceneStart(i) + 0.1)});`); });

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
      #brand i { width: 26px; height: 26px; background: #c8102e; border-radius: 4px; display: block; }
      #handle { position: absolute; right: 60px; top: 34px; font: 400 22px "IBM Plex Mono", monospace; letter-spacing: 0.12em; color: #6b6861; }
      .scene { position: absolute; inset: 0; }
      .frame { position: absolute; background: #f4f1ea; padding: 18px; box-shadow: 0 18px 40px rgba(0,0,0,0.28); }
      .frame .win { position: relative; overflow: hidden; background: #222; width: 900px; height: 506px; }
      .frame img { position: absolute; left: 0; top: 0; width: 100%; height: 100%; object-fit: cover; }
      .frame .tape { position: absolute; left: 50%; top: -22px; width: 170px; height: 44px; margin-left: -85px; background: rgba(226, 211, 150, 0.9); z-index: 3; }
      .credit { position: absolute; font: 400 20px "IBM Plex Mono", monospace; color: #6b6861; }
      .col { position: absolute; display: flex; flex-direction: column; align-items: flex-start; gap: 12px; }
      .kicker { font: 700 28px "IBM Plex Mono", monospace; letter-spacing: 0.16em; text-transform: uppercase; color: #3a3833; }
      .big { font-family: "Archivo Black", sans-serif; font-size: 150px; line-height: 0.95; letter-spacing: -0.01em; }
      .slab { background: #111; color: #f4f1ea; font-family: "Archivo Black", sans-serif; font-size: 62px; line-height: 1.08; padding: 14px 26px 18px; text-transform: uppercase; }
      .slab.hot { background: #c8102e; }
      .strip { background: #f4f1ea; font: 500 29px/1.35 "IBM Plex Mono", monospace; padding: 12px 20px; box-shadow: 0 4px 10px rgba(0,0,0,0.12); max-width: 700px; }
      .stack { display: block; }
      .state { position: absolute; left: 0; top: 0; display: flex; flex-direction: column; align-items: flex-start; gap: 12px; width: 700px; }
      .route { position: absolute; left: 0; top: 0; width: 100%; height: 100%; }
      .pin { position: absolute; width: 26px; height: 26px; margin: -13px 0 0 -13px; }
      .pin > div { width: 100%; height: 100%; border-radius: 50%; background: #c8102e; box-shadow: 0 0 0 5px #111; }
      .maplbl { position: absolute; background: #111; color: #f4f1ea; font: 700 28px "IBM Plex Mono", monospace; padding: 5px 12px; white-space: nowrap; }
      .maplbl.soft { background: rgba(17,17,17,0.82); font-weight: 400; }
      .card { position: absolute; inset: 0; background: #111; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 34px; z-index: 50; }
      .chip { background: #c8102e; color: #f4f1ea; font: 700 32px "IBM Plex Mono", monospace; letter-spacing: 0.14em; padding: 10px 24px; border-radius: 6px; }
      .ctitle { color: #f4f1ea; font-family: "Archivo Black", sans-serif; font-size: 120px; line-height: 1.02; text-align: center; max-width: 1600px; }
      #end { position: absolute; inset: 0; background: #111; z-index: 60; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 24px; color: #f4f1ea; }
      #end h2 { font-family: "Archivo Black", sans-serif; font-size: 84px; font-weight: 400; }
      #end .chip { margin-bottom: 8px; }
      #end p { font: 400 26px/1.5 "IBM Plex Mono", monospace; text-align: center; max-width: 1500px; color: #cfccc5; }
      .ptag { position: absolute; left: 0; bottom: 0; background: #111; color: #f4f1ea; font: 700 28px "IBM Plex Mono", monospace; padding: 8px 16px; text-transform: uppercase; letter-spacing: 0.06em; }
      #cta { position: absolute; inset: 0; background: #c8102e; z-index: 61; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 26px; color: #f4f1ea; }
      #cta .chip { background: #111; }
      #cta h2 { font-family: "Archivo Black", sans-serif; font-size: 150px; font-weight: 400; line-height: 1; text-transform: uppercase; }
      #cta .sub { font: 700 48px Inter, sans-serif; }
      #cta .url { margin-top: 18px; background: #f4f1ea; color: #111; font-family: "Archivo Black", sans-serif; font-size: 88px; padding: 14px 44px 20px; border-radius: 10px; }
      #line { position: absolute; left: ${X0}px; top: 986px; width: ${X1 - X0}px; height: 3px; background: #111; }
      .tick { position: absolute; top: 978px; width: 3px; height: 19px; background: #111; }
      .tickl { position: absolute; top: 1004px; width: 120px; margin-left: -60px; text-align: center; font: 400 20px "IBM Plex Mono", monospace; color: #4f4c46; }
      #dot { position: absolute; left: -13px; top: 974px; width: 26px; height: 26px; border-radius: 50%; background: #c8102e; box-shadow: 0 0 0 4px #f4f1ea; }
      .year { position: absolute; left: 60px; top: 948px; width: 200px; text-align: center; background: #f4f1ea; font-family: "Archivo Black", sans-serif; font-size: 42px; padding: 12px 0 14px; border-radius: 6px; box-shadow: 0 4px 10px rgba(0,0,0,0.15); }
      .cap { position: absolute; left: 0; width: 1920px; top: 856px; display: flex; justify-content: center; z-index: 40; }
      .cap span { background: rgba(17, 17, 17, 0.92); color: #f4f1ea; font: 700 38px Inter, sans-serif; padding: 12px 26px; border-radius: 8px; }
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="${TOTAL}" data-width="1920" data-height="1080">
      <div id="bg"></div>
      <div id="brand" data-layout-ignore><i></i>SELUDUP DADAH GUNA ASET TUDM</div>
      <div id="handle" data-layout-ignore>ammarfirdaus</div>
      <div id="line"></div>
      ${TICKS.map((y, i) => `<div class="tick" style="left:${tx(i)}px"></div><div class="tickl" style="left:${tx(i)}px" data-layout-ignore>${y}</div>`).join("")}
      <div id="dot"></div>
      ${dateHtml}
      ${scenes.join("\n      ")}
      <div id="caps" data-track-kind="captions">
        ${capHtml}
      </div>
      ${cardHtml}
      <div id="end" class="clip" data-start="${endS}" data-duration="${TAIL}" data-track-index="6">
        <div class="chip">KES MASIH BERJALAN</div>
        <h2>Pengurusan kes: 23 Februari 2027</h2>
        <p>Sumber: FMT · Kosmo · Utusan Malaysia · Bernama (Siakap Keli) · SAYS · Berita RTM · Media Selangor · Buletin TV3</p>
        <p>Foto: New Straits Times · Berita Harian · Abdul Rahemang Taiming/NST (via SAYS) · Peta: Esri, Maxar, Earthstar Geographics</p>
        <p>Suara: Google AI Studio (Gemini TTS) · Muzik: “Documentary Suspense” oleh leberch (Pixabay)</p>
        <p>Suntingan: ammarfirdaus</p>
      </div>
      <div id="cta" class="clip" data-start="${r(endS + TAIL)}" data-duration="${r(TOTAL - endS - TAIL)}" data-track-index="7">
        <div class="chip">NAK BUAT DOKUMENTARI MACAM NI?</div>
        <h2>Dapatkan ebook</h2>
        <div class="sub">Buat dokumentari dengan Claude</div>
        <div class="url">ammarcreava.my</div>
      </div>
      ${pieces}
      <audio id="muzik" class="clip" data-start="0" data-duration="${TOTAL}" data-track-index="31" data-volume="0.2" data-fade-in="1.5" data-fade-out="3" src="assets/audio/muzik-suspen.mp3"></audio>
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
