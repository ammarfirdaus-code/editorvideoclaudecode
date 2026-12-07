// 10 rain-scene styles drawn on canvas. Same scene (girl + umbrella walking in rain at night),
// ten looks. Every draw is a pure function of t so frames can be seeked.
(function () {
  const TAU = Math.PI * 2;
  const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const lerp = (a, b, k) => a + (b - a) * k;
  const T = (k, d) => (window.SCENE_TXT && window.SCENE_TXT[k]) || d; // per-language in-scene labels

  // ---- shared geometry (unit u = H/100) ----------------------------------
  function pose(W, H, t, o = {}) {
    const u = H / 100;
    const gy = (o.ground || 0.8) * H;
    const ph = t * 2.1 * TAU;
    const x = W * (o.cx || 0.47) + Math.sin(t * 0.6) * u * 0.6;
    const bob = -Math.abs(Math.sin(ph / 2)) * u * 0.5;
    const sw = Math.sin(ph / 2) * u * 2.6;
    const y = gy + bob;
    return {
      u, gy, x, y, sw,
      head: { x: x + u * 0.3, y: y - u * 35, r: u * 3.3 },
      shL: { x: x - u * 3.6, y: y - u * 30.5 }, shR: { x: x + u * 3.6, y: y - u * 30.5 },
      hemL: { x: x - u * 6, y: y - u * 10 }, hemR: { x: x + u * 6, y: y - u * 10 },
      footL: { x: x - u * 1.6 + sw, y: gy }, footR: { x: x + u * 1.6 - sw, y: gy },
      hipL: { x: x - u * 1.6, y: y - u * 11 }, hipR: { x: x + u * 1.6, y: y - u * 11 },
      hand: { x: x + u * 5.2, y: y - u * 22.5 },
      umb: { x: x + u * 4.4, y: y - u * 44, R: u * 15.5, tilt: -0.14 + Math.sin(t * 1.3) * 0.02 },
    };
  }
  function canopyPath(P, R = P.umb.R) {
    const { x, y, tilt } = P.umb;
    const p = new Path2D();
    const ribs = 8;
    const pts = [];
    for (let i = 0; i <= ribs; i++) {
      const px = -R + (2 * R * i) / ribs;
      pts.push([px, R * (0.05 + 0.12 * (px / R) ** 2)]); // rim points, slight droop at the tips
    }
    const rot = (px, py) => [x + px * Math.cos(tilt) - py * Math.sin(tilt), y + px * Math.sin(tilt) + py * Math.cos(tilt)];
    // dome
    const steps = 40;
    for (let i = 0; i <= steps; i++) {
      const a = Math.PI + (i / steps) * Math.PI;
      const [px, py] = rot(Math.cos(a) * R, Math.sin(a) * R * 0.67 + R * 0.17);
      i ? p.lineTo(px, py) : p.moveTo(px, py);
    }
    // scalloped edge back
    for (let i = ribs; i > 0; i--) {
      const [ax, ay] = pts[i], [bx, by] = pts[i - 1];
      const [cx, cy] = rot((ax + bx) / 2, (ay + by) / 2 - R * 0.09);
      const [ex, ey] = rot(bx, by);
      p.quadraticCurveTo(cx, cy, ex, ey);
    }
    p.closePath();
    p.ribs = pts.map(([px, py]) => rot(px, py));
    p.top = rot(0, -R * 0.5 - R * 0.04);
    return p;
  }
  function coatPath(P) {
    const p = new Path2D();
    p.moveTo(P.shL.x, P.shL.y);
    p.quadraticCurveTo(P.x, P.shL.y - P.u * 1.2, P.shR.x, P.shR.y);
    p.lineTo(P.hemR.x, P.hemR.y);
    p.quadraticCurveTo(P.x, P.hemR.y + P.u * 1.4, P.hemL.x, P.hemL.y);
    p.closePath();
    return p;
  }
  function legs(ctx, P, color, w) {
    ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(P.hipL.x, P.hemL.y - P.u); ctx.lineTo(P.footL.x, P.footL.y - P.u * 0.8);
    ctx.moveTo(P.hipR.x, P.hemR.y - P.u); ctx.lineTo(P.footR.x, P.footR.y - P.u * 0.8);
    ctx.stroke();
  }
  function boots(ctx, P, color) {
    ctx.fillStyle = color;
    for (const f of [P.footL, P.footR]) {
      ctx.beginPath(); ctx.ellipse(f.x + P.u * 0.6, f.y - P.u * 0.7, P.u * 1.5, P.u * 0.9, 0, 0, TAU); ctx.fill();
    }
  }
  function armPath(P) {
    const p = new Path2D();
    p.moveTo(P.shR.x - P.u * 0.5, P.shR.y + P.u * 0.8);
    p.quadraticCurveTo(P.shR.x + P.u * 3, P.shR.y + P.u * 5, P.hand.x, P.hand.y);
    return p;
  }
  // full filled figure with palette
  function figure(ctx, P, c) {
    const u = P.u;
    legs(ctx, P, c.leg, u * 1.6);
    boots(ctx, P, c.boot);
    // hair back
    ctx.fillStyle = c.hair;
    ctx.beginPath(); ctx.ellipse(P.head.x - u * 0.6, P.head.y + u * 0.6, P.head.r * 1.18, P.head.r * 1.35, 0, 0, TAU); ctx.fill();
    // coat
    ctx.fillStyle = c.coat; ctx.fill(coatPath(P));
    if (c.coatShade) {
      ctx.save(); ctx.clip(coatPath(P)); ctx.fillStyle = c.coatShade;
      ctx.fillRect(P.x - u * 1, P.shL.y - u * 2, u * 12, u * 25); ctx.restore();
    }
    if (c.belt) { ctx.fillStyle = c.belt; ctx.fillRect(P.x - u * 4.6, P.y - u * 20, u * 9.2, u * 1.1); }
    // face
    ctx.fillStyle = c.skin;
    ctx.beginPath(); ctx.arc(P.head.x + u * 0.5, P.head.y, P.head.r * 0.92, 0, TAU); ctx.fill();
    // bangs
    ctx.fillStyle = c.hair;
    ctx.beginPath(); ctx.arc(P.head.x, P.head.y - u * 0.6, P.head.r * 1.02, Math.PI * 1.02, Math.PI * 1.98); ctx.fill();
    ctx.fillRect(P.head.x - P.head.r * 1.05, P.head.y - u * 0.8, u * 2.2, u * 4.2);
    // arm + handle
    ctx.strokeStyle = c.coat; ctx.lineWidth = u * 2; ctx.lineCap = 'round'; ctx.stroke(armPath(P));
    ctx.fillStyle = c.skin; ctx.beginPath(); ctx.arc(P.hand.x, P.hand.y, u * 0.95, 0, TAU); ctx.fill();
    shaft(ctx, P, c.shaft, u * 0.55);
    // canopy
    const cp = canopyPath(P);
    ctx.fillStyle = c.umb; ctx.fill(cp);
    if (c.umbShade) {
      ctx.save(); ctx.clip(cp); ctx.fillStyle = c.umbShade;
      ctx.beginPath(); ctx.ellipse(P.umb.x + P.umb.R * 0.5, P.umb.y + P.umb.R * 0.2, P.umb.R * 0.7, P.umb.R, 0.3, 0, TAU); ctx.fill(); ctx.restore();
    }
    if (c.ribs) {
      ctx.strokeStyle = c.ribs; ctx.lineWidth = u * 0.3;
      for (const [rx, ry] of cp.ribs) { ctx.beginPath(); ctx.moveTo(cp.top[0], cp.top[1]); ctx.lineTo(rx, ry); ctx.stroke(); }
    }
    return cp;
  }
  function shaft(ctx, P, color, w) {
    ctx.strokeStyle = color; ctx.lineWidth = w;
    ctx.beginPath(); ctx.moveTo(P.hand.x - P.u * 0.4, P.hand.y + P.u * 1.4);
    ctx.quadraticCurveTo(P.hand.x - P.u * 1.4, P.hand.y + P.u * 1.6, P.hand.x - P.u * 1.2, P.hand.y + P.u * 0.4);
    ctx.moveTo(P.hand.x - P.u * 0.4, P.hand.y + P.u * 1.4);
    ctx.lineTo(P.umb.x, P.umb.y - P.umb.R * 0.35); ctx.stroke();
  }
  function rain(ctx, W, H, t, o = {}) {
    const n = o.n || 90, len = o.len || H * 0.035, sp = o.speed || H * 1.3;
    ctx.strokeStyle = o.color || 'rgba(255,255,255,0.45)'; ctx.lineWidth = o.w || Math.max(1, W / 360);
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const x = hash(i) * W * 1.2 - W * 0.1, s = sp * (0.7 + hash(i + 9) * 0.6);
      const y = ((hash(i + 3) * H + t * s) % (H + len)) - len;
      const dx = len * 0.18;
      ctx.moveTo(x, y); ctx.lineTo(x - dx, y + len);
    }
    ctx.stroke();
  }
  function ripples(ctx, P, t, color, n = 3, scale = 1) {
    ctx.strokeStyle = color; ctx.lineWidth = P.u * 0.35;
    for (let i = 0; i < n; i++) {
      const k = ((t * 0.7 + i / n) % 1);
      ctx.globalAlpha = (1 - k) * 0.9;
      ctx.beginPath(); ctx.ellipse(P.x, P.gy + P.u * 0.6, P.u * (4 + k * 12) * scale, P.u * (1 + k * 2.6) * scale, 0, 0, TAU); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  function windows(ctx, W, H, t, o) {
    const { x0, y0, cols, rows, w, h, gx, gy, color, off, scroll = 0 } = o;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const xx = x0 + c * (w + gx) - (scroll % (w + gx)), yy = y0 + r * (h + gy);
      const lit = hash(r * 13 + Math.floor(c + scroll / (w + gx)) * 7) > 0.28;
      ctx.fillStyle = lit ? color : off; ctx.fillRect(xx, yy, w, h);
    }
  }
  function lantern(ctx, x, y, s, c1, c2, glow) {
    if (glow) { const g = ctx.createRadialGradient(x, y, 0, x, y, s * 4); g.addColorStop(0, glow); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(x - s * 4, y - s * 4, s * 8, s * 8); }
    ctx.fillStyle = c1; ctx.beginPath(); ctx.ellipse(x, y, s * 0.8, s, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = c2; ctx.fillRect(x - s * 0.5, y - s * 1.15, s, s * 0.25); ctx.fillRect(x - s * 0.5, y + s * 0.9, s, s * 0.25);
  }

  // ---- 1. 8-Bit Quest ----------------------------------------------------
  const off = {};
  function buf(key, w, h) { let c = off[key]; if (!c || c.width !== w || c.height !== h) { c = off[key] = document.createElement('canvas'); c.width = w; c.height = h; } return c; }
  function pixel(ctx, W, H, t) {
    const px = Math.max(4, Math.round(W / 90));
    const w = Math.ceil(W / px), h = Math.ceil(H / px);
    const b = buf('pix', w, h), c = b.getContext('2d');
    c.imageSmoothingEnabled = false;
    c.fillStyle = '#1b1240'; c.fillRect(0, 0, w, h);
    // sky stripes
    for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#24175a' : '#1d1350'; c.fillRect(0, i * h * 0.04, w, h * 0.04); }
    c.fillStyle = '#f4f1ff'; c.fillRect(Math.round(w * 0.8), Math.round(h * 0.06), 4, 4);
    c.fillStyle = '#1b1240'; c.fillRect(Math.round(w * 0.8) + 2, Math.round(h * 0.06), 2, 2);
    // building
    c.fillStyle = '#6b3b12'; c.fillRect(0, Math.round(h * 0.22), w, Math.round(h * 0.58));
    c.fillStyle = '#3d1e08'; for (let x = 0; x < w; x += 6) c.fillRect(x, Math.round(h * 0.22), 1, Math.round(h * 0.58));
    windows(c, w, h, t, { x0: 4, y0: Math.round(h * 0.28), cols: 12, rows: 6, w: 4, h: 5, gx: 2, gy: 2, color: '#ffc83a', off: '#7a4a10', scroll: t * 6 });
    c.fillStyle = '#2a1a4a'; c.fillRect(Math.round(w * 0.3), Math.round(h * 0.08), Math.round(w * 0.4), 5);
    c.fillStyle = '#ffc83a'; c.fillRect(Math.round(w * 0.3) + 1, Math.round(h * 0.08) + 1, Math.round(w * 0.4) - 2, 3);
    lantern(c, w * 0.12, h * 0.36, 3, '#e23b5a', '#2b1205');
    // ground
    c.fillStyle = '#2b2160'; c.fillRect(0, Math.round(h * 0.8), w, h);
    for (let x = 0; x < w; x += 4) { c.fillStyle = (x / 4 + Math.floor(t * 8)) % 2 ? '#3a2d7a' : '#4b3a9a'; c.fillRect(x, Math.round(h * 0.8), 2, 1); }
    const P = pose(w, h, t);
    figure(c, P, { leg: '#120c2a', boot: '#120c2a', hair: '#1a1030', coat: '#28306e', coatShade: 'rgba(0,0,0,0.25)', skin: '#ffd2a8', shaft: '#2b1a10', umb: '#9b5cff', umbShade: 'rgba(60,0,120,0.35)', belt: '#ffc83a' });
    rain(c, w, h, t, { n: 45, len: 4, color: 'rgba(170,190,255,0.8)', w: 1, speed: h * 1.2 });
    // HUD
    const s = Math.max(1, Math.round(w / 90));
    const cols = ['#ff5a7a', '#5ac8ff', '#ffc83a', '#7ee081', '#b388ff', '#ff9a3a'];
    for (let i = 0; i < 6; i++) { c.fillStyle = cols[i]; c.fillRect(Math.round(w * 0.06 + i * w * 0.155), Math.round(h * 0.92), 6, 3); c.fillStyle = '#ddd'; c.fillRect(Math.round(w * 0.06 + i * w * 0.155) + 3, Math.round(h * 0.92) + 3, 1, 3); }
    ctx.imageSmoothingEnabled = false; ctx.drawImage(b, 0, 0, w * px, h * px); ctx.imageSmoothingEnabled = true;
    ctx.fillStyle = '#1b1240'; ctx.font = `700 ${Math.round(W * 0.034)}px 'Space Mono', monospace`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(T('quest', 'RAIN QUEST'), W * 0.5, H * 0.08 * 1 + px * 2.5);
    ctx.fillStyle = '#fff'; ctx.font = `700 ${Math.round(W * 0.028)}px 'Space Mono', monospace`;
    ctx.fillText('+10', P.x * px + W * 0.12, (P.head.y) * px + Math.sin(t * 6) * 6);
  }

  // ---- 2. Chalk Doodle ---------------------------------------------------
  function chalkStroke(ctx, path, w, color, seed) {
    for (let k = 0; k < 3; k++) {
      ctx.save(); ctx.translate((hash(seed + k) - 0.5) * w * 0.8, (hash(seed + k + 5) - 0.5) * w * 0.8);
      ctx.strokeStyle = color; ctx.globalAlpha = 0.55; ctx.lineWidth = w * (1 - k * 0.25); ctx.stroke(path); ctx.restore();
    }
    ctx.globalAlpha = 1;
  }
  function chalk(ctx, W, H, t) {
    const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#2f5d4a'); g.addColorStop(1, '#244a3b');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 160; i++) { ctx.fillStyle = `rgba(255,255,255,${0.03 + hash(i) * 0.04})`; ctx.fillRect(hash(i + 1) * W, hash(i + 2) * H, W * 0.05 * hash(i + 3), 2); }
    const jit = Math.floor(t * 8);
    ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    ctx.font = `600 italic ${Math.round(W * 0.085)}px 'Fraunces', serif`; ctx.fillText(T('night', 'Rainy Night 101'), W * 0.08, H * 0.1);
    ctx.font = `500 ${Math.round(W * 0.04)}px 'Space Mono', monospace`; ctx.fillStyle = 'rgba(230,220,255,0.75)';
    ctx.fillText(T('umbRain', 'UMBRELLA + RAIN'), W * 0.12, H * 0.16);
    const P = pose(W, H, t);
    const u = P.u;
    // ground line + lamp
    const gl = new Path2D(); gl.moveTo(W * 0.05, P.gy + u); gl.lineTo(W * 0.95, P.gy + u * 0.5); chalkStroke(ctx, gl, u * 0.5, '#fff', jit);
    const lamp = new Path2D(); lamp.moveTo(W * 0.14, P.gy); lamp.lineTo(W * 0.14, H * 0.32); lamp.lineTo(W * 0.24, H * 0.32); chalkStroke(ctx, lamp, u * 0.5, '#fff', jit + 2);
    const lb = new Path2D(); lb.ellipse(W * 0.24, H * 0.345, u * 2, u * 2.4, 0, 0, TAU); chalkStroke(ctx, lb, u * 0.5, '#ffd86b', jit + 3);
    // figure in chalk
    const coat = coatPath(P); ctx.fillStyle = 'rgba(120,150,230,0.35)'; ctx.fill(coat); chalkStroke(ctx, coat, u * 0.5, '#cfe0ff', jit + 4);
    const hd = new Path2D(); hd.arc(P.head.x, P.head.y, P.head.r, 0, TAU); chalkStroke(ctx, hd, u * 0.5, '#fff', jit + 5);
    const lg = new Path2D(); lg.moveTo(P.hipL.x, P.hemL.y); lg.lineTo(P.footL.x, P.footL.y); lg.moveTo(P.hipR.x, P.hemR.y); lg.lineTo(P.footR.x, P.footR.y);
    chalkStroke(ctx, lg, u * 0.6, '#fff', jit + 6); chalkStroke(ctx, armPath(P), u * 0.5, '#fff', jit + 7);
    const sh = new Path2D(); sh.moveTo(P.hand.x, P.hand.y + u); sh.lineTo(P.umb.x, P.umb.y - P.umb.R * 0.35); chalkStroke(ctx, sh, u * 0.4, '#fff', jit + 8);
    const cp = canopyPath(P); ctx.fillStyle = 'rgba(200,140,255,0.45)'; ctx.fill(cp); chalkStroke(ctx, cp, u * 0.55, '#e7c8ff', jit + 9);
    // label arrows
    const ar = new Path2D(); ar.moveTo(W * 0.78, H * 0.2); ar.quadraticCurveTo(W * 0.85, H * 0.26, P.umb.x + P.umb.R * 0.6, P.umb.y - P.umb.R * 0.4); chalkStroke(ctx, ar, u * 0.35, '#fff', jit + 10);
    ctx.fillStyle = '#fff'; ctx.font = `500 ${Math.round(W * 0.035)}px 'Space Mono', monospace`; ctx.fillText(T('umbLow', 'umbrella'), W * 0.66, H * 0.195);
    // chalk rain dashes
    rain(ctx, W, H, t, { n: 60, color: 'rgba(255,255,255,0.55)', w: u * 0.35, len: H * 0.025, speed: H * 0.9 });
    // chalk tray
    ctx.fillStyle = '#8a6a4a'; ctx.fillRect(0, H * 0.965, W, H * 0.035);
    const cc = ['#fff', '#ffd86b', '#c9a2ff', '#8fd3ff', '#ff9ab0'];
    cc.forEach((col, i) => { ctx.fillStyle = col; ctx.fillRect(W * (0.1 + i * 0.12), H * 0.955, W * 0.07, H * 0.012); });
  }

  // ---- 3. Golden Neon (purple-gold) --------------------------------------
  function glowStroke(ctx, path, color, w, blur) {
    ctx.save(); ctx.shadowColor = color; ctx.shadowBlur = blur; ctx.strokeStyle = color; ctx.lineWidth = w; ctx.stroke(path); ctx.stroke(path); ctx.restore();
  }
  function neon(ctx, W, H, t) {
    ctx.fillStyle = '#0b0714'; ctx.fillRect(0, 0, W, H);
    // faint facade lines
    ctx.strokeStyle = 'rgba(255,200,120,0.08)'; ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) { ctx.strokeRect(W * 0.08 + i * W * 0.16, H * 0.2, W * 0.12, H * 0.5); }
    const P = pose(W, H, t, { cx: 0.5 });
    const u = P.u;
    // spotlight cone
    const cone = ctx.createLinearGradient(0, 0, 0, P.gy);
    cone.addColorStop(0, 'rgba(255,210,140,0.28)'); cone.addColorStop(1, 'rgba(255,210,140,0.02)');
    ctx.fillStyle = cone; ctx.beginPath(); ctx.moveTo(W * 0.46, 0); ctx.lineTo(W * 0.54, 0); ctx.lineTo(W * 0.85, P.gy); ctx.lineTo(W * 0.15, P.gy); ctx.closePath(); ctx.fill();
    rain(ctx, W, H, t, { n: 70, color: 'rgba(255,220,170,0.35)' });
    const gold = '#ffcf7a', vio = '#c08bff';
    // dress silhouette (filled black) + glow outline
    const dress = new Path2D();
    dress.moveTo(P.shL.x + u, P.shL.y); dress.lineTo(P.shR.x - u, P.shR.y); dress.lineTo(P.hemR.x + u * 1.5, P.y - u * 4); dress.lineTo(P.hemL.x - u * 1.5, P.y - u * 4); dress.closePath();
    ctx.fillStyle = '#000'; ctx.fill(dress); glowStroke(ctx, dress, gold, u * 0.4, u * 2);
    const hd = new Path2D(); hd.arc(P.head.x, P.head.y, P.head.r, 0, TAU); ctx.fillStyle = '#000'; ctx.fill(hd); glowStroke(ctx, hd, gold, u * 0.4, u * 2);
    const lg = new Path2D(); lg.moveTo(P.hipL.x, P.y - u * 4); lg.lineTo(P.footL.x, P.footL.y); lg.moveTo(P.hipR.x, P.y - u * 4); lg.lineTo(P.footR.x, P.footR.y); glowStroke(ctx, lg, gold, u * 0.4, u * 2);
    glowStroke(ctx, armPath(P), gold, u * 0.4, u * 2);
    const sh = new Path2D(); sh.moveTo(P.hand.x, P.hand.y); sh.lineTo(P.umb.x, P.umb.y - P.umb.R * 0.35); glowStroke(ctx, sh, gold, u * 0.35, u * 2);
    const cp = canopyPath(P);
    const ug = ctx.createLinearGradient(0, P.umb.y - P.umb.R, 0, P.umb.y + P.umb.R * 0.4); ug.addColorStop(0, 'rgba(192,139,255,0.55)'); ug.addColorStop(1, 'rgba(192,139,255,0.15)');
    ctx.fillStyle = ug; ctx.fill(cp); glowStroke(ctx, cp, vio, u * 0.5, u * 3);
    ctx.save(); ctx.shadowColor = vio; ctx.shadowBlur = u * 2; ctx.strokeStyle = vio; ctx.lineWidth = u * 0.25;
    for (const [rx, ry] of cp.ribs) { ctx.beginPath(); ctx.moveTo(cp.top[0], cp.top[1]); ctx.lineTo(rx, ry); ctx.stroke(); } ctx.restore();
    // ground glow ring
    const pulse = 0.75 + Math.sin(t * 4) * 0.25;
    ctx.save(); ctx.shadowColor = gold; ctx.shadowBlur = u * 4; ctx.strokeStyle = `rgba(255,207,122,${pulse})`; ctx.lineWidth = u * 0.5;
    ctx.beginPath(); ctx.ellipse(P.x, P.gy, u * 9, u * 2, 0, 0, TAU); ctx.stroke(); ctx.restore();
  }

  // ---- 4. Retro Console (low-poly) ---------------------------------------
  function tri(ctx, pts, col) { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]); ctx.closePath(); ctx.fill(); }
  function retro(ctx, W, H, t) {
    const sc = 3; const w = Math.ceil(W / sc), h = Math.ceil(H / sc);
    const b = buf('retro', w, h), c = b.getContext('2d');
    c.fillStyle = '#140f2e'; c.fillRect(0, 0, w, h);
    // facade polys
    tri(c, [0, h * 0.18, w, h * 0.12, w, h * 0.8, 0, h * 0.8], '#3a1f1a');
    tri(c, [0, h * 0.18, w, h * 0.12, w, h * 0.2, 0, h * 0.25], '#5a2a1c');
    for (let i = 0; i < 4; i++) {
      const x = w * 0.05 + i * w * 0.25 - ((t * 8) % (w * 0.25));
      tri(c, [x, h * 0.3, x + w * 0.16, h * 0.29, x + w * 0.16, h * 0.62, x, h * 0.63], '#f0a43a');
      tri(c, [x, h * 0.3, x + w * 0.16, h * 0.29, x, h * 0.63], '#ffc35a');
      c.fillStyle = '#3a1f1a'; c.fillRect(x + w * 0.075, h * 0.3, 2, h * 0.33);
    }
    lantern(c, w * 0.86, h * 0.26, 6, '#7c4dff', '#1a0f2a', 'rgba(150,100,255,0.4)');
    // wet ground with reflections
    tri(c, [0, h * 0.8, w, h * 0.8, w, h, 0, h], '#221a3d');
    for (let i = 0; i < 4; i++) { const x = w * 0.05 + i * w * 0.25 - ((t * 8) % (w * 0.25)); c.fillStyle = 'rgba(255,180,80,0.22)'; c.fillRect(x, h * 0.82, w * 0.16, h * 0.12); }
    const P = pose(w, h, t);
    const u = P.u;
    legs(c, P, '#15132a', u * 1.8); boots(c, P, '#15132a');
    // low-poly coat: two tones
    tri(c, [P.shL.x, P.shL.y, P.x, P.shL.y - u, P.x, P.hemL.y + u, P.hemL.x, P.hemL.y], '#2c3a8a');
    tri(c, [P.x, P.shL.y - u, P.shR.x, P.shR.y, P.hemR.x, P.hemR.y, P.x, P.hemL.y + u], '#1d275e');
    // head as hexagon
    const hx = P.head.x, hy = P.head.y, r = P.head.r;
    tri(c, [hx - r * 1.2, hy - r * 0.2, hx - r * 0.6, hy - r * 1.25, hx + r * 0.7, hy - r * 1.2, hx + r * 1.1, hy - r * 0.2, hx - r * 1.2, hy + r * 1.2], '#1a1030');
    tri(c, [hx - r * 0.2, hy - r * 0.5, hx + r, hy - r * 0.3, hx + r * 0.8, hy + r * 0.7, hx, hy + r * 0.9], '#f3c59a');
    c.strokeStyle = '#1d275e'; c.lineWidth = u * 2; c.stroke(armPath(P));
    c.strokeStyle = '#3a2a20'; c.lineWidth = u * 0.6; c.beginPath(); c.moveTo(P.hand.x, P.hand.y); c.lineTo(P.umb.x, P.umb.y - P.umb.R * 0.35); c.stroke();
    // umbrella facets
    const cp = canopyPath(P); const rb = cp.ribs;
    for (let i = 0; i < rb.length - 1; i++) tri(c, [cp.top[0], cp.top[1], rb[i][0], rb[i][1], rb[i + 1][0], rb[i + 1][1]], i % 2 ? '#8e4dff' : '#b07bff');
    rain(c, w, h, t, { n: 50, len: 8, color: 'rgba(200,200,255,0.5)', w: 1, speed: h * 1.1 });
    ctx.imageSmoothingEnabled = false; ctx.drawImage(b, 0, 0, w * sc, h * sc); ctx.imageSmoothingEnabled = true;
    // scanlines
    ctx.fillStyle = 'rgba(0,0,0,0.18)'; for (let y = 0; y < H; y += 4) ctx.fillRect(0, y, W, 2);
  }

  // ---- 5. Pop Comic -------------------------------------------------------
  function halftone(ctx, x, y, w, h, col, step) {
    ctx.fillStyle = col;
    for (let yy = y; yy < y + h; yy += step) for (let xx = x + ((yy / step) % 2) * step / 2; xx < x + w; xx += step) { ctx.beginPath(); ctx.arc(xx, yy, step * 0.22, 0, TAU); ctx.fill(); }
  }
  function comic(ctx, W, H, t) {
    const panelH = H * 0.78;
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, panelH); ctx.clip();
    ctx.fillStyle = '#5b8cff'; ctx.fillRect(0, 0, W, panelH);
    halftone(ctx, 0, 0, W, panelH * 0.3, 'rgba(255,255,255,0.35)', W / 30);
    ctx.fillStyle = '#ffcf3a'; ctx.beginPath(); ctx.arc(W * 0.82, H * 0.07, W * 0.07, 0, TAU); ctx.fill(); ctx.lineWidth = W * 0.012; ctx.strokeStyle = '#111'; ctx.stroke();
    ctx.fillStyle = '#ff7a2f'; ctx.fillRect(0, H * 0.18, W, panelH * 0.7);
    halftone(ctx, 0, H * 0.18, W, panelH * 0.7, 'rgba(160,40,0,0.35)', W / 34);
    ctx.fillStyle = '#ffe14d'; for (let i = 0; i < 3; i++) { ctx.fillRect(W * (0.08 + i * 0.3), H * 0.24, W * 0.22, H * 0.2); ctx.strokeRect(W * (0.08 + i * 0.3), H * 0.24, W * 0.22, H * 0.2); }
    ctx.fillStyle = '#7d3cff'; ctx.fillRect(0, H * 0.66, W, panelH - H * 0.66);
    const P = pose(W, H, t, { ground: 0.7 });
    ctx.lineJoin = 'round';
    const ol = (p) => { ctx.strokeStyle = '#111'; ctx.lineWidth = P.u * 0.8; ctx.stroke(p); };
    legs(ctx, P, '#111', P.u * 2.2);
    figure(ctx, P, { leg: '#111', boot: '#111', hair: '#111', coat: '#1d3a9a', skin: '#ffd6b0', shaft: '#111', umb: '#a855ff', ribs: '#111' });
    ol(coatPath(P)); ol(canopyPath(P));
    ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.beginPath(); ctx.ellipse(P.x, P.gy + P.u, P.u * 10, P.u * 1.8, 0, 0, TAU); ctx.fill(); ol((() => { const p = new Path2D(); p.ellipse(P.x, P.gy + P.u, P.u * 10, P.u * 1.8, 0, 0, TAU); return p; })());
    rain(ctx, W, H, t, { n: 50, color: '#fff', w: P.u * 0.5, len: H * 0.03 });
    ctx.restore();
    ctx.lineWidth = W * 0.016; ctx.strokeStyle = '#111'; ctx.strokeRect(W * 0.01, W * 0.01, W * 0.98, panelH - W * 0.01);
    // bottom panel with speech bubble
    ctx.fillStyle = '#ffe14d'; ctx.fillRect(W * 0.01, panelH + W * 0.02, W * 0.98, H - panelH - W * 0.03); ctx.strokeRect(W * 0.01, panelH + W * 0.02, W * 0.98, H - panelH - W * 0.03);
    ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(W * 0.2, H * 0.93, W * 0.13, Math.PI, TAU); ctx.fill();
    ctx.fillStyle = '#ffd6b0'; ctx.beginPath(); ctx.arc(W * 0.22, H * 0.95, W * 0.1, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(W * 0.2, H * 0.9, W * 0.12, Math.PI * 1.05, Math.PI * 1.95); ctx.fill();
    const pop = Math.min(1, Math.max(0, (t - 0.6) * 4));
    if (pop > 0) {
      ctx.save(); ctx.translate(W * 0.66, H * 0.86); ctx.scale(pop, pop);
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(0, 0, W * 0.27, H * 0.045, 0, 0, TAU); ctx.fill(); ctx.lineWidth = W * 0.01; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-W * 0.15, H * 0.035); ctx.lineTo(-W * 0.24, H * 0.07); ctx.lineTo(-W * 0.06, H * 0.04); ctx.fillStyle = '#fff'; ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#111'; ctx.font = `700 italic ${Math.round(W * 0.055)}px 'Bricolage Grotesque', sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(T('almost', 'Almost home...'), 0, 0); ctx.restore();
    }
  }

  // ---- 6. Flat Poster -----------------------------------------------------
  function flat(ctx, W, H, t) {
    ctx.fillStyle = '#1f2a6b'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#26338a'; ctx.fillRect(0, H * 0.12, W, H * 0.68);
    windows(ctx, W, H, t, { x0: W * 0.06, y0: H * 0.18, cols: 3, rows: 3, w: W * 0.24, h: H * 0.16, gx: W * 0.08, gy: H * 0.04, color: '#ffd166', off: '#33409a', scroll: t * W * 0.03 });
    ctx.fillStyle = '#18215a'; ctx.fillRect(0, H * 0.8, W, H * 0.2);
    lantern(ctx, W * 0.15, H * 0.42, W * 0.05, '#ffd166', '#18215a');
    const P = pose(W, H, t);
    figure(ctx, P, { leg: '#101536', boot: '#101536', hair: '#101536', coat: '#3a4bd0', coatShade: 'rgba(0,0,0,0.12)', skin: '#f6c9a2', shaft: '#101536', umb: '#b061ff', umbShade: 'rgba(80,0,160,0.25)' });
    ctx.fillStyle = 'rgba(255,209,102,0.18)'; ctx.beginPath(); ctx.ellipse(P.x, P.gy + P.u * 2, P.u * 12, P.u * 2, 0, 0, TAU); ctx.fill();
    rain(ctx, W, H, t, { n: 55, color: 'rgba(180,200,255,0.5)', w: P.u * 0.4 });
  }

  // ---- 7. Line Diagram (blueprint) ----------------------------------------
  function line(ctx, W, H, t) {
    ctx.fillStyle = '#05040a'; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(180,160,255,0.06)'; ctx.lineWidth = 1;
    const gs = W / 14; for (let x = 0; x < W; x += gs) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); } for (let y = 0; y < H; y += gs) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    const P = pose(W, H, t, { cx: 0.42 });
    const u = P.u;
    const draw = Math.min(1, t / 1.2);
    ctx.strokeStyle = '#f2efff'; ctx.lineWidth = Math.max(1.2, u * 0.28); ctx.lineCap = 'round';
    ctx.setLineDash([H * 2 * draw, H * 2]);
    const cp = canopyPath(P); ctx.stroke(cp);
    for (const [rx, ry] of cp.ribs) { ctx.beginPath(); ctx.moveTo(cp.top[0], cp.top[1]); ctx.lineTo(rx, ry); ctx.stroke(); }
    ctx.beginPath(); ctx.arc(P.head.x, P.head.y, P.head.r, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(P.head.x, P.head.y + P.head.r); ctx.lineTo(P.x, P.y - u * 11);
    ctx.lineTo(P.footL.x, P.footL.y); ctx.moveTo(P.x, P.y - u * 11); ctx.lineTo(P.footR.x, P.footR.y); ctx.stroke();
    ctx.stroke(armPath(P)); ctx.beginPath(); ctx.moveTo(P.hand.x, P.hand.y); ctx.lineTo(P.umb.x, P.umb.y - P.umb.R * 0.35); ctx.stroke();
    ctx.setLineDash([]);
    // joints
    ctx.fillStyle = '#b48cff';
    for (const p of [P.head, P.hand, P.footL, P.footR, { x: P.x, y: P.y - u * 11 }, P.shR]) { ctx.beginPath(); ctx.arc(p.x, p.y, u * 0.6, 0, TAU); ctx.fill(); }
    // dimension + label
    ctx.strokeStyle = 'rgba(180,140,255,0.8)'; ctx.lineWidth = 1; ctx.setLineDash([4, 4]);
    ctx.beginPath(); ctx.moveTo(P.umb.x + P.umb.R + u * 3, P.umb.y - P.umb.R * 0.5); ctx.lineTo(P.umb.x + P.umb.R + u * 3, P.gy); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#f2efff'; ctx.font = `700 ${Math.round(W * 0.028)}px 'Space Mono', monospace`; ctx.textAlign = 'left';
    ctx.fillText(T('umbUp', 'UMBRELLA'), P.umb.x + P.umb.R * 0.4, P.umb.y - P.umb.R * 0.75);
    ctx.fillText('h = 1.62m', P.umb.x + P.umb.R + u * 4, P.gy - u * 20);
    ctx.fillText(T('rainDim', 'RAIN  ↓  9.8 m/s'), W * 0.06, H * 0.08);
    ctx.beginPath(); ctx.moveTo(W * 0.04, P.gy); ctx.lineTo(W * 0.96, P.gy); ctx.strokeStyle = '#f2efff'; ctx.stroke();
    // rain as dotted ticks
    ctx.fillStyle = 'rgba(242,239,255,0.7)';
    for (let i = 0; i < 70; i++) { const x = hash(i) * W, y = (hash(i + 3) * H + t * H * 0.9 * (0.7 + hash(i + 8) * 0.5)) % H; ctx.fillRect(x, y, 1.5, u * 1.4); }
    ctx.strokeStyle = 'rgba(242,239,255,0.5)';
    for (let i = 0; i < 8; i++) { const k = (t * 0.9 + i / 8) % 1, x = W * (0.1 + hash(i + 40) * 0.8); ctx.globalAlpha = 1 - k; ctx.beginPath(); ctx.moveTo(x - u * k * 3, P.gy + u * 2); ctx.lineTo(x + u * k * 3, P.gy + u * 2); ctx.stroke(); }
    ctx.globalAlpha = 1;
  }

  // ---- 8. Cinematic 3D -----------------------------------------------------
  function cinema(ctx, W, H, t) {
    const bg = ctx.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#0a1424'); bg.addColorStop(0.6, '#102a3a'); bg.addColorStop(1, '#06121c');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    // bokeh lights
    for (let i = 0; i < 14; i++) {
      const x = hash(i + 50) * W, y = H * (0.15 + hash(i + 60) * 0.45), r = W * (0.03 + hash(i + 70) * 0.06);
      const col = i % 3 ? 'rgba(255,170,90,' : 'rgba(170,120,255,';
      const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col + (0.35 + 0.15 * Math.sin(t * 2 + i)) + ')'); g.addColorStop(1, col + '0)');
      ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
    const P = pose(W, H, t, { cx: 0.5, ground: 0.78 });
    const u = P.u;
    // volumetric beam
    const beam = ctx.createLinearGradient(W * 0.6, 0, P.x, P.gy);
    beam.addColorStop(0, 'rgba(255,190,120,0.35)'); beam.addColorStop(1, 'rgba(255,190,120,0)');
    ctx.fillStyle = beam; ctx.beginPath(); ctx.moveTo(W * 0.62, 0); ctx.lineTo(W * 0.72, 0); ctx.lineTo(P.x + u * 18, P.gy); ctx.lineTo(P.x - u * 14, P.gy); ctx.closePath(); ctx.fill();
    // wet floor reflection
    const fl = ctx.createLinearGradient(0, P.gy, 0, H); fl.addColorStop(0, '#0e2c3e'); fl.addColorStop(1, '#040b12'); ctx.fillStyle = fl; ctx.fillRect(0, P.gy, W, H - P.gy);
    ctx.save(); ctx.translate(0, P.gy * 2 + u * 1.5); ctx.scale(1, -1); ctx.globalAlpha = 0.25; ctx.filter = 'blur(3px)';
    figure(ctx, P, cinemaPal(ctx, P)); ctx.restore();
    ctx.filter = 'none'; ctx.globalAlpha = 1;
    // glowing puddle ring
    const pr = ctx.createRadialGradient(P.x, P.gy + u, 0, P.x, P.gy + u, u * 14); pr.addColorStop(0, 'rgba(90,200,255,0.35)'); pr.addColorStop(1, 'rgba(90,200,255,0)');
    ctx.fillStyle = pr; ctx.beginPath(); ctx.ellipse(P.x, P.gy + u, u * 14, u * 3.5, 0, 0, TAU); ctx.fill();
    ripples(ctx, P, t, 'rgba(140,220,255,0.9)', 3, 1);
    figure(ctx, P, cinemaPal(ctx, P));
    // rim light on canopy
    ctx.save(); ctx.shadowColor = 'rgba(255,190,120,0.9)'; ctx.shadowBlur = u * 3; ctx.strokeStyle = 'rgba(255,200,140,0.7)'; ctx.lineWidth = u * 0.35; ctx.stroke(canopyPath(P)); ctx.restore();
    // depth rain: far (thin) + near (blurred big)
    rain(ctx, W, H, t, { n: 90, color: 'rgba(200,230,255,0.35)', w: 1 });
    rain(ctx, W, H, t * 1.3 + 5, { n: 14, color: 'rgba(220,240,255,0.25)', w: u * 0.6, len: H * 0.08, speed: H * 2 });
    // vignette + letterbox
    const vg = ctx.createRadialGradient(W / 2, H / 2, H * 0.2, W / 2, H / 2, H * 0.7); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.6)');
    ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  }
  function cinemaPal(ctx, P) {
    const cg = ctx.createLinearGradient(P.shL.x, 0, P.shR.x + P.u * 3, 0); cg.addColorStop(0, '#0f1a3d'); cg.addColorStop(1, '#2a3c7a');
    const ug = ctx.createRadialGradient(P.umb.x + P.umb.R * 0.3, P.umb.y - P.umb.R * 0.4, 0, P.umb.x, P.umb.y, P.umb.R * 1.2); ug.addColorStop(0, '#d39bff'); ug.addColorStop(1, '#5a1fb0');
    return { leg: '#0b0f22', boot: '#05070f', hair: '#0a0812', coat: cg, skin: '#e9b48e', shaft: '#2a1a12', umb: ug, ribs: 'rgba(40,0,80,0.5)', belt: '#0b0f22' };
  }

  // ---- 9. Toy Bricks -------------------------------------------------------
  function brick(ctx, x, y, w, h, col, stud) {
    ctx.fillStyle = col; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(x, y, w, h * 0.12);
    ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.fillRect(x, y + h * 0.88, w, h * 0.12);
    if (stud) { const n = Math.max(1, Math.round(w / stud / 1.6)); for (let i = 0; i < n; i++) { const sx = x + (i + 0.5) * w / n; ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(sx, y - stud * 0.15, stud * 0.42, stud * 0.2, 0, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.beginPath(); ctx.ellipse(sx, y - stud * 0.22, stud * 0.3, stud * 0.12, 0, 0, TAU); ctx.fill(); } }
  }
  function toy(ctx, W, H, t) {
    ctx.fillStyle = '#e9e4f5'; ctx.fillRect(0, 0, W, H);
    const bw = W / 6, bh = H / 22;
    for (let r = 0; r < 18; r++) for (let c = -1; c < 7; c++) {
      const x = c * bw + (r % 2) * bw / 2, y = r * bh;
      const isWin = r > 3 && r < 9 && (c === 1 || c === 4);
      brick(ctx, x + 1, y + 1, bw - 2, bh - 2, isWin ? (hash(r + c) > 0.3 ? '#ffd23f' : '#8a7a40') : (hash(r * 7 + c) > 0.5 ? '#efe9f9' : '#ddd5ee'), 0);
    }
    ctx.fillStyle = '#7a6aa8'; ctx.fillRect(0, H * 0.78, W, H * 0.22);
    for (let c = 0; c < 8; c++) brick(ctx, c * W / 8, H * 0.78, W / 8 - 2, H * 0.03, '#8b7bc0', W / 30);
    const P = pose(W, H, t, { cx: 0.5, ground: 0.79 });
    const u = P.u, x = P.x, gy = P.gy;
    const step = Math.sin(t * 2.1 * Math.PI) * u * 1.5;
    // legs blocks
    brick(ctx, x - u * 4.2, gy - u * 10 + Math.max(0, step), u * 4, u * 10, '#2d2a6e', 0);
    brick(ctx, x + u * 0.2, gy - u * 10 + Math.max(0, -step), u * 4, u * 10, '#2d2a6e', 0);
    brick(ctx, x - u * 4.6, gy - u * 12, u * 9.2, u * 2.4, '#3a3690', 0);
    // torso trapezoid
    ctx.fillStyle = '#3f4bc4'; ctx.beginPath(); ctx.moveTo(x - u * 4, gy - u * 24); ctx.lineTo(x + u * 4, gy - u * 24); ctx.lineTo(x + u * 5, gy - u * 12); ctx.lineTo(x - u * 5, gy - u * 12); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.fillRect(x - u * 4, gy - u * 24, u * 1.2, u * 12);
    ctx.fillStyle = '#ffd23f'; ctx.fillRect(x - u * 0.4, gy - u * 23, u * 0.8, u * 10);
    // head cylinder
    ctx.fillStyle = '#ffd23f'; ctx.fillRect(x - u * 3, gy - u * 31, u * 6, u * 6.6); ctx.fillRect(x - u * 1.4, gy - u * 32.4, u * 2.8, u * 1.6);
    ctx.fillStyle = '#1a1430'; ctx.fillRect(x - u * 3.4, gy - u * 32, u * 6.8, u * 2.6); ctx.fillRect(x - u * 3.4, gy - u * 30, u * 1.4, u * 5);
    ctx.fillStyle = '#1a1430'; ctx.beginPath(); ctx.arc(x + u * 0.2, gy - u * 28, u * 0.4, 0, TAU); ctx.arc(x + u * 2, gy - u * 28, u * 0.4, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#1a1430'; ctx.lineWidth = u * 0.3; ctx.beginPath(); ctx.arc(x + u * 1.1, gy - u * 27, u * 1, 0.2, Math.PI - 0.2); ctx.stroke();
    // arm + umbrella
    brick(ctx, x + u * 4, gy - u * 23, u * 2.2, u * 7, '#3f4bc4', 0);
    ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.arc(x + u * 5.1, gy - u * 15.5, u * 1.2, 0, TAU); ctx.fill();
    ctx.fillStyle = '#555'; ctx.fillRect(x + u * 4.8, gy - u * 42, u * 0.7, u * 27);
    const ux = x + u * 5.1, uy = gy - u * 42, R = u * 15;
    ctx.fillStyle = '#9b4dff'; ctx.beginPath(); ctx.moveTo(ux - R, uy + u * 3); ctx.lineTo(ux - R * 0.55, uy - u * 5); ctx.lineTo(ux + R * 0.55, uy - u * 5); ctx.lineTo(ux + R, uy + u * 3); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#b57dff'; ctx.beginPath(); ctx.moveTo(ux - R * 0.55, uy - u * 5); ctx.lineTo(ux, uy - u * 7); ctx.lineTo(ux + R * 0.55, uy - u * 5); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.15)'; ctx.fillRect(ux - R, uy + u * 2, R * 2, u * 1);
    ctx.fillStyle = '#9b4dff'; ctx.beginPath(); ctx.ellipse(ux, uy - u * 7.6, u * 0.9, u * 0.5, 0, 0, TAU); ctx.fill();
    // rain as tiny 1x1 transparent studs
    for (let i = 0; i < 40; i++) { const rx = hash(i) * W, ry = (hash(i + 3) * H + t * H * 0.8 * (0.7 + hash(i + 9) * 0.5)) % H; ctx.fillStyle = 'rgba(120,180,255,0.65)'; ctx.fillRect(rx, ry, u * 1, u * 1.8); ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fillRect(rx + u * 0.2, ry + u * 0.2, u * 0.3, u * 0.5); }
  }

  // ---- 10. Soft 3D (clay) ----------------------------------------------------
  function soft(ctx, W, H, t) {
    const bg = ctx.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#f6b38a'); bg.addColorStop(0.55, '#e07a5a'); bg.addColorStop(1, '#a8505a');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    // rounded wall blocks
    for (let i = 0; i < 3; i++) {
      const x = W * (0.06 + i * 0.32), y = H * 0.2, w = W * 0.26, h = H * 0.42;
      const g = ctx.createLinearGradient(x, y, x + w, y + h); g.addColorStop(0, 'rgba(255,230,200,0.55)'); g.addColorStop(1, 'rgba(180,80,80,0.25)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(x, y, w, h, W * 0.05); ctx.fill();
    }
    const P = pose(W, H, t, { cx: 0.5 });
    const u = P.u;
    ctx.fillStyle = 'rgba(120,40,60,0.35)'; ctx.beginPath(); ctx.ellipse(P.x + u * 3, P.gy + u, u * 11, u * 2.2, 0, 0, TAU); ctx.fill();
    const coat = ctx.createLinearGradient(P.shL.x, P.shL.y, P.hemR.x, P.hemR.y); coat.addColorStop(0, '#4a5fd0'); coat.addColorStop(1, '#232f7a');
    const um = ctx.createRadialGradient(P.umb.x - P.umb.R * 0.3, P.umb.y - P.umb.R * 0.5, P.umb.R * 0.1, P.umb.x, P.umb.y, P.umb.R * 1.3); um.addColorStop(0, '#e3c2ff'); um.addColorStop(0.5, '#a35cff'); um.addColorStop(1, '#5e22b8');
    const sk = ctx.createRadialGradient(P.head.x, P.head.y - u, 0, P.head.x, P.head.y, P.head.r * 1.2); sk.addColorStop(0, '#ffe0c4'); sk.addColorStop(1, '#e3a47e');
    figure(ctx, P, { leg: '#1d2350', boot: '#3a1d2a', hair: '#2a1a24', coat, skin: sk, shaft: '#5a3a2a', umb: um, belt: '#1d2350' });
    // soft highlight blobs
    ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.beginPath(); ctx.ellipse(P.umb.x - P.umb.R * 0.35, P.umb.y - P.umb.R * 0.35, P.umb.R * 0.28, P.umb.R * 0.12, -0.5, 0, TAU); ctx.fill();
    // fat soft raindrops
    for (let i = 0; i < 30; i++) {
      const x = hash(i) * W, y = (hash(i + 3) * H + t * H * 0.6 * (0.7 + hash(i + 9) * 0.5)) % H;
      ctx.fillStyle = 'rgba(255,240,240,0.55)'; ctx.beginPath(); ctx.ellipse(x, y, u * 0.55, u * 1.3, 0, 0, TAU); ctx.fill();
    }
  }

  const STYLES = [
    { name: '8-Bit Quest', draw: pixel, cap: 'Full retro pixel game vibe' },
    { name: 'Chalk Doodle', draw: chalk, cap: 'Classroom blackboard aesthetic' },
    { name: 'Golden Neon', draw: neon, cap: 'Clean glowing outlines' },
    { name: 'Retro Console', draw: retro, cap: 'Classic low-poly gaming feel' },
    { name: 'Pop Comic', draw: comic, cap: 'Comic book energy' },
    { name: 'Flat Poster', draw: flat, cap: 'Minimal, poster-ready' },
    { name: 'Line Diagram', draw: line, cap: 'Technical blueprint look' },
    { name: 'Cinematic 3D', draw: cinema, cap: 'Lighting + rain = pure cinema' },
    { name: 'Toy Bricks', draw: toy, cap: 'Built brick by brick' },
    { name: 'Soft 3D', draw: soft, cap: 'Smooth, cozy, matte' },
  ];
  // draw style i into ctx sized W x H (logical px)
  function drawStyle(ctx, i, t, W, H) {
    ctx.save(); ctx.setTransform(ctx.getTransform()); ctx.lineCap = 'butt'; ctx.setLineDash([]);
    STYLES[i].draw(ctx, W, H, t); ctx.restore();
  }
  window.RAIN = { STYLES, drawStyle };
})();
