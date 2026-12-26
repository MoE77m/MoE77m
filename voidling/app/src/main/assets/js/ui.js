// Bedienoberfläche: Dock, Blätter, Karten, Hinweise.
const $ = id => document.getElementById(id);
const UI = (() => {
  const IC = {
    food: '<path d="M7 3v7a3 3 0 0 0 6 0V3M10 3v18M18 21V3c-2.5 1.5-3.5 4-3.5 7 0 2 1 3 3.5 3"/>',
    play: '<path d="M7 7h10a5 5 0 0 1 5 5v1a4.5 4.5 0 0 1-8.200 2.500h-3.600A4.500 4.500 0 0 1 2 13v-1a5 5 0 0 1 5-5zM7 10v4M5 12h4M16 11h.01M18.500 13h.01"/>',
    wash: '<path d="M12 3c3.500 4.200 6 7.200 6 10.500a6 6 0 0 1-12 0C6 10.200 8.500 7.200 12 3zM9.500 14a2.500 2.500 0 0 0 2.500 2.500"/>',
    rest: '<path d="M20 14.500A8.500 8.500 0 1 1 9.500 4a7 7 0 0 0 10.500 10.500z"/>',
    wake: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2.500M12 19.500V22M2 12h2.500M19.500 12H22M5 5l1.700 1.700M17.300 17.300L19 19M5 19l1.700-1.700M17.300 6.700L19 5"/>',
    breath: '<path d="M3 9h10a3 3 0 1 0-3-3M3 13h15a3 3 0 1 1-3 3M3 17h7a2.500 2.500 0 1 1-2.500 2.500"/>',
    focus: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.500 2M9.500 2h5"/>',
    fang: '<path d="M12 4l2.300 5 5.400.600-4 3.700 1.100 5.400L12 16l-4.800 2.700 1.100-5.400-4-3.700 5.400-.600z"/>',
    echo: '<path d="M4 10v4M8 6v12M12 9v6M16 4v16M20 10v4"/>',
    sprung: '<path d="M12 19V5M6 11l6-6 6 6M5 21h14"/>',
    check: '<path d="M5 13l4.500 4.500L19 7"/>', heart: '<path d="M12 20S3 14.500 3 8.500A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 9 1.500C21 14.500 12 20 12 20z"/>',
    sound: '<path d="M4 9.500v5h3.500L12 19V5L7.500 9.500zM16 9a4 4 0 0 1 0 6M18.500 6.500a8 8 0 0 1 0 11"/>', music: '<path d="M9 18V5l11-2v13"/><circle cx="6.500" cy="18" r="2.500"/><circle cx="17.500" cy="16" r="2.500"/>',
    vib: '<rect x="8" y="4" width="8" height="16" rx="2"/><path d="M4 9v6M20 9v6"/>', bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.500 2h-15zM10 21h4"/>', pen: '<path d="M4 20l1-4L16 5l3 3L8 19z"/>', trash: '<path d="M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13"/>',
  };
  const ic = n => `<svg class="ic line" viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;
  const esc = s => String(s).replace(/[&<>"']/g, m => `&#${m.charCodeAt(0)};`);
  const DOCK = [['food', 'Füttern', '#ffb36b', 'food'], ['play', 'Spielen', '#ff7cc8', 'mood'], ['wash', 'Baden', '#5ef2ff', 'clean'], ['rest', 'Ruhe', '#b59aff', 'energy']];
  const C = 2 * Math.PI * 31;
  $('dock').innerHTML = DOCK.map(([id, label, k]) => `<button id="d-${id}" style="--k:${k}"><span class="ring"><svg viewBox="0 0 68 68" aria-hidden="true"><circle cx="34" cy="34" r="31"/><circle cx="34" cy="34" r="31" stroke-dasharray="${C}"/></svg>${ic(id)}</span><span>${label}</span></button>`).join('');
  const rings = DOCK.map(d => [$('d-' + d[0]), $('d-' + d[0]).querySelectorAll('circle')[1], d[3], d[1]]);
  let open = '', sayT, hintT, lastDust = -1;

  function refresh() {
    for (const [b, r, k, label] of rings) { const v = S.need[k]; r.style.strokeDashoffset = C * (1 - v / 100); b.classList.toggle('low', v < 25); b.setAttribute('aria-label', `${label}, ${Math.round(v)} Prozent`); }
    $('name').textContent = S.name; $('level').textContent = 'Stufe ' + S.level; $('xp').style.width = S.xp / Core.need(S.level) * 100 + '%';
    if (S.dust !== lastDust) { $('dustN').textContent = S.dust; if (lastDust >= 0 && S.dust > lastDust) { const d = $('dust'); d.classList.remove('bump'); void d.offsetWidth; d.classList.add('bump'); } lastDust = S.dust; }
  }
  function show(v) { $('top').hidden = $('dock').hidden = false; $('top').classList.toggle('away', !v); $('dock').classList.toggle('away', !v || open !== ''); }
  function say(text, ms = 2600) { clearTimeout(sayT); $('say').textContent = text; $('say').classList.add('on'); sayT = setTimeout(() => $('say').classList.remove('on'), ms); }
  const hush = () => $('say').classList.remove('on');
  function placeSay(x, y) { const e = $('say'); if (!e.classList.contains('on')) return; const w = e.offsetWidth; e.style.transform = `translate(${Math.max(10, Math.min(innerWidth - w - 10, x - w / 2))}px,${Math.max(86, y - e.offsetHeight - 12)}px)`; }
  function hint(text, ms = 0) { clearTimeout(hintT); $('hint').textContent = text || $('hint').textContent; $('hint').classList.toggle('on', !!text); if (ms) hintT = setTimeout(() => $('hint').classList.remove('on'), ms); }
  function toast(html, ms = 2600) { const d = document.createElement('div'); d.className = 'toast'; d.innerHTML = html; $('toasts').append(d); while ($('toasts').children.length > 3) $('toasts').firstChild.remove(); setTimeout(() => d.remove(), ms); }

  function sheet(id, title, html, clear) {
    const same = open === id, top = $('sheetB').scrollTop; open = id; $('sheetT').textContent = title; $('sheetB').innerHTML = html; $('sheet').hidden = $('shade').hidden = false; $('shade').classList.toggle('clear', !!clear);
    if (same) $('sheetB').scrollTop = top; else { Sound.play('tap'); $('sheetB').scrollTop = 0; $('closeS').focus({ preventScroll: true }); } $('dock').classList.add('away'); hint('');
  }
  function close() { if (!open) return false; open = ''; $('sheet').hidden = $('shade').hidden = true; $('dock').classList.remove('away'); return true; }
  $('shade').onclick = close; $('closeS').onclick = () => { Sound.play('tap'); close(); };
  { // Blatt nach unten wegwischen
    let y0 = null; const h = $('sheet'); h.addEventListener('pointerdown', e => { y0 = e.target.closest('#sheetB') ? null : e.clientY; }); h.addEventListener('pointermove', e => { if (y0 !== null) h.style.transform = `translateY(${Math.max(0, e.clientY - y0)}px)`; });
    const up = e => { if (y0 !== null && e.clientY - y0 > 70) close(); y0 = null; h.style.transform = ''; }; addEventListener('pointerup', up); addEventListener('pointercancel', up);
  }
  const cv = (el, w, h, f) => { const k = el, d = 2; k.width = w * d; k.height = h * d; const c = k.getContext('2d'); c.scale(d, d); f(c); };
  const price = n => n ? `<span class="cost">${n} Staub</span>` : '<small>gratis</small>';

  // --- Füttern ---
  function food() {
    if (S.asleep) return say('Psst … ich schlafe gerade.');
    sheet('food', 'Was gibt es heute?', `<div class="grid">${Core.FOODS.map(f => `<button class="item ${f.price > S.dust ? 'dim' : ''}" data-f="${f.id}" style="touch-action:none"><canvas></canvas>${f.name}${S.tasted.includes(f.id) && f.id === S.fav ? '<small>Leibspeise</small>' : S.tasted.includes(f.id) && f.id === S.dis ? '<small>mag ich nicht</small>' : price(f.price)}</button>`).join('')}</div>`, true);
    document.querySelectorAll('[data-f]').forEach(b => {
      const id = b.dataset.f; cv(b.querySelector('canvas'), 74, 74, c => drawFood(c, id, 37, 38, 29));
      let fly = null, x0, y0;
      b.onpointerdown = e => { x0 = e.clientX; y0 = e.clientY; b.setPointerCapture(e.pointerId); };
      b.onpointermove = e => { if (x0 === undefined) return; if (!fly && Math.hypot(e.clientX - x0, e.clientY - y0) > 9) fly = flyer(id); if (fly) { fly.style.transform = `translate(${e.clientX}px,${e.clientY - 26}px)`; Main.offer(e.clientX, e.clientY - 26); } };
      b.onpointerup = e => { if (fly) { fly.remove(); fly = null; b.dragged = true; setTimeout(() => b.dragged = false, 50); Main.offer(null); if (Main.nearMouth(e.clientX, e.clientY - 26)) Main.eat(id); } x0 = undefined; };
      b.onpointercancel = () => { if (fly) fly.remove(); fly = null; x0 = undefined; Main.offer(null); };
      b.onclick = () => { if (b.dragged || Main.eating()) return; const r = b.getBoundingClientRect(), f = flyer(id), [mx, my] = Main.mouth(), a = [r.x + r.width / 2, r.y + 40], t0 = performance.now(); (function go(t) { const k = Math.min(1, (t - t0) / 380), x = a[0] + (mx - a[0]) * k, y = a[1] + (my - a[1]) * k - Math.sin(k * Math.PI) * 70; f.style.transform = `translate(${x}px,${y}px) scale(${1 - k * .25})`; Main.offer(x, y); if (k < 1) requestAnimationFrame(go); else { f.remove(); Main.offer(null); Main.eat(id); } })(t0); };
    });
  }
  function flyer(id) { const k = document.createElement('canvas'); k.id = 'fly'; cv(k, 84, 84, c => drawFood(c, id, 42, 42, 34)); document.body.append(k); return k; }

  // --- Spielen ---
  function play() {
    if (S.asleep) return say('Erst ausschlafen, dann spielen.');
    const k = { fang: '#5ef2ff', echo: '#ff7cc8', sprung: '#b59aff' };
    sheet('play', 'Was spielen wir?', Object.entries(Game.INFO).map(([id, g]) => `<button class="row" data-g="${id}" style="--k:${k[id]}">${ic(id)}<span><b>${g.name}</b><small>${g.text}</small></span><em>${S.best[id] ? 'Rekord ' + S.best[id] : 'Neu'}</em></button>`).join(''));
    document.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { if (S.need.energy < 12) { close(); return say('Uff … ich bin zu müde. Bringst du mich ins Bett?', 3200); } close(); Main.startGame(b.dataset.g); });
  }
  // --- Ruhe ---
  function rest() {
    const btn = (id, i, t, d, e = '') => `<button class="row" id="r-${id}" style="--k:#b59aff">${ic(i)}<span><b>${t}</b><small>${d}</small></span><em>${e}</em></button>`;
    sheet('rest', 'Zur Ruhe kommen', (S.asleep ? btn('sleep', 'wake', 'Aufwecken', 'Guten Morgen, kleines Licht.') : btn('sleep', 'rest', 'Schlafen legen', 'Lädt Energie auf, auch wenn die App zu ist.')) +
      (S.asleep ? '' : btn('breathe', 'breath', 'Zusammen atmen', 'Eine Minute ruhig ein und aus.', '+6') +
      `<h3>Fokuszeit: Handy weglegen, ${esc(S.name)} sammelt solange Staub</h3><div class="grid">${[10, 25, 45].map(m => `<button class="item" data-m="${m}" style="padding:16px 6px"><b style="font:600 24px Unbounded">${m}</b>Minuten<span class="cost">+${m} Staub</span></button>`).join('')}</div>`));
    $('r-sleep').onclick = () => { close(); Main.toggleSleep(); }; if ($('r-breathe')) $('r-breathe').onclick = () => { close(); Main.startBreath(); };
    document.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { close(); Core.startFocus(S, +b.dataset.m); Main.save(); Main.calm('focus'); });
  }
  // --- Stil ---
  let tab = 'skin';
  function style(to) {
    if (typeof to === 'string') tab = to; const T = { skin: ['Farbe', Core.SKINS], acc: ['Outfit', Core.ACCS], world: ['Welt', Core.WORLDS] };
    sheet('style', 'Stil', `<div class="tabs" role="tablist">${Object.entries(T).map(([k, v]) => `<button role="tab" data-t="${k}" aria-selected="${k === tab}">${v[0]}</button>`).join('')}</div><div class="grid ${tab === 'world' ? 'two' : ''}">${T[tab][1].map(i => { const own = S.owned[tab].includes(i.id), on = S.wear[tab] === i.id; return `<button class="item ${on ? 'on' : ''} ${tab === 'world' ? 'wide' : ''} ${!own && i.price > S.dust ? 'dim' : ''}" data-i="${i.id}" aria-pressed="${on}"><canvas></canvas>${i.name}${on ? '<small>aktiv</small>' : own ? '<small>gehört dir</small>' : price(i.price)}</button>`; }).join('')}</div>`, true);
    document.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { Sound.play('tap'); style(b.dataset.t); });
    document.querySelectorAll('[data-i]').forEach(b => {
      const id = b.dataset.i, k = b.querySelector('canvas');
      if (tab === 'world') { const t = World.thumb(id, 160, 100); k.width = 320; k.height = 200; k.getContext('2d').drawImage(t, 0, 0); } else cv(k, 74, 74, c => Pet.draw(c, 37, 71, 25 / Pet.SIZE[S.stage], { ...Pet.look(), [tab]: id, glow: .5, t: 1 }));
      b.onclick = () => { const r = Core.buy(S, tab, id); if (r === 'dust') { Sound.play('no'); return toast(`Dir fehlen noch ${Core.find(T[tab][1], id).price - S.dust} Staub. Spiele und Aufgaben bringen welchen.`); } Sound.play(r === 'bought' ? 'level' : 'tap'); haptic('light'); if (tab !== 'world') { Pet.P.sv += 3; Pet.express('happy', 'grin', 1.4); } if (r === 'bought') Main.sparkle(); refresh(); Main.save(); style(); };
    });
  }
  // --- Buch ---
  function book() {
    const st = Core.STAGES.slice(1), next = Core.STAGES[S.stage + 1], days = Math.max(1, S.days);
    sheet('book', `${S.name} und du`, `<h3>Heute</h3>${S.missions.map(m => { const d = Core.find(Core.MISSIONS, m.id), ok = m.n >= d.n; return `<div class="row ${ok ? 'done' : ''}">${ok ? ic('check') : ''}<span><b>${d.text}</b>${ok ? '<small>geschafft</small>' : `<i class="bar" style="margin-top:7px"><i style="width:${m.n / d.n * 100}%"></i></i>`}</span><em>${ok ? '' : '+20'}</em></div>`; }).join('')}
      <h3>Entwicklung${next ? `, nächste Gestalt ab Stufe ${next.level}` : ''}</h3><div class="path">${st.map((s, i) => `<div class="${i + 1 > S.stage ? 'no' : ''}"><canvas data-s="${i + 1}"></canvas>${i + 1 > S.stage ? 'Stufe ' + s.level : i === 3 ? Core.FORMS[S.form].name : s.name}</div>`).join('')}</div>
      <h3>${S.stage < 4 ? 'Deine Pflege entscheidet, was daraus wird' : 'Die vier Gestalten'}</h3><div class="path">${Object.entries(Core.FORMS).map(([f, d]) => `<div class="${S.form === f ? '' : 'no'}"><canvas data-form="${f}"></canvas><b>${d.name}</b><br>${d.text}</div>`).join('')}</div>
      <h3>Signale aus dem Void, ${S.signals.length} von ${Core.SIGNALS.length}</h3>${S.signals.length ? S.signals.slice().reverse().map(i => `<p class="sig">${Core.SIGNALS[i]}</p>`).join('') : '<p class="sig">Jeden Tag schwebt eine Kapsel vorbei. Tippe sie an.</p>'}
      <h3>${days} ${days === 1 ? 'Tag' : 'Tage'} zusammen</h3>`);
    const ghost = (k, known, o) => cv(k, 84, 92, c => { Pet.draw(c, 42, 84, 27, { ...Pet.look(), ...o, glow: known ? .5 : 0, t: 1 }); if (!known) { c.globalCompositeOperation = 'source-atop'; c.fillStyle = '#4b3a86'; c.fillRect(0, 0, 84, 92); } });
    document.querySelectorAll('[data-s]').forEach(k => { const s = +k.dataset.s; ghost(k, s <= S.stage, { stage: s, form: s === 4 ? S.form || 'x' : '', acc: '' }); });
    document.querySelectorAll('[data-form]').forEach(k => ghost(k, S.form === k.dataset.form, { stage: 4, form: k.dataset.form, acc: '' }));
  }
  // --- Einstellungen ---
  function settings() {
    const rows = [['sound', 'sound', 'Töne', 'Stimme und Geräusche'], ['music', 'music', 'Musik', `Ruhiger Beat, ${esc(S.name)} nickt mit`], ['haptic', 'vib', 'Vibration', 'Streicheln fühlen'], ...(window.Native ? [['remind', 'bell', 'Erinnerungen', 'Höchstens eine pro Abwesenheit, nie nachts']] : [])];
    sheet('set', 'Einstellungen', rows.map(([k, i, t, d]) => `<button class="row" role="switch" aria-checked="${S.set[k]}" data-k="${k}">${ic(i)}<span><b>${t}</b><small>${d}</small></span><i class="sw"></i></button>`).join('') + `<button class="row" id="ren">${ic('pen')}<span><b>Umbenennen</b><small>${esc(S.name)}</small></span></button><button class="row" id="res" style="--k:#ff7c98">${ic('trash')}<span><b>Neu anfangen</b><small>Löscht diesen Spielstand</small></span></button>`);
    document.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const k = b.dataset.k, v = S.set[k] = !S.set[k]; b.setAttribute('aria-checked', v); if (k === 'music') Sound.setMusic(v); if (k === 'remind' && v && window.Native) Native.askNotify(); if (k === 'haptic') haptic('mid'); Sound.play('tap'); Main.save(); });
    $('ren').onclick = () => { close(); naming(true); };
    $('res').onclick = () => { close(); card(`<p class="big">Wirklich neu anfangen?</p><p>${esc(S.name)}, alle Outfits und Signale sind dann weg. Das lässt sich nicht rückgängig machen.</p><button class="main" id="no">Abbrechen</button><button class="ghost" id="yes">Endgültig löschen</button>`); $('no').onclick = closeCard; $('yes').onclick = Main.reset; };
  }

  // --- Karten ---
  let onClose = null;
  function card(html, done) { hush(); onClose = done || null; $('card').innerHTML = html; $('card').hidden = $('shade').hidden = false; $('shade').classList.remove('clear'); $('shade').onclick = null; const b = $('card').querySelector('button.main'); if (b && !$('card').querySelector('input')) b.focus({ preventScroll: true }); }
  function closeCard() { if ($('card').hidden) return false; $('card').hidden = $('shade').hidden = true; $('shade').onclick = close; const f = onClose; onClose = null; if (f) f(); return true; }
  function naming(again) {
    card(`<p class="big">${again ? 'Neuer Name' : 'Hallo, du!'}</p>${again ? '' : '<p>Dein Voidling sieht dich zum ersten Mal. Wie soll es heißen?</p>'}<input type="text" id="nm" maxlength="12" autocomplete="off" aria-label="Name" value="${esc(S.name || 'Nuri')}"><button class="main" id="ok">${again ? 'Speichern' : 'So heißt du'}</button>`);
    const ok = () => { S.name = $('nm').value.trim() || S.name || 'Nuri'; Sound.init(); closeCard(); refresh(); Main.save(); if (!again) Main.named(); }; $('ok').onclick = ok; $('nm').onkeydown = e => { if (e.key === 'Enter') ok(); }; $('nm').onfocus = e => e.target.select();
  }
  const portrait = (o = {}) => cv($('card').querySelector('canvas'), 170, 170, c => Pet.draw(c, 85, 158, 56, { ...Pet.look(), eyes: 'happy', mouth: 'grin', t: 1, arm: 1, ...o }));
  function gameOver(id, score) {
    const r = Core.game(S, id, score), i = Game.INFO[id]; Sound.play(r.record ? 'level' : 'yum'); Main.home(); Main.hold(true);
    card(`<canvas></canvas><p class="big">${r.record && score ? 'Neuer Rekord!' : 'Gut gespielt!'}</p><p><b style="color:var(--ink);font-size:20px">${score}</b> ${i.unit}${r.record ? '' : `, Rekord ${S.best[id]}`}</p><p class="got">+${r.dust} Staub</p><button class="main" id="again">Nochmal</button><button class="ghost" id="fin">Fertig</button>`, () => Main.hold(false));
    portrait(); $('again').onclick = () => { closeCard(); if (S.need.energy < 12) return say('Noch eine schaff ich nicht. Ich bin müde.', 3000); Main.startGame(id); }; $('fin').onclick = closeCard; refresh(); Main.save();
  }
  function signal(r) { Sound.play('open'); card(`<p>Signal empfangen</p><p class="quote">${r.text}</p>${r.gift ? '<canvas></canvas>' : ''}<p class="got">${r.gift ? r.gift.name + ' geschenkt, dazu ' : ''}+${r.dust} Staub</p><button class="main" id="ok">Danke</button>`, () => Main.hold(false)); if (r.gift) portrait({ acc: r.gift.id }); $('ok').onclick = closeCard; }
  function evolved() { const f = Core.FORMS[S.form]; card(`<canvas></canvas><p class="big">${S.stage === 4 ? `${esc(S.name)} ist jetzt ${f.name}` : `${esc(S.name)} ist gewachsen!`}</p><p>${S.stage === 4 ? `Diese Gestalt ${f.text}. Das warst du.` : `Aus dem ${Core.STAGES[S.stage - 1].name} wurde ein ${Core.STAGES[S.stage].name}.`}</p><button class="main" id="ok">Wunderschön</button>`, () => Main.hold(false)); portrait(); $('ok').onclick = closeCard; }
  function hud(score, extra, lives) { $('score').textContent = score; const h = extra + lives; if ($('extra').dataset.h !== h) { $('extra').dataset.h = h; $('extra').innerHTML = esc(extra) + (lives >= 0 ? [0, 1, 2].map(i => `<svg class="${i < lives ? '' : 'off'}" viewBox="0 0 24 24">${IC.heart}</svg>`).join('') : ''); } }

  $('d-food').onclick = food; $('d-play').onclick = play; $('d-rest').onclick = rest; $('d-wash').onclick = () => Main.toggleBath();
  $('who').onclick = book; $('dust').onclick = () => style(); $('gear').onclick = settings;
  return { refresh, show, say, hush, placeSay, hint, toast, food, close, card, closeCard, naming, gameOver, signal, evolved, hud, esc, get open() { return open; }, get modal() { return open || !$('card').hidden; } };
})();
