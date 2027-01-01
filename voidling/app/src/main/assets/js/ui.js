// Bedienoberfläche: Dock, Blätter, Karten, Hinweise.
const $ = id => document.getElementById(id);
const UI = (() => {
  const IC = {
    trip: '<path d="M12 3c3 2.500 4.500 6 4.500 10l-2 3h-5l-2-3C7.500 9 9 5.500 12 3zM7.500 13L4 17l4-.500M16.500 13L20 17l-4-.500M10.500 19.500L12 22l1.500-2.500"/><circle cx="12" cy="10" r="1.800"/>', path: '<path d="M5 19V9h7v6h7V5"/><circle cx="5" cy="19" r="2"/><circle cx="19" cy="5" r="2"/>', takt: '<path d="M6 4v16M12 4v16M18 4v16"/><circle cx="6" cy="14" r="2.500"/><circle cx="12" cy="8" r="2.500"/><circle cx="18" cy="16" r="2.500"/>', lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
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
  const DOCK = [['food', 'Füttern', '#ffb36b', 'food'], ['play', 'Spielen', '#ff7cc8', 'mood'], ['wash', 'Baden', '#5ef2ff', 'clean'], ['rest', 'Ruhe', '#b59aff', 'energy'], ['trip', 'Sonde', '#6bf5c0', '']];
  const C = 2 * Math.PI * 31;
  $('dock').innerHTML = DOCK.map(([id, label, k]) => `<button id="d-${id}" style="--k:${k}"><span class="ring"><svg viewBox="0 0 68 68" aria-hidden="true"><circle cx="34" cy="34" r="31"/><circle cx="34" cy="34" r="31" stroke-dasharray="${C}"/></svg>${ic(id)}</span><span>${label}</span></button>`).join('');
  const rings = DOCK.map(d => [$('d-' + d[0]), $('d-' + d[0]).querySelectorAll('circle')[1], d[3], d[1]]);
  let open = '', sayT, hintT, lastDust = -1;

  function refresh() {
    for (const [b, r, k, label] of rings) { if (!k) { const p = S.probe, ok = Core.probeBack(S); b.hidden = !Core.unlocked(S, 'trip'); r.style.strokeDashoffset = C * (p ? 1 - Math.min(1, (Date.now() - p.start) / (p.end - p.start)) : 1); b.classList.toggle('low', ok); b.lastChild.textContent = ok ? 'Zurück!' : 'Sonde'; continue; } const v = S.need[k]; r.style.strokeDashoffset = C * (1 - v / 100); b.classList.toggle('low', v < (k === 'clean' ? 45 : 25)); b.setAttribute('aria-label', `${label}, ${Math.round(v)} Prozent`); }
    $('name').textContent = S.name; $('level').textContent = 'Stufe ' + S.level; $('xp').style.width = S.xp / Core.need(S.level) * 100 + '%';
    if (S.dust !== lastDust) { $('dustN').textContent = S.dust; if (lastDust >= 0 && S.dust > lastDust) { const d = $('dust'); d.classList.remove('bump'); void d.offsetWidth; d.classList.add('bump'); } lastDust = S.dust; }
  }
  function show(v) { $('top').hidden = $('dock').hidden = false; $('top').classList.toggle('away', !v); $('dock').classList.toggle('away', !v || open !== ''); }
  let sayFn = null; $('say').onclick = () => { const f = sayFn; if (f) { hush(); f(); } };
  function say(text, ms = 2600, fn = null) { clearTimeout(sayT); sayFn = fn; $('say').classList.toggle('ask', !!fn); $('say').textContent = text; $('say').classList.add('on'); sayT = setTimeout(hush, ms); }
  const hush = () => { $('say').classList.remove('on', 'ask'); sayFn = null; };
  function placeSay(x, y) { const e = $('say'); if (!e.classList.contains('on')) return; const w = e.offsetWidth; e.style.transform = `translate(${Math.max(10, Math.min(innerWidth - w - 10, x - w / 2))}px,${Math.max(86, y - e.offsetHeight - 12)}px)`; }
  function hint(text, ms = 0) { clearTimeout(hintT); $('hint').textContent = text || $('hint').textContent; $('hint').classList.toggle('on', !!text); if (ms) hintT = setTimeout(() => $('hint').classList.remove('on'), ms); }
  const line = []; let busy = 0, pumpT = 0; // höchstens zwei Meldungen gleichzeitig, der Rest wartet
  function toast(html, ms = 2600) { if (line.length < 12) line.push([html, ms]); pump(); } // Meldungen aus dem Spielgeschehen
  function tell(html, ms = 2600) { $('toasts').replaceChildren(); $('toasts').style.zIndex = 9; drop(html, ms); } // direkte Antwort auf einen Tipp
  function pump() { if (UI.modal) { clearTimeout(pumpT); if (line.length) pumpT = setTimeout(pump, 600); return; } if (busy < 2 && line.length) { busy++; $('toasts').style.zIndex = 4; const [h, ms] = line.shift(); drop(h, line.length > 2 ? 1500 : ms); setTimeout(() => { busy--; pump(); }, line.length > 2 ? 1500 : ms); } }
  function drop(html, ms) { const d = document.createElement('div'); d.className = 'toast'; d.innerHTML = html; $('toasts').append(d); setTimeout(() => d.remove(), ms); }

  function sheet(id, title, html, clear) {
    const same = open === id, top = $('sheetB').scrollTop; open = id; $('sheet').style.maxHeight = clear ? '60%' : ''; $('toasts').style.zIndex = 4; $('sheetT').textContent = title; $('sheetB').innerHTML = html; $('sheet').hidden = $('shade').hidden = false; $('shade').classList.toggle('clear', !!clear);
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
    const k = { fang: '#5ef2ff', echo: '#ff7cc8', sprung: '#b59aff', path: '#6bf5c0', takt: '#ffd98a' };
    sheet('play', 'Was spielen wir?', Object.entries(Game.INFO).map(([id, g]) => !Core.unlocked(S, id) ? `<div class="row done">${ic('lock')}<span><b>${g.name}</b><small>öffnet sich auf Stufe ${Core.UNLOCK[id]}</small></span></div>` : `<button class="row" data-g="${id}" style="--k:${k[id]}">${ic(id)}<span><b>${g.name}</b><small>${g.text}</small></span><em>${id === 'path' ? 'Nr. ' + (S.path + 1) : S.best[id] ? 'Rekord ' + S.best[id] : 'Neu'}</em></button>`).join(''));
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
    if (typeof to === 'string') tab = to; const T = { skin: ['Farbe', Core.SKINS], acc: ['Outfit', Core.ACCS], world: ['Welt', Core.WORLDS], deco: ['Deko', Data.DECOS] };
    sheet('style', 'Stil', `<div class="tabs" role="tablist">${Object.entries(T).filter(([k]) => k !== 'deco' || Core.unlocked(S, 'deco')).map(([k, v]) => `<button role="tab" data-t="${k}" aria-selected="${k === tab}">${v[0]}</button>`).join('')}</div><div class="grid ${tab === 'world' ? 'two' : ''}">${T[tab][1].filter(i => i.price !== null || i.from).map(i => { const own = S.owned[tab].includes(i.id), on = tab === 'deco' ? S.decoOn.includes(i.id) : S.wear[tab] === i.id; return `<button class="item ${on ? 'on' : ''} ${tab === 'world' ? 'wide' : ''} ${!own && (i.price === null || i.price > S.dust) ? 'dim' : ''}" data-i="${i.id}" aria-pressed="${on}"><canvas></canvas>${i.name}${on ? '<small>aktiv</small>' : own ? '<small>gehört dir</small>' : i.price === null ? `<small>${i.from}</small>` : price(i.price)}</button>`; }).join('')}</div>${tab === 'deco' ? '<p class="note">Drei Stücke am Boden, eines oben. Manche locken bestimmten Besuch an.</p>' : ''}`, true);
    document.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { Sound.play('tap'); style(b.dataset.t); });
    document.querySelectorAll('[data-i]').forEach(b => {
      const id = b.dataset.i, k = b.querySelector('canvas');
      if (tab === 'world') { const t = World.thumb(id, 160, 100); k.width = 320; k.height = 200; k.getContext('2d').drawImage(t, 0, 0); } else if (tab === 'deco') cv(k, 74, 74, c => { const h = Core.find(Data.DECOS, id).hang; drawDeco(c, id, 37, h ? 24 : 70, h ? 32 : 31, 1); }); else cv(k, 74, 74, c => Pet.draw(c, 37, 71, 25 / Pet.SIZE[S.stage], { ...Pet.look(), [tab]: id, glow: .5, t: 1 }));
      b.onclick = () => { const r = Core.buy(S, tab, id); if (r === 'locked') { Sound.play('no'); return tell(`Das gibt es nur geschenkt: ${Core.find(T[tab][1], id).from}`); } if (r === 'dust') { Sound.play('no'); return tell(`Dir fehlen noch ${Core.find(T[tab][1], id).price - S.dust} Staub. Spiele und Aufgaben bringen welchen.`); } Sound.play(r === 'bought' ? 'level' : 'tap'); haptic('light'); if (tab !== 'world' && tab !== 'deco') { Pet.P.sv += 3; Pet.express('happy', 'grin', 1.4); } if (r === 'bought') Main.sparkle(); refresh(); Main.save(); style(); };
    });
  }
  // --- Buch ---
  let page = 'heute';
  const ghost = (k, known, o, w = 84, h = 92, r = 27) => cv(k, w, h, c => { Pet.draw(c, w / 2, h - 8, r, { ...Pet.look(), acc: '', ...o, glow: known ? .5 : 0, t: 1 }); if (!known) { c.globalCompositeOperation = 'source-atop'; c.fillStyle = '#4b3a86'; c.fillRect(0, 0, w, h); } });
  function book(to) {
    if (typeof to === 'string') page = to; const T = { heute: 'Heute', album: 'Album', himmel: 'Himmel', tage: 'Tagebuch', familie: 'Familie' }, wk = Core.week(); let h = '';
    if (page === 'heute') h = `<div class="row" style="--k:#ffd98a">${ic('fang')}<span><b>${wk.name}</b><small>${wk.text}</small></span></div><h3>Aufgaben für heute</h3>${S.missions.map(m => { const d = Core.find(Core.MISSIONS, m.id), ok = m.n >= d.n; return `<div class="row ${ok ? 'done' : ''}">${ok ? ic('check') : ''}<span><b>${d.text}</b>${ok ? '<small>geschafft</small>' : `<i class="bar" style="margin-top:7px"><i style="width:${m.n / d.n * 100}%"></i></i>`}</span><em>${ok ? '' : '+20'}</em></div>`; }).join('')}
      <h3>Erfolge</h3>${Data.AWARDS.map(a => { const k = S.awards[a.name] || 0, v = a.val(S), n = a.steps[Math.min(k, 3)]; return `<div class="row slim"><span><b>${a.name}</b><small>${v} ${k < 4 ? 'von ' + n + ' ' : ''}${a.unit}</small><i class="bar" style="margin-top:6px"><i style="width:${Math.min(100, v / n * 100)}%"></i></i></span><em class="tier">${[0, 1, 2, 3].map(i => `<i class="${i < k ? 'on' : ''}"></i>`).join('')}</em></div>`; }).join('')}`;
    if (page === 'album') { const next = Core.STAGES[S.stage + 1]; h = `<h3>${esc(S.name)}${next ? `, nächste Gestalt ab Stufe ${next.level}` : ''}</h3><div class="path">${Core.STAGES.slice(1).map((s, i) => `<div class="${i + 1 > S.stage ? 'no' : ''}"><canvas data-s="${i + 1}"></canvas>${i + 1 > S.stage ? 'Stufe ' + s.level : i === 3 ? Core.FORMS[S.form].name : s.name}</div>`).join('')}</div>
      <h3>Alle Gestalten, ${S.album.length} von 32</h3>${Object.entries(Core.FORMS).map(([f, d]) => `<p class="note"><b>${d.name}</b> ${d.text}</p><div class="path eight">${Data.PATTERNS.map(p => `<div class="${S.album.includes(f + '-' + p.id) ? '' : 'no'}"><canvas data-a="${f}-${p.id}"></canvas>${p.name}</div>`).join('')}</div>`).join('')}`; }
    if (page === 'himmel') { const n = Data.SKY[S.sky]; h = `<p class="note">Schenk deinen Staub dem Himmel. Jedes Sternbild leuchtet für immer über euch. ${S.sky} von ${Data.SKY.length} brennen.</p>${n ? `<button class="main wide" id="lit">Entzünden für ${n.price} Staub</button>` : ''}<div class="grid" style="margin-top:14px">${Data.SKY.map((k, i) => `<div class="item"><canvas data-k="${i}"></canvas>${i <= S.sky ? k.name : '?'}<small>${i < S.sky ? k.text : k.price + ' Staub'}</small></div>`).join('')}</div>`; }
    if (page === 'tage') h = `<h3>${S.days} ${S.days === 1 ? 'Tag' : 'Tage'} zusammen</h3>${S.diary.length ? S.diary.slice(-60).reverse().map(e => `<p class="sig"><small>${e.d.split('-').reverse().map(x => x.padStart(2, '0')).join('.')}</small>${esc(e.t)}</p>`).join('') : '<p class="sig">Hier schreibt dein Voidling auf, was ihr erlebt.</p>'}<h3>Signale aus dem Void, ${S.signals.length} von ${Core.SIGNALS.length}</h3>${S.signals.length ? S.signals.slice().reverse().map(i => `<p class="sig">${Core.SIGNALS[i]}</p>`).join('') : '<p class="sig">Jeden Tag schwebt eine Kapsel vorbei. Tippe sie an.</p>'}`;
    if (page === 'familie') { const ok = Core.canTravel(S); h = `<div class="row">${ic('trip')}<span><b>Reise zu den Sternen</b><small>${ok ? `${esc(S.name)} ist bereit und lässt dir ein neues Ei da. Es erbt etwas von ${esc(S.name)}. Niemand geht verloren: Ihr könnt jederzeit tauschen.` : `Ab Stufe ${Core.UNLOCK.journey} kann ein ausgewachsenes Voidling reisen und dir ein Ei dalassen.`}</small></span></div>${ok ? '<button class="main wide" id="go">Reise vorbereiten</button>' : ''}<h3>Gerade bei dir</h3><div class="row"><canvas class="face" data-m="-1"></canvas><span><b>${esc(S.name)}</b><small>Stufe ${S.level}, ${Data.TRAITS[S.trait].name}, ${Core.find(Data.PATTERNS, S.gene.pat).name}</small></span></div>${S.family.length ? '<h3>Bei den Sternen</h3>' : ''}${S.family.map((f, i) => `<button class="row" data-m="${i}"><canvas class="face" data-m="${i}"></canvas><span><b>${esc(f.name)}</b><small>Stufe ${f.level}, ${Data.TRAITS[f.trait].name}, ${Core.find(Data.PATTERNS, f.gene.pat).name}</small></span><em>holen</em></button>`).join('')}
      <h3>Freunde</h3>${Data.GUESTS.map(g => { const n = S.friends[g.id] || 0; return `<div class="row slim ${n ? '' : 'done'}"><canvas class="face" data-g="${g.id}"></canvas><span><b>${n ? g.name : '???'}</b><small>${n ? `mag: ${Core.find(Data.DECOS, g.deco).name}` : 'noch nie begegnet'}</small></span><em class="tier">${[0, 1, 2, 3, 4].map(i => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</em></div>`; }).join('')}`; }
    sheet('book', `${S.name} und du`, `<div class="tabs small" role="tablist">${Object.entries(T).map(([k, v]) => `<button role="tab" data-p="${k}" aria-selected="${k === page}">${v}</button>`).join('')}</div>${h}`);
    const all = (q, f) => $('sheetB').querySelectorAll(q).forEach(f);
    all('[data-p]', b => b.onclick = () => { Sound.play('tap'); $('sheetB').scrollTop = 0; book(b.dataset.p); });
    all('[data-s]', k => { const s = +k.dataset.s; ghost(k, s <= S.stage, { stage: s, form: s === 4 ? S.form || 'x' : '' }); });
    all('[data-a]', k => { const [form, pat] = k.dataset.a.split('-'); ghost(k, S.album.includes(k.dataset.a), { stage: 4, form, pat, eye: '', skin: 'violett' }); });
    all('canvas[data-k]', k => { const i = +k.dataset.k; cv(k, 74, 74, c => { if (i <= S.sky) drawSky(c, Data.SKY[i], 7, 7, 60, i < S.sky, 1); }); });
    all('canvas[data-m]', k => { const f = S.family[+k.dataset.m]; ghost(k, true, f ? { stage: f.stage, form: f.form, skin: f.wear.skin, acc: f.wear.acc, pat: f.gene.pat, eye: f.gene.eye } : { acc: S.wear.acc }, 56, 60, 17); });
    all('canvas[data-g]', k => ghost(k, !!S.friends[k.dataset.g], { pat: 'ohne', eye: '', form: '', ...Core.find(Data.GUESTS, k.dataset.g).look }, 56, 60, 17));
    if ($('lit')) $('lit').onclick = () => { const k = Core.lightSky(S); if (!k) { Sound.play('no'); return tell(`Dir fehlen noch ${n0() - S.dust} Staub.`); } Sound.play('evolve'); haptic('mid'); refresh(); Main.save(); close(); Main.starlight(k); };
    const n0 = () => Data.SKY[S.sky].price;
    if ($('go')) $('go').onclick = journey;
    all('button[data-m]', b => b.onclick = () => { const i = +b.dataset.m; close(); if (Core.swap(S, i)) { Sound.play('open'); Main.arrive(); } else say('Gerade passt es nicht. Nach der Fokuszeit!'); });
  }
  function journey() {
    const eggs = Core.eggs(S); close(); let pick = 0;
    card(`<p class="big">Welches Ei soll bleiben?</p><p>${esc(S.name)} reist zu den Sternen und schaut ab und zu vorbei. Tauschen geht immer im Buch unter Familie.</p><div class="grid" style="width:100%">${eggs.map((e, i) => `<button class="item ${i ? '' : 'on'}" data-e="${i}"><canvas style="width:74px;height:88px;margin:0"></canvas>${Core.find(Data.PATTERNS, e.pat).name}</button>`).join('')}</div><button class="main" id="ok">Gute Reise, ${esc(S.name)}</button><button class="ghost" id="no">Noch nicht</button>`);
    document.querySelectorAll('[data-e]').forEach(b => { const e = eggs[+b.dataset.e]; cv(b.querySelector('canvas'), 74, 88, c => Pet.draw(c, 37, 80, 42, { stage: 0, skin: S.wear.skin, pat: e.pat, eye: e.eye, t: 1, glow: .4 })); b.onclick = () => { pick = +b.dataset.e; document.querySelectorAll('[data-e]').forEach(x => x.classList.toggle('on', x === b)); Sound.play('tap'); }; });
    $('no').onclick = closeCard; $('ok').onclick = () => { closeCard(); Main.depart(eggs[pick]); };
  }
  // --- Sonde ---
  let place = '';
  function trip() {
    if (Core.probeBack(S)) { const r = Core.collect(S); Sound.play('open'); haptic('mid'); refresh(); Main.save(); return found(r); }
    const open = Data.PLACES.filter(p => S.maxLevel >= p.level); if (!open.some(p => p.id === place)) place = open.at(-1).id; const p = Core.find(Data.PLACES, place), q = S.probe, left = q ? Math.max(1, Math.ceil((q.end - Date.now()) / 60e3)) : 0, tm = m => m < 60 ? m + ' Min.' : (m / 60 | 0) + ' Std.' + (m % 60 ? ' ' + m % 60 + ' Min.' : ''), half = Core.week().fx === 'trip' ? .5 : 1;
    sheet('trip', q ? 'Sonde unterwegs' : 'Wohin fliegt die Sonde?', `${q ? `<div class="row">${ic('trip')}<span><b>${Core.find(Data.PLACES, q.place).name}</b><small>zurück in ${tm(left)}, auch wenn die App zu ist</small></span></div>` : ''}<div class="scroller">${Data.PLACES.map(x => S.maxLevel >= x.level ? `<button class="chip" data-l="${x.id}" aria-pressed="${x.id === place}">${x.name}</button>` : `<span class="chip no">Stufe ${x.level}</span>`).join('')}</div>${q ? '' : `<div class="grid">${Data.TRIPS.map((t, i) => `<button class="item" data-r="${i}" style="padding:14px 4px"><b style="font:600 17px Unbounded">${tm(t.min * half)}</b>${t.finds} ${t.finds === 1 ? 'Fund' : 'Funde'}<small>${['', 'mehr Glück', 'viel Glück'][i]}</small></button>`).join('')}</div>`}
      <h3>Sammlung ${p.name}, ${p.finds.filter((_, i) => S.finds[p.id + i]).length} von 8${S.sets.includes(p.id) ? '' : `. Komplett gibt es: ${Core.find(Data.DECOS, p.prize).name}`}</h3><div class="path">${p.finds.map((f, i) => `<button data-f2="${i}" class="${S.finds[p.id + i] ? '' : 'no'}"><canvas></canvas>${S.finds[p.id + i] ? f[0] : '???'}</button>`).join('')}</div>`);
    const cur = document.querySelector('.chip[aria-pressed=true]'); if (cur) cur.parentNode.scrollLeft = cur.offsetLeft - 60;
    document.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { place = b.dataset.l; Sound.play('tap'); trip(); });
    document.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { if (Core.sendProbe(S, place, +b.dataset.r)) { close(); Sound.play('whee'); haptic('mid'); Main.launch(); refresh(); Main.save(); } });
    document.querySelectorAll('[data-f2]').forEach(b => { const i = +b.dataset.f2, f = p.finds[i], ok = S.finds[p.id + i]; cv(b.querySelector('canvas'), 64, 64, c => { drawFind(c, f[1], f[2], f[3], 32, 32, 23); if (!ok) { c.globalCompositeOperation = 'source-atop'; c.fillStyle = '#4b3a86'; c.fillRect(0, 0, 64, 64); } }); if (ok) b.onclick = () => tell(`<b>${f[0]}</b><br>${f[4]}`, 3600); });
  }
  function found(r) {
    card(`<p>Fundstücke: ${r.place.name}</p><div class="loot">${r.out.map((o, i) => `<div><canvas data-o="${i}"></canvas><span><b>${o.find[0]}</b>${o.fresh ? '<em>Neu</em>' : ''}<small>${o.find[4]}</small></span></div>`).join('')}</div>${r.prize ? `<p class="big">Sammlung komplett!</p><canvas id="prz"></canvas><p>${r.prize.name} gehört jetzt dir. Du findest das Stück unter Stil, Deko.</p>` : ''}<p class="got">+${r.dust} Staub</p><button class="main" id="ok">Schön</button>`, () => Main.hold(false));
    Main.hold(true); document.querySelectorAll('[data-o]').forEach(k => { const f = r.out[+k.dataset.o].find; cv(k, 56, 56, c => drawFind(c, f[1], f[2], f[3], 28, 28, 20)); }); if (r.prize) { cv($('prz'), 170, 170, c => drawDeco(c, r.prize.id, 85, r.prize.hang ? 50 : 160, 72, 1)); Sound.play('evolve'); } $('ok').onclick = closeCard;
  }
  function guest(r) { Sound.play('coo'); card(`<canvas></canvas><p class="big">${esc(r.name)}</p><p class="quote">${esc(r.line)}</p>${r.last ? `<p>Ihr seid jetzt echte Freunde.</p>` : ''}<p class="got">+${r.dust} Staub</p><button class="main" id="ok">Bis bald</button>`, () => Main.hold(false)); portrait({ acc: '', pat: 'ohne', eye: '', form: '', ...r.look, eyes: r.last ? 'happy' : 'open' }); $('ok').onclick = closeCard; }
  function ask(i) {
    const q = Data.ASKS[i]; card(`<canvas></canvas><p class="quote">${q[0]}</p>${q[1].map((a, k) => `<button class="ghost" data-q="${k}">${a}</button>`).join('')}`, () => Main.hold(false)); portrait({ eyes: 'open', mouth: 'smile', arm: 0 });
    document.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { Core.answer(S, i, +b.dataset.q); closeCard(); Pet.express('happy', 'grin', 2.5); Sound.play('yum'); say('Das merk ich mir. Danke, dass du es mir sagst.', 3200); Main.save(); });
  }
  function news(title, text, dust, pet = {}) { Sound.play('level'); card(`<canvas></canvas><p class="big">${title}</p><p>${text}</p>${dust ? `<p class="got">+${dust} Staub</p>` : ''}<button class="main" id="ok">Weiter</button>`, () => Main.hold(false)); portrait(pet); $('ok').onclick = closeCard; }

  // --- Einstellungen ---
  function settings() {
    const rows = [['sound', 'sound', 'Töne', 'Stimme und Geräusche'], ['music', 'music', 'Musik', `Ruhiger Beat, ${esc(S.name)} nickt mit`], ['haptic', 'vib', 'Vibration', 'Streicheln fühlen'], ...(window.Native ? [['remind', 'bell', 'Erinnerungen', 'Höchstens eine pro Abwesenheit, nie nachts']] : [])];
    sheet('set', 'Einstellungen', rows.map(([k, i, t, d]) => `<button class="row" role="switch" aria-checked="${S.set[k]}" data-k="${k}">${ic(i)}<span><b>${t}</b><small>${d}</small></span><i class="sw"></i></button>`).join('') + `<button class="row" id="ren">${ic('pen')}<span><b>Umbenennen</b><small>${esc(S.name)}</small></span></button><button class="row" id="res" style="--k:#ff7c98">${ic('trash')}<span><b>Neu anfangen</b><small>Löscht diesen Spielstand</small></span></button>`);
    document.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const k = b.dataset.k, v = S.set[k] = !S.set[k]; b.setAttribute('aria-checked', v); if (k === 'music') Sound.setMusic(v); if (k === 'remind' && v && window.Native) Native.askNotify(); if (k === 'haptic') haptic('mid'); Sound.play('tap'); Main.save(); });
    $('ren').onclick = () => { close(); naming(true); };
    $('res').onclick = () => { close(); card(`<p class="big">Wirklich neu anfangen?</p><p>${esc(S.name)}, Familie, Sammlungen und Outfits sind dann weg. Das lässt sich nicht rückgängig machen.</p><button class="main" id="no">Abbrechen</button><button class="ghost" id="yes">Endgültig löschen</button>`); $('no').onclick = closeCard; $('yes').onclick = Main.reset; };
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
    card(`<canvas></canvas><p class="big">${r.record && score ? 'Neuer Rekord!' : 'Gut gespielt!'}</p><p><b style="color:var(--ink);font-size:20px">${score}</b> ${i.unit}${r.record ? '' : `, Rekord ${S.best[id] || 0}`}</p><p class="got">+${r.dust} Staub</p><button class="main" id="again">Nochmal</button><button class="ghost" id="fin">Fertig</button>`, () => Main.hold(false));
    portrait(); $('again').onclick = () => { closeCard(); if (S.need.energy < 12) return say('Noch eine schaff ich nicht. Ich bin müde.', 3000); Main.startGame(id); }; $('fin').onclick = closeCard; refresh(); Main.save();
  }
  function signal(r) { Sound.play('open'); card(`<p>Signal empfangen</p><p class="quote">${r.text}</p>${r.gift ? '<canvas></canvas>' : ''}<p class="got">${r.gift ? r.gift.name + ' geschenkt, dazu ' : ''}+${r.dust} Staub</p><button class="main" id="ok">Danke</button>`, () => Main.hold(false)); if (r.gift) portrait({ acc: r.gift.id }); $('ok').onclick = closeCard; }
  function evolved() { const f = Core.FORMS[S.form]; card(`<canvas></canvas><p class="big">${S.stage === 4 ? `${esc(S.name)} ist jetzt ${f.name}` : `${esc(S.name)} ist gewachsen!`}</p><p>${S.stage === 4 ? `Diese Gestalt ${f.text}. Das warst du.` : `Aus dem ${Core.STAGES[S.stage - 1].name} wurde ein ${Core.STAGES[S.stage].name}.`}</p><button class="main" id="ok">Wunderschön</button>`, () => Main.hold(false)); portrait(); $('ok').onclick = closeCard; }
  function hud(score, extra, lives) { $('score').textContent = score; const h = extra + lives; $('extra').classList.toggle('tip', extra === 'Tipp'); if ($('extra').dataset.h !== h) { $('extra').dataset.h = h; $('extra').innerHTML = esc(extra) + (lives >= 0 ? [0, 1, 2].map(i => `<svg class="${i < lives ? '' : 'off'}" viewBox="0 0 24 24">${IC.heart}</svg>`).join('') : ''); } }

  $('d-food').onclick = food; $('d-play').onclick = play; $('d-rest').onclick = rest; $('d-wash').onclick = () => Main.toggleBath(); $('d-trip').onclick = trip; $('extra').onclick = () => Game.hint();
  $('who').onclick = () => book(); $('dust').onclick = () => style(); $('gear').onclick = settings;
  return { refresh, show, say, hush, placeSay, hint, toast, food, close, card, closeCard, naming, gameOver, tell, trip, guest, ask, news, book, signal, evolved, hud, esc, get open() { return open; }, get modal() { return open || !$('card').hidden; } };
})();
