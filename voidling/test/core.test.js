const test = require('node:test'), assert = require('node:assert');
const C = require('../app/src/main/assets/js/core.js');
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
  const s = pet(); s.aff.ruhe = 9; C.gain(s, 2500); assert.equal(s.stage, 4); assert.equal(s.form, 'luna');
  assert.equal(C.q.filter(e => e.type === 'evolve').length, 3);
});
test('Aufgaben geben genau einmal Belohnung', () => {
  const s = pet(); s.missions = [{ id: 'wash', n: 0 }]; C.q.length = 0; C.count(s, 'wash'); C.count(s, 'wash'); assert.equal(C.q.filter(e => e.type === 'mission').length, 1);
});
test('ein Signal pro Tag, erst alle, dann Wiederholung', () => {
  const s = pet(); assert.ok(C.openSignal(s, noon)); assert.equal(C.openSignal(s, noon + H), null);
  for (let d = 1; d < 30; d++) assert.ok(C.openSignal(s, noon + d * 24 * H)); assert.equal(new Set(s.signals).size, C.SIGNALS.length); assert.equal(s.signals.length, C.SIGNALS.length);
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
