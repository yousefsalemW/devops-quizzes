import { store, tr, fmt, sfx } from './common.js';
import { stats } from './db.js';
import LIFE3 from '../content/lifecycle3d.json';
import LIFE2 from '../content/lifecycle.json';
import { mountJourney } from './journey.js';
// the lifecycle board comes in two looks: the rendered 3D infinity (default) and the original 2D art; the visitor's pick is remembered
let MODE = (() => { try { return localStorage.getItem('lcmode') === '2d' ? '2d' : '3d'; } catch { return '3d'; } })();
let LIFE = MODE === '3d' ? LIFE3 : LIFE2;


export function mount(sig) {
stats.visit();
mountJourney(sig);

/* ---------- intro: tap "Enter" (unlocks sound) → waving character → socials drop in ---------- */
const intro = document.getElementById('intro'), soc = document.getElementById('soc');
const pills = [...soc.querySelectorAll('.sp')];
/* the lifecycle infinity assembles itself (rendered 3D, transparent video), timed with the socials; each board style has its own render.
   rect = where the board image sits inside the render canvas (canvas px) */
const ASM = {
  '3d': { v: '/media/inf/inf_assemble.webm?v=1', snd: '/media/inf/inf_assemble', canvas: [1968, 832], rect: [223, 93, 1531, 587] },
  '2d': { v: '/media/inf/inf2d_assemble.webm?v=1', snd: '/media/inf/inf2d_assemble', canvas: [1960, 1056], rect: [280, 151, 1400, 754] },
};
let asmRun = null;
function assemble(again) {
  const board = document.getElementById('board'); if (!board || (board.dataset.asm && !again)) return; board.dataset.asm = 1;
  if (asmRun) asmRun();
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return void setTimeout(() => setLift(stage), 0);
  const lc = board.querySelector('.lc'), A = ASM[MODE];
  const v3 = document.createElement('video');
  if (A && v3.canPlayType('video/webm; codecs="vp09.00.10.08"') && !/^((?!chrome|android).)*safari/i.test(navigator.userAgent)) {
    Object.assign(v3, { muted: true, playsInline: true, preload: 'auto', src: A.v }); v3.className = 'asmv';
    const [CW, CH] = A.canvas, [OX, OY, RW, RH] = A.rect;
    Object.assign(v3.style, { left: -OX / RW * 100 + '%', top: -OY / RH * 100 + '%', width: CW / RW * 100 + '%', height: CH / RH * 100 + '%' });
    board.appendChild(v3); board.classList.add('assembling');
    let done = false, stopSnd = () => {};
    const fin = () => { if (done) return; done = true; asmRun = null; board.classList.remove('assembling'); setTimeout(() => setLift(stage), 120); v3.classList.add('out'); setTimeout(() => v3.remove(), 400); };
    asmRun = () => { stopSnd(); done = true; board.classList.remove('assembling'); v3.remove(); asmRun = null; };
    v3.addEventListener('ended', fin); v3.addEventListener('error', fin);
    // sound designed on the render's own timing (piece landings + hub tones); started with the first video frame
    const sndUrl = A.snd + '.' + (new Audio().canPlayType('audio/ogg; codecs=vorbis') ? 'ogg' : 'mp3') + '?v=1'; sfx.preload(sndUrl);
    v3.addEventListener('playing', () => { stopSnd = sfx.file(sndUrl, 0.9); }, { once: true });
    v3.play().catch(fin); setTimeout(() => { if (!done && v3.currentTime === 0) fin(); }, 2500); setTimeout(fin, 6000);
    return;
  }
  setTimeout(() => setLift(stage), 500);
  lc.animate([{ opacity: 0, transform: 'translateY(14px) scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 700, easing: 'cubic-bezier(.2,.8,.2,1)' });
}
function revealSocials(withSound) {
  soc.classList.add('in'); setTimeout(() => soc.classList.add('ready'), 1700); assemble();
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
    // a fresh object URL restarts the animation every visit, while the bytes come from the HTTP cache
    fetch('/media/intro.webp?v=1').then(r => { if (!r.ok) throw 0; return r.blob(); })
      .then(b => { v.src = URL.createObjectURL(b); }).catch(() => { v.src = `/media/intro.webp?${Date.now()}`; });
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
let IW = LIFE.w, IH = LIFE.h, pts = LIFE.pts, N = pts.length;
let START = Math.round(LIFE.stages[1] * 0.78);                 // start on the "Plan" label, clear of the crossing
const stageOf = j => { let s = 0; for (let i = 0; i < 8; i++) if (j >= LIFE.stages[i]) s = i; return s; };
const pathD = (a, b) => { let d = ''; for (let j = a; j <= b; j++) { const p = pts[j % N]; d += (j === a ? 'M' : 'L') + p[0].toFixed(1) + ',' + p[1].toFixed(1); } return d; };

const board = document.getElementById('board'), prod = document.getElementById('prod'), img = prod.querySelector('img');
const arrow = document.getElementById('arrow'), burst = document.getElementById('burst'), toast = document.getElementById('toast');
const glow = document.getElementById('trailGlow'), dots = document.getElementById('trailDots');
const stepsEl = [...document.querySelectorAll('#steps i')], stageTxt = document.getElementById('stageTxt'), okPill = document.getElementById('okPill');
[...Array(8).keys()].forEach(i => { const im = new Image(); im.src = `/img/p${i}.webp?v=2`; });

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
// the active stage's piece lifts off the board: a pre-rendered still per stage, cross-faded over the base board
const lifts = [...Array(8).keys()].map(i => `/media/inf/inf_lift_${i}.webp?v=1`);
// stage 1 is needed right after the assembly; the other stills load once the page is quiet
new Image().src = lifts[0];
setTimeout(() => (window.requestIdleCallback || setTimeout)(() => lifts.slice(1).forEach(u => { new Image().src = u; })), 3500);
let liftOn = -1, liftTok = 0;
const liftEls = [0, 1].map(() => { const im = document.createElement('img'); im.className = 'lift'; im.alt = ''; im.draggable = false; return im; });
function setLift(s) {
  if (MODE !== '3d') { liftEls.forEach(e => e.classList.remove('on')); board.classList.remove('lifted'); liftOn = -1; return; }
  if (s === liftOn || board.classList.contains('assembling') || !board.dataset.asm) return; liftOn = s;
  if (!liftEls[0].isConnected) board.querySelector('.lc').after(...liftEls);
  const tok = ++liftTok, front = liftEls.find(e => e.classList.contains('on')), back = liftEls.find(e => e !== front);
  back.src = lifts[s];
  const go = () => { if (tok !== liftTok) return; if (front) front.after(back); back.classList.add('on'); board.classList.add('lifted'); if (front) setTimeout(() => { if (tok === liftTok) front.classList.remove('on'); }, 230); };
  back.decode ? back.decode().then(go, go) : go();
}
function setMode(m, user) {
  if (m === MODE && !user) return; const s0 = stage, j0 = k % N, a0 = LIFE.stages[s0], b0 = s0 < 7 ? LIFE.stages[s0 + 1] : N, f = (j0 - a0) / Math.max(1, b0 - a0);
  MODE = m; try { localStorage.setItem('lcmode', m); } catch { } LIFE = m === '3d' ? LIFE3 : LIFE2;
  IW = LIFE.w; IH = LIFE.h; pts = LIFE.pts; N = pts.length; START = Math.round(LIFE.stages[1] * 0.78);
  const a = LIFE.stages[s0], b = s0 < 7 ? LIFE.stages[s0 + 1] : N; k = Math.round(a + f * (b - a)); if (s0 === 0 && k < START) k = START; maxK = k;
  const lc = board.querySelector('.lc'); lc.src = m === '3d' ? '/media/inf/inf_board.webp?v=1' : '/img/lifecycle.webp?v=2'; lc.width = IW; lc.height = IH;
  board.style.aspectRatio = `${IW} / ${IH}`; board.classList.toggle('m3d', m === '3d');
  const fx = document.getElementById('fx'); fx.setAttribute('viewBox', `0 0 ${IW} ${IH}`); fx.querySelector('#trg')?.setAttribute('x2', IW);
  const sw = document.getElementById('lcMode'); if (sw) { sw.setAttribute('aria-checked', m === '3d'); sw.setAttribute('aria-label', m === '3d' ? '3D board' : '2D board'); }
  liftOn = -1; setLift(stage); place();
}
function setStage(s, fx) {
  const prev = stage; stage = s; setLift(s);
  stepsEl.forEach((el, i) => { el.className = i < s ? 'd' : i === s ? 'c' : ''; });
  stageTxt.textContent = `STAGE ${s + 1}/8 · ${NAMES[s]}`;
  const pl = document.getElementById('plab'); if (pl) pl.textContent = NAMES[s];
  if (s !== txStage) txShow(s);
  okPill.textContent = OK[s]; okPill.classList.toggle('show', !!OK[s]);
  if (!fx) { img.src = `/img/p${s}.webp?v=2`; return; }
  img.classList.add('out');
  setTimeout(() => { img.src = `/img/p${s}.webp?v=2`; img.classList.remove('out'); img.classList.remove('in'); void img.offsetWidth; img.classList.add('in'); }, 160);
  burst.classList.remove('go'); void burst.offsetWidth; burst.classList.add('go');
  if (!(prev === 7 && s === 0)) sfx.stage(s);
  showToast(tr(MSG[s]));
  if (prev === 7 && s === 0) { loops++; stats.shipLoop(); sfx.shipped(); showToast(tr({ en: `Shipped! Loop ${loops + 1} → v1.${loops}`, ar: `اتشحن! اللفة ${loops + 1} ← v1.${loops}` })); }
}

/* ---------- stage terminal: explains each stage like a real shell session ---------- */
const TERM = [
  { d: { en: 'Decide what to build and split it into small tasks.', ar: 'بنحدد هنبني إيه ونقسمه لمهام صغيرة.' }, eg: 'Jira, GitHub Issues, Trello',
    cmd: 'gh issue list --milestone v1.0', steps: ['#12  login page', '#13  reset password', '#14  profile settings'], list: true,
    ok: '3 tasks planned for v1.0', next: { en: 'CODE · write the code for the first task', ar: 'CODE · نكتب كود أول مهمة' } },
  { d: { en: 'Write the code and save every change in version control.', ar: 'بنكتب الكود ونحفظ كل تغيير في الـ version control.' }, eg: 'Git, GitHub, GitLab',
    cmd: 'git commit -m "add login page" && git push', steps: ['staging changes', 'commit a1b2c3d', 'push to origin/feature-login'],
    ok: 'code pushed, pull request opened', next: { en: 'BUILD · turn the code into something that runs', ar: 'BUILD · نحوّل الكود لحاجة تشتغل' } },
  { d: { en: 'Turn your source code into something that can run: a package, a binary, or a container image.', ar: 'بنحوّل الكود لحاجة تشتغل: package أو binary أو container image.' }, eg: 'Maven, Gradle, npm, Docker',
    cmd: 'make build', steps: ['compiling source', 'resolving dependencies', 'packaging'],
    ok: 'build succeeded → my-app:1.0', next: { en: 'TEST · check it works before anyone uses it', ar: 'TEST · نتأكد إنه شغال قبل ما حد يستخدمه' } },
  { d: { en: 'Run automated checks so bugs are caught before users see them.', ar: 'بنشغّل اختبارات أوتوماتيك عشان نمسك الـ bugs قبل المستخدم.' }, eg: 'JUnit, pytest, SonarQube',
    cmd: 'make test', steps: ['unit tests       42 passed', 'integration      8 passed', 'code quality     grade A'],
    ok: 'all checks passed', next: { en: 'RELEASE · give this version a number and store it', ar: 'RELEASE · نديله رقم إصدار ونخزّنه' } },
  { d: { en: 'Mark a tested version as ready and store it so it can be shipped any time.', ar: 'بنعلّم النسخة المتختبرة إنها جاهزة ونخزّنها عشان تتشحن في أي وقت.' }, eg: 'GitHub Releases, Nexus, Artifactory',
    cmd: 'git tag v1.0.0 && git push --tags', steps: ['changelog generated', 'artifact stored  my-app:1.0.0', 'release notes published'],
    ok: 'v1.0.0 is ready to ship', next: { en: 'DEPLOY · put it in front of real users', ar: 'DEPLOY · نوصّله للمستخدمين الحقيقيين' } },
  { d: { en: 'Roll the new version out to the servers users actually reach, with no downtime.', ar: 'بننزّل النسخة الجديدة على السيرفرات اللي المستخدمين بيوصلولها، من غير ما الخدمة تقف.' }, eg: 'Kubernetes, Argo CD, Ansible',
    cmd: 'make deploy ENV=production', steps: ['pulling my-app:1.0.0', 'rolling update   3/3 ready', 'health check     ok'],
    ok: 'live on production', next: { en: 'OPERATE · keep it running for everyone', ar: 'OPERATE · نخليه شغال للكل' } },
  { d: { en: 'Keep the system healthy: scale with traffic, apply changes, take backups.', ar: 'بنحافظ على السيستم: نكبّره مع الزحمة، نطبّق تغييرات، وناخد backups.' }, eg: 'Terraform, Ansible, Kubernetes',
    cmd: 'make scale REPLICAS=5', steps: ['traffic rising   scaling 3 → 5', 'config updated', 'nightly backup   done'],
    ok: 'running smoothly for all users', next: { en: 'MONITOR · watch how it behaves', ar: 'MONITOR · نراقب بيشتغل إزاي' } },
  { d: { en: 'Watch metrics and logs, get alerts, and feed what you learn back into planning.', ar: 'بنراقب الأرقام والـ logs، ونستقبل alerts، ونرجّع اللي اتعلمناه للتخطيط.' }, eg: 'Prometheus, Grafana, Datadog',
    cmd: 'make status', steps: ['uptime           99.9%', 'latency p95      42 ms', 'error rate       0.1%'],
    ok: 'healthy · feedback goes back to PLAN', next: { en: 'PLAN · the loop starts again', ar: 'PLAN · اللفة بتبدأ من تاني' } },
];
const txPre = document.getElementById('txPre'), txBtn = document.getElementById('txBtn');
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const PROMPT = 'yousef@devops:<u>~/my-app</u>$ ';
let txTok = 0, txStage = -1, txState = 'idle';
const leader = t => t + ' ' + '.'.repeat(Math.max(3, 26 - t.length)) + ' ';
function txHead(s) {
  const t = TERM[s];
  return `<span class="c"># stage ${s + 1}/8 · ${NAMES[s]}</span>\n<span class="c"># ${esc(tr(t.d))}</span>\n<span class="c"># e.g. ${esc(t.eg)}</span>\n\n`;
}
const wait = ms => new Promise(r => setTimeout(r, ms));
async function txShow(s) {
  const tok = ++txTok; txStage = s; txState = 'typing'; txBtn.hidden = true;
  const t = TERM[s], h = txHead(s);
  if (RM) { txPre.innerHTML = h + PROMPT + esc(t.cmd); }
  else {
    for (let i = 0; i <= t.cmd.length; i++) {
      if (tok !== txTok || sig.aborted) return;
      txPre.innerHTML = h + PROMPT + esc(t.cmd.slice(0, i)) + '<span class="cur"></span>';
      await wait(i === 0 ? 250 : 28);
    }
  }
  txPre.innerHTML = h + PROMPT + esc(t.cmd) + '<span class="cur"></span>';
  txState = 'ready'; txBtn.textContent = '▶  Run'; txBtn.classList.add('go'); txBtn.hidden = false;
}
async function txRun() {
  const tok = ++txTok, s = txStage, t = TERM[s]; txState = 'running'; txBtn.hidden = true; txBtn.classList.remove('go'); sfx.click?.();
  let out = txHead(s) + PROMPT + esc(t.cmd) + '\n';
  for (const st of t.steps) {
    if (t.list) { out += '  ' + esc(st) + '\n'; txPre.innerHTML = out; await wait(RM ? 0 : 260); continue; }
    txPre.innerHTML = out + '  ' + esc(leader(st)) + '<span class="cur"></span>';
    await wait(RM ? 0 : 520); if (tok !== txTok || sig.aborted) return;
    out += '  ' + esc(leader(st)) + '<g>done</g>\n'; txPre.innerHTML = out;
  }
  if (tok !== txTok || sig.aborted) return;
  out += `\n<g>✓ ${esc(t.ok)}</g>\n\n<span class="c"># next: ${esc(tr(t.next))}</span>`;
  txPre.innerHTML = out; txState = 'done'; txBtn.textContent = 'next stage ▸'; txBtn.hidden = false;
}
function txNext() {
  const s = stage, cur = k % N, base = k - cur;
  let target = s < 7 ? base + LIFE.stages[s + 1] + 8 : base + N + START;
  if (target <= k) target += N;
  k = target; maxK = Math.max(maxK, k); place();
}
txBtn.addEventListener('click', () => { if (txState === 'ready') txRun(); else if (txState === 'done') txNext(); });
document.addEventListener('keydown', e => {
  if (e.key !== 'Enter' || txBtn.hidden || e.target.closest?.('input,textarea,button,a')) return;
  const r = document.getElementById('tx').getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
  e.preventDefault(); txBtn.click();
}, { signal: sig });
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
document.addEventListener('langchange', () => { stageTxt.textContent = `STAGE ${stage + 1}/8 · ${NAMES[stage]}`; txStage = -1; txShow(stage); }, { signal: sig });
setStage(0, false); setMode(MODE, true);
document.getElementById('lcMode')?.addEventListener('click', () => { const m = MODE === '3d' ? '2d' : '3d'; sfx.toggle?.(m === '3d'); setMode(m); if (board.dataset.asm) assemble(true); });

/* ---------- live numbers under the game ---------- */
(async () => {
  const line = document.getElementById('statsLine');
  const d = await stats.read(); if (!d) return;
  const g = d.global; const acc = g.answers ? Math.round(g.correct / g.answers * 100) : 0;
  const L = (en, ar) => `<span data-l="en">${en}</span><span data-l="ar">${ar}</span>`;
  line.innerHTML = `<span><b>${fmt(g.plays || 0)}</b> ${L('plays', 'لعبة')}</span><span><b>${fmt(g.answers || 0)}</b> ${L('answers', 'إجابة')}</span><span><b>${acc}%</b> ${L('correct', 'صح')}</span>`;
})();
}
