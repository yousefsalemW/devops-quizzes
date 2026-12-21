// "Yousef Salem's Journey": his handwritten notes, browsed inside the home page.
// Three levels that open in place (topic cards → smaller topic cards → lecture rows → inline preview),
// downloads at every level, and a forgiving search over every lecture.
import DATA from '../content/lectures.json';
import { lang, tr } from './common.js';

const S = {
  pick: { en: 'Pick a topic', ar: 'اختار موضوع' },
  lectures: n => ({ en: `${n} lecture${n === 1 ? '' : 's'}`, ar: `${n} ${n === 1 ? 'محاضرة' : n <= 10 ? 'محاضرات' : 'محاضرة'}` }),
  pages: n => ({ en: `${n} page${n === 1 ? '' : 's'}`, ar: `${n} ${n === 1 ? 'صفحة' : n <= 10 ? 'صفحات' : 'صفحة'}` }),
  topics: n => ({ en: `${n} topics`, ar: `${n} مواضيع` }),
  dl: { en: 'Download', ar: 'تحميل' },
  dlPdf: { en: 'Download PDF', ar: 'تحميل الـ PDF' },
  dlFull: { en: 'Download the full PDF', ar: 'حمّل الـ PDF كامل' },
  more: n => ({ en: `${n} more page${n === 1 ? '' : 's'}`, ar: `فاضل ${n} ${n === 1 ? 'صفحة' : n <= 10 ? 'صفحات' : 'صفحة'}` }),
  inLinux: t => ({ en: `in ${t}`, ar: `في ${t}` }),
  opened: (a, b) => ({ en: `${a} / ${b} opened`, ar: `فتحت ${a} من ${b}` }),
  search: { en: 'Search the notes… e.g. "ingress"', ar: 'دوّر في النوتس… مثلًا "ingress"' },
  results: q => ({ en: `Showing results for <b>${q}</b>`, ar: `نتايج <b>${q}</b>` }),
  none: { en: 'Nothing close yet. Try another word.', ar: 'مفيش حاجة قريبة. جرّب كلمة تانية.' },
  best: { en: 'best match', ar: 'أقرب نتيجة' },
  prev: { en: 'Previous', ar: 'اللي قبلها' }, next: { en: 'Next', ar: 'اللي بعدها' },
  page: n => ({ en: `Page ${n}`, ar: `صفحة ${n}` }),
};
const DL = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11m-5-5 5 5 5-5M5 20h14"/></svg>';
const CAR = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const mb = b => b >= 1e6 ? (b / 1e6).toFixed(b >= 1e7 ? 0 : 1) + ' MB' : Math.max(1, Math.round(b / 1e3)) + ' KB';
const num = n => String(n);
const t$ = o => tr(o);

const TOPICS = DATA.topics;
const ALL = []; // every lecture with its place
for (const t of TOPICS) for (const c of t.chapters) if (c.lectures) c.lectures.forEach((l, i) => ALL.push({ l, t, c, i }));
const count = t => t.chapters.reduce((a, c) => a + (c.lectures ? c.lectures.length : 0), 0);
const pagesOf = list => list.reduce((a, l) => a + l.pages, 0);
const tPages = t => t.chapters.reduce((a, c) => a + (c.lectures ? pagesOf(c.lectures) : 0), 0);

/* ---------- forgiving search: typos, abbreviations, Arabic words, keywords from inside each lecture ---------- */
const SYN = {
  k8s: 'kubernetes', kube: 'kubernetes', kubernets: 'kubernetes', 'كوبرنيتس': 'kubernetes', 'كيوبرنيتس': 'kubernetes',
  'دوكر': 'docker', 'دوكير': 'docker', 'لينكس': 'linux', 'شبكة': 'network', 'شبكات': 'network', 'نتورك': 'network',
  'امان': 'security', 'أمان': 'security', 'باسورد': 'password', 'سيكريت': 'secret', 'تخزين': 'storage', 'باك': 'backup', 'نسخ': 'backup',
  'مراقبة': 'monitoring', 'سكريبت': 'script', 'صلاحيات': 'permissions', 'مستخدم': 'users', 'مستخدمين': 'users', 'سيرفر': 'server',
  aws: 'aws', amazon: 'aws', 'امازون': 'aws', 'انسبل': 'ansible', 'هيلم': 'helm', 'اوبن': 'openshift', 'اوبنشيفت': 'openshift', 'انجنكس': 'nginx',
  cicd: 'ci', pipeline: 'ci', ocp: 'openshift', iac: 'terraform', lb: 'load', 'لود': 'load', ec2: 'ec2', vm: 'vm', cm: 'configmap', sa: 'service', pv: 'pv', pvc: 'pvc',
  networking: 'network', networks: 'network', containers: 'container', pods: 'pod', secrets: 'secret', volumes: 'volume', permission: 'permissions',
};
const norm = s => s.toLowerCase().replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[^a-z0-9\u0600-\u06ff]+/g, ' ').trim();
const words = s => norm(s).split(' ').filter(Boolean);
for (const k of Object.keys(SYN)) { const n = norm(k); if (n !== k) SYN[n] = SYN[k]; }
const DOCS = ALL.map(x => {
  const strong = new Set(words(x.l.title)), chap = new Set(words(x.c.title));
  const weak = new Set(words(x.l.kw + ' ' + x.t.en));
  return { x, strong, chap, weak };
});
const VOCAB = [...new Set(DOCS.flatMap(d => [...d.strong, ...d.chap, ...d.weak]))];
function lev(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i]; let best = i;
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (cur[j] < best) best = cur[j];
    }
    if (best > max) return max + 1;
    prev = cur;
  }
  return prev[b.length];
}
function sim(q, w) { // how well one query word matches one note word (0..1)
  if (q === w) return 1;
  if (w.startsWith(q) && q.length >= 2) return 0.9 - Math.min(0.3, (w.length - q.length) * 0.03);
  if (q.length >= 4 && w.startsWith(q.slice(0, -1))) return 0.75;
  if (q.length < 3) return 0;
  const max = q.length >= 7 ? 2 : 1, d = lev(q, w.slice(0, q.length + max), max);
  return d <= max ? (d === 1 ? 0.72 : 0.55) : 0;
}
function fixWord(q) { // the note word the visitor most likely meant
  q = SYN[q] || q;
  let best = q, bs = 0;
  for (const w of VOCAB) { const s = sim(q, w); if (s > bs || (s === bs && w.length < best.length)) { bs = s; best = w; } }
  return { w: bs >= 0.55 ? best : q, s: bs };
}
function search(raw) {
  const qs = words(raw).map(q => SYN[q] || q);
  if (!qs.length) return { list: [], fixed: '' };
  const fixed = qs.map(q => fixWord(q).w);
  const scored = DOCS.map(d => {
    let total = 0, hit = 0;
    for (const q of qs) {
      let b = 0;
      let c = 0;
      for (const w of d.strong) b = Math.max(b, sim(q, w));
      for (const w of d.chap) c = Math.max(c, sim(q, w));
      for (const w of d.weak) b = Math.max(b, sim(q, w) * 0.8);
      b = Math.max(b, c * 0.95) + (b > 0.5 && c > 0.5 ? 0.1 : 0);
      if (b > 0) hit++;
      total += b;
    }
    return { d, s: total / qs.length + (hit === qs.length ? 0.15 : 0), k: DOCS.indexOf(d) };
  }).filter(r => r.s >= 0.4).sort((a, b) => b.s - a.s || a.k - b.k);
  return { list: scored.slice(0, 6).map(r => r.d.x), fixed: fixed.join(' ') };
}
const mark = (title, q) => {
  const qs = words(q); let out = esc(title);
  for (const w of new Set(qs)) if (w.length >= 2 && /^[a-z0-9]+$/.test(w)) out = out.replace(new RegExp(`(${w})`, 'ig'), '<mark>$1</mark>');
  return out;
};

/* ---------- state + render ---------- */
let seen; try { seen = new Set(JSON.parse(localStorage.getItem('jr_seen') || '[]')); } catch { seen = new Set(); }
const saveSeen = () => { try { localStorage.setItem('jr_seen', JSON.stringify([...seen])); } catch { } };
const st = { t: 0, c: null, l: null };
const firstChapter = t => t.chapters.findIndex(c => c.lectures);

export function mountJourney(sig) {
  const root = document.getElementById('jrApp'); if (!root) return;
  const topCount = ALL.length, topPages = pagesOf(ALL.map(x => x.l));
  st.c = firstChapter(TOPICS[0]);

  const dlBtn = (url, label, size, cls = 'btn ghost sm jrdl') => `<a class="${cls}" href="${url}" rel="noopener" data-dl>${DL}<span>${label}</span><small class="mono">ZIP · ${mb(size)}</small></a>`;
  const iconDl = (url, title) => `<a class="jri" href="${url}" rel="noopener" data-dl title="${esc(title)}" aria-label="${esc(title)}">${DL}</a>`;

  function head() {
    return `<div class="jrhead"><div><h2 class="jrh">Yousef Salem's <em>Journey</em></h2>
      <div class="jrlive"><i></i>${t$({ en: 'Always growing: new lectures are added as I learn', ar: 'قيد التطوير المستمر: بضيف محاضرات جديدة باستمرار' })}</div>
      <p class="jrsub">${t$({ en: `My handwritten DevOps notes · ${topCount} lectures · ${topPages} pages · free to read and download`, ar: `نوتس DevOps بخط إيدي · ${num(topCount)} محاضرة · ${num(topPages)} صفحة · مجانًا للقراية والتحميل` })}</p></div>
      ${dlBtn(DATA.all.zipUrl, t$({ en: 'Download everything', ar: 'حمّل كل حاجة' }), DATA.all.zipSize)}</div>
      <div class="jrsearch"><div class="jrsbox"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input id="jrQ" type="search" autocomplete="off" spellcheck="false" placeholder="${esc(t$(S.search))}" aria-label="${esc(t$(S.search))}"></div><div class="jrres" id="jrRes" hidden></div></div>`;
  }
  function cards() {
    return `<div class="jrtabs" role="tablist">${TOPICS.map((t, i) => `<div class="jrcard${i === st.t ? ' on' : ''}" role="tab" tabindex="0" aria-selected="${i === st.t}" data-t="${i}">
      ${iconDl(t.zipUrl, `${t$(S.dl)} ${t.en} (${mb(t.zipSize)})`)}
      <div class="jrth"><img src="${t.cover}" alt="" loading="lazy" width="720" height="1018"></div>
      <h3>${t.en}</h3><div class="jrn mono">${t$(S.lectures(count(t)))} · ${t$(S.pages(tPages(t)))}</div></div>`).join('')}</div>`;
  }
  function chapters() {
    const t = TOPICS[st.t], real = t.chapters.filter(c => c.lectures);
    if (t.chapters.length === 1) return '';
    return `<div class="jrsub2"><div class="jrsh"><h3>${t.en}</h3><span class="mono jrmeta">${t$(S.topics(t.chapters.length))} · ${t$(S.lectures(count(t)))} · ${t$(S.pages(tPages(t)))}</span>${dlBtn(t.zipUrl, `${t$(S.dl)} ${t.en}`, t.zipSize)}</div>
      <div class="jrgrid">${t.chapters.map((c, i) => c.link ? (() => { const lt = TOPICS.find(x => x.id === c.link); return `<div class="jrch link" tabindex="0" role="button" data-link="${c.link}"><img src="${lt ? lt.cover : ''}" alt="" loading="lazy"><div><b>${esc(c.title)} <span class="arrow">↗</span></b><span class="jrn mono">${t$(S.inLinux(lt ? lt.en : ''))}</span></div></div>`; })()
        : `<div class="jrch${i === st.c ? ' on' : ''}" tabindex="0" role="button" aria-pressed="${i === st.c}" data-c="${i}"><img src="${c.thumb}" alt="" loading="lazy"><div><b>${esc(c.title)}</b><span class="jrn mono">${t$(S.lectures(c.lectures.length))}<br>${t$(S.pages(pagesOf(c.lectures)))}</span></div>${iconDl(c.zipUrl, `${t$(S.dl)} ${c.title} (${mb(c.zipSize)})`)}</div>`).join('')}</div></div>`;
  }
  function list() {
    const t = TOPICS[st.t], c = t.chapters[st.c]; if (!c || !c.lectures) return '';
    const done = c.lectures.filter(l => seen.has(l.id)).length;
    return `<div class="jrlist" id="jrList"><div class="jrsh"><h3>${esc(c.title)}</h3><span class="mono jrmeta">${t$(S.lectures(c.lectures.length))} · ${t$(S.pages(pagesOf(c.lectures)))}</span>
      <span class="jrprog mono">${t$(S.opened(done, c.lectures.length))}<i style="--p:${done / c.lectures.length * 100}%"></i></span>${dlBtn(c.zipUrl, `${t$(S.dl)} ${c.title}`, c.zipSize)}</div>
      ${c.lectures.map((l, i) => `<div class="jrrow${st.l === i ? ' open' : ''}" id="jr-${l.id}"><div class="jrline" role="button" tabindex="0" aria-expanded="${st.l === i}" data-l="${i}"><span class="mono jrnum">${String(i + 1).padStart(2, '0')}</span><span class="jrtitle">${esc(l.title)}</span><span class="mono jrpg">${t$(S.pages(l.pages))}</span><span class="jrseen${seen.has(l.id) ? ' ok' : ''}" aria-hidden="true">${seen.has(l.id) ? '✓' : ''}</span>${iconDl(l.pdf, `${t$(S.dlPdf)} · ${l.title} (${mb(l.size)})`)}<span class="jrcar">${CAR}</span></div>${st.l === i ? viewer(c, i) : ''}</div>`).join('')}</div>`;
  }
  function viewer(c, i) {
    const l = c.lectures[i], p = c.lectures[i - 1], n = c.lectures[i + 1];
    return `<div class="jrview"><div class="jrvbar"><span class="mono jrmeta">${t$(S.pages(l.pages))} · PDF ${mb(l.size)}</span><a class="btn sm" href="${l.pdf}" rel="noopener" data-dl>${DL} ${t$(S.dlPdf)}</a></div>
      <div class="jrpages${l.prev.length === 1 ? ' one' : ''}">${l.prev.map((src, k) => `<figure><img src="${src}" alt="${esc(l.title)} · ${t$(S.page(k + 1))}" loading="lazy" width="900" height="1273"><figcaption class="mono">${t$(S.page(k + 1))}</figcaption></figure>`).join('')}</div>
      ${l.pages > l.prev.length ? `<div class="jrmore"><a class="jrglass" href="${l.pdf}" rel="noopener" data-dl>${DL}<span>${t$(S.dlFull)}</span><small class="mono">${t$(S.more(l.pages - l.prev.length))}</small></a></div>` : `<div class="jrmore short"></div>`}
      <div class="jrpn">${p ? `<button type="button" data-l="${i - 1}"><span class="mono">← ${t$(S.prev)}</span><b>${esc(p.title)}</b></button>` : '<span></span>'}${n ? `<button type="button" data-l="${i + 1}" class="nx"><span class="mono">${t$(S.next)} →</span><b>${esc(n.title)}</b></button>` : '<span></span>'}</div></div>`;
  }
  let body;
  function frame() { root.innerHTML = head() + '<div id="jrBody"></div>'; body = root.querySelector('#jrBody'); }
  function draw(focusSel) {
    body.innerHTML = cards() + chapters() + list();
    if (focusSel) root.querySelector(focusSel)?.focus({ preventScroll: true });
  }
  function openLecture(i, scroll) {
    const c = TOPICS[st.t].chapters[st.c];
    st.l = st.l === i && !scroll ? null : i;
    if (st.l != null) { seen.add(c.lectures[st.l].id); saveSeen(); }
    draw();
    if (st.l != null) {
      const row = document.getElementById('jr-' + c.lectures[st.l].id);
      const y = row.getBoundingClientRect().top + scrollY - 90;
      if (scroll || row.getBoundingClientRect().top < 70) window.scrollTo({ top: y, behavior: 'smooth' });
    }
  }
  function pickTopic(i, scrollTo) {
    st.t = i; st.c = firstChapter(TOPICS[i]); st.l = null; draw(`.jrcard[data-t="${i}"]`);
    if (scrollTo) root.querySelector('.jrtabs').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  frame(); draw();

  root.addEventListener('click', e => {
    if (e.target.closest('[data-dl]')) return; // downloads go straight to the file
    const card = e.target.closest('.jrcard'); if (card) return pickTopic(+card.dataset.t);
    const ch = e.target.closest('.jrch');
    if (ch) {
      if (ch.dataset.link) return pickTopic(TOPICS.findIndex(x => x.id === ch.dataset.link), true);
      st.c = +ch.dataset.c; st.l = null; draw(`.jrch[data-c="${st.c}"]`); return;
    }
    const ln = e.target.closest('[data-l]'); if (ln && root.querySelector('#jrList')?.contains(ln)) return openLecture(+ln.dataset.l, ln.tagName === 'BUTTON');
    const r = e.target.closest('.jrr');
    if (r) { root.querySelector('#jrRes').hidden = true; const x = ALL[+r.dataset.i]; st.t = TOPICS.indexOf(x.t); st.c = x.t.chapters.indexOf(x.c); st.l = null; openLecture(x.i, true); }
  }, { signal: sig });
  root.addEventListener('keydown', e => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.jrcard,.jrch,.jrline')) { e.preventDefault(); e.target.click(); }
    if (e.key === 'Escape' && e.target.id === 'jrQ') { e.target.value = ''; showRes(''); }
  }, { signal: sig });
  let tmr;
  function showRes(q) {
    const box = root.querySelector('#jrRes'); if (!box) return;
    if (!q.trim()) { box.hidden = true; box.innerHTML = ''; return; }
    const { list, fixed } = search(q);
    box.innerHTML = `<div class="jrhint">${t$(S.results(esc(fixed)))}</div>` + (list.length ? list.map((x, k) => `<div class="jrr${k === 0 ? ' top' : ''}" role="button" tabindex="0" data-i="${ALL.indexOf(x)}"><img src="${x.c.thumb}" alt="" loading="lazy"><div><div class="t1">${mark(x.l.title, fixed)}</div><div class="t2 mono">${x.t.en} › ${esc(x.c.title)} · ${t$(S.pages(x.l.pages))}</div></div>${k === 0 ? `<span class="why mono">${t$(S.best)}</span>` : ''}</div>`).join('') : `<div class="jrhint">${t$(S.none)}</div>`);
    box.hidden = false;
  }
  root.addEventListener('input', e => { if (e.target.id === 'jrQ') { clearTimeout(tmr); const v = e.target.value; tmr = setTimeout(() => showRes(v), 120); } }, { signal: sig });
  root.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('.jrr')) e.target.click(); }, { signal: sig });
  document.addEventListener('click', e => { if (!e.target.closest('.jrsearch')) { const b = root.querySelector('#jrRes'); if (b) b.hidden = true; } }, { signal: sig });
  document.addEventListener('langchange', () => { const q = root.querySelector('#jrQ')?.value || ''; frame(); draw(); if (q) root.querySelector('#jrQ').value = q; }, { signal: sig });
}
export { search as _search };
