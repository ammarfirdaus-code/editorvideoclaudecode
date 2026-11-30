// Bakar peta satelit Esri World Imagery (1920x1080) dan cetak koordinat piksel pin.
import { writeFileSync } from "node:fs";
const R = 6378137, mx = (lon) => (lon * Math.PI / 180) * R,
  my = (lat) => R * Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI / 180) / 2));
const W = 1920, H = 1080;
const MAPS = {
  subang:  { c: [101.556, 3.128], wkm: 6,    pins: { subang: [101.549, 3.1306] } },
  laluan:  { c: [112.5, 6.0],     wkm: 3300, pins: { subang: [101.549, 3.1306], labuan: [115.25, 5.30], tawau: [118.12, 4.32], filipina: [122.0, 10.5], indonesia: [117.0, -1.0] } },
  sabah:   { c: [116.6, 5.0],     wkm: 700,  pins: { labuan: [115.25, 5.30], tawau: [118.12, 4.32] } },
  shahalam:{ c: [101.52, 3.074],  wkm: 4,    pins: { mahkamah: [101.5183, 3.0733] } },
  putrajaya:{ c: [101.69, 2.93], wkm: 6, pins: { perdana: [101.6964, 2.9264] } },
};
const out = {};
for (const [k, m] of Object.entries(MAPS)) {
  const cx = mx(m.c[0]), cy = my(m.c[1]);
  // lebar dalam meter mercator: skala ikut latitud
  const half = (m.wkm * 1000 / Math.cos(m.c[1] * Math.PI / 180)) / 2, halfH = half * H / W;
  const bb = [cx - half, cy - halfH, cx + half, cy + halfH];
  const url = `https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=${bb.join(",")}&bboxSR=3857&imageSR=3857&size=${W},${H}&format=jpg&f=image`;
  const res = await fetch(url); const buf = Buffer.from(await res.arrayBuffer());
  writeFileSync(`assets/maps/${k}.jpg`, buf);
  out[k] = Object.fromEntries(Object.entries(m.pins).map(([n, [lo, la]]) => [n, [Math.round((mx(lo) - bb[0]) / (bb[2] - bb[0]) * W), Math.round((bb[3] - my(la)) / (bb[3] - bb[1]) * H)]]));
  console.log(k, res.status, buf.length);
}
writeFileSync("assets/maps/pins.json", JSON.stringify(out, null, 1));
console.log(JSON.stringify(out));
