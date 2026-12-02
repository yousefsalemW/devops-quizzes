// Shared: theme, language (with RTL), mobile menu, local progress.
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
  try { localStorage.setItem('theme', t); } catch { }
  document.dispatchEvent(new CustomEvent('themechange', { detail: t }));
}
function setLang(l) {
  root.lang = l; root.dir = l === 'ar' ? 'rtl' : 'ltr';
  try { localStorage.setItem('lang', l); } catch { }
  document.querySelectorAll('.seg [data-set]').forEach(b => b.classList.toggle('on', b.dataset.set === l));
  document.dispatchEvent(new CustomEvent('langchange', { detail: l }));
}

function initChrome() {
  document.getElementById('themeBtn')?.addEventListener('click', () => setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark'));
  document.querySelectorAll('.seg [data-set]').forEach(b => b.addEventListener('click', () => setLang(b.dataset.set)));
  setLang(lang());
  const btn = document.getElementById('menuBtn'), dr = document.getElementById('drawer');
  btn?.addEventListener('click', e => {
    e.stopPropagation(); const open = dr.classList.toggle('open'); btn.setAttribute('aria-expanded', open);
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
