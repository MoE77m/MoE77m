// Umgebungen: ein vorgerendertes Standbild plus leichte Bewegung (Sterne, Blasen, Lichter).
const World = (() => {
  let cache = null, key = '', stars = [], bits = [];
  const hex = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16)), mix = (a, b, k) => { a = hex(a); b = hex(b); return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
  // Himmel je Welt für Nacht, Morgen, Tag, Abend: oben, Mitte, Horizont
  const SKY = {
    void: [['#080418', '#1c0f48', '#4b2492'], ['#1b1147', '#5a3a9e', '#ff9fb8'], ['#241a6b', '#5b4fd0', '#8fd8ff'], ['#140a3a', '#5e2390', '#ff6fa8']],
    stadt: [['#07051c', '#1a1050', '#6a1f8f'], ['#1c1650', '#604a9e', '#ffab94'], ['#1c2470', '#4a6bd0', '#93e4f5'], ['#150a3c', '#6b1f86', '#ff6a90']],
    meer: [['#020a20', '#062a50', '#0b5f7e'], ['#0a2650', '#1d6f95', '#8fd9c8'], ['#0c4480', '#1b8fbe', '#7ff0e4'], ['#0a1846', '#2b4c92', '#c07cc8']],
    wolken: [['#0b0a30', '#2b2470', '#7a5cb8'], ['#3a3488', '#a879c4', '#ffd0b0'], ['#3554c0', '#76a0f0', '#e6f2ff'], ['#2a1a66', '#a03f98', '#ffa47c']],
  };
  function phase(d = new Date()) { // Mischung aus zwei Tagesabschnitten
    const h = d.getHours() + d.getMinutes() / 60, K = [[0, 0], [5.5, 0], [7.5, 1], [10, 2], [17, 2], [19.5, 3], [22, 0], [24, 0]];
    let i = 0; while (h >= K[i + 1][0]) i++; return [K[i][1], K[i + 1][1], (h - K[i][0]) / (K[i + 1][0] - K[i][0])];
  }
  const sky = (id, p) => [0, 1, 2].map(i => mix(SKY[id][p[0]][i], SKY[id][p[1]][i], p[2]));
  const rnd = seed => { let s = seed; return () => (s = Math.imul(s ^ s >>> 15, 0x2c1b3c6d) + 0x9e3779b9 | 0, ((s ^ s >>> 13) >>> 0) / 4294967296); };

  function paint(c, id, W, H, G, p) {
    const col = sky(id, p), r = rnd(77), g = c.createLinearGradient(0, 0, 0, G); g.addColorStop(0, col[0]); g.addColorStop(.55, col[1]); g.addColorStop(1, col[2]); c.fillStyle = g; c.fillRect(0, 0, W, H);
    const dark = k => mix(col[0], '#04020c', k), S0 = Math.min(W, 560);
    const ridge = (base, amp, f, fill, seed) => { c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W + 8; x += 8) c.lineTo(x, base - amp * (Math.sin(x * f + seed) * .5 + Math.sin(x * f * 2.3 + seed * 2) * .3 + .5)); c.lineTo(W, H); c.closePath(); c.fillStyle = fill; c.fill(); };
    if (id === 'void') {
      for (const [x, y, q, k, a] of [[.2, .3, .6, '#ff5fc4', .2], [.8, .46, .7, '#4fc8ff', .2], [.5, .6, .75, '#9b6bff', .26]]) Glow(c, x * W, y * G, q * S0, k, a);
      const px = W * .8, py = G * .3, R = S0 * .13; // Ringplanet
      const ring = (a, b) => { c.save(); c.translate(px, py); c.rotate(-.35); for (const [q, w, o] of [[1.85, .16, .6], [1.55, .07, .4]]) { c.beginPath(); c.ellipse(0, 0, R * q, R * q * .24, 0, a, b); c.strokeStyle = `rgba(190,225,255,${o})`; c.lineWidth = R * w; c.stroke(); } c.restore(); };
      ring(Math.PI, TAU); c.beginPath(); c.arc(px, py, R, 0, TAU); const pg = c.createLinearGradient(px - R, py - R, px + R, py + R); pg.addColorStop(0, '#ffc2e2'); pg.addColorStop(.45, '#b45ce0'); pg.addColorStop(1, '#2b1470'); c.fillStyle = pg; c.fill();
      c.save(); c.clip(); c.globalAlpha = .22; c.fillStyle = '#fff'; for (const y of [-.4, .05, .35]) { c.beginPath(); c.ellipse(px, py + y * R, R * 1.1, R * .06, -.35, 0, TAU); c.fill(); } c.restore(); ring(0, Math.PI);
      ridge(G * .93, 60, .009, mix(col[2], col[0], .35), 1); 
      for (let i = 0; i < W / 26; i++) { const x = r() * W, h = 26 + r() * 90, w = 8 + r() * 14, y = G * .985, near = Math.abs(x - W / 2) / W; if (near < .16) continue; const cg = c.createLinearGradient(0, y - h, 0, y); cg.addColorStop(0, i % 3 ? '#8d7bff' : '#5ef2ff'); cg.addColorStop(1, dark(.1)); c.fillStyle = cg; c.beginPath(); c.moveTo(x - w * .5, y); c.lineTo(x - w * .4, y - h * .7); c.lineTo(x + w * .1, y - h); c.lineTo(x + w * .5, y - h * .6); c.lineTo(x + w * .45, y); c.fill(); c.fillStyle = 'rgba(255,255,255,.16)'; c.beginPath(); c.moveTo(x - w * .4, y - h * .7); c.lineTo(x + w * .1, y - h); c.lineTo(x, y); c.lineTo(x - w * .5, y); c.fill(); }
    }
    if (id === 'stadt') {
      Glow(c, W * .5, G * .95, S0 * .8, '#ff5fc4', .35); c.beginPath(); c.arc(W * .24, G * .3, S0 * .1, 0, TAU); c.fillStyle = '#ffe3f2'; c.fill(); Glow(c, W * .24, G * .3, S0 * .3, '#ffb3e3', .4);
      for (let L = 0; L < 3; L++) { const base = mix(col[2], '#0a0626', .42 + L * .24); for (let x = -20; x < W + 20;) { const w = 34 + r() * 40, mid = 1 - Math.exp(-(((x + w / 2) / W - .5) ** 2) * 14) * .55, h = (90 + r() * 170) * (1.25 - L * .28) * mid + 24, y = G - h; c.fillStyle = base; c.fillRect(x, y, w, h + 20); if (r() < .4) c.fillRect(x + w / 2 - 1, y - 22, 2, 22);
        if (L) for (let a = x + 6; a < x + w - 7; a += 9) for (let b = y + 9; b < G - 6; b += 12) if (r() < .42) { c.fillStyle = ['#ffd98a', '#5ef2ff', '#ff8ad4', '#b9a5ff'][r() * 4 | 0]; c.globalAlpha = .35 + r() * .55; c.fillRect(a, b, 4, 6); c.globalAlpha = 1; } 
        if (L === 1 && r() < .5) { const k = r() < .5 ? '#ff5fc4' : '#5ef2ff'; c.fillStyle = k; c.fillRect(x + w - 5, y + 14, 3, Math.min(60, h * .4)); Glow(c, x + w - 4, y + 34, 36, k, .5); } x += w + 3 + r() * 8; } }
    }
    if (id === 'meer') {
      c.save(); c.globalAlpha = .13; for (let i = 0; i < 6; i++) { const x = W * (.05 + i * .17); const lg = c.createLinearGradient(0, 0, 0, G); lg.addColorStop(0, '#d8fff8'); lg.addColorStop(1, 'rgba(216,255,248,0)'); c.fillStyle = lg; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 44, 0); c.lineTo(x + 150, G); c.lineTo(x + 20, G); c.fill(); } c.restore();
      ridge(G * .9, 90, .011, mix(col[2], col[0], .45), 3); ridge(G * .97, 60, .017, mix(col[2], col[0], .7), 5);
      const coral = (x, y, l, a, w, k) => { if (l < 7) { c.beginPath(); c.arc(x, y, w * 1.5, 0, TAU); c.fillStyle = k; c.fill(); return; } const x2 = x + Math.sin(a) * l, y2 = y - Math.cos(a) * l; c.strokeStyle = k; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x2, y2); c.stroke(); coral(x2, y2, l * .74, a - .42 + r() * .2, w * .76, k); coral(x2, y2, l * .7, a + .4 - r() * .2, w * .76, k); };
      for (const [x, l, k] of [[.07, 42, '#ff6fa8'], [.2, 26, '#ffb27a'], [.9, 46, '#b07cff'], [.79, 26, '#ff8ad4']]) coral(x * W, G + 6, l, 0, 9, k);
    }
    if (id === 'wolken') {
      c.beginPath(); c.arc(W * .74, G * .34, S0 * .13, 0, TAU); c.fillStyle = '#fff6e0'; c.fill(); Glow(c, W * .74, G * .34, S0 * .42, '#ffe7b8', .55);
      const cloud = (x, y, s, f) => { c.fillStyle = f; c.beginPath(); for (const [a, b, q] of [[-1.1, .1, .5], [-.5, -.22, .66], [.2, -.38, .78], [.85, -.08, .58], [1.3, .16, .4]]) { c.moveTo(x + a * s + q * s, y + b * s); c.arc(x + a * s, y + b * s, q * s, 0, TAU); } c.rect(x - 1.4 * s, y + .1 * s, 2.9 * s, .46 * s); c.fill(); };
      for (const [x, y, s, k] of [[.2, .3, 26, .6], [.55, .5, 20, .65], [.06, .62, 40, .4], [.96, .68, 46, .35], [.3, .8, 38, .28], [.72, .86, 50, .2]]) { const f = mix('#ffffff', col[2], k), b = mix(f, col[1], .4); cloud(x * W, y * G + 6, s, b); cloud(x * W, y * G, s * .97, f); }
    }
    // Boden
    const top = { void: mix(col[2], '#2a1360', .62), stadt: '#1a1146', meer: mix(col[2], '#e8c79a', .3), wolken: mix('#ffffff', col[2], .25) }[id], low = { void: '#0d0626', stadt: '#080418', meer: mix(col[0], '#0a3050', .5), wolken: mix(col[1], '#2a2066', .45) }[id];
    const dip = Math.min(46, W * .06); c.beginPath(); c.moveTo(0, G + dip - 34); c.quadraticCurveTo(W / 2, G - dip - 34, W, G + dip - 34); c.lineTo(W, H); c.lineTo(0, H); c.closePath(); const fg = c.createLinearGradient(0, G - 60, 0, H); fg.addColorStop(0, top); fg.addColorStop(.75, low); c.fillStyle = fg; c.fill();
    c.save(); c.clip(); c.lineWidth = 3; c.strokeStyle = id === 'wolken' ? 'rgba(255,255,255,.9)' : id === 'meer' ? 'rgba(255,240,200,.5)' : 'rgba(180,220,255,.55)'; c.beginPath(); c.moveTo(0, G + dip - 34); c.quadraticCurveTo(W / 2, G - dip - 34, W, G + dip - 34); c.stroke();
    if (id === 'stadt') { c.strokeStyle = 'rgba(94,242,255,.2)'; c.lineWidth = 1.2; for (let i = -12; i <= 12; i++) { c.beginPath(); c.moveTo(W / 2 + i * 34, G - 60); c.lineTo(W / 2 + i * 120, H); c.stroke(); } for (let i = 0; i < 7; i++) { const y = G - 20 + i * i * 7; c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); } }
    else for (let i = 0; i < W / 14; i++) { const x = r() * W, y = G - 12 + r() * (H - G); c.fillStyle = id === 'void' ? 'rgba(170,140,255,.16)' : id === 'meer' ? 'rgba(255,245,215,.14)' : 'rgba(255,255,255,.3)'; c.beginPath(); c.ellipse(x, y, 4 + r() * 16, 1.5 + r() * 3.5, 0, 0, TAU); c.fill(); }
    c.restore();
    if (id === 'void') for (let i = 0; i < W / 12; i++) { const x = r() * W, d = (x / W * 2 - 1) ** 2, y = G - 32 - dip + d * dip * 2 + dip * .02, h = 5 + r() * 11; c.strokeStyle = r() < .5 ? '#5ef2ff' : '#b58cff'; c.globalAlpha = .65; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y + 4); c.quadraticCurveTo(x, y - h * .6, x + (r() - .5) * 8, y - h); c.stroke(); c.globalAlpha = 1; }
  }
  function draw(c, W, H, G, dpr, t, id = S.wear.world) {
    const p = phase(), k = [id, W, H, G, dpr, p[0], p[1], p[2].toFixed(1)].join();
    if (k !== key) {
      key = k; cache = cache || document.createElement('canvas'); cache.width = W * dpr; cache.height = H * dpr; const g = cache.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); paint(g, id, W, H, G, p);
      const r = rnd(5); stars = []; for (let i = 0; i < Math.min(130, W / 5); i++) stars.push([r() * W, r() * G * .8, .5 + r() * 1.3, r() * 6, r()]); bits = []; for (let i = 0; i < 16; i++) bits.push([r(), r(), r()]);
    }
    c.drawImage(cache, 0, 0, W, H);
    const lit = [1, .45, .25, .6], night = lit[p[0]] + (lit[p[1]] - lit[p[0]]) * p[2];
    if (id !== 'meer') { c.fillStyle = '#fff'; for (const s of stars) { c.globalAlpha = Math.max(0, night * (.35 + s[4] * .65) * (.65 + .35 * Math.sin(t * (1 + s[4]) + s[3])) * (1 - s[1] / G * .7)); c.fillRect(s[0], s[1], s[2], s[2]); } c.globalAlpha = 1; }
    for (const b of bits) {
      if (id === 'meer') { const y = G - ((t * (14 + b[2] * 22) + b[1] * G) % G), x = b[0] * W + Math.sin(t + b[1] * 9) * 8; c.strokeStyle = 'rgba(220,255,250,.55)'; c.lineWidth = 1.2; c.beginPath(); c.arc(x, y, 2 + b[2] * 5, 0, TAU); c.stroke(); }
      else { const x = ((b[0] * W + t * (3 + b[2] * 6)) % W), y = G * (.5 + b[1] * .48) + Math.sin(t * .7 + b[0] * 9) * 12; Glow(c, x, y, 7 + b[2] * 6, id === 'wolken' ? '#ffffff' : b[2] < .5 ? '#5ef2ff' : '#ff8ad4', .25 + .35 * Math.sin(t * 1.5 + b[1] * 9) ** 2); }
    }
    if (id === 'void') { const s = (t % 13) / 1.1; if (s < 1) { const x = W * (.15 + s * .5), y = G * (.1 + s * .22); const g = c.createLinearGradient(x - 70, y - 28, x, y); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, `rgba(255,255,255,${1 - s})`); c.strokeStyle = g; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 70, y - 28); c.lineTo(x, y); c.stroke(); } }
  }
  function thumb(id, w, h) { const k = document.createElement('canvas'); k.width = w * 2; k.height = h * 2; const c = k.getContext('2d'); c.scale(w * 2 / 390, w * 2 / 390); paint(c, id, 390, 390 * h / w, 390 * h / w * .8, phase()); return k; }
  return { draw, thumb };
})();
