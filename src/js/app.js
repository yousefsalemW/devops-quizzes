// Single entry for every page. After the first page load the site navigates without reloading,
// so the sound engine (which browsers only start after a click) keeps running across pages.
import { sfx, fxMount } from './common.js';
const pages = {
  home: () => import('./home.js'), video: () => import('./video.js'),
  play: () => import('./play.js'), stats: () => import('./stats.js'),
};
let ctrl = null;
async function mount() {
  ctrl?.abort(); ctrl = new AbortController();
  const key = document.body.dataset.page; const load = pages[key];
  if (load) (await load()).mount(ctrl.signal);
  fxMount();
}
function sameSite(a) {
  if (!a || a.target === '_blank' || a.hasAttribute('download') || a.origin !== location.origin) return false;
  const href = a.getAttribute('href') || ''; if (href.startsWith('#')) return false;
  return !/\.(webp|png|jpg|mp4|pdf|zip)$/i.test(a.pathname);
}
async function go(url, push = true) {
  try {
    const res = await fetch(url, { headers: { accept: 'text/html' } }); if (!res.ok && res.status !== 404) throw 0;
    const doc = new DOMParser().parseFromString(await res.text(), 'text/html');
    const keep = new Set([...document.body.children].filter(e => e.matches('header.nav, nav.drawer, #rain')));
    [...document.body.children].forEach(e => { if (!keep.has(e) && !e.matches('script[type="module"]')) e.remove(); });
    const nn = doc.querySelector('header.nav .links'); const on = document.querySelector('header.nav .links'); if (nn && on) on.innerHTML = nn.innerHTML;
    const nd = doc.querySelector('nav.drawer'), od = document.querySelector('nav.drawer'); if (nd && od) { od.innerHTML = nd.innerHTML; od.classList.remove('open'); }
    [...doc.body.children].forEach(e => { if (!e.matches('header.nav, nav.drawer, #rain, script[type="module"]')) document.body.appendChild(document.importNode(e, true)); });
    document.body.dataset.page = doc.body.dataset.page || '';
    document.title = doc.title;
    const d = doc.querySelector('meta[name="description"]'); if (d) document.querySelector('meta[name="description"]')?.setAttribute('content', d.content);
    if (push) history.pushState({}, '', url);
    scrollTo(0, 0);
    await mount();
  } catch { location.href = url; }
}
document.addEventListener('click', e => {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const a = e.target.closest('a'); if (!sameSite(a)) return;
  e.preventDefault(); go(a.href);
});
addEventListener('popstate', () => go(location.href, false));
mount();
export { sfx };
