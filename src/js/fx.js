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
  // brand colour per mark, and its luminance (to skip marks that would vanish on the current theme)
  const lum = h => { const n = parseInt(h.slice(1), 16), c = [n >> 16, n >> 8 & 255, n & 255].map(v => { v /= 255; return v <= .04 ? v / 12.9 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
  const COL = TOOLS.map(t => t.c || '#1FA39A'), LUM = COL.map(lum);
  // one calm accent at a time: every few seconds a single mark takes its real colour, then settles back
  // TOUCH: which attention touch is on (preview with ?touch=1..6, kept for the tab). 0 = calm rain only, 12 (default) = colour glint + cursor torch.
  const TOUCH = (() => { const q = new URLSearchParams(location.search).get('touch'); try { if (q != null) sessionStorage.setItem('touch', q); const v = q ?? sessionStorage.getItem('touch'); return v == null || v === '' ? 12 : +v || 0; } catch { return q == null ? 12 : +q || 0; } })();
  const t0 = performance.now(); let lastSy = scrollY, scrollE = 0; const pings = [];
  const TW = 1800; let twAt = performance.now() + 1200;
  const GLOW = 2600; let glowAt = performance.now() + 2500, glowD = null, glowT = 0;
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
    const n = Math.round(Math.min(60, (W * H) / 58000));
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
    // 6: scrolling energises the rain for a moment
    const vs = Math.abs(sy - lastSy) / Math.max(dt, .001); lastSy = sy; scrollE = Math.max(scrollE * Math.exp(-dt * 3), Math.min(1, vs / 1800));
    if ((TOUCH === 1 || TOUCH === 4 || TOUCH === 12) && now > glowAt && !glowD) {
      const dark = document.documentElement.dataset.theme === 'dark';
      const pool = drops.filter(d => d.l > 0 && !d.land && (() => { const q = d.y - sy * par(d.l); return q > H * .12 && q < H * .6; })()
        && (dark ? LUM[d.p] > .06 : LUM[d.p] < .7));
      if (pool.length) { glowD = pool[Math.floor(Math.random() * pool.length)]; glowT = now; if (TOUCH === 4) pings.push({ d: glowD, t: now }); }
      glowAt = now + 3500 + Math.random() * 2500;
    }
    if (glowD && now - glowT > GLOW) glowD = null;
    // extra quiet twinkles: other marks light up and fade back on their own (max 3 at once, no growth)
    if ((TOUCH === 1 || TOUCH === 12) && now > twAt) {
      twAt = now + 1300 + Math.random() * 1200;
      if (drops.filter(d => d.tw && now - d.tw < TW).length < 3) {
        const pool = drops.filter(d => d.l > 0 && !d.land && d !== glowD && !(d.tw && now - d.tw < TW) && (() => { const q = d.y - sy * par(d.l); return q > H * .08 && q < H * .8; })());
        if (pool.length) pool[Math.floor(Math.random() * pool.length)].tw = now;
      }
    }
    // the mark under the cursor, judged by where it would be without the push (it lights up while it moves away)
    let hov = null, hd = 1e9;
    if (mx > -1e3) for (const d of drops) { if (d.bx == null) continue; const r = LAYERS[d.l].s * .6 + 10, q = Math.hypot(d.bx - mx, d.by - my) - d.l * 4; if (q < r && q < hd) { hd = q; hov = d; } }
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
      // the cursor gently pushes nearby marks aside (the one under it also lights up, see hov)
      const dx = x - mx, dy = py - my, dist = Math.hypot(dx, dy), R = 120;
      const tx = dist < R ? dx / (dist || 1) * (R - dist) * .5 : 0, ty = dist < R ? dy / (dist || 1) * (R - dist) * .5 : 0;
      d.ox += (tx - d.ox) * Math.min(1, dt * 6); d.oy += (ty - d.oy) * Math.min(1, dt * 6);
      d.bx = x; d.by = py;
      d.sx = x + d.ox; d.sy = py + d.oy;
      // h = how much the mark shows its real colour (0..1), lift = extra size
      let h = 0, lift = 0;
      if ((TOUCH === 1 || TOUCH === 12) && d === glowD) { h = Math.sin(Math.PI * Math.min(1, (now - glowT) / GLOW)) ** 2; }
      if ((TOUCH === 1 || TOUCH === 12) && d.tw && now - d.tw < TW) h = Math.max(h, .85 * Math.sin(Math.PI * (now - d.tw) / TW) ** 2);
      // only the single mark under the cursor lights up and grows
      if (TOUCH === 2 || TOUCH === 12) { const c = d === hov ? 1 : 0; d.hv = (d.hv || 0) + (c - (d.hv || 0)) * Math.min(1, dt * 8); if (d.hv > .005) { h = Math.max(h, d.hv); lift = .35 * d.hv; } }
      if (TOUCH === 3) { const k = (now - t0) / 1000 - (d.l * .15 + (d.x / W) * .5); h = k < 0 ? 0 : k < .5 ? k / .5 : Math.max(0, 1 - (k - .5) / 2.2); }
      if (TOUCH === 4 && d === glowD) { h = .7 * Math.sin(Math.PI * Math.min(1, (now - glowT) / GLOW)); }
      if (TOUCH === 6) { h = scrollE * .8; lift = .1 * scrollE; }
      const intro = TOUCH === 3 ? Math.min(1, Math.max(0, ((now - t0) / 1000 - (d.l * .15 + (d.x / W) * .5)) / .5)) : 1;
      ctx.save();
      ctx.translate(d.sx, d.sy + (TOUCH === 3 ? (1 - intro) * -30 : 0)); ctx.rotate(d.land ? 0 : d.r * (1 - h)); ctx.scale(s / 24 * (1 + lift), s / 24 * (1 + lift)); ctx.translate(-12, -12);
      ctx.globalAlpha = baseA * L.a * d.fade * (1 - h) * intro; ctx.fillStyle = ink; ctx.fill(paths[d.p]);
      if (h > .01) { const dark = document.documentElement.dataset.theme === 'dark', okc = dark ? LUM[d.p] > .06 : LUM[d.p] < .7;
        ctx.globalAlpha = (baseA * L.a + (.55 - baseA * L.a) * h) * d.fade * intro; ctx.fillStyle = okc ? COL[d.p] : '#1FA39A'; ctx.fill(paths[d.p]); }
      ctx.restore();
      // the glinting mark also shows its tool name, small and quiet, so visitors learn the names
      if (d === glowD && (TOUCH === 1 || TOUCH === 12) && h > .02) {
        const rt = d.sx > W - 140; ctx.save(); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.font = '600 12px JBM, ui-monospace, monospace'; ctx.textBaseline = 'middle'; ctx.textAlign = rt ? 'right' : 'left';
        ctx.globalAlpha = .75 * h * d.fade; ctx.fillStyle = ink;
        ctx.fillText(TOOLS[d.p].t, d.sx + (rt ? -1 : 1) * (s * (1 + lift) / 2 + 8), d.sy);
        ctx.restore();
      }
    }
    if (TOUCH === 5) { // faint pipeline lines between nearby marks
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.strokeStyle = '#1FA39A'; ctx.lineWidth = 1;
      const v = drops.filter(d => d.sy > -40 && d.sy < H + 40 && d.l > 0);
      for (let i = 0; i < v.length; i++) for (let j = i + 1; j < v.length; j++) {
        const a = v[i], b = v[j], dd = Math.hypot(a.sx - b.sx, a.sy - b.sy); if (dd > 230) continue;
        ctx.globalAlpha = (1 - dd / 230) * .22 * a.fade * b.fade; ctx.beginPath(); ctx.moveTo(a.sx, a.sy); ctx.lineTo(b.sx, b.sy); ctx.stroke(); }
    }
    if (TOUCH === 4) { // a soft sonar ring from the chosen mark
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.strokeStyle = '#1FA39A'; ctx.lineWidth = 1.5;
      for (let i = pings.length - 1; i >= 0; i--) { const p = pings[i], k = (now - p.t) / 1800; if (k > 1) { pings.splice(i, 1); continue; }
        ctx.globalAlpha = .45 * (1 - k); ctx.beginPath(); ctx.arc(p.d.sx, p.d.sy, 14 + k * 70, 0, 6.283); ctx.stroke(); }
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
  // one pill stays active while the pointer moves down the list: the gaps between pills belong to the
  // nearest pill, so the hover never drops out between them (no dip / flicker while sweeping)
  if (fine && !reduce) document.querySelectorAll('.soc:not([data-fx])').forEach(soc => {
    soc.dataset.fx = 1; let on = null;
    const set = a => { if (a === on) return; on?.classList.remove('hov'); on = a; a?.classList.add('hov'); };
    soc.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      let best = null, bd = 1e9;
      for (const a of soc.querySelectorAll('.sp')) { const r = a.getBoundingClientRect(); if (e.clientX < r.left - 12 || e.clientX > r.right + 12) continue;
        const d = e.clientY < r.top ? r.top - e.clientY : e.clientY > r.bottom ? e.clientY - r.bottom : 0; if (d < bd) { bd = d; best = a; } }
      set(bd <= 24 ? best : null);
    });
    soc.addEventListener('pointerleave', () => set(null));
  });
  // magnet: the active pill leans a few px toward the cursor. It uses the `translate` property, eased per
  // frame in JS, so the spring on `transform: scale()` is not restarted by every mouse move (no wobble)
  document.querySelectorAll('.sp:not([data-fx])').forEach(a => {
    a.dataset.fx = 1;
    if (!fine || reduce) return;
    let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
    const tick = () => { cx += (tx - cx) * .2; cy += (ty - cy) * .2;
      if (Math.abs(tx - cx) + Math.abs(ty - cy) < .05 && !tx && !ty) { cx = cy = 0; a.style.translate = ''; raf = 0; return; }
      a.style.translate = `${cx.toFixed(2)}px ${cy.toFixed(2)}px`; raf = requestAnimationFrame(tick); };
    const go = () => { if (!raf && a.closest('.soc.ready')) raf = requestAnimationFrame(tick); };
    a.addEventListener('pointermove', e => { const r = a.getBoundingClientRect(); tx = ((e.clientX - r.left) / r.width - .5) * 8; ty = ((e.clientY - r.top) / r.height - .5) * 6; go(); });
    a.addEventListener('pointerleave', () => { tx = ty = 0; go(); });
  });
}

/* ---------------- run ---------------- */
export function fxMount() { nav(); pills(); }
rain();
