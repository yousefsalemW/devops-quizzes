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
  const pick = () => Math.floor(Math.random() * paths.length);
  function spawn(d, top) {
    const L = LAYERS[d.l];
    d.p = pick(); d.x = Math.random() * W; d.y = top ? -60 - Math.random() * 400 : Math.random() * docH;
    d.r = (Math.random() - .5) * .6; d.vr = (Math.random() - .5) * .25; d.sw = Math.random() * 6.28;
    d.v = L.v * (.85 + Math.random() * .3); d.land = 0; d.fade = 1; d.ox = 0; d.oy = 0;
  }
  function build() {
    dpr = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    docH = Math.max(document.documentElement.scrollHeight, H);
    // sparse: about one mark per 160k px² of page, split over the three depths
    const n = Math.round(Math.min(90, (W * docH) / 160000));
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
const GLYPHS = '01<>/{}[]=_-$#*';
function scramble(el) {
  if (el._scr || document.documentElement.lang === 'ar') return;
  const txt = el.textContent; let f = 0; const N = 14;
  el._scr = true;
  const id = setInterval(() => {
    f++;
    el.textContent = [...txt].map((c, i) => c === ' ' || i < (f / N) * txt.length ? c : GLYPHS[(Math.random() * GLYPHS.length) | 0]).join('');
    if (f >= N) { clearInterval(id); el.textContent = txt; el._scr = false; }
  }, 28);
}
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
    const m = e.target.closest('.ddmenu a bdi'); if (m && reduce === false) scramble(m);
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

/* ---------------- 4. character: hover lift, click = head becomes a tool ---------------- */
// Head circle on yousef.webp (618×1100): centre (310,100), radius 84.
const HEAD = { x: 310 / 618, y: 100 / 1100, r: 84 / 618 };
const SWAP = ['kubernetes', 'docker', 'terraform', 'jenkins', 'githubactions', 'ansible', 'linux', 'prometheus', 'grafana', 'helm', 'argo', 'git'];
function character() {
  const wrap = document.querySelector('.mewrap'); if (!wrap || wrap.dataset.fx) return;
  wrap.dataset.fx = 1;
  const img = wrap.querySelector('.me');
  const head = document.createElement('button');
  head.type = 'button'; head.className = 'head'; head.setAttribute('aria-label', 'Swap my head for a DevOps tool');
  const face = '<span class="f hd"><svg viewBox="0 0 24 24" aria-hidden="true"><path/></svg></span>';
  head.innerHTML = `<span class="coin">${face}${face}</span><span class="hname mono"></span>`;
  wrap.appendChild(head);
  const coin = head.querySelector('.coin'), faces = [...coin.children], nm = head.querySelector('.hname');
  faces[1].classList.add('back');
  const fit = () => {
    const w = img.offsetWidth, h = img.offsetHeight, d = HEAD.r * 2 * w;
    head.style.width = head.style.height = d + 'px';
    head.style.left = (HEAD.x * w - d / 2) + 'px'; head.style.top = (HEAD.y * h - d / 2) + 'px';
    faces.forEach(f => { f.style.backgroundSize = `${w}px ${h}px`; f.style.backgroundPosition = `${-(HEAD.x * w - d / 2)}px ${-(HEAD.y * h - d / 2)}px`; });
  };
  new ResizeObserver(fit).observe(img); fit();
  const paint = (f, idx) => {
    f.classList.toggle('hd', idx < 0); f.classList.toggle('tool', idx >= 0);
    if (idx >= 0) { const t = TOOLS.find(x => x.n === SWAP[idx]); f.querySelector('path').setAttribute('d', t.d); f.style.setProperty('--tc', t.c); }
  };
  let i = -1, vis = 0, turn = 0, busy = false;
  const step = () => {
    if (busy) return; busy = true;
    i = i + 1 >= SWAP.length ? -1 : i + 1;
    const hidden = faces[1 - vis]; paint(hidden, i);
    wrap.classList.add('swapped');
    nm.textContent = i >= 0 ? `${TOOLS.find(x => x.n === SWAP[i]).t} · ${i + 1}/${SWAP.length}` : '';
    nm.classList.toggle('on', i >= 0);
    turn += 180; coin.style.transform = `rotateY(${turn}deg)`; vis = 1 - vis;
    setTimeout(() => { if (i < 0) wrap.classList.remove('swapped'); busy = false; }, reduce ? 0 : 460);
  };
  head.addEventListener('click', step);
  img.addEventListener('click', step);
}

/* ---------------- run ---------------- */
export function fxMount() { nav(); pills(); character(); }
rain();
