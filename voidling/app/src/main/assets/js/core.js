// Spiellogik ohne Darstellung: Zustand, Zeitverlauf, Belohnungen. Läuft auch in Node (Tests).
const Core = (() => {
  const H = 3600e3, MIN = 60e3;
  const clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));

  const FOODS = [
    { id: 'beere', name: 'Sternbeere', price: 0, food: 18, mood: 2 },
    { id: 'keks', name: 'Mondkeks', price: 6, food: 26, mood: 6 },
    { id: 'eis', name: 'Nebeleis', price: 9, food: 20, mood: 14 },
    { id: 'ramen', name: 'Kometenramen', price: 14, food: 48, mood: 8 },
    { id: 'donut', name: 'Plasmadonut', price: 12, food: 30, mood: 14 },
    { id: 'melone', name: 'Kristallmelone', price: 10, food: 32, mood: 8, clean: 4 },
  ];
  const SKINS = [
    { id: 'violett', name: 'Violett', price: 0, hi: '#e6d4ff', mid: '#9b6bff', lo: '#4a23b8', glow: '#a77bff', eye: '#5ef2ff' },
    { id: 'cyan', name: 'Eisblau', price: 80, hi: '#dcfcff', mid: '#45cdea', lo: '#125a9c', glow: '#5ef2ff', eye: '#b08cff' },
    { id: 'pink', name: 'Neonrosa', price: 80, hi: '#ffdcf1', mid: '#ff6cba', lo: '#96206f', glow: '#ff7cc8', eye: '#5ef2ff' },
    { id: 'gold', name: 'Sonnengold', price: 140, hi: '#fff3cf', mid: '#ffb84d', lo: '#b04a1e', glow: '#ffc76b', eye: '#ff7cc8' },
    { id: 'mint', name: 'Minze', price: 140, hi: '#dcffee', mid: '#4fdca4', lo: '#116a68', glow: '#6bf5c0', eye: '#ffe08a' },
    { id: 'nacht', name: 'Obsidian', price: 260, hi: '#8f86c9', mid: '#3a2f6b', lo: '#130c2c', glow: '#7f6cff', eye: '#5ef2ff' },
  ];
  const ACCS = [
    { id: 'kopfhoerer', name: 'Kopfhörer', price: 60 },
    { id: 'brille', name: 'Neonbrille', price: 70 },
    { id: 'blume', name: 'Voidblüte', price: 50 },
    { id: 'schal', name: 'Schal', price: 70 },
    { id: 'cap', name: 'Cap', price: 90 },
    { id: 'schleife', name: 'Schleife', price: 60 },
    { id: 'krone', name: 'Krone', price: 220 },
    { id: 'halo', name: 'Heiligenschein', price: 180 },
  ];
  const WORLDS = [
    { id: 'void', name: 'Void', price: 0 },
    { id: 'stadt', name: 'Neonstadt', price: 150 },
    { id: 'meer', name: 'Tiefsee', price: 200 },
    { id: 'wolken', name: 'Wolkenmeer', price: 250 },
  ];
  const STAGES = [
    { name: 'Ei', level: 0 }, { name: 'Funke', level: 1 }, { name: 'Glimmer', level: 4 },
    { name: 'Strahler', level: 9 }, { name: 'Ausgewachsen', level: 16 },
  ];
  const FORMS = {
    nova: { name: 'Nova', aff: 'abenteuer', text: 'wächst durch gemeinsames Spielen' },
    luna: { name: 'Luna', aff: 'ruhe', text: 'wächst durch Schlaf, Atmen und Fokus' },
    flora: { name: 'Flora', aff: 'genuss', text: 'wächst durch gutes Essen' },
    marea: { name: 'Marea', aff: 'naehe', text: 'wächst durch Streicheln und Baden' },
  };
  const MISSIONS = [
    { id: 'pet', text: 'Streichle dein Voidling ausgiebig', n: 5 },
    { id: 'feed', text: 'Füttere zweimal', n: 2 },
    { id: 'game', text: 'Spiele zwei Runden', n: 2 },
    { id: 'wash', text: 'Mach dein Voidling blitzsauber', n: 1 },
    { id: 'mote', text: 'Sammle 5 Staubfunken ein', n: 5 },
    { id: 'breathe', text: 'Atmet einmal zusammen', n: 1 },
    { id: 'focus', text: 'Schafft eine Fokuszeit', n: 1 },
    { id: 'catch', text: 'Fange 20 Sterne in einer Runde', n: 1 },
    { id: 'throw', text: 'Wirf dein Voidling dreimal in die Luft', n: 3 },
  ];
  const SIGNALS = [
    'Dein Licht muss niemandem gefallen. Es muss nur brennen.',
    'Auch ein leises Signal kommt an.',
    'Du bist weiter, als du gestern gedacht hast.',
    'Pause ist kein Rückschritt.',
    'Die Nacht hat noch jeden Morgen verloren.',
    'Glaube heißt: weitergehen, bevor man den Weg sieht.',
    'Ein kleiner Schritt zählt auch, wenn ihn keiner sieht.',
    'Du darfst neu anfangen. Heute. Jetzt.',
    'Wer im Dunkeln steht, sieht die meisten Sterne.',
    'Nicht alles, was still ist, ist leer.',
    'Du wirst getragen, auch wenn du es gerade nicht spürst.',
    'Halt durch. Nicht für immer, nur noch heute.',
    'Danke, dass du da bist.',
    'Was dich bremst, muss dich nicht aufhalten.',
    'Trink einen Schluck Wasser. Ich warte.',
    'Hoffnung ist auch eine Art Schwerkraft.',
    'Vergleich dich mit gestern, nicht mit den anderen.',
    'Deine Narben leuchten von innen.',
    'Schreib jemandem, den du vermisst.',
    'Du musst nicht laut sein, um stark zu sein.',
    'Manche Antworten kommen erst, wenn du atmest.',
    'Gnade funktioniert auch an schlechten Tagen.',
    'Das Leben hat dich noch nicht fertig erzählt.',
    'Empfang bestätigt: Du bist nicht allein.',
  ];
  const RATE = { // Punkte pro Stunde
    wach: { food: -7, energy: -6, mood: -5.5, clean: -3.3 },
    schlaf: { food: -2.5, energy: 15, mood: 0, clean: -1 },
  };
  const FLOOR = 8; // Vernachlässigung macht traurig, aber nichts stirbt

  const dayKey = t => { const d = new Date(t); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
  const isNight = t => { const h = new Date(t).getHours(); return h >= 22 || h < 7; };
  const rng = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const hash = s => { let h = 7; for (const c of s) h = Math.imul(h, 31) + c.charCodeAt(0) | 0; return h; };
  const find = (list, id) => list.find(x => x.id === id);

  function create(now = Date.now(), seed = Math.random() * 1e9 | 0) {
    const r = rng(seed), ids = FOODS.map(f => f.id).filter(i => i !== 'beere');
    const fav = ids[r() * ids.length | 0], rest = ids.filter(i => i !== fav);
    return {
      v: 1, seed, name: '', born: 0, warm: 0, stage: 0, form: '', level: 1, xp: 0, last: now,
      need: { food: 60, energy: 85, mood: 70, clean: 90 }, asleep: false,
      aff: { abenteuer: 0, ruhe: 0, genuss: 0, naehe: 0 },
      dust: 30, inv: {}, owned: { skin: ['violett'], acc: [], world: ['void'] }, wear: { skin: 'violett', acc: '', world: 'void' },
      fav, dis: rest[r() * rest.length | 0], tasted: [], signals: [], signalDay: '', day: '', days: 0, missions: [],
      motes: 3, moteT: 0, focus: null, best: {}, count: {}, tour: 0,
      set: { sound: true, music: false, haptic: true, remind: false },
    };
  }
  // Gespeicherten Stand auf aktuelle Felder bringen
  function restore(raw, now = Date.now()) {
    const base = create(now);
    if (!raw || typeof raw !== 'object' || raw.v !== 1) return base;
    const s = { ...base, ...raw };
    for (const k of ['need', 'aff', 'wear', 'owned', 'set']) s[k] = { ...base[k], ...(raw[k] || {}) };
    for (const k in base.need) if (!Number.isFinite(s.need[k])) s.need[k] = base.need[k];
    if (!Number.isFinite(s.last)) s.last = now;
    return s;
  }

  const q = []; // Ereignisse für die Oberfläche
  const emit = (type, data = {}) => q.push({ type, ...data });

  function step(s, t, dt, away) {
    const sleeping = s.asleep || (away && isNight(t)), rate = sleeping ? RATE.schlaf : RATE.wach;
    for (const k in rate) {
      const old = s.need[k], v = old + rate[k] * dt / H;
      s.need[k] = rate[k] < 0 ? Math.max(Math.min(old, FLOOR), v) : clamp(v);
    }
    if (s.asleep && s.need.energy >= 100 && !isNight(t)) { s.asleep = false; emit('woke'); }
    s.moteT += dt;
    if (s.moteT >= 20 * MIN) { const n = Math.floor(s.moteT / (20 * MIN)); s.moteT -= n * 20 * MIN; s.motes = Math.min(8, s.motes + n); }
  }
  function tick(s, now = Date.now(), away = false) {
    let dt = now - s.last;
    if (dt <= 0) { if (dt < -5 * MIN) s.last = now; return; } // Uhr zurückgestellt
    if (s.stage > 0) {
      if (dt > 30 * 24 * H) { s.last = now - 30 * 24 * H; dt = 30 * 24 * H; }
      while (s.last < now) { const d = Math.min(10 * MIN, now - s.last); step(s, s.last, d, away); s.last += d; }
      newDay(s, now);
      if (s.focus && now >= s.focus.end) finishFocus(s);
    }
    s.last = now;
  }
  function newDay(s, now) {
    const k = dayKey(now); if (s.day === k) return;
    s.day = k; s.days++;
    const r = rng(s.seed ^ hash(k)), pool = MISSIONS.slice();
    s.missions = [0, 1, 2].map(() => { const m = pool.splice(r() * pool.length | 0, 1)[0]; return { id: m.id, n: 0 }; });
  }

  const need = level => 30 + 12 * level;
  function gain(s, xp, dust = 0, aff, affN = 1) {
    s.dust += dust; s.xp += xp; if (aff) s.aff[aff] += affN;
    if (xp || dust) emit('gain', { xp, dust });
    while (s.xp >= need(s.level)) {
      s.xp -= need(s.level); s.level++;
      const bonus = 10 + s.level * 2; s.dust += bonus; emit('level', { level: s.level, dust: bonus });
      const next = STAGES[s.stage + 1];
      if (next && s.level >= next.level) {
        s.stage++;
        if (s.stage === 4) s.form = leading(s);
        emit('evolve', { stage: s.stage });
      }
    }
  }
  function leading(s) {
    let best = 'nova';
    for (const f in FORMS) if (s.aff[FORMS[f].aff] > s.aff[FORMS[best].aff]) best = f;
    return best;
  }
  function count(s, id, n = 1) {
    s.count[id] = (s.count[id] || 0) + n;
    for (const m of s.missions) {
      const def = find(MISSIONS, m.id);
      if (m.id !== id || m.n >= def.n) continue;
      m.n = Math.min(def.n, m.n + n);
      if (m.n >= def.n) { emit('mission', { text: def.text }); gain(s, 20, 20); }
    }
  }

  function hatch(s, now = Date.now()) { s.stage = 1; s.born = now; s.last = now; newDay(s, now); }
  function feed(s, id) {
    const f = find(FOODS, id);
    if (s.asleep) return { ok: false, why: 'schläft' };
    if (s.need.food >= 97) return { ok: false, why: 'satt' };
    if (s.dust < f.price) return { ok: false, why: 'dust' };
    const hungry = s.need.food < 92; s.dust -= f.price;
    const taste = id === s.fav ? 1 : id === s.dis ? -1 : 0;
    const fresh = !s.tasted.includes(id); if (fresh) s.tasted.push(id);
    s.need.food = clamp(s.need.food + f.food);
    s.need.mood = clamp(s.need.mood + (taste < 0 ? -4 : f.mood + taste * 14));
    s.need.clean = clamp(s.need.clean + (f.clean || -3));
    gain(s, hungry ? 8 + taste * 4 + (fresh ? 6 : 0) : 1, 0, 'genuss', 1); count(s, 'feed');
    return { ok: true, taste, fresh };
  }
  function stroke(s) { const low = s.need.mood < 96; s.need.mood = clamp(s.need.mood + 5); gain(s, low ? 3 : 1, 0, 'naehe', .35); count(s, 'pet'); }
  function wash(s, amt) {
    if (s.need.clean >= 100) return false;
    const from = s.need.clean; s.need.clean = clamp(from + amt);
    if (s.need.clean < 100) return false;
    s.need.mood = clamp(s.need.mood + 6); gain(s, 12, 0, 'naehe', 1.2); count(s, 'wash'); return true;
  }
  function mote(s) { if (s.motes <= 0) return 0; s.motes--; const n = 2; gain(s, 1, n); count(s, 'mote'); return n; }
  function game(s, id, score) {
    const mult = { fang: .5, echo: 2.2, sprung: .1 }[id], pts = Math.round(score * mult);
    const dust = Math.min(40, 2 + pts), xp = Math.min(28, 6 + pts), record = score > (s.best[id] || 0);
    if (record) s.best[id] = score;
    s.need.mood = clamp(s.need.mood + 14); s.need.energy = clamp(s.need.energy - 7); s.need.food = clamp(s.need.food - 2);
    gain(s, xp, dust, 'abenteuer', 1); count(s, 'game'); if (id === 'fang' && score >= 20) count(s, 'catch');
    return { dust, xp, record };
  }
  function breathe(s) { s.need.mood = clamp(s.need.mood + 10); s.need.energy = clamp(s.need.energy + 8); gain(s, 14, 6, 'ruhe', 1.4); count(s, 'breathe'); }
  function startFocus(s, mins, now = Date.now()) { s.focus = { mins, start: now, end: now + mins * MIN }; }
  function finishFocus(s) { const m = s.focus.mins; s.focus = null; s.need.mood = clamp(s.need.mood + 10); gain(s, Math.round(8 + m * .6), m, 'ruhe', 1 + m / 15); count(s, 'focus'); emit('focusDone', { mins: m, dust: m }); }
  function sleep(s, on) { s.asleep = on; if (on && s.need.energy < 60) { gain(s, 6, 0, 'ruhe', 1); } }
  const hasSignal = (s, now = Date.now()) => s.stage > 0 && s.signalDay !== dayKey(now);
  function openSignal(s, now = Date.now()) {
    if (!hasSignal(s, now)) return null;
    s.signalDay = dayKey(now);
    let left = SIGNALS.map((_, i) => i).filter(i => !s.signals.includes(i));
    if (!left.length) left = SIGNALS.map((_, i) => i);
    const r = rng(s.seed ^ hash('sig' + s.signalDay)), i = left[r() * left.length | 0];
    if (!s.signals.includes(i)) s.signals.push(i);
    const locked = ACCS.filter(a => !s.owned.acc.includes(a.id) && a.price <= 90), gift = s.signals.length % 4 === 2 && locked.length ? locked[r() * locked.length | 0] : null;
    if (gift) s.owned.acc.push(gift.id);
    const dust = gift ? 5 : 15 + (r() * 16 | 0); gain(s, 15, dust);
    return { index: i, text: SIGNALS[i], dust, gift };
  }
  function buy(s, kind, id) {
    const item = find({ skin: SKINS, acc: ACCS, world: WORLDS }[kind], id);
    if (!s.owned[kind].includes(id)) { if (s.dust < item.price) return 'dust'; s.dust -= item.price; s.owned[kind].push(id); s.wear[kind] = id; return 'bought'; }
    if (kind === 'acc' && s.wear.acc === id) { s.wear.acc = ''; return 'off'; }
    s.wear[kind] = id; return 'on';
  }
  const lowest = s => Object.keys(s.need).reduce((a, b) => s.need[b] < s.need[a] ? b : a);

  // Wann lohnt sich eine Erinnerung? Höchstens eine pro Abwesenheit, nie nachts.
  function reminder(s, now = Date.now()) {
    if (!s.set.remind || s.stage === 0) return null;
    const c = JSON.parse(JSON.stringify(s)); c.focus = null; const n = q.length;
    let at = now, hit = null;
    for (let i = 0; i < 48 * 6 && !hit; i++) {
      step(c, at, 10 * MIN, true); at += 10 * MIN;
      const low = ['food', 'mood', 'clean', 'energy'].find(k => c.need[k] < 25);
      if (low && at - now >= 2 * H) hit = low;
    }
    q.length = n;
    if (!hit) return null;
    const d = new Date(at), h = d.getHours();
    if (h >= 21 || h < 9) { if (h >= 21) d.setDate(d.getDate() + 1); d.setHours(9, 5, 0, 0); }
    const text = { food: 'Mein Bauch macht Funkgeräusche. Hast du kurz Zeit?', mood: 'Ich hab dich vermisst. Eine Runde spielen?', clean: 'Ich glaube, ich klebe ein bisschen.', energy: 'Ich bin ganz schön müde. Bringst du mich ins Bett?' }[hit];
    return { at: d.getTime(), title: s.name, text };
  }
  return { FOODS, SKINS, ACCS, WORLDS, STAGES, FORMS, MISSIONS, SIGNALS, q, find, create, restore, tick, need, gain, leading, count, hatch, feed, stroke, wash, mote, game, breathe, startFocus, finishFocus, sleep, hasSignal, openSignal, buy, lowest, reminder, isNight, dayKey, clamp };
})();
if (typeof module !== 'undefined') module.exports = Core;
