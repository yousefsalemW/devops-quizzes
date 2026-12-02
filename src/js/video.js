import { progress } from './common.js';
import { stats } from './db.js';
import { byId } from '../content/index.mjs';
stats.visit();
const v = byId[document.querySelector('main[data-video]')?.dataset.video];
if (v) {
  const done = v.levels.filter(l => progress.get(l.id)).length;
  document.querySelectorAll('#lvlBar i').forEach(i => i.classList.toggle('d', !!progress.get(i.dataset.id)));
  const n = document.getElementById('lvlN'); if (n) n.textContent = `${done}/${v.levels.length}`;
}
