// Das Voidling: Zeichnung (reine Funktion) und Weichkörper-Physik.
const TAU = Math.PI * 2;
const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`; };
const Glow = (() => { const cache = {}; return (c, x, y, r, col, a = 1) => {
  if (!cache[col]) { const k = document.createElement('canvas'); k.width = k.height = 128; const g = k.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, rgba(col, 1)); gr.addColorStop(.25, rgba(col, .5)); gr.addColorStop(.6, rgba(col, .12)); gr.addColorStop(1, rgba(col, 0)); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); cache[col] = k; }
  const o = c.globalAlpha; c.globalAlpha = o * Math.min(1, Math.max(0, a)); c.drawImage(cache[col], x - r, y - r, r * 2, r * 2); c.globalAlpha = o;
}; })();

const Pet = (() => {
  const N = 48, off = new Float32Array(N), vel = new Float32Array(N);
  const SHAPE = [[1, 1.1], [1, .88], [.98, .97], [.93, 1.07], [.97, 1.1]], SIZE = [.7, .66, .8, .92, 1];
  const el = (c, x, y, rx, ry, r = 0) => { c.beginPath(); c.ellipse(x, y, Math.abs(rx), Math.abs(ry), r, 0, TAU); };

  function bodyPath(c, rx, ry, o) {
    const p = []; for (let i = 0; i < N; i++) {
      const a = i / N * TAU, s = Math.sin(a), k = 1 + (o ? o[i] : 0);
      p.push([Math.cos(a) * rx * (1 + .09 * s) * k, s * ry * (s > 0 ? .86 : 1) * k]);
    }
    c.beginPath(); for (let i = 0; i <= N; i++) { const a = p[i % N], b = p[(i + 1) % N], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; i ? c.quadraticCurveTo(a[0], a[1], mx, my) : c.moveTo(mx, my); } c.closePath();
  }
  function leaf(c, x, y, len, w, rot, fill) { c.save(); c.translate(x, y); c.rotate(rot); c.beginPath(); c.moveTo(-w * .55, 0); c.bezierCurveTo(-w * 1.25, -len * .5, -w * .4, -len * .95, 0, -len); c.bezierCurveTo(w * .4, -len * .95, w * 1.25, -len * .5, w * .55, 0); c.closePath(); c.fillStyle = fill; c.fill(); c.restore(); }

  function backParts(c, o, sk, ry, t) {
    const sway = o.lean * .35 + Math.sin(t * 1.7) * .04, top = -ry, g = c.createLinearGradient(0, top - .7, 0, top + .4);
    g.addColorStop(0, sk.glow); g.addColorStop(1, sk.lo);
    const inner = rgba(sk.eye, .55);
    if (o.stage <= 2) { // Antenne
      const n = o.stage === 1 ? 1 : 2; for (let i = 0; i < n; i++) {
        const s = n === 1 ? 0 : i ? 1 : -1, bx = s * .32, ex = bx + s * .22 + sway * 1.2, ey = top - .42;
        c.strokeStyle = sk.mid; c.lineWidth = .075; c.lineCap = 'round'; c.beginPath(); c.moveTo(bx, top + .12); c.quadraticCurveTo(bx + s * .02, top - .22, ex, ey); c.stroke();
        Glow(c, ex, ey, .36, sk.eye, .75 + Math.sin(t * 3 + i) * .2); el(c, ex, ey, .095, .095); c.fillStyle = '#fff'; c.fill();
      }
      return;
    }
    const f = o.stage === 4 ? o.form : '';
    if (f === 'luna') for (const s of [-1, 1]) { // Mottenflügel
      const fl = Math.sin(t * 2.4) * .1; c.save(); c.translate(s * .7, -.1); c.scale(s * (1 + fl), 1); c.rotate(-.15 + sway * s * .5);
      const w = c.createLinearGradient(0, -.8, 1.1, .5); w.addColorStop(0, rgba(sk.eye, .85)); w.addColorStop(1, rgba(sk.glow, .3)); c.fillStyle = w;
      c.beginPath(); c.moveTo(0, .1); c.bezierCurveTo(.1, -.8, .8, -1.15, 1.02, -.8); c.bezierCurveTo(1.15, -.45, .7, 0, .3, .12); c.bezierCurveTo(.85, .1, .95, .5, .7, .66); c.bezierCurveTo(.4, .75, .1, .5, 0, .1); c.fill();
      el(c, .68, -.55, .15, .17); c.fillStyle = 'rgba(255,255,255,.55)'; c.fill(); el(c, .68, -.55, .07, .08); c.fillStyle = sk.lo; c.fill(); c.restore();
    }
    if (f === 'marea') for (const s of [-1, 1]) for (let i = 0; i < 3; i++) leaf(c, s * .82, -.12 + i * .2, .62 - i * .1, .15, s * (1.05 + i * .32 + Math.sin(t * 2 + i) * .08), i % 2 ? rgba(sk.eye, .8) : sk.mid);
    if (f === 'nova') for (let i = -2; i <= 2; i++) leaf(c, i * .19, top + .16 + Math.abs(i) * .07, .74 - Math.abs(i) * .15 + Math.sin(t * 6 + i * 2) * .07, .15, i * .24 + sway, i % 2 ? sk.eye : sk.glow);
    if (f === 'flora') {
      for (const s of [-1, 1]) { el(c, s * .6, top + .2, .3, .3); c.fillStyle = sk.mid; c.fill(); el(c, s * .6, top + .21, .16, .16); c.fillStyle = inner; c.fill(); }
      c.strokeStyle = '#4fdca4'; c.lineWidth = .07; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, top + .1); c.quadraticCurveTo(.02, top - .2, sway, top - .3); c.stroke();
      leaf(c, sway, top - .26, .5, .16, -.95 + sway, '#6bf5c0'); leaf(c, sway, top - .26, .5, .16, .95 + sway, '#35b98a'); return;
    }
    if (f === 'nova') return;
    for (const s of [-1, 1]) { const r = s * .42 + sway; leaf(c, s * .5, top + .28, f === 'luna' ? .85 : .74, .2, r, g); leaf(c, s * .52, top + .18, .48, .1, r, inner); }
  }

  function face(c, o, sk, t) {
    const lx = o.look[0] * .07, ly = o.look[1] * .06, dark = '#170a2e', y0 = -.06;
    for (const s of [-1, 1]) { el(c, s * .6 + lx * .5, .19 + ly * .5, .15, .085); c.fillStyle = 'rgba(255,110,170,.42)'; c.fill(); }
    c.lineCap = 'round'; c.lineJoin = 'round';
    for (const s of [-1, 1]) {
      const x = s * .37 + lx, y = y0 + ly; c.strokeStyle = dark; c.lineWidth = .07;
      if (o.eyes === 'happy') { c.beginPath(); c.arc(x, y + .07, .145, Math.PI * 1.12, Math.PI * 1.88); c.stroke(); continue; }
      if (o.eyes === 'closed') { c.beginPath(); c.arc(x, y - .03, .14, Math.PI * .14, Math.PI * .86); c.stroke(); continue; }
      if (o.eyes === 'squint') { c.beginPath(); c.moveTo(x - s * .1, y - .1); c.lineTo(x + s * -.0 + s * .06, y); c.lineTo(x - s * .1, y + .1); c.stroke(); continue; }
      const big = o.eyes === 'wide' ? 1.14 : 1, open = o.blink; if (open < .15) { c.beginPath(); c.moveTo(x - .13, y + .02); c.lineTo(x + .13, y + .02); c.stroke(); continue; }
      c.save(); c.translate(x, y); c.scale(big, big * open); el(c, 0, 0, .175, .225); c.fillStyle = dark; c.fill(); c.clip();
      const g = c.createRadialGradient(lx * .6, .16, 0, lx * .6, .12, .2); g.addColorStop(0, sk.eye); g.addColorStop(.55, rgba(sk.eye, .45)); g.addColorStop(1, rgba(sk.eye, 0)); c.fillStyle = g; c.fillRect(-.3, -.3, .6, .6);
      el(c, -.055 + lx * .5, -.085 + ly * .5, .066, .075); c.fillStyle = '#fff'; c.fill(); el(c, .07 + lx * .5, .07 + ly * .5, .03, .034); c.fillStyle = 'rgba(255,255,255,.85)'; c.fill();
      if (o.eyes === 'tired' || o.eyes === 'sad') { c.fillStyle = sk.mid; c.beginPath(); if (o.eyes === 'tired') c.rect(-.3, -.3, .6, .27); else { c.moveTo(-.3, -.35); c.lineTo(.3, -.35); c.lineTo(.3, s > 0 ? -.02 : -.2); c.lineTo(-.3, s > 0 ? -.2 : -.02); } c.fill(); }
      c.restore();
    }
    const mx = lx * 1.1, my = .19 + ly; c.strokeStyle = dark; c.lineWidth = .05;
    const m = o.mouth; c.beginPath();
    if (m === 'open') { const h = .05 + .14 * o.open; el(c, mx, my + .05, .085 + .05 * o.open, h); c.fillStyle = dark; c.fill(); c.save(); c.clip(); el(c, mx, my + .05 + h * .8, .1, h * .6); c.fillStyle = '#ff6d9e'; c.fill(); c.restore(); }
    else if (m === 'grin') { c.moveTo(mx - .13, my); c.quadraticCurveTo(mx, my + .02, mx + .13, my); c.quadraticCurveTo(mx + .1, my + .17, mx, my + .17); c.quadraticCurveTo(mx - .1, my + .17, mx - .13, my); c.fillStyle = dark; c.fill(); c.save(); c.clip(); el(c, mx, my + .17, .09, .07); c.fillStyle = '#ff6d9e'; c.fill(); c.restore(); }
    else if (m === 'sad') { c.arc(mx, my + .13, .09, Math.PI * 1.2, Math.PI * 1.8); c.stroke(); }
    else if (m === 'o') { el(c, mx, my + .05, .045, .055); c.fillStyle = dark; c.fill(); }
    else if (m === 'chew') { const k = Math.sin(t * 18) * .03; c.moveTo(mx - .08, my + .04 + k); c.quadraticCurveTo(mx, my + .08 - k, mx + .08, my + .04 + k); c.stroke(); }
    else { c.moveTo(mx - .12, my); c.quadraticCurveTo(mx - .06, my + .08, mx, my + .01); c.quadraticCurveTo(mx + .06, my + .08, mx + .12, my); c.stroke(); }
  }

  function accessory(c, id, o, rx, ry, sk, t) {
    const top = -ry; c.lineCap = 'round'; c.lineJoin = 'round';
    if (id === 'kopfhoerer') {
      c.strokeStyle = '#241a44'; c.lineWidth = .13; c.beginPath(); c.ellipse(0, -.12, rx * .99, ry * .97, 0, Math.PI * 1.04, Math.PI * 1.96); c.stroke();
      c.strokeStyle = '#8f7cff'; c.lineWidth = .035; c.beginPath(); c.ellipse(0, -.15, rx * .99, ry * .97, 0, Math.PI * 1.15, Math.PI * 1.7); c.stroke();
      for (const s of [-1, 1]) { el(c, s * rx * .99, -.05, .17, .27); c.fillStyle = '#241a44'; c.fill(); el(c, s * rx * 1.03, -.05, .095, .18); c.fillStyle = '#5ef2ff'; c.fill(); }
    } else if (id === 'brille') {
      c.lineWidth = .05; for (const s of [-1, 1]) { el(c, s * .37, -.05, .27, .27); const g = c.createLinearGradient(0, -.3, 0, .25); g.addColorStop(0, 'rgba(255,95,196,.38)'); g.addColorStop(1, 'rgba(94,242,255,.16)'); c.fillStyle = g; c.fill(); c.strokeStyle = '#ff8ad4'; c.stroke(); }
      c.beginPath(); c.moveTo(-.1, -.08); c.quadraticCurveTo(0, -.15, .1, -.08); c.stroke();
    } else if (id === 'blume') {
      c.save(); c.translate(.5, top + .24); c.rotate(.3 + Math.sin(t) * .06); for (let i = 0; i < 5; i++) leaf(c, 0, 0, .3, .11, i * TAU / 5, i % 2 ? '#ff8ad4' : '#ffb3e3'); el(c, 0, 0, .085, .085); c.fillStyle = '#ffe08a'; c.fill(); c.restore();
    } else if (id === 'schal') {
      c.strokeStyle = '#ff5fa8'; c.lineWidth = .2; c.beginPath(); c.moveTo(-rx * .93, .36); c.quadraticCurveTo(0, .72, rx * .93, .36); c.stroke();
      c.strokeStyle = '#ffd0e6'; c.lineWidth = .035; for (let i = -3; i <= 3; i++) { const x = i * .25, y = .54 - x * x * .2; c.beginPath(); c.moveTo(x - .03, y - .08); c.lineTo(x + .03, y + .08); c.stroke(); }
      c.save(); c.translate(.42, .52); c.rotate(-.15 + o.lean * .6 + Math.sin(t * 2) * .05); c.beginPath(); c.roundRect(-.11, 0, .22, .42, .06); c.fillStyle = '#e2408c'; c.fill(); c.restore();
    } else if (id === 'cap') {
      c.save(); c.translate(0, top + .3); c.rotate(-.08); c.beginPath(); c.moveTo(-.62, 0); c.bezierCurveTo(-.6, -.62, .6, -.62, .62, 0); c.quadraticCurveTo(0, .12, -.62, 0); const g = c.createLinearGradient(-.5, -.5, .5, 0); g.addColorStop(0, '#3df0ff'); g.addColorStop(1, '#2a7fe0'); c.fillStyle = g; c.fill();
      c.beginPath(); c.moveTo(.1, .04); c.quadraticCurveTo(.7, -.12, 1.05, .1); c.quadraticCurveTo(.7, .16, .1, .07); c.fillStyle = '#1b56b8'; c.fill(); el(c, 0, -.46, .06, .05); c.fillStyle = '#fff'; c.fill(); c.restore();
    } else if (id === 'schleife') {
      c.save(); c.translate(-.42, top + .2); c.rotate(-.35); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(s * .15, -.3, s * .42, -.24, s * .36, 0); c.bezierCurveTo(s * .42, .24, s * .15, .3, 0, 0); c.fillStyle = s < 0 ? '#ff5fa8' : '#ff86c0'; c.fill(); } el(c, 0, 0, .08, .1); c.fillStyle = '#ffd0e6'; c.fill(); c.restore();
    } else if (id === 'krone') {
      c.save(); c.translate(0, top + .1); c.beginPath(); c.moveTo(-.36, .06); c.lineTo(-.42, -.34); c.lineTo(-.19, -.15); c.lineTo(0, -.45); c.lineTo(.19, -.15); c.lineTo(.42, -.34); c.lineTo(.36, .06); c.quadraticCurveTo(0, .15, -.36, .06); const g = c.createLinearGradient(-.4, -.4, .4, .1); g.addColorStop(0, '#fff0b8'); g.addColorStop(1, '#ffab3d'); c.fillStyle = g; c.fill();
      [[-.42, '#ff5fa8'], [0, '#5ef2ff'], [.42, '#ff5fa8']].forEach(([x, k], i) => { el(c, x, i === 1 ? -.46 : -.35, .055, .055); c.fillStyle = k; c.fill(); }); c.restore();
    } else if (id === 'kette') {
      c.strokeStyle = '#ffe9a8'; c.lineWidth = .04; c.beginPath(); c.moveTo(-rx * .8, .38); c.quadraticCurveTo(0, .86, rx * .8, .38); c.stroke(); c.save(); c.translate(0, .64); c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? .07 : .16; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fillStyle = '#ffd98a'; c.fill(); c.restore();
    } else if (id === 'propeller') {
      c.save(); c.translate(0, top + .24); c.beginPath(); c.moveTo(-.5, 0); c.bezierCurveTo(-.48, -.46, .48, -.46, .5, 0); c.quadraticCurveTo(0, .12, -.5, 0); c.fillStyle = '#ff5fa8'; c.fill(); c.beginPath(); c.moveTo(-.18, .05); c.quadraticCurveTo(-.2, -.3, 0, -.35); c.quadraticCurveTo(.2, -.3, .18, .05); c.fillStyle = '#ffd98a'; c.fill(); c.fillStyle = '#241a44'; c.fillRect(-.02, -.5, .04, .18); const w = Math.cos(t * 9) * .38; el(c, w / 2, -.5, Math.abs(w / 2) + .02, .045); c.fillStyle = '#5ef2ff'; c.fill(); el(c, -w / 2, -.5, Math.abs(w / 2) + .02, .045); c.fillStyle = '#8f7cff'; c.fill(); c.restore();
    } else if (id === 'maske') {
      c.beginPath(); c.moveTo(-rx * .98, -.24); c.quadraticCurveTo(0, -.42, rx * .98, -.24); c.lineTo(rx * .98, .1); c.quadraticCurveTo(.5, .36, .1, .12); c.quadraticCurveTo(0, .06, -.1, .12); c.quadraticCurveTo(-.5, .36, -rx * .98, .1); c.closePath(); for (const s of [-1, 1]) { c.moveTo(s * .37 + .225, -.05); c.ellipse(s * .37, -.05, .225, .26, 0, 0, TAU); } c.fillStyle = '#ff4f7b'; c.fill('evenodd');
    } else if (id === 'hase') {
      for (const s of [-1, 1]) { const q = s * .16 + Math.sin(t * 1.5 + s) * .04 + o.lean * .2; leaf(c, s * .24, top + .16, .95, .17, q, '#ffffff'); leaf(c, s * .25, top + .08, .7, .09, q, '#ffb3d6'); } c.strokeStyle = '#ffb3d6'; c.lineWidth = .07; c.beginPath(); c.ellipse(0, -.1, rx * .82, ry * .93, 0, Math.PI * 1.22, Math.PI * 1.78); c.stroke();
    } else if (id === 'kristallkrone') {
      c.save(); c.translate(0, top + .12); Glow(c, 0, -.2, .8, '#5ef2ff', .5); [[-.36, .3, -.35], [-.19, .42, -.15], [0, .56, 0], [.19, .42, .15], [.36, .3, .35]].forEach(([x, h, a], i) => { c.save(); c.translate(x, 0); c.rotate(a); c.beginPath(); c.moveTo(-.09, .05); c.lineTo(-.1, -h * .65); c.lineTo(0, -h); c.lineTo(.1, -h * .65); c.lineTo(.09, .05); c.closePath(); c.fillStyle = i % 2 ? '#b59aff' : '#8ff6ff'; c.fill(); c.beginPath(); c.moveTo(-.09, .05); c.lineTo(-.1, -h * .65); c.lineTo(0, -h); c.lineTo(0, .05); c.fillStyle = 'rgba(255,255,255,.5)'; c.fill(); c.restore(); }); c.restore();
    } else if (id === 'muetze') {
      c.save(); c.translate(0, top + .3); c.beginPath(); c.moveTo(-.6, 0); c.bezierCurveTo(-.5, -.6, .1, -.85, .72, -.42); c.bezierCurveTo(.5, -.4, .5, -.2, .6, 0); c.closePath(); c.fillStyle = '#ff4f7b'; c.fill(); c.beginPath(); c.roundRect(-.68, -.09, 1.36, .22, .11); c.fillStyle = '#fff'; c.fill(); el(c, .76, -.4, .13, .13); c.fill(); c.restore();
    } else if (id === 'halo') {
      const y = top - .3 + Math.sin(t * 2) * .04; Glow(c, 0, y, .8, '#ffe08a', .4); c.strokeStyle = '#ffe9a8'; c.lineWidth = .085; el(c, 0, y, .43, .12); c.stroke();
    }
  }

  // x,y = Standpunkt am Boden, R = Radius in Pixeln
  function draw(c, x, y, R, opt = {}) {
    const o = { stage: 1, form: '', skin: 'violett', acc: '', eyes: 'open', mouth: 'smile', look: [0, 0], blink: 1, open: 1, sx: 1, sy: 1, lean: 0, rot: 0, t: 0, dirt: 0, foam: null, off: null, arm: 0, glow: 1, pat: 'ohne', eye: '', ...opt };
    const base = Core.find(Core.SKINS, o.skin) || Core.SKINS[0], sk = o.eye ? { ...base, eye: o.eye } : base, [rx, ry] = SHAPE[o.stage], r = R * SIZE[o.stage], t = o.t;
    c.save(); c.translate(x, y); c.rotate(o.rot); c.scale(r * o.sx, r * o.sy); c.translate(0, -ry * .86 - .04);
    if (o.glow) Glow(c, 0, 0, 2.3, sk.glow, .42 * o.glow);
    if (o.stage === 0) { egg(c, o, sk, t); c.restore(); return; }
    backParts(c, o, sk, ry, t);
    for (const s of [-1, 1]) { el(c, s * .38, ry * .84, .25, .13); c.fillStyle = sk.lo; c.fill(); }
    for (const s of [-1, 1]) { c.save(); c.translate(s * rx * .93, .24); c.rotate(s * (-.5 - o.arm * 1.5)); el(c, s * .1, .06, .2, .125); c.fillStyle = sk.mid; c.fill(); c.restore(); }
    bodyPath(c, rx, ry, o.off);
    const g = c.createRadialGradient(-.32, -.52, .05, -.05, 0, 1.45); g.addColorStop(0, sk.hi); g.addColorStop(.42, sk.mid); g.addColorStop(1, sk.lo); c.fillStyle = g; c.fill();
    c.save(); c.clip();
    Glow(c, 0, .62, .75, sk.hi, .42 + Math.sin(t * 2) * .1); // inneres Licht
    if (o.stage >= 2) { c.fillStyle = rgba(sk.hi, .35); for (const [a, b, q] of [[-.62, -.42, .055], [-.5, -.56, .035], [.66, -.36, .05], [.55, -.52, .03]]) { el(c, a, b, q, q); c.fill(); } }
    if (o.pat !== 'ohne') pattern(c, o.pat, sk, ry, t);
    if (o.dirt > .01) mud(c, o.dirt, ry);
    c.lineWidth = .11; bodyPath(c, rx * .985, ry * .985, o.off); const rim = c.createLinearGradient(-1, -1, 1, 1); rim.addColorStop(0, 'rgba(255,255,255,.55)'); rim.addColorStop(.35, 'rgba(255,255,255,0)'); rim.addColorStop(.7, rgba(sk.eye, 0)); rim.addColorStop(1, rgba(sk.eye, .75)); c.strokeStyle = rim; c.stroke();
    el(c, -.4, -ry * .67, .24, .1, -.5); c.fillStyle = 'rgba(255,255,255,.5)'; c.fill();
    c.restore();
    if (o.acc === 'schal') accessory(c, 'schal', o, rx, ry, sk, t);
    face(c, o, sk, t);
    if (o.acc && o.acc !== 'schal') accessory(c, o.acc, o, rx, ry, sk, t);
    if (o.dirt > .6) stink(c, (o.dirt - .6) / .4, ry, t);
    if (o.foam) for (const f of o.foam) { el(c, f[0], f[1], f[2], f[2]); c.fillStyle = 'rgba(240,250,255,.86)'; c.fill(); el(c, f[0] - f[2] * .3, f[1] - f[2] * .3, f[2] * .3, f[2] * .3); c.fillStyle = '#fff'; c.fill(); }
    c.restore();
  }
  // Schlammflecken: kommen nacheinander, wachsen und verschwinden beim Schrubben in umgekehrter Reihenfolge
  const MUD = [[-.66, .44, .17], [.58, .56, .15], [.7, -.34, .14], [-.34, -.66, .15], [.14, .74, .17], [-.84, -.02, .13], [.36, -.74, .13], [.86, .18, .13], [-.34, .76, .14], [-.66, -.42, .12], [.02, -.52, .1], [.4, .36, .09]];
  function mud(c, d, ry) {
    c.fillStyle = `rgba(74,52,36,${.34 * d})`; c.fillRect(-2, -2, 4, 4);
    MUD.forEach(([x, y, q], i) => {
      const k = Math.min(1, .62 + (d - i * .075) * 2.2); if (d <= i * .075) return; const r = q * k * 1.15, blob = (z, dx, dy) => { c.beginPath(); for (let a = 0; a <= 24; a++) { const w = a / 24 * TAU, e = r * z * (1 + .2 * Math.sin(w * 3 + i * 2) + .13 * Math.sin(w * 5 + i)); c.lineTo(x + dx + Math.cos(w) * e, y * ry + dy + Math.sin(w) * e * .86); } c.closePath(); };
      blob(1, 0, 0); c.fillStyle = '#573a27'; c.fill(); c.lineWidth = .018; c.strokeStyle = 'rgba(255,222,184,.35)'; c.stroke(); blob(.6, -r * .12, -r * .14); c.fillStyle = '#80593b'; c.fill();
      if (i % 3 === 0 && d > .35) { c.beginPath(); c.roundRect(x - r * .18, y * ry + r * .5, r * .36, r * 1.1, r * .18); c.fillStyle = '#573a27'; c.fill(); }
      for (const [a, z] of [[i * 1.9, .2], [i * 1.9 + 2.3, .14]]) { el(c, x + Math.cos(a) * r * 1.5, y * ry + Math.sin(a) * r * 1.4, r * z, r * z); c.fillStyle = '#6b4930'; c.fill(); }
    });
  }
  function stink(c, d, ry, t) { // Müffelwolken und zwei Fliegen
    c.lineCap = 'round'; c.lineWidth = .05; for (const [x, p] of [[-.72, 0], [.78, 1.7], [.3, 3.1]]) { const k = (t * .35 + p) % 1; c.strokeStyle = `rgba(178,222,96,${.85 * d * Math.sin(k * Math.PI)})`; c.beginPath(); for (let i = 0; i <= 10; i++) c.lineTo(x + Math.sin(i * .9 + t * 3 + p) * .06, -ry * .95 - k * .35 - i * .035); c.stroke(); }
    for (const p of [0, 2.6]) { const a = t * 2.1 + p * 2, x = Math.cos(a) * 1.25 + Math.sin(t * 9 + p) * .05, y = -ry * .8 + Math.sin(a * 1.4 + p) * .3; c.globalAlpha = d; for (const s of [-1, 1]) { el(c, x + s * .05, y - .045, .055, .03 + Math.abs(Math.sin(t * 40)) * .02, s * -.6); c.fillStyle = 'rgba(235,240,255,.8)'; c.fill(); } el(c, x, y, .05, .038); c.fillStyle = '#1b1226'; c.fill(); c.lineWidth = .012; c.strokeStyle = 'rgba(255,255,255,.5)'; c.stroke(); c.globalAlpha = 1; }
  }
  function pattern(c, id, sk, ry, t) { // liegt auf dem Körper, das Gesicht bleibt frei
    const f = rgba(sk.hi, .5), P = [[-.72, -.3], [-.52, -.66], [-.12, -.86], [.32, -.8], [.68, -.48], [.82, -.06], [-.86, .14], [-.62, .5], [-.22, .72], [.28, .7], [.66, .46]]; c.fillStyle = c.strokeStyle = f; c.lineCap = 'round'; c.lineJoin = 'round';
    if (id === 'punkte') P.forEach(([x, y], i) => { el(c, x, y * ry, .07 + (i % 3) * .025, .07 + (i % 3) * .025); c.fill(); });
    if (id === 'streifen') { c.lineWidth = .085; for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const y = -.62 + i * .36; c.beginPath(); c.moveTo(s * 1.05, y); c.quadraticCurveTo(s * .8, y + .06, s * (.66 - (i === 0 ? .14 : 0)), y - .04); c.stroke(); } c.beginPath(); c.moveTo(0, -ry); c.lineTo(0, -ry * .72); c.stroke(); }
    if (id === 'wellen') { c.lineWidth = .05; for (let k = 0; k < 3; k++) { c.beginPath(); for (let x = -1; x <= 1.01; x += .1) c.lineTo(x, .46 + k * .16 + Math.sin(x * 9 + k + t) * .04); c.stroke(); } }
    if (id === 'sterne') P.forEach(([x, y], i) => { const q = .075 + (i % 3) * .03; c.beginPath(); for (let j = 0; j < 8; j++) { const a = j * Math.PI / 4 + i, r = j % 2 ? q * .35 : q * 1.3; c.lineTo(x + Math.cos(a) * r, y * ry + Math.sin(a) * r); } c.fill(); });
    if (id === 'herzen') P.forEach(([x, y], i) => { const q = .009 + (i % 3) * .0025; c.save(); c.translate(x, y * ry); c.rotate(Math.sin(i * 4) * .4); c.scale(q, q); c.beginPath(); c.moveTo(0, 7); c.bezierCurveTo(-14, -3, -7, -12, 0, -5); c.bezierCurveTo(7, -12, 14, -3, 0, 7); c.fill(); c.restore(); });
    if (id === 'blitz') { c.fillStyle = rgba(sk.eye, .8); for (const s of [-1, 1]) { c.save(); c.translate(s * .76, -.42); c.scale(s, 1); c.beginPath(); c.moveTo(.08, -.3); c.lineTo(-.12, .04); c.lineTo(.01, .04); c.lineTo(-.06, .32); c.lineTo(.18, -.06); c.lineTo(.04, -.06); c.closePath(); c.fill(); c.restore(); } }
    if (id === 'galaxie') { Glow(c, -.55, .5, .7, '#ff5fc4', .6); Glow(c, .6, -.5, .7, '#5ef2ff', .55); c.fillStyle = '#fff'; for (let i = 0; i < 34; i++) { const a = i * 2.4, r = .5 + ((i * 7) % 11) / 22; c.globalAlpha = .45 + .5 * Math.sin(t * 2 + i) ** 2; el(c, Math.cos(a) * r, Math.sin(a) * r * ry, .014 + (i % 3) * .008, .014 + (i % 3) * .008); c.fill(); } c.globalAlpha = 1; }
  }
  function egg(c, o, sk, t) {
    const w = o.warm || 0; Glow(c, 0, 0, 2 + w, sk.eye, .25 + w * .6);
    c.beginPath(); c.moveTo(0, -1.18); c.bezierCurveTo(.62, -1.18, .92, -.2, .9, .2); c.bezierCurveTo(.88, .72, .5, .95, 0, .95); c.bezierCurveTo(-.5, .95, -.88, .72, -.9, .2); c.bezierCurveTo(-.92, -.2, -.62, -1.18, 0, -1.18); c.closePath();
    const g = c.createRadialGradient(-.3, -.5, .05, 0, 0, 1.4); g.addColorStop(0, '#f6efff'); g.addColorStop(.45, sk.glow); g.addColorStop(1, sk.lo); c.fillStyle = g; c.fill(); c.save(); c.clip(); if (o.pat !== 'ohne') pattern(c, o.pat, sk, 1.05, t);
    Glow(c, 0, .2, 1.2, '#ffffff', w * .7 * (.8 + Math.sin(t * 5) * .2));
    c.fillStyle = rgba(sk.eye, .5); if (o.pat === 'ohne') for (const [a, b, q] of [[-.5, -.3, .15], [.35, -.65, .11], [.5, .15, .19], [-.25, .5, .16], [.1, -.12, .08], [-.68, .28, .08]]) { el(c, a, b, q, q * 1.1); c.fill(); }
    el(c, -.38, -.68, .13, .24, .5); c.fillStyle = 'rgba(255,255,255,.6)'; c.fill();
    if (w > .25) { c.strokeStyle = '#fff'; c.lineWidth = .035; c.lineJoin = 'round'; const n = Math.ceil((w - .25) / .75 * 9), p = [[-.1, -.5], [.08, -.36], [-.08, -.2], [.14, -.08], [.3, -.2], [.5, -.06], [-.24, -.02], [-.4, -.14], [-.6, .04], [.02, .18]]; c.beginPath(); c.moveTo(...p[0]); for (let i = 1; i <= n; i++) { if (i === 6) c.moveTo(...p[3]); c.lineTo(...p[i]); } c.stroke(); }
    c.restore();
  }

  // Lebendes Voidling auf dem Startbildschirm
  const P = { x: 0, y: 0, vx: 0, vy: 0, sq: 1, sv: 0, held: null, air: false, look: [0, 0], lookT: null, blinkT: 2, blink: 1, eyes: 'open', mouth: 'smile', mood: null, moodT: 0, open: 0, lean: 0, rot: 0, spin: 0, arm: 0, foam: [], idle: 3, target: null, warm: 0, breath: 0, still: false };
  function push(angle, power) { for (let i = 0; i < N; i++) { let d = Math.abs(i / N * TAU - ((angle + TAU) % TAU)); d = Math.min(d, TAU - d); vel[i] -= Math.exp(-d * d * 5) * power; } }
  function express(eyes, mouth, dur = 1.2) { P.mood = [eyes, mouth]; P.moodT = dur; }
  function update(dt, env) { // env: {W, ground, R, t}
    const r = env.R * SIZE[S.stage]; let sum = 0;
    for (let i = 0; i < N; i++) { const l = off[(i + N - 1) % N], n = off[(i + 1) % N]; vel[i] += (-190 * off[i] + 420 * ((l + n) / 2 - off[i])) * dt; vel[i] *= Math.exp(-5.5 * dt); }
    for (let i = 0; i < N; i++) { off[i] = Math.max(-.35, Math.min(.35, off[i] + vel[i] * dt)); sum += off[i]; } for (let i = 0; i < N; i++) off[i] -= sum / N;
    const slow = S.asleep || P.still, b = Sound.beat(), rest = 1 + Math.sin(env.t * (slow ? 1.3 : 2.4)) * (slow ? .035 : .016) + (b >= 0 && !slow ? -.05 * Math.exp(-b * 5) : 0) + P.breath;
    P.sv += (rest - P.sq) * 210 * dt; P.sv *= Math.exp(-7.5 * dt); P.sq = Math.max(.55, Math.min(1.5, P.sq + P.sv * dt));
    const ox = P.x;
    if (P.held) { const tx = P.held[0], ty = P.held[1] + r * .8, k = 1 - Math.exp(-16 * dt); P.vx = (tx - P.x) * k / dt; P.vy = (ty - P.y) * k / dt; P.x += (tx - P.x) * k; P.y = Math.min(env.ground, P.y + (ty - P.y) * k); P.air = true; P.rot += (Math.max(-.5, Math.min(.5, P.vx / 1600)) - P.rot) * 8 * dt; }
    else if (P.air) {
      P.vy += 2300 * dt; P.x += P.vx * dt; P.y += P.vy * dt; P.rot += P.spin * dt;
      if (P.x < r * .8 || P.x > env.W - r * .8) { P.x = Math.max(r * .8, Math.min(env.W - r * .8, P.x)); push(P.vx > 0 ? 0 : Math.PI, 3); P.vx *= -.65; }
      if (P.y >= env.ground) {
        P.y = env.ground; const v = P.vy; P.sv -= Math.min(7, v / 190); push(Math.PI / 2, Math.min(4, v / 500));
        P.vy = v > 420 ? -v * .38 : 0; P.vx *= .6; P.spin = 0; P.rot = 0; if (v > 300) { Sound.play('land'); haptic(v > 900 ? 'mid' : 'light'); } if (!P.vy) { P.air = false; P.vx = 0; if (env.onLand) env.onLand(); }
      }
    } else { P.rot *= Math.exp(-9 * dt); P.y = env.ground; P.x = Math.max(r, Math.min(env.W - r, P.x)); }
    P.lean += ((P.x - ox) / dt / -500 - P.lean) * Math.min(1, 9 * dt); P.lean = Math.max(-1.2, Math.min(1.2, P.lean));
    // Blick und Blinzeln
    const lt = P.lookT || [Math.sin(env.t * .4) * .5, Math.sin(env.t * .27) * .3]; for (const i of [0, 1]) P.look[i] += (Math.max(-1, Math.min(1, lt[i])) - P.look[i]) * Math.min(1, 9 * dt);
    P.blinkT -= dt; if (P.blinkT < 0) P.blinkT = Math.random() < .2 ? .22 : 2 + Math.random() * 3.5; P.blink = P.blinkT < .14 ? Math.abs(P.blinkT / .07 - 1) : 1;
    P.arm += ((P.held || P.air ? 1 : 0) - P.arm) * Math.min(1, 10 * dt);
    if (P.moodT > 0) P.moodT -= dt; const n = S.need, low = Core.lowest(S);
    if (S.asleep) [P.eyes, P.mouth] = ['closed', 'smile'];
    else if (P.held) [P.eyes, P.mouth] = ['wide', 'grin'];
    else if (P.moodT > 0) [P.eyes, P.mouth] = P.mood;
    else if (P.still) [P.eyes, P.mouth] = ['closed', 'smile'];
    else if (n.energy < 25) [P.eyes, P.mouth] = ['tired', 'o'];
    else if (n[low] < 25) [P.eyes, P.mouth] = ['sad', 'sad'];
    else [P.eyes, P.mouth] = ['open', 'smile'];
    // Kleine Eigeninitiative
    if (!slow && !P.held && !P.air && !env.busy) {
      P.idle -= dt; if (P.idle < 0) { P.idle = 2.5 + Math.random() * 4; if (n.energy > 20) { const m = env.W / 2, w = Math.min(130, env.W * .28); hop(P.target ?? m + (Math.random() * 2 - 1) * w); P.target = null; } }
    }
  }
  function hop(tx, up = 420) { if (P.air || P.held) return; const T = up * 2 / 2300; P.vy = -up; P.vx = Math.max(-560, Math.min(560, (tx - P.x) / T)); P.air = true; P.sv += 2; }
  const look = () => ({ stage: S.stage, form: S.form, skin: S.wear.skin, acc: S.wear.acc, pat: S.gene.pat, eye: S.gene.eye });
  function render(c, env) {
    draw(c, P.x, P.y, env.R, { ...look(), eyes: P.eyes, mouth: P.mouth, look: P.look, blink: P.blink, open: P.open || .6, sy: P.sq, sx: 1 / Math.sqrt(P.sq) * (1 + P.breath * 1.2), lean: P.lean, rot: P.rot, t: env.t, dirt: Core.dirt(S), foam: P.foam, off, arm: P.arm, warm: S.warm, glow: S.asleep ? .45 : 1 });
  }
  const radius = R => R * SIZE[S.stage], center = R => [P.x, P.y - R * SIZE[S.stage] * SHAPE[S.stage][1] * .9];
  return { draw, P, update, render, push, express, hop, look, radius, center, SHAPE, SIZE };
})();

// Essen, als Bild gezeichnet
function drawFood(c, id, x, y, s, bite = 0) {
  c.save(); c.translate(x, y); c.scale(s, s); const e = (a, b, r, q = r, f) => { c.beginPath(); c.ellipse(a, b, r, q, 0, 0, TAU); c.fillStyle = f; c.fill(); };
  const lg = (a, b, y0 = -1, y1 = 1) => { const g = c.createLinearGradient(-.4, y0, .4, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
  if (bite) { c.beginPath(); c.rect(-1.3, -1.4, 2.6 - bite * 2.4, 2.8); c.clip(); }
  if (id === 'beere') { for (const [a, b] of [[-.36, .2], [.38, .26], [0, -.24]]) { e(a, b, .47, .47, lg('#8ff6ff', '#3a6df0')); e(a - .15, b - .17, .11, .08, 'rgba(255,255,255,.85)'); } c.strokeStyle = '#5be3a5'; c.lineWidth = .11; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -.6); c.quadraticCurveTo(.05, -.9, .35, -.95); c.stroke(); }
  if (id === 'keks') { e(0, 0, .85, .85, lg('#ffe6b0', '#d9924a')); for (const [a, b, r] of [[-.35, -.3, .14], [.3, -.42, .1], [.4, .22, .15], [-.15, .35, .12], [-.52, .16, .08]]) e(a, b, r, r, '#6a3fb0'); e(-.1, -.02, .09, .09, '#5ef2ff'); }
  if (id === 'eis') { c.beginPath(); c.moveTo(-.42, .1); c.lineTo(0, 1.05); c.lineTo(.42, .1); c.closePath(); c.fillStyle = lg('#ffcf8a', '#c9793a'); c.fill(); e(-.27, -.05, .38, .38, '#b08cff'); e(.27, -.05, .38, .38, '#5ee6ff'); e(0, -.45, .42, .42, lg('#ffd3ef', '#ff7cc8')); e(-.13, -.6, .1, .07, '#fff'); }
  if (id === 'ramen') { e(0, -.08, .92, .32, '#ffd98a'); c.strokeStyle = '#fff1c4'; c.lineWidth = .07; for (let i = -3; i <= 3; i++) { c.beginPath(); c.arc(i * .2, -.02, .2, Math.PI, 0); c.stroke(); } e(.35, -.2, .24, .16, '#fff'); e(.35, -.2, .11, .08, '#ffab3d'); c.beginPath(); c.moveTo(-.95, -.05); c.bezierCurveTo(-.85, .85, -.4, .9, 0, .9); c.bezierCurveTo(.4, .9, .85, .85, .95, -.05); c.quadraticCurveTo(0, .32, -.95, -.05); c.fillStyle = lg('#ff6cba', '#7b2bd0', 0, 1); c.fill(); }
  if (id === 'donut') { e(0, .06, .88, .84, '#d98d4e'); e(0, -.04, .82, .74, lg('#ff9ddb', '#a04dff')); e(0, 0, .29, .26, '#1a1030'); [[-.5, -.2, '#5ef2ff'], [.45, -.35, '#ffe08a'], [.55, .15, '#fff'], [-.35, .38, '#ffe08a'], [.1, -.55, '#5ef2ff'], [.2, .48, '#fff'], [-.25, -.5, '#fff']].forEach(([a, b, k], i) => { c.save(); c.translate(a, b); c.rotate(i * 1.3); c.fillStyle = k; c.fillRect(-.09, -.03, .18, .06); c.restore(); }); }
  if (id === 'melone') { c.beginPath(); c.arc(0, -.35, .95, .12, Math.PI - .12); c.closePath(); c.fillStyle = '#2fc59a'; c.fill(); c.beginPath(); c.arc(0, -.35, .8, .12, Math.PI - .12); c.closePath(); c.fillStyle = lg('#ff9ddb', '#ff4f8f', -.4, .6); c.fill(); for (const [a, b] of [[-.35, -.05], [0, .12], [.35, -.05], [-.02, -.12]]) e(a, b, .05, .08, '#2a1040'); }
  c.restore();
}
