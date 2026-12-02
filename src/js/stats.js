import { tr, fmt } from './common.js';
import { stats } from './db.js';
import { VIDEOS } from '../content/index.mjs';

export function mount(sig) {
const body = document.getElementById('statsBody');
const L = (en, ar) => `<span data-l="en">${en}</span><span data-l="ar">${ar}</span>`;
(async () => {
  const d = await stats.read();
  if (!d) { body.innerHTML = `<p class="lead" style="margin-top:20px">${L('Stats will appear here once the site is live.', 'الإحصائيات هتظهر هنا أول ما الموقع يشتغل.')}</p>`; return; }
  const g = d.global, acc = g.answers ? Math.round(g.correct / g.answers * 100) : 0;
  const avgStars = g.completions ? (g.stars / g.completions).toFixed(1) : '0';
  let h = `<div class="kpis">
   <div class="kpi"><span>${L('Plays', 'مرات اللعب')}</span><b>${fmt(g.plays || 0)}</b></div>
   <div class="kpi"><span>${L('Levels completed', 'مستويات خلصت')}</span><b>${fmt(g.completions || 0)}</b></div>
   <div class="kpi"><span>${L('Correct answers', 'إجابات صح')}</span><b>${acc}%</b></div>
   <div class="kpi"><span>${L('Avg. stars', 'متوسط النجوم')}</span><b>${avgStars} ★</b></div>
   <div class="kpi"><span>${L('Products shipped', 'Products اتشحنت')}</span><b>${fmt(g.loops || 0)}</b></div></div>`;
  for (const v of VIDEOS) {
    h += `<h2 style="font-family:Brico;font-size:28px;margin-top:44px">${L(v.nav.en, v.nav.ar)}</h2><table class="tbl"><tr><th>${L('LEVEL', 'المستوى')}</th><th>${L('PLAYS', 'لعب')}</th><th>${L('DONE', 'خلص')}</th><th>${L('AVG ★', 'متوسط ★')}</th><th>${L('AVG TIME', 'متوسط الوقت')}</th><th>${L('ATTEMPTS', 'المحاولات')}</th></tr>`;
    v.levels.forEach((l, i) => {
      const s = d.levels[l.id] || {}; const c = s.completions || 0;
      h += `<tr><td><b>${String(i + 1).padStart(2, '0')}</b> ${L(l.title.en, l.title.ar)}</td><td>${fmt(s.plays || 0)}</td><td>${fmt(c)}</td><td>${c ? (s.stars / c).toFixed(1) : '–'}</td><td>${c ? Math.round(s.seconds / c) + 's' : '–'}</td><td>${c ? (s.attempts / c).toFixed(1) : '–'}</td></tr>`;
    });
    h += `</table>`;
  }
  // insights: most-missed questions (helps decide what to explain better)
  const rows = [];
  for (const v of VIDEOS) v.levels.forEach(l => l.pool.forEach((q, i) => { const s = d.questions[`${l.id}-${i}`]; if (s && s.seen >= 3) rows.push({ q, s, v }); }));
  rows.sort((a, b) => a.s.correct / a.s.seen - b.s.correct / b.s.seen);
  if (rows.length) {
    h += `<h2 id="insights" style="font-family:Brico;font-size:28px;margin-top:44px">${L('Hardest questions', 'أصعب الأسئلة')}</h2><table class="tbl"><tr><th>${L('QUESTION', 'السؤال')}</th><th>${L('VIDEO', 'الفيديو')}</th><th>${L('CORRECT', 'صح')}</th><th></th></tr>`;
    rows.slice(0, 10).forEach(({ q, s, v }) => { const p = Math.round(s.correct / s.seen * 100); h += `<tr><td>${L(q.q.en, q.q.ar)}</td><td>${v.nav.en}</td><td class="mono">${p}% · ${s.seen}</td><td><div class="bar2"><i style="width:${p}%"></i></div></td></tr>`; });
    h += `</table>`;
  }
  body.innerHTML = h;
})();
}
