// Verbindet Zustand, Zeichnung und Eingaben.
const KEY = 'voidling.v1';
let S = Core.restore((() => { try { return JSON.parse((window.Native ? Native.load() : localStorage.getItem(KEY)) || 'null'); } catch { return null; } })());
let dpr = 1;
function haptic(kind) { if (!S.set.haptic) return; if (window.Native) Native.haptic(kind); else if (navigator.vibrate) navigator.vibrate({ light: 8, mid: 18, heavy: 35 }[kind]); }

const Main = (() => {
  const cvs = $('stage'), c = cvs.getContext('2d'), P = Pet.P, still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let W, H, G, R, t = 0, last = 0, lift = 0, bath = false, held = false, mode = '', calmT = 0, evo = null, eat = null, motes = [], cap = null, saveT = 0, quietT = 12, dim = 0, pending = [];
  function size() { W = innerWidth; H = innerHeight; dpr = Math.min(2, devicePixelRatio || 1); cvs.width = W * dpr; cvs.height = H * dpr; const dock = Math.max(120, H - $('dock').getBoundingClientRect().top || 0); G = H - Math.min(dock, 150) - Math.max(34, H * .085); R = Math.min(W * .235, H * .135, 118); if (!P.held && !P.air) P.y = G; if (!P.x) P.x = W / 2; }
  addEventListener('resize', size); size(); P.x = W / 2; P.y = G;

  function save() { try { const j = JSON.stringify(S); if (window.Native) Native.save(j); else localStorage.setItem(KEY, j); } catch { /* privater Modus */ } }
  const env = () => ({ W, ground: G, R, t, busy: UI.modal || bath || mode || eat || evo });
  const inPet = (x, y) => { const [a, b] = Pet.center(R), r = Pet.radius(R) * 1.2; return Math.hypot(x - a, y - b) < r; };
  const head = () => [P.x, P.y - Pet.radius(R) * Pet.SHAPE[S.stage][1] * 2.35 - lift];
  const mouth = () => { const [x, y] = Pet.center(R); return [x, y + Pet.radius(R) * .22 - lift]; };
  const nearMouth = (x, y) => { const [a, b] = mouth(); return Math.hypot(x - a, y - b) < Pet.radius(R) * 1.35; };
  const sparkle = (col = '#ffd98a') => { const [x, y] = Pet.center(R); FX.burst(x, y, 18, 'spark', col, 280); };
  const pick = a => a[Math.random() * a.length | 0];

  // --- Füttern ---
  function offer(x, y) { if (x === null) { P.lookT = null; P.open = 0; return; } const [a, b] = mouth(), d = Math.hypot(x - a, y - b), r = Pet.radius(R); P.lookT = [(x - a) / r, (y - b) / r]; P.open = Math.max(0, 1 - d / (r * 3.2)); if (P.open > .1) Pet.express('open', 'open', .25); }
  function doEat(id) {
    if (eat) return; const r = Core.feed(S, id);
    if (!r.ok) { Sound.play('no'); Pet.express(r.why === 'satt' ? 'happy' : 'sad', r.why === 'satt' ? 'smile' : 'o', 1.4); return UI.say(r.why === 'satt' ? 'Puh, ich bin pappsatt!' : r.why === 'dust' ? 'Dafür reicht unser Staub nicht.' : 'Zzz …'); }
    eat = { id, r, n: 0, t: 0 }; UI.refresh();
  }
  function chew(dt) {
    if (!eat) return; eat.t -= dt; if (eat.t > 0) return; const [x, y] = mouth();
    if (eat.n < 3) { eat.n++; eat.t = .27; P.sv -= 1.6; Sound.play('chomp'); haptic('light'); Pet.express('happy', 'chew', .4); FX.burst(x, y + lift, 5, 'crumb', { beere: '#7be0ff', keks: '#e0a45c', eis: '#ff9ddb', ramen: '#ffd98a', donut: '#ff9ddb', melone: '#ff6f9f' }[eat.id], 130); return; }
    const { taste, fresh } = eat.r, id = eat.id; eat = null;
    if (taste > 0) { Sound.play('yum'); Pet.express('happy', 'grin', 2); hearts(6); UI.say(fresh ? 'WOW. Das ist meine neue Leibspeise!' : 'Meine Leibspeise! Du kennst mich.'); }
    else if (taste < 0) { Sound.play('yuck'); Pet.express('squint', 'sad', 1.8); UI.say('Bäh … das ist nicht so meins.'); }
    else { Sound.play('yum'); Pet.express('happy', 'grin', 1.4); hearts(2); if (Math.random() < .5) UI.say(pick(['Mjam!', 'Schmeckt nach Weltall.', 'Noch einen Happen?', 'Das leuchtet im Bauch!'])); }
    if (UI.open === 'food') UI.food(); save();
  }
  const hearts = n => { const [x, y] = Pet.center(R); for (let i = 0; i < n; i++) FX.rise(x + (Math.random() - .5) * R * 1.4, y - R * .5 - Math.random() * R * .5, 'heart', pick(['#ff6fb0', '#ff9dcc', '#c79bff']), 12 + Math.random() * 7); };

  // --- Baden ---
  function toggleBath() {
    if (S.asleep) return UI.say('Baden? Im Schlaf? Nee.');
    if (bath) return endBath(false);
    if (S.need.clean > 97) { Pet.express('happy', 'grin'); return UI.say('Ich glänze doch schon!'); }
    bath = true; UI.hint('Rubble mich mit dem Finger sauber'); Sound.play('tap'); Pet.express('wide', 'grin');
  }
  function endBath(done) { bath = false; UI.hint(''); const [x, y] = Pet.center(R); if (P.foam.length) FX.burst(x, y, 22, 'bubble', '', 220); P.foam = []; if (done) { Sound.play('level'); haptic('mid'); P.sv += 4; sparkle('#5ef2ff'); Pet.express('happy', 'grin', 2); UI.say('Blitzblank! Riech mal.'); } save(); }
  function scrub(x, y, d) {
    if (!inPet(x, y)) return; const [a, b] = Pet.center(R), r = Pet.radius(R), u = (x - a) / r, v = (y - b) / r; const l = Math.hypot(u, v), k = l > .85 ? .85 / l : 1;
    if (Math.random() < .5 && P.foam.length < 34) P.foam.push([u * k + (Math.random() - .5) * .2, v * k + (Math.random() - .5) * .2, .08 + Math.random() * .12]);
    if (Math.random() < .25) { FX.rise(x, y, 'bubble', '', 9 + Math.random() * 12); Sound.play('bubble'); haptic('light'); } Pet.express('happy', 'grin', .4); Pet.push(Math.atan2(v, u), .18); if (Core.wash(S, d * .055)) endBath(true);
  }

  // --- Schlaf, Atmen, Fokus ---
  function toggleSleep() { const on = !S.asleep; Core.sleep(S, on); Sound.play(on ? 'sleep' : 'wake'); if (on) UI.say('Gute Nacht … bleib nicht zu lang wach.', 2600); else { Pet.express(S.need.energy > 60 ? 'happy' : 'tired', S.need.energy > 60 ? 'grin' : 'o', 2); P.sv += 3; UI.say(S.need.energy > 60 ? 'Guten Morgen! Schön, dass du da bist.' : 'Hm? Schon Morgen? Uaah …'); } save(); }
  function calm(m) { mode = m; calmT = 0; P.still = true; UI.hush(); UI.show(false); $('calm').hidden = false; $('calmEnd').textContent = m === 'focus' ? 'Fokuszeit abbrechen' : 'Beenden'; if (m === 'focus' && window.Native) Native.askNotify(); }
  function endCalm() { mode = ''; P.still = false; P.breath = 0; $('calm').hidden = true; UI.show(true); }
  $('calmEnd').onclick = () => { if (mode === 'focus') { S.focus = null; UI.say('Kein Problem. Wir versuchen es später nochmal.'); } endCalm(); save(); };
  const BR = [['Einatmen', 4], ['Halten', 2], ['Ausatmen', 6]];
  function calmTick(dt) {
    if (mode === 'focus') { if (!S.focus) return endCalm(); const l = Math.max(0, S.focus.end - Date.now()) / 1000; $('calmText').textContent = `${l / 60 | 0}:${String(l % 60 | 0).padStart(2, '0')}`; $('calmSub').textContent = `Leg das Handy ruhig weg. ${S.name} wartet und sammelt ${S.focus.mins} Staub für euch, auch wenn die App zu ist.`; P.breath = Math.sin(t * .9) * .03; return; }
    if (mode !== 'breathe') return; const prev = calmT; calmT += dt; const x = calmT % 12, i = x < 4 ? 0 : x < 6 ? 1 : 2, old = prev % 12, j = old < 4 ? 0 : old < 6 ? 1 : 2;
    if (i !== j || !prev) { haptic('light'); if (i === 0) Sound.play('breath', 220, 330, 3.9); if (i === 2) Sound.play('breath', 330, 196, 5.8); }
    P.breath = .24 * (i === 0 ? .5 - Math.cos(x / 4 * Math.PI) / 2 : i === 1 ? 1 : .5 + Math.cos((x - 6) / 6 * Math.PI) / 2); $('calmText').textContent = BR[i][0]; $('calmSub').textContent = `Noch ${Math.max(1, 5 - (calmT / 12 | 0))} Atemzüge`;
    if (calmT >= 60) { endCalm(); Core.breathe(S); Pet.express('happy', 'smile', 3); hearts(5); UI.say('Das hat gutgetan. Dir auch?', 3500); save(); }
  }

  // --- Spiel ---
  function startGame(id) { if (bath) endBath(false); UI.hush(); UI.hint(''); UI.show(false); $('hud').hidden = false; Sound.init(); Game.start(id, W, H, R); }
  function home() { $('hud').hidden = true; FX.clear(); UI.show(true); P.x = W / 2; P.y = G; P.air = false; P.vx = P.vy = 0; }
  $('quit').onclick = () => { Game.quit(); home(); };

  // --- Ereignisse aus der Spiellogik ---
  function events() {
    while (Core.q.length) {
      const e = Core.q.shift();
      if (e.type === 'mission') { UI.toast(`Aufgabe geschafft: ${e.text} <b>+20 Staub</b>`, 3600); Sound.play('coin'); }
      if (e.type === 'level') { UI.toast(`Stufe ${e.level}! <b>+${e.dust} Staub</b>`, 3200); Sound.play('level'); haptic('mid'); sparkle(); }
      if (e.type === 'woke') { UI.say('Ausgeschlafen! Was machen wir heute?', 3500); Sound.play('wake'); }
      if (e.type === 'evolve') pending = ['evolve'];
      if (e.type === 'focusDone') { if (mode === 'focus') endCalm(); UI.toast(`${e.mins} Minuten Fokus geschafft <b>+${e.dust} Staub</b>`, 5000); UI.say('Wir haben es durchgezogen! Stark.', 4000); Pet.express('happy', 'grin', 4); Sound.play('level'); }
      UI.refresh();
    }
    if (pending.length && !UI.modal && !Game.on && !eat && !mode && !held && !evo && !bath) { pending = []; evo = { t: 0, done: false }; UI.hush(); Sound.play('evolve'); UI.show(false); }
  }
  function evolveTick(dt) {
    if (!evo) return; evo.t += dt; P.still = true; const k = evo.t / 2.4; P.breath = Math.sin(evo.t * (6 + evo.t * 14)) * .05 * Math.min(1, k); if (Math.random() < .5) { const [x, y] = Pet.center(R), a = Math.random() * TAU; FX.burst(x + Math.cos(a) * R * 1.6, y + Math.sin(a) * R * 1.6, 1, 'spark', pick(['#5ef2ff', '#ff6cba', '#ffd98a'])); }
    $('flash').style.opacity = still ? 0 : Math.max(0, k < 1 ? (k - .7) / .3 : 1 - (evo.t - 2.4) / .9);
    if (evo.t > 2.4 && !evo.done) { evo.done = true; haptic('heavy'); P.sv += 5; sparkle(); sparkle('#5ef2ff'); }
    if (evo.t > 3.6) { evo = null; P.still = false; P.breath = 0; $('flash').style.opacity = 0; UI.show(true); held = true; UI.evolved(); save(); }
  }

  // --- Ei ---
  function warmUp(d) { if (S.warm >= 1 || S.stage) return; const o = S.warm; S.warm = Math.min(1, S.warm + d); if (Math.floor(S.warm * 9) > Math.floor(o * 9)) { Sound.play('crack'); haptic('mid'); P.sv += (Math.random() - .5) * 6; P.rot = (Math.random() - .5) * .3; } if (S.warm > .5) UI.hint('Gleich ist es so weit …'); if (S.warm >= 1) hatch(); }
  function hatch() { const [x, y] = Pet.center(R); $('flash').style.transition = 'opacity .9s'; $('flash').style.opacity = still ? 0 : 1; Sound.play('evolve'); haptic('heavy'); UI.hint(''); setTimeout(() => { Core.hatch(S); Core.q.length = 0; $('flash').style.opacity = 0; FX.burst(x, y, 40, 'spark', '#5ef2ff', 380); P.sv = 6; P.rot = 0; Pet.express('wide', 'o', 1.4); setTimeout(() => { $('flash').style.transition = ''; Pet.express('happy', 'grin', 3); Sound.play('coo'); UI.naming(); }, 1500); }, 700); }
  function named() { UI.show(true); UI.refresh(); size(); S.tour = 1; Pet.express('happy', 'grin', 3); hearts(5); UI.say(`${S.name}! Das bin ich!`, 3000); setTimeout(() => UI.hint('Streichle mich mit dem Finger'), 1800); }
  function tour(done) { // drei kurze Schritte beim ersten Start
    if (S.tour === 1 && done === 'pet') { S.tour = 2; UI.hint('Halte mich fest und heb mich hoch'); }
    else if (S.tour === 2 && done === 'lift') { S.tour = 3; UI.hint('Die Ringe zeigen, was mir fehlt. Gib mir was zu essen!'); $('d-food').classList.add('low'); }
    else if (S.tour === 3 && done === 'eat') { S.tour = 0; UI.hint(''); setTimeout(() => UI.say('Tippe auf die schwebende Kapsel. Da ist was für dich drin!', 4500), 1500); }
  }

  // --- Eingaben ---
  let ptr = null, strokeD = 0;
  const xy = e => [e.clientX, e.clientY + lift];
  cvs.addEventListener('pointerdown', e => {
    Sound.init(); if (Game.on) return Game.down(e.clientX, e.clientY); if (UI.modal || evo) return; const [x, y] = xy(e); ptr = { id: e.pointerId, x, y, x0: x, y0: y, t: performance.now(), on: inPet(x, y), moved: 0 }; try { cvs.setPointerCapture(e.pointerId); } catch { /* egal */ }
    if (S.stage === 0) { if (ptr.on) { warmUp(.03); P.sv += 1.5; Sound.play('tap'); } return; } if (mode) return;
    if (cap && Math.hypot(x - cap.x, y - cap.y) < 52) { ptr = null; const r = Core.openSignal(S); if (r) { FX.burst(cap.x, cap.y, 20, 'spark', '#5ef2ff'); cap = null; held = true; haptic('mid'); UI.signal(r); save(); } return; }
    if (!ptr.on || bath) { const i = motes.findIndex(m => Math.hypot(m.x - x, m.y - y) < 32); if (i >= 0) { const m = motes.splice(i, 1)[0], n = Core.mote(S); if (n) { FX.burst(m.x, m.y, 9, 'spark', '#ffd98a'); FX.text(m.x, m.y - 14, '+' + n); Sound.play('coin'); haptic('light'); } ptr = null; return; } }
    P.lookT = [(x - P.x) / 90, (y - P.y + R) / 90]; if (!ptr.on && !bath && !S.asleep && y > G - R * 1.2) { P.target = x; P.idle = .1; }
  });
  cvs.addEventListener('pointermove', e => {
    if (Game.on) return e.buttons || e.pointerType === 'touch' ? Game.move(e.clientX) : 0; const [x, y] = xy(e);
    if (!ptr) { if (e.pointerType === 'mouse' && !mode && !S.asleep && S.stage && !UI.modal) { P.lookT = [(x - P.x) / 200, (y - P.y + R) / 200]; quietLook = 2; } return; }
    const d = Math.hypot(x - ptr.x, y - ptr.y), dx = x - ptr.x; ptr.x = x; ptr.y = y; ptr.moved += d; P.lookT = [(x - P.x) / 90, (y - P.y + R) / 90];
    if (P.held) { P.held = [x, y]; return; } if (S.stage === 0) { if (inPet(x, y)) warmUp(d * .00055); return; } if (mode) return; if (bath) return scrub(x, y, d);
    if (inPet(x, y) && ptr.moved > 10 && !P.air) { const [a, b] = Pet.center(R); Pet.push(Math.atan2(y - b, x - a), Math.min(.5, d * .02)); P.lean += dx * .004; if (S.asleep) return; Pet.express('happy', 'smile', .7); strokeD += d; if (strokeD > 190) { strokeD = 0; Core.stroke(S); hearts(2); haptic('light'); if (Math.random() < .6) Sound.play('coo'); if (Math.random() < .12) UI.say(pick(['Hihi, das kitzelt!', 'Mehr davon …', 'Genau da. Ja.', 'Ich mag dich.'])); tour('pet'); } }
  });
  let quietLook = 0;
  const up = () => {
    if (!ptr) return; const q = ptr; ptr = null; quietLook = .6; if (P.held) { P.held = null; P.spin = P.vx / 260; if (Math.abs(P.vx) > 350 || P.vy < -500) { P.vx = Math.max(-1500, Math.min(1500, P.vx)); P.vy = Math.max(-1700, P.vy); Sound.play('whee'); if (P.vy < -500) Core.count(S, 'throw'); } else P.spin = 0; P.rot = 0; tour('lift'); return; }
    if (!q.on || q.moved > 10 || mode || bath || S.stage === 0) return;
    if (S.asleep) { Pet.express('closed', 'o', .8); P.sv -= 1; return UI.say('Zzz … fünf Minuten noch …'); }
    const [a, b] = Pet.center(R); Pet.push(Math.atan2(q.y - b, q.x - a), 4.5); P.sv -= 2.4; Pet.express(pick(['wide', 'happy', 'squint']), pick(['o', 'grin']), .8); Sound.play('poke'); haptic('light');
  };
  addEventListener('pointerup', up); addEventListener('pointercancel', up);
  addEventListener('keydown', e => { if (Game.on) { if (e.key === 'ArrowLeft') Game.nudge(-1); if (e.key === 'ArrowRight') Game.nudge(1); } if (e.key === 'Escape') back(); if (e.key === ' ' && document.activeElement === cvs && !UI.modal && !Game.on && !mode && !evo) { e.preventDefault(); Sound.init(); if (!S.stage) return warmUp(.08); if (S.asleep) return; Core.stroke(S); hearts(3); Sound.play('coo'); Pet.express('happy', 'smile', 1); tour('pet'); if (S.tour === 2) tour('lift'); } });

  // --- Gedanken ---
  function chatter(dt) {
    quietT -= dt; if (quietT > 0 || UI.modal || mode || bath || S.asleep || S.tour || P.held || evo) return; quietT = 16 + Math.random() * 18; const n = S.need, low = Core.lowest(S), h = new Date().getHours();
    if (n[low] < 30) return UI.say({ food: pick(['Mein Bauch knurrt in Morsezeichen.', 'Hast du was zu essen?']), mood: pick(['Mir ist langweilig. Spielen wir?', 'Eine Runde Sternenfang?']), clean: pick(['Ich klebe. Baden wäre gut.', 'Riecht hier was? Ich glaube, ich bin das.']), energy: pick(['Uaaah … bin so müde.', 'Meine Augen fallen zu.']) }[low], 3400);
    if (cap && Math.random() < .5) return UI.say('Da oben schwebt ein Signal für dich!'); if (motes.length > 2 && Math.random() < .4) return UI.say('Tippe die Funken am Boden an, das ist Staub!');
    UI.say(pick([h >= 22 || h < 5 ? 'So spät noch wach? Pass auf dich auf.' : h < 11 ? 'Guten Morgen! Was steht heute an?' : 'Wie läuft dein Tag?', 'Weißt du, dass du leuchtest?', 'Ich hab von einem Kometen geträumt.', 'Wirf mich mal in die Luft!', 'Manchmal höre ich die Sterne summen.', 'Schön hier mit dir.', S.level > 5 ? 'Weißt du noch, als ich ein Ei war?' : 'Was ist eigentlich ein Montag?']), 3200);
  }
  function drawMotes() { while (motes.length < S.motes) { const side = Math.random() < .5 ? -1 : 1; motes.push({ x: Math.max(20, Math.min(W - 20, W / 2 + side * (W * .16 + Math.random() * Math.min(W * .28, 230)))), y: G + 4 + Math.random() * 30, a: Math.random() * 6 }); } motes.length = Math.min(motes.length, S.motes); for (const m of motes) { const y = m.y + Math.sin(t * 2 + m.a) * 4; Glow(c, m.x, y, 25, '#ffd98a', .75 + Math.sin(t * 3 + m.a) * .2); c.save(); c.translate(m.x, y); c.rotate(Math.sin(t + m.a) * .3); c.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 2.6 : 8, a = i * Math.PI / 4; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.fillStyle = '#fff3cf'; c.fill(); c.restore(); } }
  function drawCap() { if (!Core.hasSignal(S) || S.tour || !S.name) { if (!Core.hasSignal(S)) cap = null; return; } cap = cap || {}; cap.x = W / 2 + Math.sin(t * .5) * Math.min(W * .27, 190); cap.y = Math.max(150, G * .3) + Math.sin(t * 1.3) * 12; Glow(c, cap.x, cap.y, 78, '#5ef2ff', .55 + Math.sin(t * 3) * .15); for (let i = 0; i < 2; i++) { const k = (t * .6 + i * .5) % 1; c.beginPath(); c.arc(cap.x, cap.y, 26 + k * 38, 0, TAU); c.strokeStyle = `rgba(94,242,255,${.6 * (1 - k)})`; c.lineWidth = 2; c.stroke(); } c.save(); c.translate(cap.x, cap.y); c.rotate(Math.sin(t) * .25); const g = c.createLinearGradient(-20, -20, 20, 20); g.addColorStop(0, '#fff'); g.addColorStop(.5, '#a7f7ff'); g.addColorStop(1, '#7a5cff'); c.beginPath(); c.roundRect(-16, -23, 32, 46, 16); c.fillStyle = g; c.fill(); c.fillStyle = '#ff6cba'; c.fillRect(-16, -4, 32, 8); c.beginPath(); c.arc(0, 0, 7, 0, TAU); c.fillStyle = '#fff'; c.fill(); c.restore(); }

  // --- Hauptschleife ---
  let zT = 0, clock = 0;
  function frame(now) {
    requestAnimationFrame(frame); const dt = Math.min(.04, (now - last) / 1000 || .016); last = now; t += dt; c.setTransform(dpr, 0, 0, dpr, 0, 0);
    clock += dt; if (clock > 1) { clock = 0; Core.tick(S); if (!Game.on && S.name) UI.refresh(); if ((saveT += 1) > 8) { saveT = 0; save(); } }
    events(); if (Game.on) { Game.update(dt); if (Game.on) { Game.draw(c); FX.draw(c, dt); return; } }
    const want = UI.open === 'food' || UI.open === 'style' ? Math.max(0, $('sheet').offsetHeight - (H - G) + 26) : 0; lift += (want - lift) * Math.min(1, 10 * dt); if (Math.abs(want - lift) < .3) lift = want;
    if (ptr && ptr.on && !P.held && !bath && !mode && S.stage && !S.asleep && ptr.moved < 10 && performance.now() - ptr.t > 260) { P.held = [ptr.x, ptr.y]; Sound.play('coo'); haptic('mid'); }
    if (!ptr && quietLook > 0 && (quietLook -= dt) <= 0) P.lookT = null;
    chew(dt); calmTick(dt); evolveTick(dt); chatter(dt); if (Math.min(1, dt) && S.stage) Pet.update(dt, { ...env(), onLand: null }); else eggUpdate(dt);
    c.save(); c.translate(0, -lift); World.draw(c, W, H, G, dpr, t);
    dim += ((S.asleep ? .52 : mode ? .3 : 0) - dim) * Math.min(1, 3 * dt);
    if (S.stage && S.name) { drawMotes(); }
    const sh = Math.max(.25, 1 - (G - P.y) / 420), r = Pet.radius(R); c.fillStyle = `rgba(6,2,22,${.42 * sh})`; c.beginPath(); c.ellipse(P.x, G + 3, r * .92 * sh, r * .17 * sh, 0, 0, TAU); c.fill();
    if (dim > .01) { c.fillStyle = `rgba(4,2,18,${dim})`; c.fillRect(0, 0, W, H + lift); }
    Pet.render(c, env()); if (S.stage && S.name && !mode && !evo) drawCap();
    if (S.asleep && (zT -= dt) < 0) { zT = 1.3; const [x, y] = Pet.center(R); FX.rise(x + r * .6, y - r * .8, 'z', '#cfc0ff', 22); } if (Sound.beat() >= 0 && !S.asleep && Math.random() < dt * .7) { const [x, y] = Pet.center(R); FX.rise(x + (Math.random() - .5) * r * 2.4, y - r, 'note', pick(['#5ef2ff', '#ff8ad4', '#ffd98a']), 16); }
    FX.draw(c, dt); c.restore(); const [hx, hy] = head(); UI.placeSay(hx, hy);
  }
  function eggUpdate(dt) { P.sv += (1 + Math.sin(t * 2.2) * .012 - P.sq) * 200 * dt; P.sv *= Math.exp(-6 * dt); P.sq += P.sv * dt; P.rot += (Math.sin(t * 1.6) * .03 + (S.warm > .4 ? Math.sin(t * 24) * .03 * S.warm : 0) - P.rot) * Math.min(1, 9 * dt); P.y = G; P.x = W / 2; }

  // --- App-Zustand, auch von Android aufgerufen ---
  function pause() {
    if (!S.stage) { save(); return Sound.pause(); } Core.tick(S); save(); Sound.pause(); if (!window.Native) return;
    const r = Core.reminder(S), f = S.focus; Native.plan(JSON.stringify({ need: r, focus: f && { at: f.end, title: 'Fokuszeit geschafft', text: `${S.name} hat ${f.mins} Staub für euch gesammelt.` } }));
    const k = document.createElement('canvas'); k.width = k.height = 320; const low = Core.lowest(S), sad = S.need[low] < 25; Pet.draw(k.getContext('2d'), 160, 296, 108, { ...Pet.look(), t: 1, glow: .8, eyes: S.asleep ? 'closed' : sad ? 'sad' : 'open', mouth: sad && !S.asleep ? 'sad' : 'smile' });
    Native.widget(k.toDataURL('image/png').split(',')[1], S.name, S.asleep ? 'schläft' : sad ? { food: 'hat Hunger', mood: 'vermisst dich', clean: 'möchte baden', energy: 'ist müde' }[low] : 'geht es gut');
  }
  function resume() { last = 0; const gone = Date.now() - S.last; Core.tick(S, Date.now(), true); Sound.resume(); if (S.stage && S.name && gone > 45 * 60e3 && !S.focus && !S.asleep) { Pet.express('happy', 'grin', 3); setTimeout(() => { hearts(5); Pet.hop(W / 2, 560); UI.say(gone > 20 * 3600e3 ? `Da bist du ja! ${S.name} hat dich vermisst.` : 'Du bist wieder da!', 3200); }, 700); } UI.refresh(); }
  function back() { if (Game.on) { Game.quit(); home(); return true; } if (UI.open) return UI.close(); if (!$('card').hidden) { if (S.name && !$('nm')) UI.closeCard(); return true; } if (bath) { endBath(false); return true; } if (mode === 'breathe') { endCalm(); return true; } return false; }
  addEventListener('visibilitychange', () => document.hidden ? pause() : resume()); addEventListener('pagehide', () => { if (!wiped) save(); });
  let wiped = false;
  function reset() { wiped = true; S = Core.create(); save(); location.reload(); }

  function start() {
    if (S.stage && !S.name) UI.naming(); else if (S.stage) { UI.show(true); size(); P.y = G; if (S.tour) UI.hint(['', 'Streichle mich mit dem Finger', 'Halte mich fest und heb mich hoch', 'Gib mir was zu essen!'][S.tour]); if (S.focus && S.focus.end > Date.now()) calm('focus'); } else UI.hint('Reib das Ei mit dem Finger warm'); 
    resume(); requestAnimationFrame(frame); if (document.fonts) document.fonts.ready.then(size);
  }
  function notifyDenied() { if (!S.set.remind) return; S.set.remind = false; save(); UI.close(); UI.toast('Benachrichtigungen sind in den Android-Einstellungen gesperrt.', 4500); }
  return { notifyDenied, start, save, offer, eat: id => { doEat(id); tour('eat'); }, eating: () => !!eat, nearMouth, mouth, toggleBath, toggleSleep, calm, startBreath: () => calm('breathe'), startGame, home, sparkle, named, reset, hold: v => held = v, back, pause, resume, size };
})();
Main.start();
