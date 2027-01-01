// Alle Klänge werden live erzeugt, es gibt keine Audiodateien.
const Sound = (() => {
  let ac, out, music, timer, next = 0, beat = 0, t0 = 0, musicOn = false;
  const on = () => S.set.sound;
  function init() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ac = new AC(); out = ac.createDynamicsCompressor(); out.connect(ac.destination);
    music = ac.createGain(); music.gain.value = .5; music.connect(out);
    if (S.set.music) setMusic(true);
  }
  function tone(f, dur = .15, { type = 'sine', to, vol = .16, at = 0, dest } = {}) {
    if (!ac) return; const t = Math.max(ac.currentTime, at || ac.currentTime), o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + Math.min(.02, dur / 4)); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g); g.connect(dest || out); o.start(t); o.stop(t + dur + .02);
  }
  function noise(dur, freq, vol = .1, at = 0, dest) {
    if (!ac) return; const t = Math.max(ac.currentTime, at || ac.currentTime), n = ac.sampleRate * dur | 0, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; g.gain.value = vol;
    s.connect(f); f.connect(g); g.connect(dest || out); s.start(t);
  }
  const seq = (fs, gap, dur, o = {}) => fs.forEach((f, i) => tone(f, dur, { ...o, at: ac.currentTime + i * gap }));
  const PENTA = [523, 622, 698, 784, 932, 1046, 1244, 1397];
  // Stimme: junge Voidlings klingen höher
  const pitch = () => [1.6, 1.5, 1.25, 1.05, .9][S.stage] || 1;
  const fx = {
    tap: () => tone(620, .06, { vol: .07 }),
    coo: () => { const p = pitch() * (.95 + Math.random() * .15); tone(480 * p, .16, { to: 720 * p, vol: .13 }); tone(640 * p, .2, { to: 540 * p, vol: .1, at: ac.currentTime + .13 }); },
    poke: () => tone(300 * pitch(), .14, { to: 620 * pitch(), vol: .16, type: 'triangle' }),
    whee: () => tone(420 * pitch(), .4, { to: 1150 * pitch(), vol: .11 }),
    land: () => { tone(150, .14, { to: 60, vol: .25 }); },
    chomp: () => { noise(.07, 900, .3); tone(220 * pitch(), .08, { to: 150, vol: .14, type: 'triangle' }); },
    yum: () => seq([523, 659, 784].map(f => f * pitch()), .09, .16, { vol: .11 }),
    yuck: () => tone(300 * pitch(), .35, { to: 150, vol: .13, type: 'triangle' }),
    no: () => { tone(260, .1, { vol: .1 }); tone(200, .16, { vol: .1, at: ac.currentTime + .1 }); },
    bubble: () => { const f = 500 + Math.random() * 700; tone(f, .07, { to: f * 1.8, vol: .07 }); },
    coin: () => { const f = PENTA[Math.random() * 6 | 0] * 1.5; tone(f, .12, { vol: .1 }); tone(f * 1.5, .2, { vol: .07, at: ac.currentTime + .06 }); },
    level: () => seq([523, 659, 784, 1046], .09, .3, { vol: .13, type: 'triangle' }),
    evolve: () => { seq([262, 330, 392, 523, 659, 784, 1046, 1318], .14, .7, { vol: .11, type: 'triangle' }); noise(1.6, 3000, .05); },
    open: () => { seq([784, 988, 1175, 1568], .07, .4, { vol: .09 }); },
    sleep: () => seq([659, 523, 392], .18, .4, { vol: .09 }),
    wake: () => seq([392, 523, 659], .1, .22, { vol: .1 }),
    crack: () => { noise(.06, 2400, .35); tone(900, .05, { to: 400, vol: .1 }); },
    hit: () => { tone(180, .25, { to: 70, vol: .2, type: 'sawtooth' }); },
    note: i => tone(PENTA[i % 8], .18, { vol: .11 }),
    pad: i => { const f = [392, 523, 622, 784][i]; tone(f, .38, { vol: .16, type: 'triangle' }); tone(f * 2, .3, { vol: .04 }); },
    drum: k => { if (k % 2 === 0) tone(120, .16, { to: 44, vol: .3 }); if (k % 4 === 2) noise(.1, 1800, .14); noise(.03, 8000, k % 2 ? .05 : .03); if (k % 16 === 0) { const b = [131, 104, 156, 117][(k / 16 | 0) % 4]; tone(b, 1.8, { vol: .13, type: 'triangle' }); tone(b * 1.5, 1.6, { vol: .05 }); } },
    gross: () => { tone(150, .5, { to: 460, vol: .2, type: 'triangle' }); tone(75, .5, { to: 230, vol: .16 }); },
    klein: () => { tone(980, .4, { to: 1900, vol: .1 }); tone(1300, .3, { to: 620, vol: .1, type: 'triangle' }); },
    breath: (f, to, dur) => tone(f, dur, { to, vol: .05 }),
  };
  // Ruhiger Lo-Fi-Beat in c-Moll, 74 BPM
  const SP = 60 / 74 / 2, CH = [[131, 311, 392, 466], [104, 262, 311, 392], [156, 311, 392, 587], [117, 294, 349, 440]];
  function schedule() {
    while (next < ac.currentTime + .3) {
      const s = beat % 8, ch = CH[(beat / 16 | 0) % 4], t = next;
      if (beat % 16 === 0) { ch.slice(1).forEach(f => pad(f, t)); tone(ch[0] / 2, SP * 6, { vol: .2, at: t, dest: music, type: 'triangle' }); }
      if (s === 0 || s === 5) tone(110, .2, { to: 42, vol: .42, at: t, dest: music });
      if (s === 2 || s === 6) noise(.13, 1700, .16, t, music);
      noise(.04, 8000, s % 2 ? .035 : .06, t + (s % 2 ? .035 : 0), music);
      if (Math.random() < .28) tone(ch[1 + (Math.random() * 3 | 0)] * 2, .5, { vol: .07, at: t, dest: music });
      next += SP; beat++;
    }
  }
  function pad(f, t) {
    const o = ac.createOscillator(), fl = ac.createBiquadFilter(), g = ac.createGain(), d = SP * 16; o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = Math.random() * 14 - 7;
    fl.type = 'lowpass'; fl.frequency.value = 620; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.05, t + .8); g.gain.linearRampToValueAtTime(.0001, t + d);
    o.connect(fl); fl.connect(g); g.connect(music); o.start(t); o.stop(t + d + .1);
  }
  function setMusic(v) {
    if (v && !ac) return init();
    if (v === musicOn || !ac) return; musicOn = v;
    if (v) { next = t0 = ac.currentTime + .1; beat = 0; music.gain.value = .5; timer = setInterval(schedule, 100); schedule(); }
    else { clearInterval(timer); music.gain.value = 0; }
  }
  return {
    init, setMusic,
    play: (n, ...a) => { if (ac && on() && ac.state === 'running') fx[n](...a); },
    // 0..1 innerhalb eines Schlags, oder -1 ohne Musik
    beat: () => musicOn && ac ? ((ac.currentTime - t0) / (SP * 2)) % 1 : -1,
    pause: () => ac && ac.suspend(), resume: () => ac && ac.resume(),
  };
})();
