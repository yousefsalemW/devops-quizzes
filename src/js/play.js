import { tr, lang, progress, store, sfx } from './common.js';
import { stats } from './db.js';
import { byId, SITE } from '../content/index.mjs';
import MAPS from '../content/maps.json';
import CITYMK from '../content/city.json';


export function mount(sig) {
stats.visit();
const app = document.getElementById('app');
const qs = new URLSearchParams(location.search);
const video = byId[qs.get('v')] || Object.values(byId)[0];
const T = {
  back: { en: 'Back to the video page', ar: 'ارجع لصفحة الفيديو' },
  levels: { en: 'Levels', ar: 'المستويات' },
  pick: { en: 'Every level is open — start anywhere.', ar: 'كل المستويات مفتوحة — ابدأ من أي حتة.' },
  q: { en: 'Question', ar: 'سؤال' },
  next: { en: 'Next', ar: 'اللي بعده' }, backQ: { en: 'Back', ar: 'رجوع' }, skip: { en: 'Skip', ar: 'تخطّي' },
  skipped: { en: 'Skipped — here’s the answer.', ar: 'اتخطّيته — دي الإجابة.' }, wasRight: { en: 'You got this one right.', ar: 'جاوبت دي صح.' }, wasWrong: { en: 'Here’s the right answer.', ar: 'دي الإجابة الصح.' },
  shown: { en: 'No problem — here’s the right order.', ar: 'ولا يهمك — ده الترتيب الصح.' },
  dunno: { en: 'I don’t know — show me', ar: 'مش عارف — وريني' }, check: { en: 'Check', ar: 'اتأكد' }, finish: { en: 'See result', ar: 'شوف النتيجة' },
  right: { en: ['Nice one!', 'Exactly.', 'Spot on!', 'You got it.'], ar: ['حلو جدًا!', 'بالظبط.', 'مظبوط!', 'جبتها.'] },
  wrong: { en: ['Not quite.', 'Almost!', 'Close one.'], ar: ['مش بالظبط.', 'قربت!', 'كانت قريبة.'] },
  review: { en: 'Review this part', ar: 'راجع الجزء ده' },
  hello: { en: 'Ready? Let’s go!', ar: 'جاهز؟ يلا بينا!' },
  think: { en: 'Take your time…', ar: 'خد وقتك…' },
  tf: { en: 'True or false? Swipe the card →', ar: 'صح ولا غلط؟ اسحب الكارت' },
  true: { en: 'True', ar: 'صح' }, false: { en: 'False', ar: 'غلط' },
  types: { choice: { en: 'choose', ar: 'اختار' }, tf: { en: 'true / false', ar: 'صح ولا غلط' }, connect: { en: 'connect', ar: 'وصّل' }, sort: { en: 'sort', ar: 'صنّف' }, order: { en: 'order', ar: 'رتّب' }, fill: { en: 'fill the gap', ar: 'كمّل' } },
  hint: { connect: { en: 'Drag from a dot on the left to its match — or tap one, then the other.', ar: 'اسحب من النقطة اللي على الشمال لحد اللي يناسبها — أو دوس على واحدة وبعدين التانية.' },
    sort: { en: 'Drag each card into the right box — or tap a card, then a box.', ar: 'اسحب كل كارت للصندوق الصح — أو دوس على الكارت وبعدين الصندوق.' },
    order: { en: 'Drag to reorder, then check.', ar: 'اسحب ورتّب، وبعدين اتأكد.' },
    fill: { en: 'Drag the right word into the gap — or tap it.', ar: 'اسحب الكلمة الصح للفراغ — أو دوس عليها.' } },
  done: { en: 'Level complete', ar: 'المستوى خلص' }, again: { en: 'Play again', ar: 'العب تاني' }, nextLv: { en: 'Next level', ar: 'المستوى اللي بعده' },
  share: { en: 'Share certificate', ar: 'شارك الشهادة' }, cert: { en: 'Your certificate', ar: 'شهادتك' },
  yourName: { en: 'Your name on the certificate (optional)', ar: 'اسمك على الشهادة (اختياري)' }, namePh: { en: 'e.g. Ahmed Hassan', ar: 'مثلًا: أحمد حسن' }, save: { en: 'Download', ar: 'تحميل' }, all: { en: 'All levels', ar: 'كل المستويات' },
  time: { en: 'time', ar: 'الوقت' }, score: { en: 'correct', ar: 'صح' },
};
const t = k => tr(T[k]);
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const el = (h) => { const d = document.createElement('div'); d.innerHTML = h.trim(); return d.firstElementChild; };
const B = o => `<span data-l="en">${o.en}</span><span data-l="ar">${o.ar}</span>`; // both languages, CSS picks
const ts = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const ytAt = s => video.youtube.includes('@') ? video.youtube : `${video.youtube}${video.youtube.includes('?') ? '&' : '?'}t=${s}`;

/* ---------------- level map: a 3D board game map, every level open ---------------- */
/* ---------------- city map (rendered 3D district + fly-through intro), per video ---------------- */
const CITY = { whydevops: { dir: '/media/city/', mk: CITYMK.whydevops }, mindset: { dir: '/media/city/mindset/', mk: CITYMK.mindset }, winwin: { dir: '/media/city/winwin/', mk: CITYMK.winwin }, cka: { dir: '/media/city/cka/', mk: CITYMK.cka } };
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
let cityPlayed = false;
const pad2 = n => String(n).padStart(2, '0');
function renderCity(C) {
  const mob = innerWidth < 900; // phones/tablets: just the still + labels, no fly-through
  document.title = `${tr(video.nav)} quiz — ${SITE.name}`;
  const doneN = video.levels.filter(l => progress.get(l.id)).length;
  const next = video.levels.findIndex(l => !progress.get(l.id));
  const [W, H] = C.mk.size, pc = (v, d) => (v / d * 100).toFixed(3) + '%';
  app.innerHTML = `
   <div class="ptop"><a class="back" href="${video.path}">← ${B(T.back)}</a></div>
   <div class="maphead"><div><div class="tag">${B(video.tag)}</div><h1 class="vh1">${B(video.title)}</h1></div>
    <div class="mapmeta"><b class="mono">${doneN}/${video.levels.length}</b><span>${B(T.pick)}</span></div></div>
   <div class="cityscroll${mob ? ' mob' : ''}" id="cscroll"><div class="city${mob ? ' mob' : ''}" id="city">
    <img class="cstill" id="cstill" alt="" draggable="false">
    <div class="clabels" id="clabels">${video.levels.map((l, i) => { const m = C.mk.markers[i + 1]; if (!m) return '';
      const p = progress.get(l.id), st = p ? p.stars : 0;
      // ring = ellipse fitted to the sign's white rim in the render (cx, cy, axis a, axis b, angle), grown to sit just outside the metal edge
      const g = m.ring || [m.disc[0], m.disc[1], 50, 50, 0], k = 1.3, big = Math.max(g[2], g[3]) * k;
      return `<a class="cpin${p ? ' done' : ''}${i === next ? ' next' : ''}" href="?v=${video.id}&l=${l.id}" data-i="${i}" style="--x:${pc(g[0], W)};--y:${pc(g[1], H)};--r:${pc(big / 2.3, W)}" aria-label="Level ${i + 1}: ${l.title.en}">
        <span class="ring" style="width:${(g[2] * k / big * 100).toFixed(2)}%;height:${(g[3] * k / big * 100).toFixed(2)}%;transform:translate(-50%,-50%) rotate(${g[4]}deg)"></span>${p ? '<span class="tick">✓</span>' : ''}${i === next ? `<span class="now mono">${B({ en: 'NOW', ar: 'دلوقتي' })}</span>` : ''}</a>
       <a class="cplate${p ? ' done' : ''}${i === next ? ' next' : ''}" href="?v=${video.id}&l=${l.id}" data-i="${i}" tabindex="-1" style="--x:${pc(m.plate[0], W)};--y:${pc(m.plate[1], H)}">
        <span class="clv mono">${B({ en: 'LEVEL ' + pad2(i + 1), ar: 'المستوى ' + (i + 1) })}</span><span class="cnm">${B(l.title)}</span>${st ? `<span class="st">${'<b>★</b>'.repeat(st)}${'★'.repeat(3 - st)}</span>` : ''}</a>`; }).join('')}</div>
    <div class="ccard" id="ccard" hidden></div>
    <div class="cintro" id="cintro"><video id="cvid" muted playsinline preload="auto"></video><button class="btn ghost cskip" id="cskip">${B({ en: 'Skip', ar: 'تخطّي' })} <span class="arr">→</span></button></div>
   </div></div>`;
  const city = document.getElementById('city'), still = document.getElementById('cstill'), intro = document.getElementById('cintro'), vid = document.getElementById('cvid');
  const th = () => document.documentElement.dataset.theme === 'dark' ? '' : '_light';
  const setStill = () => { still.src = `${C.dir}district_final_2k${th()}.webp`; };
  setStill(); document.addEventListener('themechange', setStill, { signal: sig });
  let ended = false;
  const end = () => { if (ended) return; ended = true; cityPlayed = true; city.classList.add('shown'); vid.pause(); setTimeout(() => intro.remove(), 700); };
  if (reduceMotion || cityPlayed || mob) { intro.remove(); ended = true; city.classList.add('shown', 'instant'); }
  else {
    const small = city.clientWidth * (devicePixelRatio || 1) < 1400 || (navigator.connection && /2g|slow/.test(navigator.connection.effectiveType || ''));
    vid.poster = `${C.dir}poster${th()}.webp`;
    vid.innerHTML = small ? `<source src="${C.dir}flythrough_720p${th()}.mp4" type="video/mp4">`
      : `<source src="${C.dir}flythrough_1080p${th()}.mp4" type="video/mp4">`;
    // sound synced to the camera: air bed, descent, a whoosh into each station + soft stop, rise, landing
    const bt = C.mk.beats; let stopBed = () => {}, prev = -1, raf = 0;
    if (bt) {
      const ev = [[bt.descent[0], () => sfx.flyDescend(bt.descent[1] - bt.descent[0])]];
      bt.levels.forEach(([a], i) => { ev.push([Math.max(0, a - 0.3), () => sfx.flyPass(i)], [a, () => sfx.flyStop()]); });
      ev.push([bt.rise[0], () => sfx.flyRise(bt.rise[1] - bt.rise[0])], [bt.rise[1] - 0.05, () => sfx.flyLand()]);
      const tick = () => { const t = vid.currentTime; if (t < prev) prev = t - 0.001; ev.forEach(([at, fn]) => { if (at > prev && at <= t) fn(); }); prev = t; if (!ended) raf = requestAnimationFrame(tick); };
      vid.addEventListener('playing', () => { if (prev < 0) { prev = 0; stopBed = sfx.flyBed(vid.duration || bt.rise[1]); ev.filter(e => e[0] <= 0.02).forEach(e => e[1]()); raf = requestAnimationFrame(tick); } }, { once: true });
    }
    const endSnd = () => { cancelAnimationFrame(raf); stopBed(); };
    vid.addEventListener('ended', endSnd); document.getElementById('cskip').addEventListener('click', endSnd); sig.addEventListener?.('abort', endSnd);
    vid.addEventListener('ended', end); vid.addEventListener('error', end, true);
    document.getElementById('cskip').onclick = end;
    vid.play().catch(end);
    setTimeout(() => { if (!ended && vid.currentTime === 0) end(); }, 6000); // video never started (blocked / offline)
  }
  // hover card: chapter frame + where it is in the video
  const card = document.getElementById('ccard'); let hideT;
  const show = i => { clearTimeout(hideT); const l = video.levels[i], m = C.mk.markers[i + 1], t0 = Math.min(...l.pool.map(q => q.t).filter(x => x != null)), ch = [...video.chapters].reverse().find(c => c.s <= t0) || video.chapters[i], at = isFinite(t0) ? t0 : (ch ? ch.s : 0); if (!l || !m) return;
    card.innerHTML = `${ch?.img ? `<img src="${ch.img}" alt="" loading="lazy">` : ''}<div class="cc"><div class="k mono">${B({ en: `STATION ${pad2(i + 1)}`, ar: `المحطة ${i + 1}` })}${` · ${B({ en: 'VIDEO', ar: 'الفيديو' })} ${ts(at)}`}</div>
      <h4>${B(l.title)}</h4><div class="row"><a class="btn" href="?v=${video.id}&l=${l.id}">${B({ en: 'Start', ar: 'ابدأ' })} <span class="arr">→</span></a>${video.youtube ? `<button class="btn ghost" id="ccw">▶ ${B({ en: 'Watch', ar: 'اتفرّج' })}</button>` : ''}</div></div>`;
    // dock the card in an empty corner of the map so it never covers another level
    card.hidden = false; card.classList.remove('flipx', 'flipy');
    const cr = city.getBoundingClientRect(), cw = card.offsetWidth, chh = card.offsetHeight, pad = Math.max(12, cr.width * .02);
    const marks = [...city.querySelectorAll('.cpin,.cplate')].map(e => e.getBoundingClientRect()).map(r => [r.left - cr.left - 8, r.top - cr.top - 8, r.right - cr.left + 8, r.bottom - cr.top + 8]);
    const left = m.plate[0] / W < .5, spots = [[!left, true], [left, true], [!left, false], [left, false]].map(([r, t]) => [r ? cr.width - pad - cw : pad, t ? pad : cr.height - pad - chh]);
    const free = ([x0, y0]) => !marks.some(([a, b, c, d]) => x0 < c && x0 + cw > a && y0 < d && y0 + chh > b);
    const [cx, cy] = spots.find(free) || spots[0];
    card.style.left = cx + 'px'; card.style.top = cy + 'px';
    // focus: the hovered level stays bright, the rest step back a little
    city.classList.add('focus'); city.querySelectorAll('.cpin,.cplate').forEach(e => e.classList.toggle('on', +e.dataset.i === i));
    const w = document.getElementById('ccw'); if (w) w.onclick = e => { e.preventDefault(); watch(at); };
  };
  // the card is sticky: it stays while the pointer travels to it, switches only after resting ~300 ms on
  // another level, freezes while the pointer is on it, and closes on empty-map click, Esc or leaving the map
  let cur = -1, onCard = false, dwellT;
  const close = () => { clearTimeout(dwellT); card.hidden = true; cur = -1; city.classList.remove('focus'); };
  const open = i => { if (i === cur) return; cur = i; show(i); };
  city.querySelectorAll('.cpin,.cplate').forEach(n => {
    n.addEventListener('pointerenter', e => { if (e.pointerType !== 'mouse') return; clearTimeout(hideT); clearTimeout(dwellT); const i = +n.dataset.i;
      if (cur < 0) { sfx.hoverPitch(i); open(i); } else if (!onCard && i !== cur) dwellT = setTimeout(() => { sfx.hoverPitch(i); open(i); }, 300); });
    n.addEventListener('pointerleave', () => clearTimeout(dwellT));
    n.addEventListener('focus', () => open(+n.dataset.i)); });
  card.addEventListener('pointerenter', () => { onCard = true; clearTimeout(dwellT); clearTimeout(hideT); }); card.addEventListener('pointerleave', () => { onCard = false; });
  city.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') hideT = setTimeout(close, 700); });
  city.addEventListener('pointerenter', () => clearTimeout(hideT));
  city.addEventListener('click', e => { if (!e.target.closest('.ccard,.cpin,.cplate')) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !card.hidden) close(); });
  if (mob) { const sc = document.getElementById('cscroll'), tgt = city.querySelector('.cpin.next') || city.querySelector('.cpin');
    const go = () => { if (tgt) { const x = tgt.offsetLeft - sc.clientWidth / 2; sc.scrollLeft = document.dir === 'rtl' ? -(city.clientWidth - sc.clientWidth - x) : x; } else sc.scrollLeft = (city.clientWidth - sc.clientWidth) / 2; };
    still.complete ? go() : still.addEventListener('load', go, { once: true }); requestAnimationFrame(go); }
}

function renderMap() {
  const C = CITY[video.id]; if (C && C.mk) return renderCity(C);
  document.title = `${tr(video.nav)} quiz — ${SITE.name}`;
  const doneN = video.levels.filter(l => progress.get(l.id)).length;
  const next = video.levels.findIndex(l => !progress.get(l.id));
  app.innerHTML = `
   <div class="ptop"><a class="back" href="${video.path}">← ${B(T.back)}</a></div>
   <div class="maphead"><div><div class="tag">${B(video.tag)}</div><h1 class="vh1">${B(video.title)}</h1></div>
    <div class="mapmeta"><b class="mono">${doneN}/${video.levels.length}</b><span>${B(T.pick)}</span></div></div>
   <div class="map3d" id="map"><img class="mapimg" id="mapImg" alt="" draggable="false">
    ${video.levels.map((l, i) => { const p = progress.get(l.id); const st = p ? p.stars : 0;
      return `<a class="pin${p ? ' done' : ''}${i === next ? ' next' : ''}" href="?v=${video.id}&l=${l.id}" data-i="${i}" aria-label="Level ${i + 1}"><span class="coin">${i + 1}</span><span class="lab"><span class="nm">${B(l.title)}</span><span class="st">${'<b>★</b>'.repeat(st)}${'★'.repeat(3 - st)}</span></span></a>`; }).join('')}
    ${next >= 0 ? '<img class="nova" id="nova" src="/img/robot_hello.webp" alt="" width="312" height="482">' : ''}
   </div>`;
  layoutMap();
  app.querySelectorAll('.pin').forEach(n => n.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') sfx.hoverPitch(+n.dataset.i); }));
}
let lastO = '';
function layoutMap() {
  const map = document.getElementById('map'); if (!map) return;
  const o = map.clientWidth >= 720 ? 'l' : 'p', th = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
  const img = document.getElementById('mapImg'), src = `/img/map_${video.id}_${o}_${th}.webp`;
  if (img.getAttribute('src') !== src) img.src = src;
  map.className = 'map3d o-' + o;
  const M2 = MAPS[`${video.id}_${o}`] || { pts: [] }, pts = M2.pts; map.style.aspectRatio = `${M2.w} / ${M2.h}`;
  map.querySelectorAll('.pin').forEach((el, i) => { const p = pts[i]; if (!p) return; el.style.left = p[0] + '%'; el.style.top = p[1] + '%'; const up = o === 'l' && pts.length > 1 && p[1] < Math.max(...pts.map(q => q[1])) - 5; el.classList.toggle('up', up); });
  const nova = document.getElementById('nova'), ni = [...map.querySelectorAll('.pin')].findIndex(x => x.classList.contains('next'));
  if (nova && pts[ni]) { nova.style.left = `calc(${pts[ni][0]}% + ${o === 'l' ? 40 : 44}px)`; nova.style.top = `calc(${pts[ni][1]}% + ${o === 'l' ? 40 : -8}px)`; }
}
addEventListener('resize', () => layoutMap(), { signal: sig });
document.addEventListener('themechange', () => layoutMap(), { signal: sig });

/* ---------------- game ---------------- */
let G;
function startLevel(level) {
  const pool = level.pool.map((q, i) => ({ ...q, qid: `${level.id}-${i}` }));
  G = { level, rec: [], qs: shuffle(pool).slice(0, Math.min(level.ask, pool.length)), i: 0, correct: 0, mistakes: 0, combo: 0, xp: 0, t0: performance.now() };
  stats.levelStart(level.id);
  document.title = `${tr(level.title)} — ${tr(video.nav)} quiz`;
  app.innerHTML = `
   <div class="ptop"><a class="back" href="?v=${video.id}">← ${B(T.all)}</a><div class="pipe" id="pipe" aria-hidden="true">${G.qs.map((_, i) => `<span class="job" data-i="${i}"><i></i><b>Q${i + 1}</b></span>`).join('<em></em>')}</div><span class="combo" id="combo"></span><span class="xp" id="xp">0 XP</span></div>
   <div class="stage"><section class="qcard" id="card"></section>
    <aside class="bot idle" id="bot"><img id="botImg" src="/img/robot_hello.webp" alt="" width="312" height="482"><div class="say" id="say">${B(T.hello)}</div></aside></div>`;
  ask();
}
function bot(mood, text) {
  const b = document.getElementById('bot'), img = document.getElementById('botImg');
  img.src = `/img/robot_${mood}.webp`; b.className = 'bot ' + (mood === 'happy' ? 'happy' : mood === 'sad' ? 'sad' : 'idle');
  document.getElementById('say').innerHTML = text;
  if (mood === 'think') sfx.robotThink(); else if (mood === 'happy') setTimeout(() => sfx.robotHappy(), 260); else if (mood === 'sad') setTimeout(() => sfx.robotSad(), 260);
}
function hud() {
  // the progress bar is a CI pipeline: answered questions become ✓ / ✕ jobs, the current one spins
  document.querySelectorAll('#pipe .job').forEach((j, i) => { const r = G.rec[i]; j.className = 'job' + (r ? (r.ok ? ' ok' : ' no') : i === G.i ? ' run' : ''); });
  document.querySelectorAll('#pipe em').forEach((e, i) => e.classList.toggle('on', !!G.rec[i]));
  document.getElementById('xp').textContent = `${G.xp} XP`;
  const c = document.getElementById('combo'); c.textContent = G.combo > 1 ? `COMBO ×${G.combo}` : ''; c.classList.toggle('on', G.combo > 1);
}
function ask() {
  hud();
  const q = G.qs[G.i], rec = G.rec[G.i], card = document.getElementById('card');
  const noTitle = q.type === 'fill' || q.type === 'tf';
  const hint = !rec && T.hint[q.type] ? `<p style="color:var(--muted);font-size:15px;margin:${noTitle ? '10px' : '-10px'} 0 18px">${B(T.hint[q.type])}</p>` : '';
  const last = G.i + 1 >= G.qs.length;
  card.innerHTML = `<div class="qtype mono">${B(T.q)} ${G.i + 1}/${G.qs.length} · ${B(T.types[q.type])}</div>
    ${noTitle && !rec ? '' : `<h2 class="qtext">${B(q.q)}</h2>`}${hint}<div id="body"></div>
    <div class="fb" id="fb"><span class="msg" id="fbm"></span><a id="rev" target="_blank" rel="noopener"></a></div>
    <div class="qnav"><button class="btn ghost" id="back" ${G.i === 0 ? 'disabled' : ''}><span class="arr">←</span> ${B(T.backQ)}</button>
     <button class="btn${rec ? '' : ' ghost'}" id="next">${B(rec ? (last ? T.finish : T.next) : T.skip)} <span class="arr">→</span></button></div>`;
  document.getElementById('back').onclick = () => { if (G.i > 0) { G.i--; ask(); } };
  document.getElementById('next').onclick = () => {
    if (!G.rec[G.i]) { G.rec[G.i] = { ok: false, skipped: true }; stats.answer(q.qid, false); G.combo = 0; G.mistakes++; }
    G.i++; G.i < G.qs.length ? ask() : result();
  };
  const body = document.getElementById('body');
  if (rec) { solution(q, body); feedback(q, rec.ok, rec.skipped); bot('hello', B(rec.skipped ? T.skipped : rec.ok ? T.wasRight : T.wasWrong)); return; }
  bot('think', B(T.think));
  q._miss = 0; q._dunno = false;
  ({ choice, tf, connect, sort, order, fill })[q.type](q, body, ok => finishQ(q, ok), () => { q._miss++; sfx.wrong(); bot('sad', B({ en: pick(T.wrong.en), ar: pick(T.wrong.ar) })); });
}
function feedback(q, ok, skipped) {
  const fb = document.getElementById('fb'); fb.className = 'fb show ' + (ok ? 'fb-ok' : 'fb-no');
  const msg = skipped ? T.skipped : ok ? { en: pick(T.right.en), ar: pick(T.right.ar) } : { en: pick(T.wrong.en), ar: pick(T.wrong.ar) };
  document.getElementById('fbm').innerHTML = B(msg);
  const rev = document.getElementById('rev');
  if (!ok && q.t != null) { rev.href = ytAt(q.t); rev.innerHTML = `${B(T.review)} ▶ ${ts(q.t)}`; rev.onclick = e => { e.preventDefault(); watch(q.t); }; } else rev.remove();
  return msg;
}
function finishQ(q, ok) {
  ok = ok && q._miss === 0;
  G.rec[G.i] = { ok };
  stats.answer(q.qid, ok);
  if (ok) { G.correct++; G.combo++; G.xp += 100 + (G.combo > 1 ? 25 * (G.combo - 1) : 0); sfx.correct(); if (G.combo > 1) setTimeout(() => sfx.combo(G.combo), 380); } else { G.combo = 0; G.mistakes += Math.max(1, q._miss); sfx.wrong(); }
  const msg = q._dunno ? T.shown : feedback(q, ok);
  if (q._dunno) feedback(q, false, false), document.getElementById('fbm').innerHTML = B(T.shown);
  bot(ok ? 'happy' : 'sad', B(msg));
  const nx = document.getElementById('next'); nx.classList.remove('ghost'); nx.innerHTML = `${B(G.i + 1 >= G.qs.length ? T.finish : T.next)} <span class="arr">→</span>`;
  hud();
}
// read-only view of the right answer (used when you go Back to a question you already answered or skipped)
function solution(q, body) {
  const L2 = (o, i) => B({ en: o.en[i], ar: o.ar[i] });
  if (q.type === 'choice') body.innerHTML = `<div class="opts lock">${q.options.en.map((_, i) => `<div class="opt${i === q.answer ? ' right' : ''}"><span class="kl">${'ABCD'[i]}</span>${L2(q.options, i)}</div>`).join('')}</div>`;
  else if (q.type === 'tf') body.innerHTML = `<div class="swipe" style="height:auto;padding:10px 0"><div class="scard" style="background:${q.answer ? 'var(--ok-soft)' : 'var(--bad-soft)'}">${B(q.q)}<div class="mono" style="font-size:14px;margin-top:12px;color:${q.answer ? 'var(--ok)' : 'var(--bad)'}">${B(q.answer ? T.true : T.false)}</div></div></div>`;
  else if (q.type === 'connect') body.innerHTML = `<div class="conn sol">${q.left.en.map((_, i) => `<div class="node done">${L2(q.left, i)}</div><div class="node done">${L2(q.right, i)}</div>`).join('')}</div>`;
  else if (q.type === 'sort') body.innerHTML = `<div class="bins">${q.buckets.en.map((_, b) => `<div class="bin"><h5>${L2(q.buckets, b)}</h5><div class="in">${q.items.filter(it => it.b === b).map(it => `<div class="chipd ok">${B(it)}</div>`).join('')}</div></div>`).join('')}</div>`;
  else if (q.type === 'order') body.innerHTML = `<div class="olist">${q.items.en.map((_, i) => `<div class="oitem ok"><span class="mono" style="color:var(--orange)">${i + 1}</span>${L2(q.items, i)}</div>`).join('')}</div>`;
  else if (q.type === 'fill') { const w = { en: q.options.en[q.answer], ar: q.options.ar[q.answer] };
    body.innerHTML = `<div class="sentence">${B({ en: q.q.en.replace('___', `<span class="blank ok">${w.en}</span>`), ar: q.q.ar.replace('___', `<span class="blank ok">${w.ar}</span>`) })}</div>`; }
}

function watch(t) {
  const id = video.youtube.split('/').pop().split('?')[0]; sfx.open();
  const m = el(`<div class="vmodal" role="dialog" aria-modal="true"><div class="box"><button class="close">✕ ${B({ en: 'Close', ar: 'اقفل' })}</button><iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1&playsinline=1&start=${t}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen title="YouTube video"></iframe></div></div>`);
  const close = () => { m.remove(); removeEventListener('keydown', esc); }; const esc = e => { if (e.key === 'Escape') close(); };
  m.addEventListener('click', e => { if (e.target === m || e.target.closest('.close')) close(); }); addEventListener('keydown', esc);
  document.body.appendChild(m);
}
/* ---- choice ---- */
function choice(q, body, done) {
  const order = shuffle(q.options.en.map((_, i) => i));
  body.innerHTML = `<div class="opts">${order.map((i, n) => `<button class="opt" data-i="${i}"><span class="kl">${'ABCD'[n]}</span>${B({ en: q.options.en[i], ar: q.options.ar[i] })}</button>`).join('')}</div>`;
  const box = body.firstElementChild;
  box.querySelectorAll('.opt').forEach(b => b.onclick = e => {
    box.classList.add('lock'); const ok = +b.dataset.i === q.answer, r = b.getBoundingClientRect();
    b.style.setProperty('--cx', `${(e.clientX || r.left + r.width / 2) - r.left}px`); b.style.setProperty('--cy', `${(e.clientY || r.top + r.height / 2) - r.top}px`);
    b.classList.add(ok ? 'right' : 'wrong');
    if (ok) b.insertAdjacentHTML('beforeend', '<svg class="tick" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>');
    else { b.insertAdjacentHTML('beforeend', `<span class="nq mono">${B({ en: 'not quite', ar: 'مش دي' })}</span>`); box.querySelector(`[data-i="${q.answer}"]`).classList.add('reveal'); }
    const xp0 = G.xp; done(ok);
    if (ok && G.xp > xp0) { const f = document.createElement('span'); f.className = 'xpf mono'; f.textContent = `+${G.xp - xp0} XP`; b.appendChild(f); }
  });
}
/* ---- true / false swipe ---- */
function tf(q, body, done) {
  body.innerHTML = `<p style="color:var(--muted);font-size:15px;margin-bottom:6px">${B(T.tf)}</p><div class="swipe"><div class="scard" id="sc">${B(q.q)}</div></div>
   <div class="tfbtns"><button class="f">✕ ${B(T.false)}</button><button class="t">✓ ${B(T.true)}</button></div>`;
  const c = body.querySelector('#sc'); let x0 = null, dx = 0, used = false;
  const answer = v => { if (used) return; used = true; sfx.swipe(); const ok = v === q.answer; const dir = (v ? 1 : -1) * (document.dir === 'rtl' ? -1 : 1);
    c.style.transform = `translateX(${dir * 140}%) rotate(${dir * 18}deg)`; c.style.opacity = 0;
    setTimeout(() => { c.style.transition = 'none'; c.style.transform = ''; c.style.opacity = 1; c.style.background = ok ? 'var(--ok-soft)' : 'var(--bad-soft)'; c.style.borderColor = ok ? 'var(--ok)' : 'var(--bad)';
      c.insertAdjacentHTML('beforeend', `<div class="mono" style="font-size:14px;margin-top:12px;color:${q.answer ? 'var(--ok)' : 'var(--bad)'}">${B(q.answer ? T.true : T.false)}</div>`); }, 260);
    done(ok); };
  c.addEventListener('pointerdown', e => { if (used) return; x0 = e.clientX; c.setPointerCapture(e.pointerId); c.classList.add('drag'); });
  c.addEventListener('pointermove', e => { if (x0 === null) return; dx = e.clientX - x0; c.style.transform = `translateX(${dx}px) rotate(${dx / 18}deg)`;
    c.style.background = dx > 40 ? 'var(--ok-soft)' : dx < -40 ? 'var(--bad-soft)' : ''; });
  const up = () => { if (x0 === null) return; x0 = null; c.classList.remove('drag');
    if (Math.abs(dx) > 90) answer((dx > 0) !== (document.dir === 'rtl')); else { c.style.transform = ''; c.style.background = ''; } dx = 0; };
  c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
  body.querySelector('.t').onclick = () => answer(true); body.querySelector('.f').onclick = () => answer(false);
}
/* ---- connect (draw lines) ---- */
function connect(q, body, done, miss) {
  const n = q.left.en.length; let ro = shuffle([...Array(n).keys()]); for (let k = 0; k < 20 && n > 1 && ro.some((v, i) => v === i); k++) ro = shuffle(ro); if (n === 2 && ro[0] === 0) ro = [1, 0];
  body.innerHTML = `<div class="conn"><svg id="lines"></svg><div class="col l">${q.left.en.map((_, i) => `<div class="node" data-i="${i}">${B({ en: q.left.en[i], ar: q.left.ar[i] })}</div>`).join('')}</div>
   <div class="col r">${ro.map(i => `<div class="node" data-i="${i}">${B({ en: q.right.en[i], ar: q.right.ar[i] })}</div>`).join('')}</div></div>`;
  const wrap = body.firstElementChild, svg = wrap.querySelector('svg'); let sel = null, live = null, matched = 0;
  const dot = (node, side) => { const r = node.getBoundingClientRect(), w = wrap.getBoundingClientRect(); const rtl = document.dir === 'rtl';
    const x = (side === 'l') !== rtl ? r.right - w.left : r.left - w.left; return [x, r.top - w.top + r.height / 2]; };
  const line = (a, b, cls) => { const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); const mx = (a[0] + b[0]) / 2;
    p.setAttribute('d', `M${a[0]},${a[1]} C${mx},${a[1]} ${mx},${b[1]} ${b[0]},${b[1]}`); p.setAttribute('fill', 'none'); p.setAttribute('stroke-linecap', 'round');
    p.setAttribute('stroke', cls === 'ok' ? 'var(--ok)' : cls === 'bad' ? 'var(--bad)' : 'var(--gold-fill)'); p.setAttribute('stroke-width', cls === 'ok' ? 5 : 4);
    if (cls === 'ok') p.style.filter = 'drop-shadow(0 0 6px var(--gold-fill))'; if (!cls) p.setAttribute('stroke-dasharray', '8 8'); svg.appendChild(p); return p; };
  const tryPair = (L, R) => { const ok = L.dataset.i === R.dataset.i;
    if (ok) { sfx.zap(); line(dot(L, 'l'), dot(R, 'r'), 'ok'); L.classList.add('done'); R.classList.add('done'); matched++; if (matched === n) done(true); }
    else { const p = line(dot(L, 'l'), dot(R, 'r'), 'bad'); L.classList.add('bad'); R.classList.add('bad'); miss(); setTimeout(() => { p.remove(); L.classList.remove('bad', 'on'); R.classList.remove('bad'); }, 600); } };
  wrap.querySelectorAll('.col.l .node').forEach(L => {
    L.addEventListener('pointerdown', e => { sfx.pick(); sel?.classList.remove('on'); sel = L; L.classList.add('on'); L.setPointerCapture(e.pointerId); live = null; });
    L.addEventListener('pointermove', e => { if (sel !== L || !e.buttons) return; const w = wrap.getBoundingClientRect(); live?.remove(); live = line(dot(L, 'l'), [e.clientX - w.left, e.clientY - w.top]); });
    L.addEventListener('pointerup', e => { live?.remove(); live = null; const R = document.elementsFromPoint(e.clientX, e.clientY).find(x => x.closest?.('.col.r .node'))?.closest('.node');
      if (R && !R.classList.contains('done')) { tryPair(L, R); sel = null; } });
  });
  wrap.querySelectorAll('.col.r .node').forEach(R => R.addEventListener('click', () => { if (sel && !sel.classList.contains('done')) { tryPair(sel, R); sel = null; } }));
}
/* ---- generic pointer drag (cards / words) ---- */
function draggable(node, onDrop, onTap) {
  let ghost = null, sx, sy, moved = false;
  node.addEventListener('pointerdown', e => { if (node.classList.contains('ok')) return; e.preventDefault(); sfx.pick(); sx = e.clientX; sy = e.clientY; moved = false; node.setPointerCapture(e.pointerId); });
  node.addEventListener('pointermove', e => { if (sx == null) return; if (!moved && Math.hypot(e.clientX - sx, e.clientY - sy) < 6) return;
    if (!moved) { moved = true; ghost = node.cloneNode(true); ghost.classList.add('drag'); document.body.appendChild(ghost); node.style.opacity = .35; }
    ghost.style.left = e.clientX - ghost.offsetWidth / 2 + 'px'; ghost.style.top = e.clientY - ghost.offsetHeight / 2 + 'px';
    const edge = 70; if (e.clientY > innerHeight - edge) scrollBy(0, 14); else if (e.clientY < edge) scrollBy(0, -14);
    document.querySelectorAll('.bin,.blank').forEach(b => b.classList.toggle('hot', b.contains(document.elementsFromPoint(e.clientX, e.clientY).find(x => x.closest?.('.bin,.blank'))))); });
  const up = e => { if (sx == null) return; sx = null; node.style.opacity = ''; ghost?.remove(); ghost = null; document.querySelectorAll('.hot').forEach(b => b.classList.remove('hot'));
    if (!moved) return onTap(node); const target = document.elementsFromPoint(e.clientX, e.clientY).find(x => x.closest?.('.bin,.blank'))?.closest('.bin,.blank'); if (target) onDrop(node, target); };
  node.addEventListener('pointerup', up); node.addEventListener('pointercancel', () => { sx = null; node.style.opacity = ''; ghost?.remove(); });
}
/* ---- sort into buckets ---- */
function sort(q, body, done, miss) {
  const items = shuffle(q.items.map((it, i) => ({ ...it, i })));
  body.innerHTML = `<div class="pool">${items.map(it => `<div class="chipd" data-b="${it.b}">${B(it)}</div>`).join('')}</div>
   <div class="bins">${q.buckets.en.map((_, i) => `<div class="bin" data-b="${i}"><h5>${B({ en: q.buckets.en[i], ar: q.buckets.ar[i] })}</h5><div class="in"></div></div>`).join('')}</div>`;
  let left = items.length, sel = null;
  const drop = (chip, bin) => { if (chip.dataset.b === bin.dataset.b) { sfx.snap(); chip.classList.add('ok'); bin.querySelector('.in').appendChild(chip); if (--left === 0) done(true); }
    else { chip.classList.add('bad'); miss(); setTimeout(() => chip.classList.remove('bad'), 450); } sel?.classList.remove('on'); sel = null; };
  body.querySelectorAll('.chipd').forEach(c => draggable(c, drop, ch => { sel?.style.removeProperty('border-color'); sel = ch; ch.style.borderColor = 'var(--gold-fill)'; }));
  body.querySelectorAll('.bin').forEach(b => b.addEventListener('click', () => { if (sel) { sel.style.removeProperty('border-color'); drop(sel, b); } }));
}
/* ---- order (drag to reorder) ---- */
function order(q, body, done, miss) {
  const n = q.items.en.length; let cur = shuffle([...Array(n).keys()]); if (cur.every((v, i) => v === i)) cur.reverse();
  body.innerHTML = `<div class="olist" id="ol"></div><div class="row2"><button class="btn ghost check" id="chk">${B(T.check)}</button><button class="btn ghost check dunno" id="dunno">${B(T.dunno)}</button></div>`;
  const ol = body.querySelector('#ol');
  const draw = () => { ol.innerHTML = cur.map((i, p) => `<div class="oitem" data-i="${i}"><span class="h">⋮⋮</span><span class="mono" style="color:var(--orange)">${p + 1}</span>${B({ en: q.items.en[i], ar: q.items.ar[i] })}</div>`).join(''); bind(); };
  const bind = () => ol.querySelectorAll('.oitem').forEach(it => {
    it.addEventListener('pointerdown', e => { sfx.pick(); it.setPointerCapture(e.pointerId); it.classList.add('drag'); it._y = e.clientY; });
    it.addEventListener('pointermove', e => { if (!it.classList.contains('drag')) return; const over = document.elementsFromPoint(e.clientX, e.clientY).find(x => x.classList?.contains('oitem') && x !== it);
      if (over) { sfx.pick(); const a = cur.indexOf(+it.dataset.i), b = cur.indexOf(+over.dataset.i); cur.splice(a, 1); cur.splice(b, 0, +it.dataset.i); const y = it._y; draw(); const nw = ol.querySelector(`[data-i="${it.dataset.i}"]`); nw.classList.add('drag'); nw.setPointerCapture?.(e.pointerId); nw._y = y; } });
    const up = () => ol.querySelectorAll('.drag').forEach(x => x.classList.remove('drag'));
    it.addEventListener('pointerup', up); it.addEventListener('pointercancel', up);
  });
  draw();
  body.querySelector('#chk').onclick = () => {
    const els = [...ol.children]; let all = true;
    els.forEach((x, p) => { const ok = +x.dataset.i === p; x.classList.toggle('ok', ok); x.classList.toggle('bad', !ok); if (!ok) all = false; });
    if (all) { body.querySelector('.row2').remove(); ol.style.pointerEvents = 'none'; done(true); } else miss();
  };
  body.querySelector('#dunno').onclick = () => { cur = [...Array(n).keys()]; draw(); ol.querySelectorAll('.oitem').forEach(x => x.classList.add('ok')); ol.style.pointerEvents = 'none'; body.querySelector('.row2').remove(); q._miss++; q._dunno = true; done(false); };
}
/* ---- fill the gap ---- */
function fill(q, body, done, miss) {
  const parts = { en: q.q.en.split('___'), ar: q.q.ar.split('___') };
  const order = shuffle(q.options.en.map((_, i) => i));
  body.innerHTML = `<div class="sentence">${B({ en: `${parts.en[0]}<span class="blank" data-b="${q.answer}">&nbsp;</span>${parts.en[1] || ''}`, ar: `${parts.ar[0]}<span class="blank" data-b="${q.answer}">&nbsp;</span>${parts.ar[1] || ''}` })}</div>
   <div class="words">${order.map(i => `<div class="chipd" data-b="${i}">${B({ en: q.options.en[i], ar: q.options.ar[i] })}</div>`).join('')}</div>`;
  const put = chip => { const ok = chip.dataset.b === String(q.answer);
    if (ok) { sfx.snap(); body.querySelectorAll('.blank').forEach(b => { b.innerHTML = chip.innerHTML; b.classList.add('ok'); }); chip.classList.add('ok'); body.querySelector('.words').style.pointerEvents = 'none'; done(true); }
    else { chip.classList.add('bad'); miss(); setTimeout(() => chip.classList.remove('bad'), 450); } };
  body.querySelectorAll('.chipd').forEach(c => draggable(c, ch => put(ch), put));
}

/* ---------------- result + share card ---------------- */
function result() {
  const secs = (performance.now() - G.t0) / 1000, n = G.qs.length, pct = G.correct / n;
  const stars = pct >= 0.9 ? 3 : pct >= 0.6 ? 2 : 1;
  progress.save(G.level.id, { stars, score: G.correct, of: n });
  setTimeout(() => sfx.levelDone(stars), 200);
  stats.levelEnd(G.level.id, { stars, seconds: secs, attempts: 1 + G.mistakes });
  const idx = video.levels.indexOf(G.level), nextL = video.levels[idx + 1];
  hud();
  bot(stars === 3 ? 'happy' : stars === 1 ? 'sad' : 'hello', B(stars === 3 ? { en: 'Perfect run!', ar: 'لعب مثالي!' } : stars === 2 ? { en: 'Solid! One more try for 3 stars?', ar: 'كويس جدًا! تجرب تاني عشان التلات نجوم؟' } : { en: 'Watch the part again and retry 💪', ar: 'راجع الجزء ده وجرب تاني 💪' }));
  document.getElementById('card').innerHTML = `<div class="result">
    <div class="qtype mono">${B(T.done)}</div>
    <div class="badge t${stars}"><img src="/img/badge_${['bronze', 'silver', 'gold'][stars - 1]}.webp" alt="${['Bronze', 'Silver', 'Gold'][stars - 1]} badge" width="288" height="360"><i class="shine"></i></div>
    <h2>${B(G.level.title)}</h2>
    <div class="tiers mono">${['Bronze', 'Silver', 'Gold'].map((x, k) => `<span class="${k === stars - 1 ? 'on t' + (k + 1) : ''}">${x.toUpperCase()}</span>`).join('')}</div>
    <div class="rstats"><div><b class="mono" data-to="${G.correct}" data-suf="/${n}">0/${n}</b><span class="mono">${B(T.score)}</span></div><div><b class="mono" data-to="${G.xp}" data-pre="+">+0</b><span class="mono">XP</span></div><div><b class="mono">${ts(Math.round(secs))}</b><span class="mono">${B(T.time)}</span></div></div>
    <div class="row">${nextL ? `<a class="btn" href="?v=${video.id}&l=${nextL.id}">${B(T.nextLv)} <span class="arr">→</span></a>` : ''}
     <a class="btn ghost" href="?v=${video.id}&l=${G.level.id}">${B(T.again)}</a><a class="btn ghost" href="?v=${video.id}">${B(T.all)}</a></div>
    <div class="certbox"><h3>${B(T.cert)}</h3>
     <label class="namefield"><span>${B(T.yourName)}</span><input id="certName" maxlength="40" autocomplete="name" placeholder="${tr(T.namePh)}"></label>
     <div class="sharecard"><canvas id="cv" width="1600" height="1131" style="width:100%;display:block"></canvas></div>
     <div class="row"><button class="btn" id="shareBtn">${B(T.share)}</button><a class="btn ghost" id="saveBtn" download="devops-certificate.png">${B(T.save)}</a></div></div></div>`;
  document.querySelectorAll('.rstats b[data-to]').forEach(b => { const to = +b.dataset.to, t0 = performance.now(), pre = b.dataset.pre || '', suf = b.dataset.suf || '';
    const f = now => { const k = Math.min(1, (now - t0 - 450) / 700); const v = Math.round(to * Math.max(0, 1 - (1 - k) ** 3)); b.textContent = pre + v + suf; if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); });
  const nameIn = document.getElementById('certName'); nameIn.value = store.get('certName', '');
  let url = '';
  const redraw = async () => { url = await drawCert(stars, n, secs, nameIn.value.trim()); document.getElementById('saveBtn').href = url; };
  let tmr; nameIn.addEventListener('input', () => { store.set('certName', nameIn.value.trim()); clearTimeout(tmr); tmr = setTimeout(redraw, 150); });
  redraw();
  document.getElementById('shareBtn').onclick = async () => {
    const blob = await (await fetch(url)).blob(); const file = new File([blob], 'devops-certificate.png', { type: 'image/png' });
    const data = { files: [file], title: SITE.name, text: `${tr(G.level.title)} · ${tr(video.nav)} ★${stars}/3 — ${SITE.url}${video.path}` };
    if (navigator.canShare?.(data)) navigator.share(data).catch(() => {}); else document.getElementById('saveBtn').click();
  };
}
async function drawCert(stars, n, secs, name) {
  // Formal certificate: ivory paper, thin double frame, slate side band with YAS, teal only as an accent.
  await document.fonts.ready;
  const cv = document.getElementById('cv'), c = cv.getContext('2d'), W = 1600, H = 1131, ar = lang() === 'ar';
  const ink = '#1F2427', slate = '#2F3A40', mut = '#6B7378', teal = '#1FA39A', paper = '#FAF7F1';
  const serif = ar ? 'Plex, DMS' : 'Fraunces', sans = ar ? 'Plex, DMS' : 'DMS';
  c.reset?.(); c.direction = ar ? 'rtl' : 'ltr';
  c.fillStyle = paper; c.fillRect(0, 0, W, H);
  // double frame
  c.strokeStyle = ink; c.lineWidth = 3; c.strokeRect(40, 40, W - 80, H - 80); c.lineWidth = 1; c.strokeRect(54, 54, W - 108, H - 108);
  // side band (left in EN, right in AR)
  const bw = 150, bx = ar ? W - 55 - bw : 55, cx0 = ar ? W - 55 - bw - 60 : 55 + bw + 60;   // content anchor edge
  c.fillStyle = slate; c.fillRect(bx, 55, bw, H - 110);
  c.textAlign = 'center'; c.fillStyle = '#EDE6DA'; c.font = `800 40px Brico`; c.direction = 'ltr'; c.fillText('YAS', bx + bw / 2, 140);
  c.fillStyle = teal; c.fillRect(bx + bw / 2 - 2, 330, 4, 120);
  c.save(); c.translate(bx + bw / 2 + 8, H - 110); c.rotate(-Math.PI / 2); c.fillStyle = '#C9D1D5'; c.font = `700 20px JBM`; c.textAlign = 'left';
  c.letterSpacing = '6px'; c.fillText(`DEVOPS LEARNING · ${new Date().getFullYear()}`, 0, 0); c.restore();
  c.direction = ar ? 'rtl' : 'ltr'; c.textAlign = ar ? 'right' : 'left';
  const X = cx0, lvN = video.levels.indexOf(G.level) + 1;
  const sp = (s, px) => { c.letterSpacing = px; return s; };
  c.fillStyle = teal; c.font = `700 22px ${ar ? 'Plex' : 'JBM'}`; c.fillText(sp(ar ? 'شهادة إتمام' : 'CERTIFICATE OF COMPLETION', ar ? '0px' : '8px'), X, 170); c.letterSpacing = '0px';
  let fs = 84; const iso = t => '\u2066' + t + '\u2069'; const title = ar ? `${iso(tr(video.nav))} — المستوى ${lvN}` : `${tr(video.nav)} — Level ${lvN}`;
  c.fillStyle = ink; c.font = `600 ${fs}px ${serif}`; while (c.measureText(title).width > 1150 && fs > 48) { fs -= 4; c.font = `600 ${fs}px ${serif}`; }
  c.fillText(title, X, 270);
  c.fillStyle = teal; c.fillRect(ar ? X - 130 : X, 305, 130, 3);
  let y = 390;
  c.fillStyle = mut; c.font = `400 30px ${sans}`;
  if (name) {
    c.fillText(ar ? 'تشهد هذه الشهادة بأن' : 'This certifies that', X, y);
    let nf = 100; c.font = `${ar ? '700' : 'italic 600'} ${nf}px ${serif}`; while (c.measureText(name).width > 1000 && nf > 52) { nf -= 4; c.font = `${ar ? '700' : 'italic 600'} ${nf}px ${serif}`; }
    c.fillStyle = ink; c.fillText(name, X, y + 110);
    c.strokeStyle = 'rgba(31,36,39,.3)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(X, y + 140); c.lineTo(ar ? X - 1000 : X + 1000, y + 140); c.stroke();
    y += 210; c.fillStyle = mut; c.font = `400 30px ${sans}`; c.fillText(ar ? 'أتمّ بنجاح المستوى' : 'has successfully completed the level', X, y);
  } else { c.fillText(ar ? 'تشهد هذه الشهادة بإتمام المستوى' : 'This certifies the successful completion of the level', X, y); }
  y += 62; c.fillStyle = ink; c.font = `700 44px ${ar ? 'Plex, Brico' : 'DMS'}`;
  c.fillText(ar ? `«${tr(G.level.title)}» — من سلسلة فيديو ${iso(tr(video.nav))}` : `“${tr(G.level.title)}” — from the ${tr(video.nav)} video series`, X, y);
  // facts row
  const tier = ['Bronze', 'Silver', 'Gold'][stars - 1], tierAr = ['برونزي', 'فضي', 'ذهبي'][stars - 1];
  const date = new Date().toLocaleDateString(ar ? 'ar-EG' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  const facts = [[ar ? 'النتيجة' : 'SCORE', ar ? iso(`${G.correct} / ${n}`) : `${G.correct} / ${n}`], [ar ? 'المستوى' : 'RESULT', ar ? tierAr : tier], ['XP', `${G.xp}`], [ar ? 'التاريخ' : 'DATE', date]];
  y += 100; let fx = X;
  facts.forEach(([k, v]) => { c.font = `600 34px ${sans}`; const wv = c.measureText(v).width; c.font = `700 18px ${ar ? 'Plex' : 'JBM'}`; const wk = c.measureText(k).width;
    c.fillStyle = mut; c.letterSpacing = ar ? '0px' : '4px'; c.fillText(k, fx, y); c.letterSpacing = '0px'; c.fillStyle = ink; c.font = `600 34px ${sans}`; c.fillText(v, fx, y + 46);
    fx += (ar ? -1 : 1) * (Math.max(wv, wk) + 70); });
  // signature (start side) · seal (centre of content) · cert id (end side)
  const fy = H - 150;
  c.fillStyle = ink; c.font = `italic 500 52px Fraunces`; c.direction = 'ltr'; c.textAlign = ar ? 'right' : 'left'; c.fillText('Yousef A Salem', X, fy - 18);
  c.strokeStyle = ink; c.lineWidth = 1.5; c.beginPath(); c.moveTo(X, fy); c.lineTo(ar ? X - 380 : X + 380, fy); c.stroke();
  c.fillStyle = mut; c.font = `700 18px JBM`; c.letterSpacing = '4px'; c.fillText('DEVOPS ENGINEER · HOST', X, fy + 34); c.letterSpacing = '0px';
  const contentMid = ar ? (55 + (W - 55 - bw - 60)) / 2 + 40 : (55 + bw + 60 + W - 55) / 2 + 40, sY = fy - 30;
  c.save(); c.translate(contentMid, sY);
  c.fillStyle = teal; c.beginPath(); c.arc(0, 0, 88, 0, 7); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 78, 0, 7); c.stroke(); c.beginPath(); c.arc(0, 0, 50, 0, 7); c.stroke();
  c.strokeStyle = '#fff'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath();
  for (let t = 0; t <= Math.PI * 2 + 0.01; t += 0.05) { const d = 1 + Math.sin(t) ** 2, x = 34 * Math.cos(t) / d, yy = 34 * Math.sin(t) * Math.cos(t) / d; t ? c.lineTo(x, yy) : c.moveTo(x, yy); } c.stroke();
  const ring = '· VERIFIED · DEVOPS HUB · YOUSEF A SALEM '; c.fillStyle = '#fff'; c.font = `700 12px JBM`; c.textAlign = 'center';
  for (let i = 0; i < ring.length; i++) { c.save(); c.rotate(i / ring.length * Math.PI * 2); c.fillText(ring[i], 0, -60); c.restore(); }
  c.restore();
  const id = `${video.id.slice(0, 2).toUpperCase()}-L${lvN}-${(Math.abs([...(name + G.level.id + date)].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) | 0, 7)) >>> 0).toString(16).toUpperCase().padStart(6, '0').slice(0, 6)}`;
  c.textAlign = ar ? 'left' : 'right'; const ex = ar ? 55 + 60 : W - 55 - 60;
  c.fillStyle = mut; c.font = `500 20px JBM`; c.letterSpacing = '3px'; c.fillText(`CERT ID · ${id}`, ex, fy - 4); c.letterSpacing = '0px';
  c.font = `500 20px JBM`; c.fillText(SITE.url.replace('https://', ''), ex, fy + 30);
  return cv.toDataURL('image/png');
}

/* ---------------- route ---------------- */
const lv = video.levels.find(l => l.id === qs.get('l'));
lv ? startLevel(lv) : renderMap();
document.addEventListener('langchange', () => { if (!lv) renderMap(); }, { signal: sig });
}
