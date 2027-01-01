// Drei Minispiele auf derselben Leinwand. Game.on ist das laufende Spiel oder null.
const Game = (() => {
  const G = { on: null, INFO: {
    fang: { name: 'Sternenfang', text: 'Fang Sterne, weich Störsignalen aus. Kapseln machen dich winzig oder riesig.', unit: 'Sterne' },
    echo: { name: 'Echo', text: 'Merk dir die Melodie und tippe sie nach.', unit: 'Runden' },
    sprung: { name: 'Hochhinaus', text: 'Spring von Plattform zu Plattform, so hoch es geht.', unit: 'Meter' },
    path: { name: 'Lichtweg', text: 'Zieh eine Linie durch alle Punkte. Endlos viele Rätsel.', unit: 'Rätsel' },
    takt: { name: 'Taktgefühl', text: 'Tippe die Töne, wenn sie die Linie treffen.', unit: 'Treffer' },
  } };
  let W, H, R, g, t = 0;
  const me = (c, x, y, r, o = {}) => Pet.draw(c, x, y, r, { ...Pet.look(), dirt: Core.dirt(S), t, glow: .7, blink: (t % 3.4) < .12 ? .1 : 1, ...o });
  const hud = () => UI.hud(G.on === 'path' ? 'Nr. ' + (S.path + (g.won ? 0 : 1)) : g.score, G.on === 'echo' ? '' : G.on === 'path' ? 'Tipp' : G.on === 'takt' ? Math.max(0, Math.ceil(g.end - g.time)) + ' s' : G.on === 'fang' ? Math.ceil(g.time) + ' s' : '', G.on === 'fang' ? g.lives : -1);
  const star = (c, x, y, r, a, f) => { c.beginPath(); for (let i = 0; i < 10; i++) { const q = i % 2 ? r * .5 : r, b = a + i * Math.PI / 5 - Math.PI / 2; c.lineTo(x + Math.cos(b) * q, y + Math.sin(b) * q); } c.closePath(); c.fillStyle = f; c.strokeStyle = f; c.lineWidth = r * .3; c.lineJoin = 'round'; c.stroke(); c.fill(); };

  G.start = (id, w, h, r) => {
    W = w; H = h; R = r; t = 0; FX.clear();
    g = { score: 0, over: 0 };
    if (id === 'fang') Object.assign(g, { time: 45, lives: 3, x: W / 2, tx: W / 2, vx: 0, items: [], next: .4, combo: 0, hurt: 0, joy: 0, size: 1, pop: 0, form: '', formT: 0, nextPill: 5 + Math.random() * 2 });
    if (id === 'echo') Object.assign(g, { seq: [], step: 0, phase: 'show', wait: .9, i: 0, lit: -1, litT: 0, joy: 0 });
    if (id === 'sprung') { Object.assign(g, { x: W / 2, y: H - 160, vy: -1050, tx: W / 2, cam: 0, plats: [], top: H - 90, sq: 1, face: 0 }); g.plats.push({ x: W / 2, y: H - 90, w: 150, k: 0 }); fill(); }
    if (id === 'path') newPath();
    if (id === 'takt') newTakt();
    G.on = id; hud();
  };
  // Sternenfang: Riesig fängt leichter, wird aber leichter getroffen. Winzig weicht gut aus, und Sterne zählen doppelt.
  const PILLS = { gross: { size: 1.4, name: 'Riesig', col: '#ff8ad4' }, klein: { size: .5, name: 'Winzig, Sterne zählen doppelt', col: '#6bf5c0' } }, PILL_TIME = 7;
  function swallow(k, x, y) { const p = PILLS[k]; g.form = k; g.formT = PILL_TIME; g.joy = .6; Sound.play(k); haptic('mid'); FX.burst(x, y, 16, 'spark', p.col, 260); }
  function pill(c, x, y, k, r = 19) {
    const d = k === 'gross' ? -1 : 1, b = r + Math.sin(t * 6) * 1.5; Glow(c, x, y, r * 2.8, PILLS[k].col, .9); c.beginPath(); c.arc(x, y, b, 0, TAU); c.fillStyle = PILLS[k].col; c.fill(); c.lineWidth = 2.5; c.strokeStyle = '#fff'; c.stroke();
    c.strokeStyle = '#22124a'; c.lineWidth = r * .22; c.lineCap = c.lineJoin = 'round'; c.beginPath(); for (const o of [-.28, .28]) { c.moveTo(x - r * .42, y + (o - d * .18) * r); c.lineTo(x, y + (o + d * .18) * r); c.lineTo(x + r * .42, y + (o - d * .18) * r); } c.stroke();
  }
  const col = () => Math.min(W, 520), left = () => (W - col()) / 2;
  function fill() { while (g.top > g.cam - 120) { const lvl = Math.min(1, -g.top / 9000 + .08), w = 92 - lvl * 34; g.top -= 74 + Math.random() * (30 + lvl * 62); const z = Math.random(); g.plats.push({ x: left() + w / 2 + Math.random() * (col() - w), y: g.top, w, k: z < .1 ? 2 : z < .1 + lvl * .4 ? 1 : 0, s: Math.random() * 6, star: Math.random() < .22 }); } g.plats = g.plats.filter(p => p.y < g.cam + H + 60 && !p.gone); }
  // Lichtweg
  function newPath() { const m = Core.makePath(S.path); Object.assign(g, m, { set: new Set(m.walk), p: [m.walk[0]], won: 0, t0: t }); }
  const grid = () => { const s = Math.min((col() - 36) / g.w, (H - 330) / g.h, 92); return { s, x: W / 2 - g.w * s / 2, y: H * .56 - g.h * s / 2 }; };
  const at = i => { const q = grid(); return [q.x + (i % g.w + .5) * q.s, q.y + ((i / g.w | 0) + .5) * q.s]; };
  function trace(x, y) {
    if (g.won) return; const q = grid(), a = Math.floor((x - q.x) / q.s), b = Math.floor((y - q.y) / q.s); if (a < 0 || b < 0 || a >= g.w || b >= g.h) return; const to = b * g.w + a, k = g.p.indexOf(to); if (!g.set.has(to)) return;
    if (k >= 0) { if (k < g.p.length - 1) { g.p.length = k + 1; Sound.play('tap'); } return; }
    // Schnelle Finger überspringen Felder: gerade Strecke auffüllen
    for (let n = 0; n < 8; n++) { const l = g.p.at(-1), lx = l % g.w, ly = l / g.w | 0; if (l === to || (lx !== a && ly !== b)) return; const nx = l + (lx !== a ? Math.sign(a - lx) : Math.sign(b - ly) * g.w); if (!g.set.has(nx) || g.p.includes(nx)) return; g.p.push(nx); Sound.play('note', g.p.length % 8); haptic('light');
      if (g.p.length === g.walk.length) { g.won = 1.5; const d = Core.pathDone(S); g.score++; Sound.play('level'); haptic('mid'); FX.burst(W / 2, H * .5, 26, 'spark', '#5ef2ff', 330); FX.text(W / 2, H * .5, '+' + d + ' Staub'); return; } }
  }
  G.hint = () => { if (G.on !== 'path' || g.won) return; let k = 0; while (k < g.p.length && g.p[k] === g.walk[k]) k++; if (k >= g.walk.length - 1) return; g.p = g.walk.slice(0, k + 1); Sound.play('open'); };
  // Taktgefühl
  const FLY = 1.7, line = () => H - 200, lane = i => left() + col() * (.2 + i * .3);
  function newTakt() {
    const b = .56, notes = []; let l = 1; for (let k = 4; k * b < 42; k += .5) { const hard = k * b / 42, on = k % 1 === 0; if (Math.random() > (on ? .82 : .12 + hard * .4)) continue; if (Math.random() < .7) l = (l + 1 + (Math.random() * 2 | 0)) % 3; notes.push({ t: k * b, l }); }
    Object.assign(g, { time: 0, end: 44, b, notes, beat: -1, combo: 0, joy: 0, glow: [0, 0, 0], msg: '', msgT: 0 }); Sound.setMusic(false);
  }
  function strum(i) {
    g.glow[i] = 1; haptic('light'); const n = g.notes.find(n => !n.hit && !n.miss && n.l === i && Math.abs(n.t - g.time) < .2); if (!n) { g.combo = 0; Sound.play('tap'); return; }
    n.hit = 1; g.score++; g.combo++; g.joy = .35; const good = Math.abs(n.t - g.time) < .09; g.msg = good ? 'Perfekt' : 'Gut'; g.msgT = .5; Sound.play('note', (i * 2 + (n.t / g.b / 8 | 0)) % 8); FX.burst(lane(i), line(), good ? 11 : 6, 'spark', ['#5ef2ff', '#ff8ad4', '#ffd98a'][i]);
  }
  G.lane = i => { if (G.on === 'takt' && !g.over) strum(i); };
  function end() { if (g.over) return; g.over = .9; }
  const pads = () => { const s = Math.min(col() * .222, (H - 300) * .24), cx = W / 2, cy = H * .55; return [[-1, -1, '#5ef2ff'], [1, -1, '#ff5fc4'], [-1, 1, '#ffc76b'], [1, 1, '#9b6bff']].map(([a, b, k]) => ({ x: cx + a * s * 1.06, y: cy + b * s * 1.06, s, k })); };
  function light(i) { g.lit = i; g.litT = .32; Sound.play('pad', i); }

  G.update = dt => {
    t += dt; if (g.over) { g.over -= dt; if (g.over <= 0) { const id = G.on; G.on = null; Sound.setMusic(S.set.music); UI.gameOver(id, g.score); } return; }
    if (G.on === 'fang') {
      g.time -= dt; g.hurt -= dt; g.joy -= dt; const px = g.x; g.x += (g.tx - g.x) * Math.min(1, 14 * dt); g.vx = (g.x - px) / dt; g.next -= dt;
      const sp = 1 + (45 - g.time) / 45;
      if (g.next < 0) { g.next = (.62 - .26 * (sp - 1)) * (.7 + Math.random() * .6); const z = Math.random(); g.items.push({ x: left() + 24 + Math.random() * (col() - 48), y: -30, v: (190 + Math.random() * 90) * sp, k: z < .2 + sp * .05 ? 'glitch' : z > .95 ? 'gold' : 'star', a: Math.random() * 6 }); }
      g.nextPill -= dt; if (g.nextPill < 0 && g.time > 4) { g.nextPill = 9 + Math.random() * 4; g.items.push({ x: left() + 30 + Math.random() * (col() - 60), y: -30, v: 210, k: Math.random() < .5 ? 'gross' : 'klein', a: 0 }); }
      if (g.form && (g.formT -= dt) <= 0) { g.form = ''; Sound.play('bubble'); }
      g.pop += ((g.form ? PILLS[g.form].size : 1) - g.size) * 190 * dt; g.pop *= Math.exp(-13 * dt); g.size = Math.max(.4, g.size + g.pop * dt);
      const y0 = H - 150, r = Pet.radius(R) * .85 * g.size;
      for (const i of g.items) { i.y += i.v * dt; i.a += dt * 2; if (Math.abs(i.x - g.x) < r + 14 && Math.abs(i.y - (y0 - r)) < r + 10) { i.dead = 1;
        if (i.k === 'glitch') { g.lives--; g.combo = 0; g.hurt = .7; Sound.play('hit'); haptic('heavy'); FX.burst(i.x, i.y, 12, 'spark', '#ff4f6f'); if (g.lives <= 0) end(); }
        else if (PILLS[i.k]) swallow(i.k, i.x, i.y);
        else { g.combo++; const n = (i.k === 'gold' ? 5 : 1) * (g.form === 'klein' ? 2 : 1); g.score += n; g.joy = .3; Sound.play('note', g.combo % 8); haptic('light'); FX.burst(i.x, i.y, 7, 'spark', i.k === 'gold' ? '#ffd98a' : '#5ef2ff'); FX.text(i.x, i.y - 20, '+' + n); } } else if (i.y > H - 110) { i.dead = 1; if (i.k === 'star' || i.k === 'gold') g.combo = 0; } }
      g.items = g.items.filter(i => !i.dead); if (g.time <= 0) { g.time = 0; end(); }
    }
    if (G.on === 'echo') {
      g.litT -= dt; g.joy -= dt; if (g.litT < 0) g.lit = -1;
      if (g.phase === 'show') { g.wait -= dt; if (g.wait < 0) { if (!g.i) g.seq.push(Math.random() * 4 | 0); if (g.i < g.seq.length) { light(g.seq[g.i++]); g.wait = Math.max(.34, .62 - g.seq.length * .02); } else { g.phase = 'play'; g.step = 0; } } }
    }
    if (G.on === 'path' && g.won) { g.won -= dt; if (g.won <= 0) { if (S.need.energy < 10) { const n = g.score; G.quit(); Main.home(); UI.say(n > 1 ? `${n} Rätsel! Jetzt qualmt mir der Kopf.` : 'Puh, mein Kopf raucht. Pause?', 3400); return; } newPath(); } }
    if (G.on === 'takt') {
      g.time += dt; g.joy -= dt; g.msgT -= dt; for (const i of [0, 1, 2]) g.glow[i] = Math.max(0, g.glow[i] - dt * 4); const k = Math.floor(g.time / (g.b / 2)); if (k !== g.beat) { g.beat = k; Sound.play('drum', k); }
      for (const n of g.notes) if (!n.hit && !n.miss && g.time - n.t > .2) { n.miss = 1; g.combo = 0; } if (g.time >= g.end) end();
    }
    if (G.on === 'sprung') {
      const o = g.y; g.vy += 1750 * dt; g.y += g.vy * dt; g.x += (g.tx - g.x) * Math.min(1, 11 * dt); g.sq += (1 - g.sq) * 8 * dt; g.face -= dt;
      for (const p of g.plats) { if (p.k === 1) p.x += Math.sin(t * 1.6 + p.s) * 70 * dt; const over = Math.abs(p.x - g.x) < p.w / 2 + 16;
        if (p.star && over && Math.abs(g.y - 30 - (p.y - 40)) < 44) { p.star = false; g.score += 15; g.bonus = (g.bonus || 0) + 15; Sound.play('coin'); FX.burst(p.x, p.y - 40 - g.cam, 8, 'spark', '#ffd98a'); FX.text(p.x, p.y - 60 - g.cam, '+15'); }
        if (g.vy > 0 && over && o <= p.y && g.y >= p.y) { g.y = p.y; g.vy = p.k === 2 ? -1350 : -900; g.sq = .62; Sound.play(p.k === 2 ? 'whee' : 'note', Math.random() * 5 | 0); haptic('light'); if (p.k === 2) { g.face = .8; FX.burst(p.x, p.y - g.cam, 12, 'spark', '#ff5fc4'); } } }
      g.cam = Math.min(g.cam, g.y - H * .45); g.high = Math.max(g.high || 0, Math.round(-g.cam / 12)); g.score = g.high + (g.bonus || 0); fill(); if (g.y - g.cam > H + 60) { Sound.play('hit'); haptic('mid'); end(); }
    }
    hud();
  };
  G.down = (x, y) => {
    if (g.over) return; if (G.on === 'path') return trace(x, y); if (G.on === 'takt') return strum(Math.max(0, Math.min(2, Math.round(((x - left()) / col() - .2) / .3)))); G.move(x, y);
    if (G.on === 'echo' && g.phase === 'play') { const i = pads().findIndex(p => Math.abs(p.x - x) < p.s && Math.abs(p.y - y) < p.s); if (i < 0) return; light(i); haptic('light');
      if (g.seq[g.step] !== i) { Sound.play('hit'); haptic('heavy'); g.fail = 1; end(); return; } if (++g.step === g.seq.length) { g.score++; g.joy = .8; g.phase = 'show'; g.i = 0; g.wait = .95; FX.burst(W / 2, H * .22, 10, 'spark', '#5ef2ff'); } }
  };
  G.move = (x, y) => { if (G.on === 'path') return trace(x, y); if (G.on === 'takt' || G.on === 'echo') return; x = Math.max(left() + 24, Math.min(left() + col() - 24, x)); g.tx = x; };
  G.nudge = d => { if (G.on === 'fang' || G.on === 'sprung') G.move(g.tx + d * 60); };

  G.draw = c => {
    World.draw(c, W, H, G.on === 'sprung' ? H * 1.6 : H - 150, dpr, t + (G.on === 'sprung' ? 0 : 0)); c.fillStyle = 'rgba(8,4,24,.38)'; c.fillRect(0, 0, W, H);
    if (G.on === 'fang') {
      for (const i of g.items) { if (PILLS[i.k]) pill(c, i.x, i.y, i.k); else if (i.k === 'glitch') { const s = 17; Glow(c, i.x, i.y, 40, '#ff4f6f', .7); for (let k = 0; k < 4; k++) { const o = Math.sin(t * 22 + k * 2 + i.a) * 5; c.fillStyle = k % 2 ? '#ff4f6f' : '#3a0a24'; c.fillRect(i.x - s + o, i.y - s + k * s / 2, s * 2, s / 2 + .5); } c.fillStyle = '#fff'; c.fillRect(i.x - 9, i.y - 6, 5, 6); c.fillRect(i.x + 4, i.y - 6, 5, 6); } else { const k = i.k === 'gold' ? '#ffd98a' : '#8ff6ff'; Glow(c, i.x, i.y, i.k === 'gold' ? 52 : 38, k, .75); star(c, i.x, i.y, i.k === 'gold' ? 17 : 12, Math.sin(i.a) * .4, k); } }
      me(c, g.x, H - 150, R * g.size * (g.form && g.formT < 1.5 ? 1 + Math.sin(t * 26) * .035 : 1), { lean: -g.vx / 500, sx: 1 + Math.min(.12, Math.abs(g.vx) / 5000), look: [g.vx / 400, -.8], eyes: g.hurt > 0 ? 'squint' : 'open', mouth: g.hurt > 0 ? 'sad' : g.joy > 0 ? 'open' : 'grin', arm: 1 });
      if (g.form) { const p = PILLS[g.form], w = 150, x = W / 2 - w / 2, y = H - 92; c.fillStyle = '#fff'; c.font = '600 17px Outfit, sans-serif'; c.textAlign = 'center'; c.fillText(p.name, W / 2, y - 12); c.beginPath(); c.roundRect(x, y, w, 8, 4); c.fillStyle = 'rgba(255,255,255,.2)'; c.fill(); c.beginPath(); c.roundRect(x, y, Math.max(8, w * g.formT / PILL_TIME), 8, 4); c.fillStyle = p.col; c.fill(); }
    }
    if (G.on === 'echo') {
      pads().forEach((p, i) => { const on = g.lit === i, s = p.s * (on ? .98 : .93); if (on) Glow(c, p.x, p.y, p.s * 2, p.k, .8); c.beginPath(); c.roundRect(p.x - s, p.y - s, s * 2, s * 2, s * .42); c.fillStyle = on ? p.k : rgba(p.k, .2); c.fill(); c.lineWidth = 3; c.strokeStyle = p.k; c.stroke(); c.save(); c.translate(p.x, p.y); c.strokeStyle = on ? '#fff' : p.k; c.lineWidth = 5; c.lineCap = c.lineJoin = 'round'; c.beginPath(); const q = s * .3; if (i === 0) c.arc(0, 0, q, 0, TAU); if (i === 1) { c.moveTo(0, -q); c.lineTo(q, q * .8); c.lineTo(-q, q * .8); c.closePath(); } if (i === 2) c.roundRect(-q * .9, -q * .9, q * 1.8, q * 1.8, 4); if (i === 3) { c.moveTo(-q * .8, -q * .8); c.lineTo(q * .8, q * .8); c.moveTo(q * .8, -q * .8); c.lineTo(-q * .8, q * .8); } c.stroke(); c.restore(); });
      const p = pads(), ty = p[0].y - p[0].s; me(c, W / 2, ty - 18, Math.min(R * .72, (ty - 110) / 2.6), { eyes: g.fail ? 'sad' : g.joy > 0 ? 'happy' : 'open', mouth: g.fail ? 'sad' : g.joy > 0 ? 'grin' : g.lit >= 0 ? 'o' : 'smile', look: g.lit < 0 ? [0, .3] : [g.lit % 2 ? 1 : -1, 1], arm: g.joy > 0 ? 1 : 0 });
      c.fillStyle = '#d9ccff'; c.font = '500 17px Outfit, sans-serif'; c.textAlign = 'center'; c.fillText(g.phase === 'show' ? 'Hör zu …' : 'Du bist dran', W / 2, p[2].y + p[2].s + 40);
    }
    if (G.on === 'sprung') {
      for (const p of g.plats) { const y = p.y - g.cam, k = ['#9b6bff', '#5ef2ff', '#ff5fc4'][p.k]; Glow(c, p.x, y + 6, p.w * .7, k, .4); c.beginPath(); c.roundRect(p.x - p.w / 2, y, p.w, 13, 7); c.fillStyle = k; c.fill(); c.beginPath(); c.roundRect(p.x - p.w / 2 + 6, y + 2.5, p.w - 12, 3, 2); c.fillStyle = 'rgba(255,255,255,.6)'; c.fill(); if (p.star) { Glow(c, p.x, y - 40, 34, '#ffd98a', .7); star(c, p.x, y - 40, 11, Math.sin(t * 2 + p.s) * .3, '#ffd98a'); } }
      const st = Math.max(-.12, Math.min(.16, -g.vy / 6000)); me(c, g.x, g.y - g.cam, R * .58, { sy: g.sq + st, sx: 1 / Math.sqrt(g.sq + st), lean: (g.x - g.tx) / 120, eyes: g.vy > 500 ? 'wide' : g.face > 0 ? 'happy' : 'open', mouth: g.vy < 0 ? 'grin' : 'o', look: [(g.tx - g.x) / 80, g.vy < 0 ? -.8 : .8], arm: g.vy > 0 ? 1 : .3 });
    }
    if (G.on === 'path') {
      const q = grid(), k = q.s; for (const i of g.walk) { const [x, y] = at(i), on = g.p.includes(i); c.beginPath(); c.roundRect(x - k * .44, y - k * .44, k * .88, k * .88, k * .24); c.fillStyle = on ? 'rgba(94,242,255,.16)' : 'rgba(155,107,255,.2)'; c.fill(); c.beginPath(); c.arc(x, y, k * .1, 0, TAU); c.fillStyle = on ? '#fff' : '#9b86d8'; c.fill(); }
      c.lineCap = c.lineJoin = 'round'; for (const [w, f] of [[k * .42, 'rgba(94,242,255,.28)'], [k * .2, '#5ef2ff'], [k * .07, '#fff']]) { c.lineWidth = w; c.strokeStyle = f; c.beginPath(); g.p.forEach(i => c.lineTo(...at(i))); c.stroke(); }
      const [sx, sy] = at(g.p[0]); c.beginPath(); c.arc(sx, sy, k * .2, 0, TAU); c.fillStyle = '#ff6cba'; c.fill(); const [ex, ey] = at(g.p.at(-1)); me(c, ex, ey + k * .3, k * .4, { eyes: g.won ? 'happy' : 'open', mouth: g.won ? 'grin' : 'smile', arm: g.won ? 1 : 0, glow: 1 });
      c.fillStyle = '#d9ccff'; c.font = '500 17px Outfit, sans-serif'; c.textAlign = 'center'; c.fillText(g.won ? 'Wunderbar!' : `${g.p.length} von ${g.walk.length} Punkten`, W / 2, q.y - 24); if (!g.won && S.path < 2) c.fillText('Vom rosa Punkt aus ziehen', W / 2, q.y + g.h * k + 38);
    }
    if (G.on === 'takt') {
      const Y = line(), K = ['#5ef2ff', '#ff8ad4', '#ffd98a'], pulse = 1 - (g.time / g.b) % 1; for (let i = 0; i < 3; i++) { const x = lane(i), w = col() * .13; const lg = c.createLinearGradient(0, 130, 0, Y); lg.addColorStop(0, rgba(K[i], 0)); lg.addColorStop(1, rgba(K[i], .16 + g.glow[i] * .3)); c.fillStyle = lg; c.fillRect(x - w, 130, w * 2, Y - 130); if (g.glow[i]) Glow(c, x, Y, 80, K[i], g.glow[i]); c.beginPath(); c.arc(x, Y, 31 + pulse * 3, 0, TAU); c.fillStyle = rgba(K[i], .16 + g.glow[i] * .5); c.fill(); c.lineWidth = 3.5; c.strokeStyle = K[i]; c.stroke(); }
      for (const n of g.notes) { const k = 1 - (n.t - g.time) / FLY; if (n.hit || k < 0 || k > 1.16) continue; const y = 130 + (Y - 130) * k, x = lane(n.l); c.globalAlpha = n.miss ? .25 : Math.min(1, k * 5); Glow(c, x, y, 40, K[n.l], .7); star(c, x, y, 15, 0, K[n.l]); c.globalAlpha = 1; }
      me(c, W / 2, H - 24, Math.min(R * .55, H * .055, 44), { sy: 1 - pulse * .1, sx: 1 + pulse * .06, lean: Math.sin(g.time / g.b * Math.PI) * .7, eyes: g.joy > 0 || g.combo > 7 ? 'happy' : 'open', mouth: g.joy > 0 ? 'open' : 'smile', arm: pulse });
      c.textAlign = 'center'; c.fillStyle = '#fff'; if (g.msgT > 0) { c.font = '600 22px Unbounded, sans-serif'; c.fillText(g.msg, W / 2, Y - 64); } if (g.combo > 4) { c.font = '600 17px Outfit, sans-serif'; c.fillText(g.combo + ' in Folge', W / 2, 112); }
    }
    if (t < 3 && !g.over && G.on !== 'path' && G.on !== 'takt') { c.globalAlpha = Math.min(1, 3 - t); c.fillStyle = '#fff'; c.font = '600 18px Outfit, sans-serif'; c.textAlign = 'center'; if (G.on !== 'echo') c.fillText('Mit dem Finger ziehen', W / 2, H * .42); c.globalAlpha = 1; }
  };
  G.quit = () => { if (G.on === 'takt') Sound.setMusic(S.set.music); G.on = null; };
  G.state = () => g;
  return G;
})();

// Funken, Herzen, Schaum
const FX = (() => {
  let ps = [];
  const add = p => { if (ps.length < 160) ps.push({ life: 0, max: 1, vx: 0, vy: 0, g: 0, size: 10, rot: 0, ...p }); };
  const burst = (x, y, n, type, col, sp = 180) => { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = sp * (.3 + Math.random() * .7); add({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 50, g: type === 'spark' ? 220 : 60, type, col, size: type === 'spark' ? 4 + Math.random() * 5 : 9 + Math.random() * 8, max: .6 + Math.random() * .5 }); } };
  const rise = (x, y, type, col, size = 14) => add({ x, y, vx: (Math.random() - .5) * 40, vy: -60 - Math.random() * 40, type, col, size, max: 1.3 });
  const text = (x, y, s) => add({ x, y, vy: -60, type: 'text', s, size: 18, max: .9 });
  function draw(c, dt) {
    ps = ps.filter(p => (p.life += dt) < p.max);
    for (const p of ps) {
      p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; const k = p.life / p.max; c.globalAlpha = 1 - k * k; const s = p.size;
      if (p.type === 'spark') { Glow(c, p.x, p.y, s * 2.6 * (1 - k * .6), p.col, 1); c.fillStyle = '#fff'; c.beginPath(); c.arc(p.x, p.y, s * .32, 0, TAU); c.fill(); }
      else if (p.type === 'heart') { c.save(); c.translate(p.x + Math.sin(p.life * 5) * 5, p.y); c.scale(s / 10, s / 10); c.beginPath(); c.moveTo(0, 7); c.bezierCurveTo(-14, -3, -7, -12, 0, -5); c.bezierCurveTo(7, -12, 14, -3, 0, 7); c.fillStyle = p.col || '#ff6fb0'; c.fill(); c.restore(); }
      else if (p.type === 'bubble') { c.beginPath(); c.arc(p.x, p.y, s * .6, 0, TAU); c.fillStyle = 'rgba(220,245,255,.25)'; c.fill(); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 1.5; c.stroke(); }
      else if (p.type === 'crumb') { c.fillStyle = p.col; c.beginPath(); c.arc(p.x, p.y, s * .28, 0, TAU); c.fill(); }
      else if (p.type === 'text' || p.type === 'z' || p.type === 'note') { c.fillStyle = p.col || '#fff'; c.font = `700 ${s * (p.type === 'z' ? .7 + k * .6 : 1)}px Outfit, sans-serif`; c.textAlign = 'center'; if (p.type === 'note') { c.save(); c.translate(p.x, p.y); c.beginPath(); c.ellipse(-3, 6, 4.5, 3.4, -.4, 0, TAU); c.fill(); c.fillRect(.4, -10, 2, 16); c.beginPath(); c.moveTo(1, -10); c.quadraticCurveTo(9, -7, 7, 0); c.quadraticCurveTo(6, -5, 1, -5); c.fill(); c.restore(); } else c.fillText(p.s || 'z', p.x, p.y); }
    }
    c.globalAlpha = 1;
  }
  return { burst, rise, text, draw, clear: () => ps = [] };
})();
