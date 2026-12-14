// All sound effects are synthesized live with Web Audio — no audio files, nothing to download.
// Browsers only allow sound after the visitor's first tap/click/key, so the context unlocks then.
let ctx = null, master = null, verb = null;
let muted = (() => { try { return localStorage.getItem('muted') === '1'; } catch { return false; } })();
const listeners = new Set();

function init() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain(); master.gain.value = muted ? 0 : 0.55;
  const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4;
  master.connect(comp).connect(ctx.destination);
  // tiny room reverb so sounds feel "placed" rather than dry beeps
  verb = ctx.createConvolver(); const len = ctx.sampleRate * 1.1, buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = buf.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
  verb.buffer = buf; const vg = ctx.createGain(); vg.gain.value = 0.18; verb.connect(vg).connect(master);
  return ctx;
}
// Create the context right away: if the visitor already interacted with the site in this visit, Chrome lets it start
// immediately (no 10-second silence on the next page). Otherwise it starts on the first tap/click/key.
init(); ctx?.resume?.().catch(() => {});
const wake = () => { init(); if (ctx?.state !== 'running') ctx?.resume?.().catch(() => {}); };
['pointerdown', 'keydown', 'touchstart', 'click'].forEach(ev => addEventListener(ev, wake, { passive: true, capture: true }));
addEventListener('pageshow', wake); document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); });

const ok = () => ctx && ctx.state === 'running' && !muted;
const out = (wet = true) => { const g = ctx.createGain(); g.connect(master); if (wet) g.connect(verb); return g; };
function tone({ f = 440, f2, type = 'sine', t = 0, dur = 0.15, vol = 0.3, attack = 0.005, wet = true, detune = 0 }) {
  const now = ctx.currentTime + t, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f, now); o.detune.value = detune;
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, now + dur);
  g.gain.setValueAtTime(0.0001, now); g.gain.exponentialRampToValueAtTime(vol, now + attack); g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
  o.connect(g).connect(out(wet)); o.start(now); o.stop(now + dur + 0.05);
}
function bell(f, t = 0, vol = 0.18, dur = 0.9) { // warm bell: fundamental + soft partials
  tone({ f, t, dur, vol, attack: 0.004 }); tone({ f: f * 2.01, t, dur: dur * 0.6, vol: vol * 0.35 }); tone({ f: f * 3.02, t, dur: dur * 0.35, vol: vol * 0.12 });
}
function noise({ t = 0, dur = 0.3, vol = 0.2, from = 400, to = 4000, q = 1.2, type = 'bandpass' }) {
  const now = ctx.currentTime + t, len = Math.ceil(ctx.sampleRate * dur), b = ctx.createBuffer(1, len, ctx.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  const s = ctx.createBufferSource(); s.buffer = b; const fl = ctx.createBiquadFilter(); fl.type = type; fl.Q.value = q;
  fl.frequency.setValueAtTime(from, now); fl.frequency.exponentialRampToValueAtTime(to, now + dur);
  const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, now); g.gain.exponentialRampToValueAtTime(vol, now + dur * 0.35); g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
  s.connect(fl).connect(g).connect(out()); s.start(now); s.stop(now + dur);
}
const N = n => 261.63 * Math.pow(2, n / 12); // semitones from C4
let lastHover = 0; const bufs = {};

export const sfx = {
  get muted() { return muted; },
  setMuted(m) { muted = m; try { localStorage.setItem('muted', m ? '1' : '0'); } catch { } if (master) master.gain.setTargetAtTime(m ? 0 : 0.55, ctx.currentTime, 0.02); listeners.forEach(f => f(m)); },
  onMute(f) { listeners.add(f); },
  unlocked: () => ok(),
  running: () => !!ctx && ctx.state === 'running',
  whenRunning(fn, ms = 1500) { if (this.running()) return fn(); const t0 = performance.now(); const iv = setInterval(() => { if (this.running()) { clearInterval(iv); fn(); } else if (performance.now() - t0 > ms) clearInterval(iv); }, 40); },
  // UI
  hover() { if (!ok()) return; const n = performance.now(); if (n - lastHover < 45) return; lastHover = n; tone({ f: 2200, type: 'sine', dur: 0.04, vol: 0.05, wet: false }); },
  hoverPitch(i) { if (!ok()) return; tone({ f: N(12 + [0, 2, 4, 7, 9, 12, 14][i % 7]), dur: 0.12, vol: 0.07 }); },
  click() { if (!ok()) return; tone({ f: 520, f2: 880, type: 'triangle', dur: 0.07, vol: 0.18, wet: false }); },
  open() { if (!ok()) return; tone({ f: 660, f2: 1320, type: 'triangle', dur: 0.12, vol: 0.16 }); bell(N(19), 0.05, 0.08, 0.4); },
  toggle(on) { if (!ok()) return; tone({ f: on ? 700 : 900, f2: on ? 1100 : 600, type: 'square', dur: 0.06, vol: 0.06, wet: false }); },
  // intro + socials
  whoosh() { if (!ok()) return; noise({ dur: 0.7, vol: 0.22, from: 300, to: 5000, q: 0.8 }); },
  hello() { if (!ok()) return; [0, 4, 7, 12].forEach((s, i) => bell(N(s + 12), 0.12 * i, 0.12, 0.8)); },
  drop(i) { if (!ok()) return; tone({ f: N(19 + [0, 2, 4, 7, 9, 12, 14][i % 7]), f2: N(7 + i), type: 'sine', dur: 0.18, vol: 0.09 }); },
  // game
  grab() { if (!ok()) return; tone({ f: 300, f2: 520, type: 'triangle', dur: 0.1, vol: 0.14 }); },
  release() { if (!ok()) return; tone({ f: 420, f2: 260, type: 'triangle', dur: 0.1, vol: 0.12 }); },
  drag() { if (!ok()) return; noise({ dur: 0.08, vol: 0.03, from: 2500, to: 4000, q: 4 }); },
  stage(i) { if (!ok()) return; noise({ dur: 0.35, vol: 0.12, from: 600, to: 6000 }); const sc = [0, 2, 4, 5, 7, 9, 11, 12]; bell(N(12 + sc[i]), 0.06, 0.16); bell(N(19 + sc[i]), 0.16, 0.1); },
  shipped() { if (!ok()) return; noise({ dur: 0.9, vol: 0.16, from: 200, to: 3000, q: 0.6 }); [0, 4, 7, 11, 14].forEach((s, i) => bell(N(s + 12), 0.1 * i, 0.13)); },
  // robot voice (little chirps)
  robotHappy() { if (!ok()) return; [0, 4, 7, 12, 16].forEach((s, i) => tone({ f: N(s + 19), type: 'square', dur: 0.07, vol: 0.05, t: i * 0.06, wet: false })); bell(N(31), 0.3, 0.08); },
  robotSad() { if (!ok()) return; tone({ f: 520, f2: 300, type: 'sawtooth', dur: 0.35, vol: 0.05 }); tone({ f: 420, f2: 200, type: 'sawtooth', dur: 0.5, vol: 0.05, t: 0.32 }); },
  robotThink() { if (!ok()) return; tone({ f: 600, f2: 760, type: 'square', dur: 0.08, vol: 0.04, wet: false }); tone({ f: 760, f2: 1100, type: 'square', dur: 0.12, vol: 0.04, t: 0.1, wet: false }); },
  // answers
  correct() { if (!ok()) return; bell(N(16), 0, 0.15); bell(N(23), 0.08, 0.14); bell(N(28), 0.16, 0.12); },
  wrong() { if (!ok()) return; tone({ f: 190, f2: 150, type: 'square', dur: 0.22, vol: 0.07 }); tone({ f: 140, f2: 110, type: 'square', dur: 0.28, vol: 0.06, t: 0.12 }); },
  snap() { if (!ok()) return; tone({ f: 900, f2: 1800, type: 'sine', dur: 0.08, vol: 0.12 }); noise({ dur: 0.12, vol: 0.06, from: 3000, to: 8000, q: 2 }); },
  zap() { if (!ok()) return; tone({ f: 300, f2: 1400, type: 'sawtooth', dur: 0.18, vol: 0.05 }); bell(N(24), 0.12, 0.1, 0.5); },
  pick() { if (!ok()) return; tone({ f: 700, f2: 950, type: 'triangle', dur: 0.06, vol: 0.12, wet: false }); },
  swipe() { if (!ok()) return; noise({ dur: 0.25, vol: 0.1, from: 1500, to: 400, q: 1 }); },
  combo(n) { if (!ok()) return; [0, 7, 12].forEach((s, i) => tone({ f: N(s + 12 + n), type: 'triangle', dur: 0.1, vol: 0.08, t: i * 0.05 })); },
  // map fly-through: air bed + whoosh-bys at each station + soft landing thump (noise + low sine only: no whistle, no metallic ring)
  flyBed(dur) { if (!ok()) return () => {}; const now = ctx.currentTime, len = Math.ceil(ctx.sampleRate * 2), b = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let last = 0; for (let i = 0; i < len; i++) { last = last * 0.97 + (Math.random() * 2 - 1) * 0.03; d[i] = last * 6; } }
    const s = ctx.createBufferSource(); s.buffer = b; s.loop = true; const fl = ctx.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = 700; fl.Q.value = 0.5;
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, now); g.gain.exponentialRampToValueAtTime(0.07, now + 0.6); g.gain.setValueAtTime(0.07, now + Math.max(0.7, dur - 0.9)); g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    s.connect(fl).connect(g).connect(out(false)); s.start(now); s.stop(now + dur + 0.1);
    return () => { try { const t = ctx.currentTime; g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0.0001, t, 0.08); s.stop(t + 0.4); } catch { } }; },
  flyDescend(dur = 1) { if (!ok()) return; noise({ dur, vol: 0.16, from: 2400, to: 380, q: 0.7, type: 'lowpass' }); },
  flyPass(i = 0) { if (!ok()) return; noise({ dur: 0.55, vol: 0.13, from: 350 + (i % 3) * 60, to: 2600, q: 0.9 }); noise({ t: 0.22, dur: 0.4, vol: 0.06, from: 1800, to: 500, q: 0.9 }); },
  flyStop() { if (!ok()) return; tone({ f: 120, f2: 72, type: 'sine', dur: 0.22, vol: 0.13, attack: 0.008, wet: false }); noise({ dur: 0.12, vol: 0.04, from: 900, to: 300, q: 1.2, type: 'lowpass' }); },
  flyRise(dur = 1.5) { if (!ok()) return; noise({ dur, vol: 0.17, from: 260, to: 3200, q: 0.6, type: 'lowpass' }); },
  flyLand() { if (!ok()) return; tone({ f: 95, f2: 55, type: 'sine', dur: 0.45, vol: 0.16, attack: 0.01 }); noise({ dur: 0.5, vol: 0.06, from: 1200, to: 200, q: 0.6, type: 'lowpass' }); },
  // play a pre-made sound file through the same master (so the site's mute button applies); returns a stop function
  file(url, vol = 1) { if (!ok()) return () => {}; let src = null, stopped = false;
    (bufs[url] ||= fetch(url).then(r => r.arrayBuffer()).then(a => ctx.decodeAudioData(a))).then(b => { if (stopped) return; src = ctx.createBufferSource(); src.buffer = b; const g = ctx.createGain(); g.gain.value = vol; src.connect(g).connect(out(false)); src.start(); }).catch(() => {});
    return () => { stopped = true; try { src?.stop(); } catch { } }; },
  preload(url) { if (ctx) (bufs[url] ||= fetch(url).then(r => r.arrayBuffer()).then(a => ctx.decodeAudioData(a))).catch(() => {}); },
  infLand(i = 0) { if (!ok()) return; tone({ f: 150 - i * 6, f2: 85, type: 'sine', dur: 0.16, vol: 0.12, attack: 0.004, wet: false }); noise({ dur: 0.09, vol: 0.05, from: 1400, to: 400, q: 0.9, type: 'lowpass' }); },
  infLock() { if (!ok()) return; tone({ f: 110, f2: 55, type: 'sine', dur: 0.5, vol: 0.17, attack: 0.006 }); noise({ dur: 0.45, vol: 0.07, from: 2200, to: 250, q: 0.6, type: 'lowpass' }); },
  levelDone(stars) { if (!ok()) return; const seq = stars === 3 ? [0, 4, 7, 12, 16, 19, 24] : stars === 2 ? [0, 4, 7, 12] : [0, 3, 7]; seq.forEach((s, i) => bell(N(s + 12), 0.11 * i, 0.13, 1.1)); },
};
