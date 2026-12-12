import { store, tr, fmt, sfx } from './common.js';
import { stats } from './db.js';
import LIFE from '../content/lifecycle.json';


export function mount(sig) {
stats.visit();

/* ---------- intro: tap "Enter" (unlocks sound) → waving character → socials drop in ---------- */
const intro = document.getElementById('intro'), soc = document.getElementById('soc');
const pills = [...soc.querySelectorAll('.sp')];
function revealSocials(withSound) {
  soc.classList.add('in');
  if (withSound) pills.forEach((p, i) => setTimeout(() => sfx.drop(i), 150 + i * 80));
}
pills.forEach((p, i) => {
  p.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') sfx.hoverPitch(i); });
  p.addEventListener('click', () => sfx.open());
});
if (!matchMedia('(prefers-reduced-motion: reduce)').matches && !new URLSearchParams(location.search).has('nointro')) {
  const v = document.getElementById('introImg');   // transparent animated WebP: no box behind the character, plays once
  intro.hidden = false;
  let ended = false;
  const end = () => { if (ended) return; ended = true; intro.classList.add('done'); store.set('introSeen', true); setTimeout(() => { intro.remove(); revealSocials(true); }, 350); };
  const go = () => {
    v.onload = () => {
      intro.classList.add('playing'); setTimeout(() => document.getElementById('luck')?.classList.add('in'), 380);
      sfx.whenRunning(() => { sfx.whoosh(); setTimeout(() => sfx.hello(), 250); }, 900);
      setTimeout(end, 2600);
    };
    v.onerror = end; setTimeout(end, 6000);
    v.src = `/media/intro.webp?${Date.now()}`;      // fresh URL so the animation restarts every visit
  };
  document.getElementById('skip').addEventListener('click', end);
  go(); // sound joins in if the browser already allows it (it does after the visitor's first click on the site)
} else { intro.remove(); requestAnimationFrame(() => revealSocials(false)); }

/* ---------- lifecycle drag game ---------- */
// Dense centre-line of the lifecycle ribbon, in the lifecycle image's own pixels (generated with the image).
const NAMES = ['PLAN', 'CODE', 'BUILD', 'TEST', 'RELEASE', 'DEPLOY', 'OPERATE', 'MONITOR'];
const MSG = [
  { en: 'Plan — the idea is on paper', ar: 'Plan — الفكرة على الورق' },
  { en: 'Code — it becomes real code', ar: 'Code — بقت كود حقيقي' },
  { en: 'Build — assembling the app', ar: 'Build — التطبيق بيتجمّع' },
  { en: 'Test — every part checked ✓', ar: 'Test — كل جزء اتفحص ✓' },
  { en: 'Release — packaged as v1.0', ar: 'Release — اتغلّف كـ v1.0' },
  { en: 'Deploy — launched to production', ar: 'Deploy — طلع على الـ production' },
  { en: 'Operate — running for users', ar: 'Operate — شغال للمستخدمين' },
  { en: 'Monitor — watching it live', ar: 'Monitor — بنراقبه لايف' },
];
const OK = ['', '', '', '12/12 passed', 'v1.0', 'live', '99.9% up', 'all green'];
const IW = LIFE.w, IH = LIFE.h, pts = LIFE.pts, N = pts.length;
const START = Math.round(LIFE.stages[1] * 0.78);                 // start on the "Plan" label, clear of the crossing
const stageOf = j => { let s = 0; for (let i = 0; i < 8; i++) if (j >= LIFE.stages[i]) s = i; return s; };
const pathD = (a, b) => { let d = ''; for (let j = a; j <= b; j++) { const p = pts[j % N]; d += (j === a ? 'M' : 'L') + p[0].toFixed(1) + ',' + p[1].toFixed(1); } return d; };

const board = document.getElementById('board'), prod = document.getElementById('prod'), img = prod.querySelector('img');
const arrow = document.getElementById('arrow'), burst = document.getElementById('burst'), toast = document.getElementById('toast');
const glow = document.getElementById('trailGlow'), dots = document.getElementById('trailDots');
const stepsEl = [...document.querySelectorAll('#steps i')], stageTxt = document.getElementById('stageTxt'), okPill = document.getElementById('okPill');
[...Array(8).keys()].forEach(i => { const im = new Image(); im.src = `/img/p${i}.webp`; });

let lastDragSnd = 0, k = START, maxK = START, stage = 0, loops = 0, dragging = false, lastSpark = 0, idleT;
const pct = p => [p[0] / IW * 100, p[1] / IH * 100];
function place() {
  const [x, y] = pct(pts[k % N]);
  prod.style.left = x + '%'; prod.style.top = y + '%';
  burst.style.left = x + '%'; burst.style.top = y + '%';
  const bw = board.clientWidth; arrow.style.left = `calc(${x}% + ${bw * 0.035}px)`; arrow.style.top = `calc(${y}% + ${bw * 0.02}px)`;
  const s = stageOf(k % N);
  if (s !== stage) setStage(s, true);
  const end = Math.min(maxK, START + N);
  glow.setAttribute('d', pathD(START, end)); dots.setAttribute('d', pathD(START, end));
  prod.setAttribute('aria-valuenow', stage + 1);
}
function setStage(s, fx) {
  const prev = stage; stage = s;
  stepsEl.forEach((el, i) => { el.className = i < s ? 'd' : i === s ? 'c' : ''; });
  stageTxt.textContent = `STAGE ${s + 1}/8 · ${NAMES[s]}`;
  const pl = document.getElementById('plab'); if (pl) pl.textContent = NAMES[s];
  okPill.textContent = OK[s]; okPill.classList.toggle('show', !!OK[s]);
  if (!fx) { img.src = `/img/p${s}.webp`; return; }
  img.classList.add('out');
  setTimeout(() => { img.src = `/img/p${s}.webp`; img.classList.remove('out'); img.classList.remove('in'); void img.offsetWidth; img.classList.add('in'); }, 160);
  burst.classList.remove('go'); void burst.offsetWidth; burst.classList.add('go');
  if (!(prev === 7 && s === 0)) sfx.stage(s);
  showToast(tr(MSG[s]));
  if (prev === 7 && s === 0) { loops++; stats.shipLoop(); sfx.shipped(); showToast(tr({ en: `Shipped! Loop ${loops + 1} → v1.${loops}`, ar: `اتشحن! اللفة ${loops + 1} ← v1.${loops}` })); }
}
let tt; function showToast(t) { toast.textContent = t; toast.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove('show'), 1800); }
function spark(x, y) {
  for (let i = 0; i < 3; i++) {
    const s = document.createElement('i'); s.className = 'spark';
    s.style.left = x + '%'; s.style.top = y + '%';
    s.style.setProperty('--dx', (Math.random() * 40 - 20) + 'px'); s.style.setProperty('--dy', (Math.random() * 40 - 10) + 'px');
    board.appendChild(s); setTimeout(() => s.remove(), 800);
  }
}
// nearest point, searched only a window ahead/behind so it never jumps across the crossing
function nearest(px, py) {
  let best = k, bd = Infinity;
  for (let d = -45; d <= 70; d++) {
    const j = k + d; if (j < START) continue;
    const p = pts[j % N]; const dd = (p[0] - px) ** 2 + (p[1] - py) ** 2;
    if (dd < bd) { bd = dd; best = j; }
  }
  return best;
}
function toImg(e) { const r = board.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * IW, (e.clientY - r.top) / r.height * IH]; }
prod.addEventListener('pointerdown', e => {
  dragging = true; sfx.grab(); prod.setPointerCapture(e.pointerId); prod.classList.add('drag'); arrow.style.opacity = 0; clearTimeout(idleT); e.preventDefault();
});
prod.addEventListener('pointermove', e => {
  if (!dragging) return;
  const [x, y] = toImg(e); const j = nearest(x, y);
  if (j !== k) {
    k = j; maxK = Math.max(maxK, k); place();
    const now = performance.now(); if (now - lastSpark > 60) { if (now - lastDragSnd > 130) { lastDragSnd = now; sfx.drag(); } lastSpark = now; const [sx, sy] = pct(pts[k % N]); spark(sx, sy); }
  }
});
const stop = () => { if (!dragging) return; dragging = false; sfx.release(); prod.classList.remove('drag'); idleT = setTimeout(() => arrow.style.opacity = 1, 5000); };
prod.addEventListener('pointerup', stop); prod.addEventListener('pointercancel', stop);
prod.addEventListener('keydown', e => {
  const step = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 6 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -6 : 0;
  if (!step) return; e.preventDefault(); k = Math.max(START, k + step); maxK = Math.max(maxK, k); place();
});
document.addEventListener('langchange', () => { stageTxt.textContent = `STAGE ${stage + 1}/8 · ${NAMES[stage]}`; }, { signal: sig });
setStage(0, false); place();

/* ---------- live numbers under the game ---------- */
(async () => {
  const line = document.getElementById('statsLine');
  const d = await stats.read(); if (!d) return;
  const g = d.global; const acc = g.answers ? Math.round(g.correct / g.answers * 100) : 0;
  const L = (en, ar) => `<span data-l="en">${en}</span><span data-l="ar">${ar}</span>`;
  line.innerHTML = `<span><b>${fmt(g.plays || 0)}</b> ${L('plays', 'لعبة')}</span><span><b>${fmt(g.answers || 0)}</b> ${L('answers', 'إجابة')}</span><span><b>${acc}%</b> ${L('correct', 'صح')}</span>`;
})();
}
