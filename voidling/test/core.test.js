const test = require('node:test'), assert = require('node:assert');
const C = require('../app/src/main/assets/js/core.js');
const D = require('../app/src/main/assets/js/data.js');
const H = 3600e3, noon = new Date(2026, 5, 10, 12).getTime();
const pet = (o = {}) => { const s = C.create(noon, 5); s.name = 'Test'; C.hatch(s, noon); C.q.length = 0; return Object.assign(s, o); };

test('Bedürfnisse sinken, aber nie unter die Schonstufe', () => {
  const s = pet(); C.tick(s, noon + 5 * H); assert.ok(s.need.food < 30 && s.need.food > 20);
  C.tick(s, noon + 400 * H, true); for (const k in s.need) assert.ok(s.need[k] >= 8, k);
});
test('ein bereits niedriger Wert springt nicht nach oben', () => { const s = pet(); s.need.mood = 3; C.tick(s, noon + H); assert.equal(s.need.mood, 3); });
test('Schlaf lädt Energie auf und endet tagsüber von selbst', () => {
  const s = pet(); s.need.energy = 40; C.sleep(s, true); C.tick(s, noon + 5 * H); assert.equal(s.asleep, false); assert.ok(s.need.energy > 90);
});
test('zurückgestellte Uhr friert das Spiel nicht ein', () => {
  const s = pet(); C.tick(s, noon - 48 * H); assert.equal(s.last, noon - 48 * H); const f = s.need.food; C.tick(s, noon - 47 * H); assert.ok(s.need.food < f);
});
test('Füttern: bezahlen, satt, zu teuer', () => {
  const s = pet(); s.dust = 6; assert.ok(C.feed(s, 'keks').ok); assert.ok(s.dust < 6 + 20);
  s.dust = 0; assert.equal(C.feed(s, 'ramen').why, 'dust'); assert.ok(C.feed(s, 'beere').ok); s.need.food = 100; assert.equal(C.feed(s, 'beere').why, 'satt');
});
test('Entwicklung folgt der Pflege', () => {
  const s = pet(); s.aff.ruhe = 9; C.gain(s, 4200); assert.equal(s.stage, 4); assert.equal(s.form, 'luna');
  assert.equal(C.q.filter(e => e.type === 'evolve').length, 3);
});
test('Aufgaben geben genau einmal Belohnung', () => {
  const s = pet(); s.missions = [{ id: 'wash', n: 0 }]; C.q.length = 0; C.count(s, 'wash'); C.count(s, 'wash'); assert.equal(C.q.filter(e => e.type === 'mission').length, 1);
});
test('ein Signal pro Tag, erst alle, dann Wiederholung', () => {
  const s = pet(); assert.ok(C.openSignal(s, noon)); assert.equal(C.openSignal(s, noon + H), null);
  for (let d = 1; d < 75; d++) assert.ok(C.openSignal(s, noon + d * 24 * H)); assert.equal(new Set(s.signals).size, C.SIGNALS.length); assert.equal(s.signals.length, C.SIGNALS.length);
});
test('Fokuszeit wird auch nach Neustart belohnt', () => {
  const s = pet(); C.startFocus(s, 25, noon); const t = C.restore(JSON.parse(JSON.stringify(s)), noon); C.q.length = 0; C.tick(t, noon + H, true);
  assert.equal(t.focus, null); assert.ok(C.q.some(e => e.type === 'focusDone'));
});
test('Erinnerung nur wenn erlaubt und nie nachts', () => {
  const s = pet(); assert.equal(C.reminder(s, noon), null); s.set.remind = true;
  for (let h = 0; h < 24; h++) for (const f of [30, 60, 100]) { s.need.food = f; const r = C.reminder(s, noon + h * H), x = new Date(r.at).getHours(); assert.ok(x >= 9 && x < 21, `${h}: ${x}`); assert.ok(r.at >= noon + (h + 2) * H); }
});
test('kaputter Spielstand wird repariert', () => {
  assert.equal(C.restore(null, noon).stage, 0); const s = C.restore({ v: 1, stage: 2, need: { food: NaN } }, noon); assert.ok(s.need.food > 0); assert.ok(s.set.sound);
});
test('Kaufen, tragen, ablegen', () => { const s = pet({ dust: 60 }); assert.equal(C.buy(s, 'acc', 'kopfhoerer'), 'bought'); assert.equal(s.dust, 0); assert.equal(C.buy(s, 'acc', 'kopfhoerer'), 'off'); assert.equal(C.buy(s, 'skin', 'gold'), 'dust'); });

test('alter Spielstand (Version 1.0) lädt mit allen neuen Feldern', () => {
  const s = C.restore({ v: 1, stage: 4, form: 'nova', level: 17, name: 'Alt', owned: { skin: ['violett', 'gold'], acc: [], world: ['void'] }, last: noon }, noon);
  assert.deepEqual(s.owned.deco, []); assert.equal(s.maxLevel, 17); assert.deepEqual(s.album, ['nova-ohne']); assert.ok(s.owned.skin.includes('gold')); C.tick(s, noon + H);
});
test('Lichtwege sind lösbar, zusammenhängend und reproduzierbar', () => {
  for (let l = 0; l < 150; l++) { const { w, h, walk } = C.makePath(l); assert.ok(walk.length >= w * h * .6, l + ': ' + walk.length + '/' + w * h); assert.equal(new Set(walk).size, walk.length);
    for (let i = 1; i < walk.length; i++) { const a = walk[i - 1], b = walk[i]; assert.equal(Math.abs(a % w - b % w) + Math.abs((a / w | 0) - (b / w | 0)), 1); } assert.deepEqual(C.makePath(l).walk, walk); }
});
test('Sonde: losschicken, warten, abholen, Sammlung belohnt einmal', () => {
  const s = pet({ maxLevel: 20 }); assert.ok(C.sendProbe(s, 'truemmer', 2, noon)); assert.equal(C.sendProbe(s, 'truemmer', 0, noon), false); assert.equal(C.collect(s, noon + H), null);
  assert.equal(C.collect(s, noon + 9 * H).out.length, 4); let n = 0, t = noon, prizes = 0; while (n++ < 400) { C.sendProbe(s, 'truemmer', 2, t); t += 9 * H; if (C.collect(s, t).prize) prizes++; }
  assert.equal(prizes, 1); assert.ok(s.owned.deco.includes('funkturm')); assert.equal(C.buy(s, 'deco', 'muschelthron'), 'locked');
});
test('Reise und Rückkehr verlieren nichts', () => {
  const s = pet(); assert.equal(C.canTravel(s), false); C.gain(s, 6000); s.wear.acc = 'krone'; s.owned.acc.push('krone'); const lvl = s.level, form = s.form, dust = s.dust; const e = C.eggs(s); assert.equal(new Set(e.map(x => x.pat)).size, 3); assert.ok(!e.some(x => x.pat === 'ohne'));
  assert.ok(C.travel(s, e[1], noon)); assert.equal(s.stage, 0); assert.equal(s.name, ''); assert.equal(s.dust, dust); assert.equal(s.maxLevel, lvl); assert.equal(C.swap(s, 0), false);
  s.name = 'Zwei'; C.hatch(s, noon); assert.equal(s.gene.pat, e[1].pat); assert.ok(C.swap(s, 0, noon)); assert.equal(s.name, 'Test'); assert.equal(s.level, lvl); assert.equal(s.form, form); assert.equal(s.wear.acc, 'krone'); assert.equal(s.family[0].name, 'Zwei');
});
test('Besuch erzählt seine Geschichte der Reihe nach', () => { const s = pet({ maxLevel: 9 }); for (let i = 0; i < 5; i++) { s.guest = 'niemand'; const g = C.greet(s, noon); assert.equal(g.line, D.GUESTS[7].story[i]); assert.equal(g.last, i === 4); } s.guest = 'fam3'; assert.equal(C.greet(s), null); });
test('eine Frage pro Tag, Erinnerung ab dem nächsten', () => { const s = pet(); assert.equal(C.nextAsk(s, noon), 0); C.answer(s, 0, 1, noon); assert.equal(C.nextAsk(s, noon), -1); assert.equal(C.recall(s, noon), ''); assert.match(C.recall(s, noon + 24 * H), /Ruhe/); assert.equal(C.nextAsk(s, noon + 24 * H), 1); });
test('Deko: drei am Boden, eine oben', () => { const s = pet(); ['pilz', 'lampe', 'pflanze', 'kissen', 'girlande', 'mobile'].forEach(i => C.placeDeco(s, i)); assert.deepEqual(s.decoOn.slice().sort(), ['kissen', 'lampe', 'mobile', 'pflanze']); });
test('Feste und Meilensteine einmalig', () => { const x = new Date(2027, 2, 28, 12).getTime(); assert.equal(C.feast(x).title, 'Frohe Ostern!'); const s = pet(); C.tick(s, new Date(2026, 11, 24, 12).getTime(), true); C.tick(s, new Date(2026, 11, 25, 12).getTime(), true); assert.equal(C.q.filter(e => e.type === 'feast').length, 1); assert.ok(s.owned.acc.includes('muetze')); });
test('Erfolge zahlen jede Stufe einmal', () => { const s = pet(); s.count.pet = 200; C.claimAwards(s, noon); C.claimAwards(s, noon); assert.equal(C.q.filter(e => e.type === 'award' && e.name === 'Herzenssache').length, 1); assert.equal(s.awards.Herzenssache, 2); });
test('Sondenrückkehr wird statt eines späteren Bedürfnisses gemeldet', () => { const s = pet({ maxLevel: 5 }); s.set.remind = true; s.need.food = 100; C.sendProbe(s, 'truemmer', 1, noon); assert.match(C.reminder(s, noon).text, /Sonde/); });
test('alle Verweise in den Daten stimmen', () => { for (const g of D.GUESTS) { assert.ok(C.find(D.DECOS, g.deco)); assert.ok(C.find(C.SKINS, g.look.skin)); assert.equal(g.story.length, 5); if (g.look.acc) assert.ok(C.find(C.ACCS, g.look.acc)); } for (const p of D.PLACES) { assert.equal(p.finds.length, 8); assert.ok(C.find(D.DECOS, p.prize)); } for (const a of D.ASKS) assert.equal(a[1].length, 3); });
test('Schmutz: erster Fleck nach 35 Minuten, nach Stunden deutlich, Baden macht sauber', () => {
  const s = pet(); s.need.clean = 100; C.tick(s, noon + 15 * 60e3); assert.equal(C.dirt(s), 0); C.tick(s, noon + 35 * 60e3); assert.ok(C.dirt(s) > .01 && C.dirt(s) < .1);
  C.tick(s, noon + 3 * H); const d = C.dirt(s); assert.ok(d > .4 && d < .7, String(d)); C.tick(s, noon + 6 * H); assert.equal(C.dirt(s), 1); while (!C.wash(s, 20)); assert.equal(C.dirt(s), 0);
  const z = pet(); z.need.clean = 100; z.asleep = true; z.need.energy = 0; C.tick(z, noon + 3 * H); assert.ok(C.dirt(z) < .03);
});
