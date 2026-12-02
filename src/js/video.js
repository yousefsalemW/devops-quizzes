import { progress, sfx } from './common.js';
import { stats } from './db.js';
import { byId } from '../content/index.mjs';

export function mount(sig) {
stats.visit();
const v = byId[document.querySelector('main[data-video]')?.dataset.video];
if (v) {
  const done = v.levels.filter(l => progress.get(l.id)).length;
  document.querySelectorAll('#lvlBar i').forEach(i => i.classList.toggle('d', !!progress.get(i.dataset.id)));
  const n = document.getElementById('lvlN'); if (n) n.textContent = `${done}/${v.levels.length}`;
}
// Play the YouTube video right here (it still streams from YouTube and counts as a view; the YouTube logo inside opens youtube.com)
const player = document.getElementById('player');
function play(start = 0) {
  const id = player.dataset.yt; const box = player.querySelector('.in');
  box.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1&playsinline=1&start=${start}" title="YouTube video" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
  player.classList.add('on'); player.removeAttribute('href');
}
player?.addEventListener('click', e => { if (player.classList.contains('on')) return; e.preventDefault(); sfx.open(); play(0); });
document.querySelectorAll('.pic[data-t]').forEach(a => a.addEventListener('click', e => {
  e.preventDefault(); sfx.open(); play(+a.dataset.t); player.scrollIntoView({ behavior: 'smooth', block: 'center' });
}));
}
