import { tr, lang, progress, store, sfx } from './common.js';
import { stats } from './db.js';
import { byId, SITE } from '../content/index.mjs';
import MAPS from '../content/maps.json';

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
  share: { en: 'Share my result', ar: 'شارك نتيجتي' }, save: { en: 'Save image', ar: 'احفظ الصورة' }, all: { en: 'All levels', ar: 'كل المستويات' },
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
function renderMap() {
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
  const pts = MAPS[`${video.id}_${o}`] || [];
  map.querySelectorAll('.pin').forEach((el, i) => { const p = pts[i]; if (!p) return; el.style.left = p[0] + '%'; el.style.top = p[1] + '%'; });
  const nova = document.getElementById('nova'), ni = [...map.querySelectorAll('.pin')].findIndex(x => x.classList.contains('next'));
  if (nova && pts[ni]) { nova.style.left = `calc(${pts[ni][0]}% + ${o === 'l' ? 52 : 44}px)`; nova.style.top = `calc(${pts[ni][1]}% - 8px)`; }
}
addEventListener('resize', () => layoutMap());
document.addEventListener('themechange', () => layoutMap());

/* ---------------- game ---------------- */
let G;
function startLevel(level) {
  const pool = level.pool.map((q, i) => ({ ...q, qid: `${level.id}-${i}` }));
  G = { level, rec: [], qs: shuffle(pool).slice(0, Math.min(level.ask, pool.length)), i: 0, correct: 0, mistakes: 0, combo: 0, xp: 0, t0: performance.now() };
  stats.levelStart(level.id);
  document.title = `${tr(level.title)} — ${tr(video.nav)} quiz`;
  app.innerHTML = `
   <div class="ptop"><a class="back" href="?v=${video.id}">← ${B(T.all)}</a><div class="prog"><i id="pg"></i></div><span class="combo" id="combo"></span><span class="xp" id="xp">0 XP</span></div>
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
  document.getElementById('pg').style.width = `${G.i / G.qs.length * 100}%`;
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
  const m = el(`<div class="vmodal" role="dialog" aria-modal="true"><div class="box"><button class="close">✕ ${B({ en: 'Close', ar: 'اقفل' })}</button><iframe src="https://www.youtube.com/embed/${id}?autoplay=1&rel=0&modestbranding=1&playsinline=1&start=${t}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen title="YouTube video"></iframe></div></div>`);
  const close = () => { m.remove(); removeEventListener('keydown', esc); }; const esc = e => { if (e.key === 'Escape') close(); };
  m.addEventListener('click', e => { if (e.target === m || e.target.closest('.close')) close(); }); addEventListener('keydown', esc);
  document.body.appendChild(m);
}
/* ---- choice ---- */
function choice(q, body, done) {
  const order = shuffle(q.options.en.map((_, i) => i));
  body.innerHTML = `<div class="opts">${order.map((i, n) => `<button class="opt" data-i="${i}"><span class="kl">${'ABCD'[n]}</span>${B({ en: q.options.en[i], ar: q.options.ar[i] })}</button>`).join('')}</div>`;
  const box = body.firstElementChild;
  box.querySelectorAll('.opt').forEach(b => b.onclick = () => {
    box.classList.add('lock'); const ok = +b.dataset.i === q.answer;
    b.classList.add(ok ? 'right' : 'wrong');
    if (!ok) box.querySelector(`[data-i="${q.answer}"]`).classList.add('right');
    done(ok);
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
  document.getElementById('pg').style.width = '100%';
  bot(stars === 3 ? 'happy' : stars === 1 ? 'sad' : 'hello', B(stars === 3 ? { en: 'Perfect run!', ar: 'لعب مثالي!' } : stars === 2 ? { en: 'Solid! One more try for 3 stars?', ar: 'كويس جدًا! تجرب تاني عشان التلات نجوم؟' } : { en: 'Watch the part again and retry 💪', ar: 'راجع الجزء ده وجرب تاني 💪' }));
  document.getElementById('card').innerHTML = `<div class="result">
    <div class="qtype mono">${B(T.done)}</div>
    <div class="stars">${'<b>★</b>'.repeat(stars)}${'★'.repeat(3 - stars)}</div>
    <h2>${B(G.level.title)}</h2>
    <p class="mono" style="color:var(--muted)">${G.correct}/${n} ${B(T.score)} · ${Math.round(secs)}s ${B(T.time)} · ${G.xp} XP</p>
    <div class="row">${nextL ? `<a class="btn" href="?v=${video.id}&l=${nextL.id}">${B(T.nextLv)} <span class="arr">→</span></a>` : ''}
     <a class="btn ghost" href="?v=${video.id}&l=${G.level.id}">${B(T.again)}</a><a class="btn ghost" href="?v=${video.id}">${B(T.all)}</a></div>
    <div class="sharecard"><canvas id="cv" width="1200" height="630" style="width:100%;display:block"></canvas></div>
    <div class="row"><button class="btn ghost" id="shareBtn">${B(T.share)}</button><a class="btn ghost" id="saveBtn" download="yousef-salem-devops-quiz.png">${B(T.save)}</a></div></div>`;
  drawCard(stars).then(url => {
    document.getElementById('saveBtn').href = url;
    document.getElementById('shareBtn').onclick = async () => {
      const blob = await (await fetch(url)).blob(); const file = new File([blob], 'devops-quiz.png', { type: 'image/png' });
      const data = { files: [file], title: SITE.name, text: `${tr(G.level.title)} ★${stars}/3 — ${SITE.url}${video.path}` };
      if (navigator.canShare?.(data)) navigator.share(data).catch(() => {}); else document.getElementById('saveBtn').click();
    };
  });
}
async function drawCard(stars) {
  await document.fonts.ready;
  const cv = document.getElementById('cv'), c = cv.getContext('2d'), dark = document.documentElement.dataset.theme === 'dark', ar = lang() === 'ar';
  const col = dark ? { bg: '#15100C', s: '#1F1712', t: '#F2E9DC', m: '#B3A08B', g: '#E9B44C', o: '#F08A3C', l: '#33271E' } : { bg: '#F6F0E6', s: '#FFFCF6', t: '#2A1D15', m: '#78644F', g: '#E9B44C', o: '#D9651E', l: '#E4D7C3' };
  c.fillStyle = col.bg; c.fillRect(0, 0, 1200, 630);
  c.fillStyle = col.s; c.strokeStyle = col.l; c.lineWidth = 2; c.beginPath(); c.roundRect(40, 40, 1120, 550, 36); c.fill(); c.stroke();
  const load = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
  const [rb, av] = await Promise.all([load(`/img/robot_${stars === 3 ? 'happy' : 'hello'}.webp`), load('/img/avatar.webp')]);
  if (rb) c.drawImage(rb, 880, 110, 230, 230 * rb.height / rb.width);
  const F = ar ? 'Plex' : 'Brico';
  c.textAlign = 'left'; c.direction = 'ltr';
  c.fillStyle = col.o; c.font = `600 24px JBM`; c.fillText(`${tr(video.nav).toUpperCase()} · QUIZ`, 100, 130);
  c.fillStyle = col.t; c.font = `800 64px ${F}`; c.fillText(tr(G.level.title), 100, 215);
  c.font = `400 110px serif`; for (let i = 0; i < 3; i++) { c.fillStyle = i < stars ? col.g : col.l; c.fillText('★', 100 + i * 110, 350); }
  c.fillStyle = col.m; c.font = `500 30px ${ar ? 'Plex' : 'DMS'}`; c.fillText(`${G.correct}/${G.qs.length} ${tr(T.score)} · ${G.xp} XP`, 100, 420);
  if (av) { c.save(); c.beginPath(); c.arc(130, 510, 30, 0, 7); c.clip(); c.drawImage(av, 100, 480, 60, 60); c.restore(); }
  c.fillStyle = col.t; c.font = `700 28px Brico`; c.fillText(SITE.name, 175, 520);
  c.fillStyle = col.m; c.font = `500 22px JBM`; c.fillText(SITE.url.replace('https://', ''), 175, 552);
  return cv.toDataURL('image/png');
}

/* ---------------- route ---------------- */
const lv = video.levels.find(l => l.id === qs.get('l'));
lv ? startLevel(lv) : renderMap();
document.addEventListener('langchange', () => { if (!lv) renderMap(); });
