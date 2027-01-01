// Spiellogik ohne Darstellung: Zustand, Zeitverlauf, Belohnungen. Läuft auch in Node (Tests).
const Core = (() => {
  const DT = typeof require === 'function' && typeof module !== 'undefined' ? require('./data.js') : Data;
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
    { id: 'lava', name: 'Lava', price: 320, hi: '#ffe0c2', mid: '#ff5a3c', lo: '#7a1230', glow: '#ff7a4d', eye: '#ffe08a' },
    { id: 'schnee', name: 'Schneelicht', price: 380, hi: '#ffffff', mid: '#cfdcf7', lo: '#7083c4', glow: '#dbe6ff', eye: '#7a9bff' },
    { id: 'tiefsee', name: 'Tiefseeblau', price: 450, hi: '#b8dcff', mid: '#2f6bff', lo: '#0c1a6b', glow: '#4f8cff', eye: '#6bf5c0' },
    { id: 'aurora', name: 'Aurora', price: 700, hi: '#e4ffd9', mid: '#36d6b0', lo: '#6a2bd0', glow: '#7cf5d0', eye: '#ff8ad4' },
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
    { id: 'kette', name: 'Sternkette', price: 130 },
    { id: 'propeller', name: 'Propellermütze', price: 200 },
    { id: 'maske', name: 'Heldenmaske', price: 240 },
    { id: 'hase', name: 'Hasenohren', price: 280 },
    { id: 'kristallkrone', name: 'Kristallkrone', price: 600 },
    { id: 'muetze', name: 'Wintermütze', price: null, from: 'Weihnachtsgeschenk' },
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
    { id: 'path', text: 'Löse zwei Lichtwege', n: 2, need: 'path' },
    { id: 'trip', text: 'Schick die Sonde los', n: 1, need: 'trip' },
    { id: 'guest', text: 'Begrüße einen Besuch', n: 1, need: 'guest' },
    { id: 'takt', text: 'Triff 40 Töne in Taktgefühl', n: 1, need: 'takt' },
  ];
  // Neues kommt nach und nach dazu, damit in jeder Woche etwas aufgeht
  const UNLOCK = { trip: 2, path: 3, deco: 3, guest: 4, takt: 6, journey: 18 };
  const unlocked = (s, id) => s.maxLevel >= (UNLOCK[id] || 0);
  const PETKEYS = ['seed', 'name', 'born', 'warm', 'stage', 'form', 'level', 'xp', 'need', 'asleep', 'aff', 'fav', 'dis', 'tasted', 'gene', 'trait'];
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
  // Neue Signale immer hinten anhängen: Spielstände merken sich die Nummer
  SIGNALS.push(
    'Du musst heute nicht alles schaffen. Nur das Nächste.',
    'Manchmal ist Durchhalten schon der ganze Sieg.',
    'Ein Nein nach außen kann ein Ja nach innen sein.',
    'Wer dich liebt, wartet auch auf deine leisen Tage.',
    'Der Himmel ist nicht weg. Es sind nur Wolken davor.',
    'Du bist mehr als dein schlechtester Moment.',
    'Lass los, was dich nicht mehr trägt.',
    'Auch Umwege haben schöne Aussichten.',
    'Gebet ist auch ein Signal. Es kommt an.',
    'Mach es unperfekt. Aber mach es.',
    'Heute ist ein guter Tag, um nett zu dir zu sein.',
    'Die stärksten Wurzeln wachsen im Dunkeln.',
    'Es ist nie zu spät für einen ersten Schritt.',
    'Deine Stimme fehlt, wenn du schweigst.',
    'Vergeben ist leichter zu tragen als Groll.',
    'Ruh dich aus, bevor du musst.',
    'Frag nach Hilfe. Das ist kein Minuspunkt.',
    'Aus Scherben werden Mosaike.',
    'Du hast schon hundert Prozent deiner schlimmsten Tage überstanden.',
    'Mach mal das Fenster auf. Die Welt ist noch da.',
    'Kleines Licht, großer Raum: reicht trotzdem.',
    'Was du säst, sieht man nicht sofort.',
    'Ein ehrliches Lächeln hat große Reichweite.',
    'Angst redet laut, aber sie weiß wenig.',
    'Du wirst nicht an deinem Tempo gemessen.',
    'Zwischen zwei Herzschlägen ist Platz für Frieden.',
    'Dankbarkeit macht aus genug ein Fest.',
    'Wer fällt, kennt den Boden. Und den Weg nach oben.',
    'Dein Gestern hat heute kein Stimmrecht.',
    'Such nicht das ganze Licht. Such den nächsten Funken.',
    'Auch Helden müssen mal ihr Zimmer aufräumen.',
    'Hör das Lied noch mal, das dir damals geholfen hat.',
    'Barmherzigkeit fängt beim Spiegel an.',
    'Manche Türen gehen erst auf, wenn man aufhört zu drücken.',
    'Bleib weich. Das ist die schwerere Stärke.',
    'Ende der Übertragung? Nein. Nur eine Pause.',
  );
  const RATE = { // Punkte pro Stunde
    wach: { food: -7, energy: -6, mood: -5.5, clean: -12 },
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
      need: { food: 60, energy: 85, mood: 70, clean: 100 }, asleep: false,
      aff: { abenteuer: 0, ruhe: 0, genuss: 0, naehe: 0 },
      dust: 30, inv: {}, owned: { skin: ['violett'], acc: [], world: ['void'], deco: [] }, wear: { skin: 'violett', acc: '', world: 'void' },
      fav, dis: rest[r() * rest.length | 0], tasted: [], signals: [], signalDay: '', day: '', days: 0, missions: [],
      gene: { pat: 'ohne', eye: '' }, trait: Object.keys(DT.TRAITS)[r() * 5 | 0],
      maxLevel: 1, family: [], album: [], finds: {}, sets: [], probe: null, decoOn: [], guest: null, friends: {}, answers: {}, askDay: '', path: 0, sky: 0, awards: {}, diary: [], feasts: {}, week: -1,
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
    s.maxLevel = Math.max(s.maxLevel, s.level);
    if (s.stage === 4 && !s.album.length) s.album = [s.form + '-' + s.gene.pat];
    return s;
  }

  const q = []; // Ereignisse für die Oberfläche
  const emit = (type, data = {}) => q.push({ type, ...data });

  function step(s, t, dt, away) {
    const sleeping = s.asleep || (away && isNight(t)), rate = sleeping ? RATE.schlaf : RATE.wach;
    for (const k in rate) {
      const old = s.need[k], v = old + rate[k] * (k === 'mood' && s.need.clean < 35 ? 1.5 : 1) * dt / H; // sehr schmutzig drückt auf die Laune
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
      newDay(s, now); newWeek(s, now); if (away && dt > 90 * MIN) rollGuest(s);
      claimAwards(s, now);
      if (s.focus && now >= s.focus.end) finishFocus(s);
    }
    s.last = now;
  }
  function newDay(s, now) {
    const k = dayKey(now); if (s.day === k) return;
    s.day = k; s.days++;
    const r = rng(s.seed ^ hash(k)), pool = MISSIONS.filter(m => unlocked(s, m.need));
    s.missions = [0, 1, 2].map(() => { const m = pool.splice(r() * pool.length | 0, 1)[0]; return { id: m.id, n: 0 }; });
    const gift = DT.DAYS_GIFT[s.days], f = feast(now), fk = f && f.key + '-' + new Date(now).getFullYear();
    if (gift) { s.dust += gift; diary(s, `${s.days} Tage zusammen. Es fühlt sich an wie zu Hause.`, now); emit('days', { n: s.days, dust: gift }); }
    if (f && !s.feasts[fk]) { s.feasts[fk] = 1; s.dust += 40; if (f.acc && !s.owned.acc.includes(f.acc)) s.owned.acc.push(f.acc); diary(s, `${f.title} Wir haben zusammen gefeiert.`, now); emit('feast', { ...f, dust: 40 }); }
    rollGuest(s);
  }
  // --- Kalender ---
  const weekNo = t => { const d = new Date(t); return Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5 + 3) / 7); };
  const week = (now = Date.now()) => DT.WEEKS[weekNo(now) % DT.WEEKS.length];
  let fxNow = ''; const fx = id => fxNow === id;
  function newWeek(s, now) { const n = weekNo(now); fxNow = week(now).fx; if (s.week !== n) { s.week = n; if (s.days > 1) emit('week', week(now)); } }
  const season = (now = Date.now()) => ['winter', 'winter', 'fruehling', 'fruehling', 'fruehling', 'sommer', 'sommer', 'sommer', 'herbst', 'herbst', 'herbst', 'winter'][new Date(now).getMonth()];
  function easter(y) { const a = y % 19, b = y / 100 | 0, c = y % 100, d = b >> 2, e = b % 4, f = (b + 8) / 25 | 0, g = (b - f + 1) / 3 | 0, h = (19 * a + b - d - g + 15) % 30, i = c >> 2, k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = (a + 11 * h + 22 * l) / 451 | 0, n = h + l - 7 * m + 114; return (n / 31 | 0) + '-' + (n % 31 + 1); }
  function feast(now) {
    const d = new Date(now), md = (d.getMonth() + 1) + '-' + d.getDate(), f = md === easter(d.getFullYear()) ? ['Frohe Ostern!', 'Das Licht hat gewonnen. Und ich hab ein Ei gefunden.'] : DT.FEASTS[md];
    return f ? { key: f[2] === 'muetze' ? 'xmas' : md, title: f[0], text: f[1], acc: f[2] } : null;
  }
  function diary(s, text, now = Date.now()) { s.diary.push({ d: dayKey(now), t: text }); if (s.diary.length > 400) s.diary.shift(); }
  function claimAwards(s, now) {
    for (const a of DT.AWARDS) { const old = s.awards[a.name] || 0, v = a.val(s); let k = old, dust = 0; while (k < 4 && v >= a.steps[k]) dust += DT.AWARD_DUST[k++]; if (k > old) { s.awards[a.name] = k; s.dust += dust; emit('award', { name: a.name, tier: k, dust }); if (k > 2) diary(s, `Erfolg „${a.name}“, Stufe ${k}. Wahnsinn.`, now); } }
  }

  // --- Sonde ---
  function sendProbe(s, place, trip, now = Date.now()) {
    const p = find(DT.PLACES, place), t = DT.TRIPS[trip]; if (s.probe || !p || !t || s.maxLevel < p.level) return false;
    s.probe = { place, trip, start: now, end: now + t.min * MIN * (fx('trip') ? .5 : 1) }; count(s, 'trip'); return true;
  }
  const probeBack = (s, now = Date.now()) => !!s.probe && now >= s.probe.end;
  function collect(s, now = Date.now(), rand = Math.random) {
    if (!probeBack(s, now)) return null;
    const p = find(DT.PLACES, s.probe.place), t = DT.TRIPS[s.probe.trip], luck = 1 + t.luck * .6 + (fx('luck') ? 1.5 : 0), out = []; s.probe = null; let dust = 0;
    for (let n = 0; n < t.finds; n++) {
      const w = [22, 22, 22, 22, 9, 9, 2.6, .8].map((x, i) => x * (i > 3 ? luck : 1) * (s.finds[p.id + i] ? .6 : 1) * (out.some(o => o.i === i) ? 0 : 1));
      let z = rand() * w.reduce((a, b) => a + b), i = 0; while (i < 7 && (z -= w[i]) > 0) i++;
      const key = p.id + i, fresh = !s.finds[key]; s.finds[key] = (s.finds[key] || 0) + 1; dust += fresh ? 8 : [3, 3, 3, 3, 8, 8, 20, 50][i];
      if (fresh && i > 5) diary(s, `Fund meines Lebens: ${p.finds[i][0]}.`, now); out.push({ i, fresh, find: p.finds[i] });
    }
    let prize = null; if (!s.sets.includes(p.id) && p.finds.every((_, i) => s.finds[p.id + i])) { s.sets.push(p.id); s.owned.deco.push(p.prize); prize = find(DT.DECOS, p.prize); diary(s, `Sammlung „${p.name}“ komplett!`, now); }
    gain(s, 6 + 5 * t.finds, dust, 'abenteuer', .6); return { place: p, out, dust, prize };
  }

  // --- Besuch ---
  function rollGuest(s, rand = Math.random) {
    if (s.guest || !s.stage || !unlocked(s, 'guest') || rand() > (fx('guest') ? .9 : .5)) return;
    const pool = DT.GUESTS.flatMap(g => Array(s.decoOn.includes(g.deco) ? 5 : 1).fill(g.id)).concat(s.family.map((_, i) => 'fam' + i).slice(-3)); s.guest = pool[rand() * pool.length | 0];
  }
  function guestInfo(s, id = s.guest) {
    if (!id) return null; if (!id.startsWith('fam')) { const g = find(DT.GUESTS, id); return { ...g, look: { ...g.look } }; }
    const f = s.family[+id.slice(3)]; return f ? { id, name: f.name, look: { stage: f.stage, form: f.form, skin: f.wear.skin, acc: f.wear.acc, pat: f.gene.pat, eye: f.gene.eye } } : null;
  }
  function greet(s, now = Date.now(), rand = Math.random) {
    const g = guestInfo(s), id = s.guest; s.guest = null; if (!g) return null;
    const n = s.friends[id] = (s.friends[id] || 0) + 1, last = n === 5; let line;
    if (g.story) line = n <= 5 ? g.story[n - 1] : g.story[rand() * 5 | 0]; else line = ['Ich wollte nur sehen, ob ihr klarkommt. Tut ihr.', `Pass gut auf ${s.name} auf. Und auf dich.`, 'Die Sterne sind schön. Aber hier riecht es nach Zuhause.', 'Ich erzähle allen da oben von dir.'][rand() * 4 | 0];
    const dust = last ? 100 : 10 + Math.min(n, 5) * 3; s.need.mood = clamp(s.need.mood + 10); gain(s, 12, dust, 'naehe', .6); count(s, 'guest');
    if (g.story && n === 1) diary(s, `${g.name} kennengelernt.`, now); if (g.story && last) diary(s, `${g.name} ist jetzt ein echter Freund.`, now);
    return { ...g, n, line, dust, last: last && !!g.story };
  }

  // --- Fragen ---
  function nextAsk(s, now = Date.now()) { if (s.askDay === dayKey(now) || s.stage < 1) return -1; return DT.ASKS.findIndex((_, i) => !s.answers[i]); }
  function answer(s, i, a, now = Date.now()) { s.askDay = dayKey(now); s.answers[i] = { a, d: s.askDay }; gain(s, 8, 5, 'naehe', .6); }
  function recall(s, now = Date.now(), rand = Math.random) { const k = Object.keys(s.answers).filter(i => s.answers[i].d !== dayKey(now)); if (!k.length) return ''; const i = k[rand() * k.length | 0]; return DT.ASKS[i][2].replace('{a}', DT.ASKS[i][1][s.answers[i].a]); }

  // --- Deko ---
  function placeDeco(s, id) {
    if (s.decoOn.includes(id)) { s.decoOn = s.decoOn.filter(x => x !== id); return false; }
    const hang = !!find(DT.DECOS, id).hang, same = s.decoOn.filter(x => !!find(DT.DECOS, x).hang === hang), max = hang ? DT.DECO_MAX.oben : DT.DECO_MAX.boden;
    if (same.length >= max) s.decoOn[s.decoOn.indexOf(same[0])] = id; else s.decoOn.push(id); return true;
  }

  // --- Familie: Ausgewachsene reisen zu den Sternen und können jederzeit zurückkommen ---
  const canTravel = s => s.stage === 4 && s.level >= UNLOCK.journey;
  function eggs(s, rand = Math.random) {
    const mutate = () => { const l = DT.PATTERNS.filter(p => p.w); let z = rand() * l.reduce((a, p) => a + p.w, 0); for (const p of l) if ((z -= p.w) <= 0) return p.id; return l[0].id; };
    const eye = () => rand() < .5 ? s.gene.eye : DT.EYES[rand() * DT.EYES.length | 0], out = [];
    while (out.length < 3) { const pat = !out.length && s.gene.pat !== 'ohne' ? s.gene.pat : mutate(); if (out.some(e => e.pat === pat)) continue; out.push({ pat, eye: eye() }); } return out;
  }
  const snap = s => { const o = JSON.parse(JSON.stringify(Object.fromEntries(PETKEYS.map(k => [k, s[k]])))); o.wear = { skin: s.wear.skin, acc: s.wear.acc }; return o; };
  function travel(s, egg, now = Date.now()) {
    if (!canTravel(s) || s.focus) return false; diary(s, `${s.name} ist zu den Sternen gereist. Und hat ein Ei dagelassen.`, now); s.family.push(snap(s));
    const n = create(now, (s.seed * 31 + s.family.length * 7919) | 0); for (const k of PETKEYS) s[k] = n[k]; s.gene = { pat: egg.pat, eye: egg.eye }; s.wear.acc = ''; s.guest = null; return true;
  }
  function swap(s, i, now = Date.now()) {
    const f = s.family[i]; if (!f || !s.stage || s.focus) return false; const me = snap(s); Object.assign(s, JSON.parse(JSON.stringify(Object.fromEntries(PETKEYS.map(k => [k, f[k]])))));
    s.wear.skin = f.wear.skin; s.wear.acc = f.wear.acc; s.family[i] = me; s.guest = null; s.last = now; return true;
  }

  // --- Lichtweg: Ein zufälliger Weg wird erzeugt, unbesuchte Felder sind Löcher. Deshalb immer lösbar. ---
  function makePath(level) {
    const w = Math.min(6, 4 + (level / 6 | 0)), h = Math.min(7, 4 + (level / 4 | 0)), r = rng(level * 7907 + 13), min = Math.ceil(w * h * (.72 + Math.min(.16, level * .006))); let best = [];
    for (let tries = 0; tries < 400 && best.length < min; tries++) {
      const seen = new Set(), walk = []; let c = r() * w * h | 0;
      const nb = a => [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([x, y]) => [a % w + x, (a / w | 0) + y]).filter(([x, y]) => x >= 0 && y >= 0 && x < w && y < h).map(([x, y]) => y * w + x).filter(b => !seen.has(b));
      while (c !== undefined) { seen.add(c); walk.push(c); const n = nb(c).map(b => [nb(b).length + r() * 1.6, b]).sort((a, b) => a[0] - b[0]); c = n.length ? n[0][1] : undefined; }
      if (walk.length > best.length) best = walk;
    }
    return { w, h, walk: best };
  }
  function pathDone(s) { s.path++; const dust = Math.round((5 + Math.min(9, s.path / 5 | 0)) * (fx('game') ? 1.5 : 1)); s.need.mood = clamp(s.need.mood + 6); s.need.energy = clamp(s.need.energy - 3); gain(s, 9, dust, 'abenteuer', .5); count(s, 'path'); return dust; }

  const need = level => Math.round(30 + 13 * level + .7 * level * level);
  function gain(s, xp, dust = 0, aff, affN = 1) {
    s.dust += dust; s.xp += xp; if (aff) s.aff[aff] += affN;
    if (xp || dust) emit('gain', { xp, dust });
    while (s.xp >= need(s.level)) {
      s.xp -= need(s.level); s.level++; const opened = s.level > s.maxLevel ? Object.keys(UNLOCK).filter(k => UNLOCK[k] === s.level) : []; s.maxLevel = Math.max(s.maxLevel, s.level);
      const bonus = 10 + s.level * 2; s.dust += bonus; emit('level', { level: s.level, dust: bonus, opened });
      const next = STAGES[s.stage + 1];
      if (next && s.level >= next.level) {
        s.stage++;
        if (s.stage === 4) { s.form = leading(s); const a = s.form + '-' + s.gene.pat; if (!s.album.includes(a)) s.album.push(a); }
        diary(s, s.stage === 4 ? `${s.name} ist ausgewachsen und jetzt ${FORMS[s.form].name}.` : `${s.name} ist gewachsen: ${STAGES[s.stage].name}.`);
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
      if (m.n >= def.n) { s.count.mission = (s.count.mission || 0) + 1; emit('mission', { text: def.text }); gain(s, 20, 20); }
    }
  }

  function hatch(s, now = Date.now()) { s.stage = 1; s.born = now; s.last = now; newDay(s, now); newWeek(s, now); }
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
    if (fresh && taste > 0) diary(s, `Leibspeise gefunden: ${f.name}.`);
    gain(s, hungry ? 8 + taste * 4 + (fresh ? 6 : 0) : 1, 0, 'genuss', 1); count(s, 'feed');
    return { ok: true, taste, fresh };
  }
  function stroke(s) { const low = s.need.mood < 96; s.need.mood = clamp(s.need.mood + 5); gain(s, low ? 3 : 1, 0, 'naehe', .35); count(s, 'pet'); }
  const dirt = s => clamp((96 - s.need.clean) / .66) / 100; // 0 sauber, erster Fleck nach rund 30 Minuten, 1 nach gut 5 Stunden
  function wash(s, amt) {
    if (s.need.clean >= 100) return false;
    const from = s.need.clean; s.need.clean = clamp(from + amt);
    if (s.need.clean < 100) return false;
    s.need.mood = clamp(s.need.mood + 6); gain(s, 12, 0, 'naehe', 1.2); count(s, 'wash'); return true;
  }
  function mote(s) { if (s.motes <= 0) return 0; s.motes--; const n = fx('mote') ? 4 : 2; gain(s, 1, n); count(s, 'mote'); return n; }
  function game(s, id, score) {
    const mult = { fang: .5, echo: 2.2, sprung: .1, takt: .2 }[id], pts = Math.round(score * mult);
    const dust = Math.round(Math.min(40, 2 + pts) * (fx('game') ? 1.5 : 1)), xp = Math.min(28, 6 + pts), record = score > (s.best[id] || 0);
    if (record) s.best[id] = score;
    s.need.mood = clamp(s.need.mood + 14); s.need.energy = clamp(s.need.energy - 7); s.need.food = clamp(s.need.food - 2);
    gain(s, xp, dust, 'abenteuer', 1); count(s, 'game'); if (id === 'fang' && score >= 20) count(s, 'catch'); if (id === 'takt' && score >= 40) count(s, 'takt');
    return { dust, xp, record };
  }
  function breathe(s) { s.need.mood = clamp(s.need.mood + 10); s.need.energy = clamp(s.need.energy + 8); gain(s, 14, fx('calm') ? 12 : 6, 'ruhe', 1.4); count(s, 'breathe'); }
  function startFocus(s, mins, now = Date.now()) { s.focus = { mins, start: now, end: now + mins * MIN }; }
  function finishFocus(s) { const m = s.focus.mins, dust = fx('calm') ? m * 2 : m; s.focus = null; s.need.mood = clamp(s.need.mood + 10); gain(s, Math.round(8 + m * .6), dust, 'ruhe', 1 + m / 15); count(s, 'focus'); emit('focusDone', { mins: m, dust }); }
  function sleep(s, on) { s.asleep = on; if (on && s.need.energy < 60) { gain(s, 6, 0, 'ruhe', 1); } }
  const hasSignal = (s, now = Date.now()) => s.stage > 0 && s.signalDay !== dayKey(now);
  function openSignal(s, now = Date.now()) {
    if (!hasSignal(s, now)) return null;
    s.signalDay = dayKey(now);
    let left = SIGNALS.map((_, i) => i).filter(i => !s.signals.includes(i));
    if (!left.length) left = SIGNALS.map((_, i) => i);
    const r = rng(s.seed ^ hash('sig' + s.signalDay)), i = left[r() * left.length | 0];
    if (!s.signals.includes(i)) s.signals.push(i);
    const locked = ACCS.filter(a => a.price && !s.owned.acc.includes(a.id) && a.price <= 90), gift = s.signals.length % 4 === 2 && locked.length ? locked[r() * locked.length | 0] : null;
    if (gift) s.owned.acc.push(gift.id);
    const dust = gift ? 5 : 15 + (r() * 16 | 0); gain(s, 15, dust);
    return { index: i, text: SIGNALS[i], dust, gift };
  }
  function buy(s, kind, id) {
    const item = find({ skin: SKINS, acc: ACCS, world: WORLDS, deco: DT.DECOS }[kind], id);
    if (!s.owned[kind].includes(id)) { if (item.price === null) return 'locked'; if (s.dust < item.price) return 'dust'; s.dust -= item.price; s.owned[kind].push(id); if (kind === 'deco') { placeDeco(s, id); return 'bought'; } s.wear[kind] = id; return 'bought'; }
    if (kind === 'deco') return placeDeco(s, id) ? 'on' : 'off';
    if (kind === 'acc' && s.wear.acc === id) { s.wear.acc = ''; return 'off'; }
    s.wear[kind] = id; return 'on';
  }
  function lightSky(s, now = Date.now()) { const k = DT.SKY[s.sky]; if (!k || s.dust < k.price) return null; s.dust -= k.price; s.sky++; gain(s, 20); diary(s, `Sternbild „${k.name}“ entzündet.`, now); return k; }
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
    q.length = n; const p = s.probe && s.probe.end > now ? s.probe : null;
    if (p && (!hit || p.end < at)) { hit = 'probe'; at = p.end; }
    if (!hit) return null;
    const d = new Date(at), h = d.getHours();
    if (h >= 21 || h < 9) { if (h >= 21) d.setDate(d.getDate() + 1); d.setHours(9, 5, 0, 0); }
    const text = { probe: 'Unsere Sonde ist zurück. Machen wir sie zusammen auf?', food: 'Mein Bauch macht Funkgeräusche. Hast du kurz Zeit?', mood: 'Ich hab dich vermisst. Eine Runde spielen?', clean: 'Ich glaube, ich klebe ein bisschen.', energy: 'Ich bin ganz schön müde. Bringst du mich ins Bett?' }[hit];
    return { at: d.getTime(), title: s.name, text };
  }
  return { FOODS, SKINS, ACCS, WORLDS, STAGES, FORMS, MISSIONS, SIGNALS, q, find, create, restore, tick, need, gain, leading, count, hatch, feed, stroke, wash, mote, game, breathe, startFocus, finishFocus, sleep, hasSignal, openSignal, buy, lowest, reminder, dirt, UNLOCK, unlocked, week, season, feast, diary, claimAwards, sendProbe, probeBack, collect, rollGuest, guestInfo, greet, nextAsk, answer, recall, placeDeco, canTravel, eggs, travel, swap, makePath, pathDone, lightSky, newWeek, isNight, dayKey, clamp };
})();
if (typeof module !== 'undefined') module.exports = Core;
