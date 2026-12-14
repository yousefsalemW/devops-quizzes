// Site-wide motion: tool-logo rain behind the page, nav indicator + menu text scramble,
// social pill fill/roll/magnet, and the character head swap on the home page.
import { TOOLS } from './tools.js';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

/* ---------------- 1. tool rain ---------------- */
// Marks live in page coordinates, so they rain down the whole page; near the footer they land,
// rest for a moment, fade out and start again from the top. Three depths give a calm parallax.
function rain() {
  if (reduce || document.getElementById('rain')) return;
  const cv = document.createElement('canvas'); cv.id = 'rain'; cv.setAttribute('aria-hidden', 'true');
  document.body.prepend(cv);
  const ctx = cv.getContext('2d');
  const paths = TOOLS.map(t => new Path2D(t.d));
  const LAYERS = [ // size px, speed px/s, alpha
    { s: 22, v: 26, a: .45 }, { s: 32, v: 40, a: .7 }, { s: 44, v: 58, a: 1 },
  ];
  let W = 0, H = 0, dpr = 1, docH = 0, drops = [], ink = '#000', baseA = .07, mx = -1e4, my = -1e4;
  // shuffled bag: every mark shows once before any repeats, so the rain stays varied
  // screen y = page y - scroll * par: the front layer sits on the page, back layers lag behind
  const par = l => l === 2 ? 1 : 1 - (.75 + l * .125);
  let bag = [];
  const pick = () => {
    if (!bag.length) { bag = paths.map((_, i) => i); for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; } }
    return bag.pop();
  };
  function spawn(d, top) {
    const L = LAYERS[d.l];
    // placed relative to what is on screen now, so the view is always fed (top: just above the view)
    const scr = top ? -40 - Math.random() * H * .6 : -40 + Math.random() * (H + 40);
    d.p = pick(); d.x = Math.random() * W; d.y = scr + scrollY * par(d.l);
    d.r = (Math.random() - .5) * .6; d.vr = (Math.random() - .5) * .25; d.sw = Math.random() * 6.28;
    d.v = L.v * (.85 + Math.random() * .3); d.land = 0; d.fade = 1; d.ox = 0; d.oy = 0;
  }
  function build() {
    dpr = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    docH = Math.max(document.documentElement.scrollHeight, H);
    // marks are recycled around the viewport, so count them per screen, not per page
    const n = Math.round(Math.min(40, (W * H) / 90000));
    while (drops.length < n) { const d = { l: drops.length % 3 }; spawn(d, false); drops.push(d); }
    drops.length = n;
    const cs = getComputedStyle(document.documentElement);
    ink = cs.getPropertyValue('--rain-ink').trim() || '#2F3A40';
    baseA = parseFloat(cs.getPropertyValue('--rain-a')) || .07;
  }
  build();
  addEventListener('resize', build);
  document.addEventListener('themechange', () => setTimeout(build, 30));
  new ResizeObserver(() => { docH = Math.max(document.documentElement.scrollHeight, H); }).observe(document.body);
  addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; }, { passive: true });
  document.addEventListener('pointerleave', () => { mx = my = -1e4; });
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (document.hidden) return requestAnimationFrame(frame);
    const sy = scrollY, foot = document.querySelector('.foot');
    const floor = foot ? foot.getBoundingClientRect().top + sy : docH;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = ink;
    for (const d of drops) {
      const L = LAYERS[d.l], s = L.s;
      if (!d.land) {
        d.y += d.v * dt; d.r += d.vr * dt; d.sw += dt * .7;
        if (d.y + s / 2 >= floor) { d.y = floor - s / 2; d.land = now; }
        // fell out of the bottom of the view (or the view scrolled away): start again just above it
        else { const q = d.y - sy * par(d.l); if (q > H + 80 || q < -H * .7) { spawn(d, true); continue; } }
      } else if (now - d.land > 2600) {
        d.fade -= dt * 1.2; if (d.fade <= 0) { spawn(d, true); continue; }
      }
      const x = d.x + Math.sin(d.sw) * 10, y = d.y - sy * (1 - (.75 + d.l * .125));
      const ry = d.y - sy; // the front layer sits on the page, back layers lag behind a little
      const py = d.l === 2 ? ry : y;
      if (py < -60 || py > H + 60) continue;
      // the cursor gently pushes nearby marks aside
      const dx = x - mx, dy = py - my, dist = Math.hypot(dx, dy), R = 120;
      const tx = dist < R ? dx / dist * (R - dist) * .5 : 0, ty = dist < R ? dy / dist * (R - dist) * .5 : 0;
      d.ox += (tx - d.ox) * Math.min(1, dt * 6); d.oy += (ty - d.oy) * Math.min(1, dt * 6);
      ctx.save();
      ctx.globalAlpha = baseA * L.a * d.fade;
      ctx.translate(x + d.ox, py + d.oy); ctx.rotate(d.land ? 0 : d.r); ctx.scale(s / 24, s / 24); ctx.translate(-12, -12);
      ctx.fill(paths[d.p]);
      ctx.restore();
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

/* ---------------- 2. nav: sliding indicator + scramble ---------------- */
function nav() {
  const links = document.querySelector('header.nav .links'); if (!links) return;
  let bar = links.querySelector('.ind');
  if (!bar) { bar = document.createElement('i'); bar.className = 'ind'; bar.setAttribute('aria-hidden', 'true'); links.appendChild(bar); }
  const place = t => {
    if (!t) { bar.style.opacity = 0; return; }
    const r = t.getBoundingClientRect(), p = links.getBoundingClientRect();
    bar.style.opacity = 1; bar.style.width = r.width + 'px'; bar.style.transform = `translateX(${r.left - p.left}px)`;
  };
  links.addEventListener('pointerover', e => {
    const t = e.target.closest('.links > a, .ddbtn'); if (t) place(t);
  });
  links.addEventListener('pointerleave', () => place(null));
}

/* ---------------- 3. social pills: brand fill, handle roll, slight magnet ---------------- */
function pills() {
  document.querySelectorAll('.sp:not([data-fx])').forEach(a => {
    a.dataset.fx = 1;
    if (!fine || reduce) return;
    a.addEventListener('pointermove', e => {
      const r = a.getBoundingClientRect();
      a.style.setProperty('--mx', ((e.clientX - r.left) / r.width - .5) * 8 + 'px');
      a.style.setProperty('--my', ((e.clientY - r.top) / r.height - .5) * 6 + 'px');
    });
    a.addEventListener('pointerleave', () => { a.style.setProperty('--mx', '0px'); a.style.setProperty('--my', '0px'); });
  });
}

/* ---------------- run ---------------- */
export function fxMount() { nav(); pills(); }
rain();
