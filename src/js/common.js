// Shared: theme, language (with RTL), mobile menu, sound toggle, local progress.
import { sfx } from './sfx.js';
import { fxMount } from './fx.js';
export { fxMount };
export { sfx };
const root = document.documentElement;
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } },
};
export { store };

export const lang = () => (root.lang === 'ar' ? 'ar' : 'en');
export const tr = o => (o && typeof o === 'object' && 'en' in o ? o[lang()] : o);

function setTheme(t) {
  root.dataset.theme = t;
  try { sessionStorage.setItem('theme', t); localStorage.removeItem('theme'); } catch { }
  document.dispatchEvent(new CustomEvent('themechange', { detail: t }));
}
function setLang(l) {
  root.lang = l; root.dir = l === 'ar' ? 'rtl' : 'ltr';
  try { localStorage.setItem('lang', l); } catch { }
  document.querySelectorAll('.seg [data-set]').forEach(b => b.classList.toggle('on', b.dataset.set === l));
  document.dispatchEvent(new CustomEvent('langchange', { detail: l }));
}

function initChrome() {
  document.getElementById('themeBtn')?.addEventListener('click', () => { setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark'); sfx.toggle(root.dataset.theme === 'dark'); });
  document.querySelectorAll('.seg [data-set]').forEach(b => b.addEventListener('click', () => { setLang(b.dataset.set); sfx.toggle(true); }));
  const sb = document.getElementById('soundBtn');
  const paint = m => { sb?.classList.toggle('off', m); sb?.setAttribute('aria-pressed', String(m)); };
  paint(sfx.muted); sfx.onMute(paint);
  sb?.addEventListener('click', () => { const m = !sfx.muted; if (!m) sfx.setMuted(false); setTimeout(() => sfx.toggle(!m), 30); if (m) setTimeout(() => sfx.setMuted(true), 90); });
  // gentle UI sounds: hover on interactive things, click on press
  const sel = 'a,button,.opt,.node,.chipd,.oitem,.lvn,.scard';
  let hovered = null;
  document.addEventListener('pointerover', e => { const t = e.target.closest?.(sel); if (t && t !== hovered && e.pointerType === 'mouse' && !t.classList.contains('sp')) { hovered = t; sfx.hover(); } if (!t) hovered = null; });
  document.addEventListener('click', e => { const t = e.target.closest?.('a,button'); if (t && !t.closest('#soundBtn,#themeBtn,.seg,.opt,.tfbtns,.sp,#enter')) sfx.click(); });
  setLang(lang());
  // nav dropdowns: hover/focus open them on desktop; a click toggles them for touch screens
  document.addEventListener('click', e => {
    const b = e.target.closest?.('.ddbtn'); const dd = b?.parentElement;
    document.querySelectorAll('.dd.open').forEach(x => { if (x !== dd || e.target.closest('.ddmenu')) { x.classList.remove('open'); x.querySelector('.ddbtn')?.setAttribute('aria-expanded', 'false'); } });
    if (b) { const open = dd.classList.toggle('open'); b.setAttribute('aria-expanded', String(open)); }
  });
  const btn = document.getElementById('menuBtn'), dr = document.getElementById('drawer');
  btn?.addEventListener('click', e => {
    e.stopPropagation(); const open = dr.classList.toggle('open'); btn.setAttribute('aria-expanded', open); if (open) sfx.open();
  });
  document.addEventListener('click', e => { if (dr?.classList.contains('open') && !dr.contains(e.target)) { dr.classList.remove('open'); btn.setAttribute('aria-expanded', false); } });
}
initChrome();

// ---------- progress (this device only) ----------
const PKEY = 'yas.progress.v1';
export const progress = {
  all() { return store.get(PKEY, {}); },
  get(levelId) { return this.all()[levelId]; },
  save(levelId, r) {
    const all = this.all(); const old = all[levelId];
    if (!old || r.stars > old.stars || (r.stars === old.stars && r.score > old.score)) all[levelId] = { ...r, at: Date.now() };
    else all[levelId] = { ...old, plays: (old.plays || 1) + 1 };
    store.set(PKEY, all);
  },
};
export const fmt = n => n >= 10000 ? (n / 1000).toFixed(1).replace('.0', '') + 'k' : n.toLocaleString('en-US');
