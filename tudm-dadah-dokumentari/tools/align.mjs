// Jajarkan frasa skrip kepada segmen suara (antara jeda) dengan DP.
import { execSync } from "node:child_process";
import { writeFileSync } from "node:fs";
const TEXT = `Selasa, tujuh belas November dua ribu dua puluh enam. Pangkalan Udara Subang. Dalam pemeriksaan rutin bagasi untuk sebuah pesawat tentera, lima beg dan sebuah kotak ditemui tanpa pelekat saringan keselamatan. Di dalamnya, sembilan puluh enam perpuluhan enam empat kilogram syabu. Anggaran nilainya, empat perpuluhan lapan tiga juta ringgit. | Polis percaya sindiket ini aktif sejak Julai. Dadah dipercayai dibawa menaiki pesawat tentera dari Semenanjung ke Labuan dan Tawau, sebelum dihantar ke pasaran Filipina dan Indonesia. | Dalam tiga hari, serbuan dibuat di Lembah Klang dan Labuan. Pada dua puluh November, dua lagi anggota TUDM ditahan di Tawau. Jumlahnya, tiga belas orang. Tujuh daripadanya anggota TUDM. Menurut polis, seorang juruterbang TUDM bertindak sebagai koordinator, dan juga pengangkut. | Menteri Pertahanan mengarahkan siasatan dalaman: adakah ini kes terpencil, atau sudah menjadi budaya. Perdana Menteri menyifatkannya sebagai khianat kepada negara. | Jumaat, dua puluh tujuh November. Mahkamah Majistret Shah Alam. Dua leftenan, seorang kapten dan tiga orang awam didakwa di bawah Seksyen tiga puluh sembilan B, Akta Dadah Berbahaya. Jika sabit kesalahan, hukumannya mati, atau penjara seumur hidup. Tiada pengakuan direkodkan. Tiada jaminan. Pengurusan kes ditetapkan dua puluh tiga Februari, dua ribu dua puluh tujuh. | Dalang sindiket ini masih diburu. Dan setiap tertuduh dianggap tidak bersalah, sehingga dibuktikan sebaliknya.`;
const P = TEXT.replace(/\s*\|\s*/g, " | ").split(/(?<=[,.:])\s+/).map((s) => s.trim()).filter(Boolean);
const phrases = []; let block = 0;
for (let p of P) { if (p.startsWith("| ")) { block++; p = p.slice(2); } phrases.push({ t: p, b: block, w: p.replace(/[^a-zA-Z]/g, "").length + 4 }); }
const out = execSync(`ffmpeg -hide_banner -i assets/audio/vo.wav -af silencedetect=noise=-34dB:d=0.2 -f null - 2>&1`).toString();
const ss = [...out.matchAll(/silence_start: ([\d.]+)/g)].map((m) => +m[1]), se = [...out.matchAll(/silence_end: ([\d.]+)/g)].map((m) => +m[1]);
const segs = []; let t = 0;
for (let i = 0; i < ss.length; i++) { if (ss[i] > t + 0.05) segs.push([t, ss[i]]); t = se[i]; }
if (t < 92.2) segs.push([t, 92.26]);
const D = segs.map(([a, b]) => b - a), W = phrases.map((p) => p.w);
const k = D.reduce((a, b) => a + b) / W.reduce((a, b) => a + b);
const n = phrases.length, m = segs.length, INF = 1e18;
const dp = Array.from({ length: n + 1 }, () => Array(m + 1).fill(INF)), bk = Array.from({ length: n + 1 }, () => Array(m + 1).fill(null));
dp[0][0] = 0;
for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { if (dp[i][j] >= INF) continue;
  for (let a = 1; a <= 4 && i + a <= n; a++) for (let c = 1; c <= 4 && j + c <= m; c++) {
    if (a > 1 && c > 1) continue;
    let w = 0; for (let x = i; x < i + a; x++) w += W[x];
    let d = 0; for (let y = j; y < j + c; y++) d += D[y];
    const cost = ((d - k * w) / Math.max(0.5, k * w)) ** 2 + (a > 1 ? 0.6 * (a - 1) : 0) + (c > 1 ? 0.25 * (c - 1) : 0);
    if (dp[i][j] + cost < dp[i + a][j + c]) { dp[i + a][j + c] = dp[i][j] + cost; bk[i + a][j + c] = [a, c]; } } }
const groups = []; let i = n, j = m;
while (i > 0) { const [a, c] = bk[i][j]; groups.unshift({ ph: phrases.slice(i - a, i), seg: [segs[j - c][0], segs[j - 1][1]] }); i -= a; j -= c; }
// frasa berkumpul dalam satu segmen: bahagi ikut panjang
const subs = [];
for (const g of groups) { const tot = g.ph.reduce((s, p) => s + p.w, 0); let t0 = g.seg[0];
  for (const p of g.ph) { const d = (g.seg[1] - g.seg[0]) * p.w / tot; subs.push([+t0.toFixed(2), +(t0 + d).toFixed(2), p.t, p.b]); t0 += d; } }
writeFileSync("assets/audio/subs.json", JSON.stringify(subs));
subs.forEach((s) => console.log(s[3], s[0].toFixed(2), s[1].toFixed(2), s[2]));
