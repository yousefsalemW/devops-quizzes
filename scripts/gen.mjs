// Static page generator: writes every HTML page from src/content/*.mjs, then Vite bundles them.
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { VIDEOS, SITE, GROUPS, byId } from '../src/content/index.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const L = (o, tag = 'span', cls = '') => typeof o === 'string' ? o
  : `<${tag} data-l="en"${cls ? ` class="${cls}"` : ''}>${o.en}</${tag}><${tag} data-l="ar"${cls ? ` class="${cls}"` : ''}>${o.ar}</${tag}>`;
const T = { // UI strings
  home: { en: 'Home', ar: 'الرئيسية' }, stats: { en: 'Stats', ar: 'الإحصائيات' },
  play: { en: 'Play the quiz', ar: 'العب الكويز' }, test: { en: 'Test yourself', ar: 'اختبر نفسك' },
  watch: { en: 'Watch on YouTube', ar: 'اتفرج على يوتيوب' }, review: { en: 'Quick review', ar: 'مراجعة سريعة' },
  saved: { en: 'Saved on this device. No sign-up.', ar: 'بيتحفظ على جهازك. من غير تسجيل.' },
  levels: { en: 'levels', ar: 'مستويات' }, parts: { en: 'parts', ar: 'أجزاء' },
  min: { en: 'min read', ar: 'دقايق قراية' },
};
const ICON = {
  moon: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>',
  sun: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
  snd: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/><path class="w1" d="M15.5 8.5a5 5 0 0 1 0 7"/><path class="w2" d="M18.5 5.5a9 9 0 0 1 0 13"/><path class="x" d="m16 9 6 6m0-6-6 6"/></svg>',
  dots: '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>',
  pad: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><rect x="2" y="7" width="20" height="12" rx="5"/><path d="M7 11v4M5 13h4"/><circle cx="16" cy="12" r="1" fill="currentColor"/><circle cx="18" cy="14.5" r="1" fill="currentColor"/></svg>',
  play: '<svg width="36" height="36" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5z" fill="var(--on-gold)"/></svg>',
  clock: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="13" r="7"/><path d="M12 10v3l2 2M5 4 2 7M19 4l3 3"/></svg>',
  pin: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
  hand: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M9 11V5a2 2 0 1 1 4 0v6M13 10V4a2 2 0 1 1 4 0v8M17 9a2 2 0 1 1 4 0v5a7 7 0 0 1-7 7h-1a7 7 0 0 1-6-3l-3-5a2 2 0 0 1 3-2l2 2"/></svg>',
};

function head({ title, desc, path, image = '/img/og_home.jpg', entry }) {
  return `<!doctype html>
<html lang="en" dir="ltr" data-theme="dark">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${title}</title>
<meta name="description" content="${desc}">
<link rel="canonical" href="${SITE.url}${path}">
<meta property="og:type" content="website"><meta property="og:site_name" content="${SITE.name}">
<meta property="og:title" content="${title}"><meta property="og:description" content="${desc}">
<meta property="og:url" content="${SITE.url}${path}"><meta property="og:image" content="${SITE.url}${image}">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#1F2427">
<link rel="icon" href="/favicon.png" type="image/png"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preload" href="/fonts/bricolage-grotesque-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/dm-sans-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<script>(function(){try{var s=localStorage,d=document.documentElement,u=new URLSearchParams(location.search);var ss=sessionStorage;if(u.get('theme'))ss.setItem('theme',u.get('theme'));if(u.get('lang'))s.setItem('lang',u.get('lang'));if(u.has('nointro')){s.setItem('introSeen','true');sessionStorage.setItem('introShown','1')}t=ss.getItem('theme')==='light'?'light':'dark',l=s.getItem('lang')||'en';d.dataset.theme=t;d.lang=l;d.dir=l==='ar'?'rtl':'ltr'}catch(e){}})()</script>
<link rel="stylesheet" href="/src/css/site.css">
<script type="module" src="/src/js/app.js"></script>
</head>
<body data-page="${entry}">`;
}

function nav(active) {
  const cur = id => id === active ? ' class="on" aria-current="page"' : '';
  const soonTag = L({ en: 'soon', ar: 'قريبًا' });
  const items = g => [
    ...g.videos.map(id => byId[id]).map(v => `<a href="${v.path}"${cur(v.id)}><bdi>${L(v.nav)}</bdi></a>`),
    ...(g.soon || []).map(t => `<span class="soon" aria-disabled="true"><bdi>${L(t)}</bdi><small class="mono">${soonTag}</small></span>`),
  ].join('');
  const caret = '<svg class="caret" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
  const a = `<a href="/"${cur('home')}><bdi>${L(T.home)}</bdi></a>` + GROUPS.map(g =>
    `<div class="dd${g.videos.includes(active) ? ' on' : ''}"><button type="button" class="ddbtn" aria-haspopup="true" aria-expanded="false"><bdi>${L(g.label)}</bdi>${caret}</button><div class="ddmenu">${items(g)}</div></div>`).join('');
  const d = `<a href="/"${cur('home')}>${L(T.home)}</a>` + GROUPS.map(g =>
    `<div class="dgrp mono">${L(g.label)}</div>${items(g)}`).join('');
  return `<header class="nav">
 <a class="brand" href="/"><img src="/img/avatar.webp" alt="" width="40" height="40"><span>${SITE.name}</span><svg class="tux" viewBox="0 0 32 36" width="25" height="28" aria-hidden="true"><g class="tb"><ellipse cx="16" cy="21" rx="10.5" ry="13" fill="#1F2427"/><ellipse cx="16" cy="24" rx="7" ry="9.5" fill="#F4F1EA"/><circle cx="16" cy="9.5" r="7.5" fill="#1F2427"/><ellipse cx="13.2" cy="8.6" rx="2.1" ry="2.6" fill="#fff"/><ellipse cx="18.8" cy="8.6" rx="2.1" ry="2.6" fill="#fff"/><circle cx="13.6" cy="9.2" r="1.05" fill="#1F2427"/><circle cx="18.4" cy="9.2" r="1.05" fill="#1F2427"/><path d="M12.6 12.4q3.4-2.2 6.8 0-3.4 3.2-6.8 0z" fill="#F2B51C"/><path d="M6 33.5q3-3.4 8 0zM18 33.5q5-3.4 8 0z" fill="#F2B51C"/></g><path class="wing" d="M26.2 17q4.6 4 2.4 10.6-2.4-3-3.8-5.6z" fill="#1F2427"/><path d="M5.8 17q-4.6 4-2.4 10.6 2.4-3 3.8-5.6z" fill="#1F2427"/></svg></a>
 <nav class="links" aria-label="Main">${a}</nav>
 <div class="tools">
  <button class="iconbtn" id="soundBtn" aria-label="Sound on / off" aria-pressed="false">${ICON.snd}</button>
  <button class="iconbtn" id="themeBtn" aria-label="Toggle light / dark"><span class="i-moon">${ICON.moon}</span><span class="i-sun">${ICON.sun}</span></button>
  <div class="seg" role="group" aria-label="Language"><button data-set="en">EN</button><button data-set="ar">ع</button></div>
  <button class="iconbtn menu-btn" id="menuBtn" aria-label="Menu" aria-expanded="false">${ICON.dots}</button>
 </div>
</header>
<nav class="drawer" id="drawer" aria-label="Mobile">${d}<a href="/stats/"${active === 'stats' ? ' class="on"' : ''}>${L(T.stats)}</a></nav>`;
}

const foot = `<footer class="foot">
 <span>© ${new Date().getFullYear()} ${SITE.name}</span>
 <a href="/stats/">${L(T.stats)}</a>
 <a href="https://portfolio-phi-beige-14.vercel.app/" target="_blank" rel="noopener">${L({ en: 'Portfolio ↗', ar: 'البورتفوليو ↗' })}</a>
 <span class="r mono">${L({ en: 'built &amp; deployed with CI/CD · <a href="https://github.com/yousefsalemW" target="_blank" rel="noopener">view source</a>', ar: 'اتبنى واتنشر بـ CI/CD · <a href="https://github.com/yousefsalemW" target="_blank" rel="noopener">الكود</a>' })}</span>
</footer>`;

function out(rel, html) { const p = join(ROOT, rel); mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, html); console.log('wrote', rel); }

/* ---------------- HOME ---------------- */
const sp = (list, sm) => list.map(([k, h, url], i) => `<a class="sp${sm ? ' sm' : ''}" style="--i:${i + (sm ? SITE.socials.work.length : 0)}" href="${url}" target="_blank" rel="noopener" data-soc="${k}"><img src="/soc/${k}.webp" alt="" width="30" height="30"><span class="rl"><span data-t="${h}">${h}</span></span><span class="go mono">open ↗</span></a>`).join('');
out('index.html', head({ title: `${SITE.name} — learn DevOps by playing`, desc: 'Drag your app through the DevOps lifecycle, then test yourself with interactive quizzes on each video — by Yousef A Salem.', path: '/', entry: 'home' }) + nav('home') + `
<div class="intro" id="intro" hidden>
 <div class="introrow"><img id="introImg" class="introimg" alt="" width="330" height="800"><div class="luck" id="luck" lang="ar" dir="rtl">بالتوفيق</div></div>
 <button class="btn ghost skip" id="skip">${L({ en: 'Skip', ar: 'تخطّي' })}</button>
</div>
<main class="hero">
 <section>
  <div class="tag">${L({ en: '// learn devops by doing', ar: '// اتعلّم DevOps بالتجربة' })}</div>
  <h1>${L({ en: 'Ship the product<br><em>through <span class="ul">every<svg viewBox="0 0 100 12" preserveAspectRatio="none" aria-hidden="true"><path d="M2,8 C25,2 60,1 98,6" stroke="var(--orange)" stroke-width="3.2" fill="none" stroke-linecap="round"/></svg></span> stage.</em>', ar: 'وصّل الـ product<br><em>لكل <span class="ul">مرحلة<svg viewBox="0 0 100 12" preserveAspectRatio="none" aria-hidden="true"><path d="M2,8 C25,2 60,1 98,6" stroke="var(--orange)" stroke-width="3.2" fill="none" stroke-linecap="round"/></svg></span>.</em>' })}</h1>
  <p class="lead">${L({ en: 'Drag the box around the DevOps lifecycle and watch your app grow at every stage — then test yourself on each video.', ar: 'اسحب الصندوق على مراحل الـ DevOps Lifecycle وشوف التطبيق بيكبر في كل مرحلة — وبعدين اختبر نفسك في كل فيديو.' })}</p>
  <div class="game" id="game">
   <div class="bar"><span class="mono" style="font-size:13px;color:var(--muted)" id="stageTxt">STAGE 1/8 · PLAN</span><span class="pill-ok mono" id="okPill"></span>
    <div class="steps" id="steps">${'<i></i>'.repeat(8)}</div></div>
   <div class="board" id="board">
    <img class="lc" src="/img/lifecycle.webp?v=2" alt="DevOps lifecycle: Plan, Code, Build, Test, Release, Deploy, Operate, Monitor" width="1836" height="989">
    <svg class="fx" id="fx" viewBox="0 0 1836 989" preserveAspectRatio="none" aria-hidden="true">
     <defs><linearGradient id="trg" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1836" y2="0"><stop offset="0" stop-color="#1FA39A"/><stop offset="1" stop-color="#5FC9BF"/></linearGradient><filter id="blur"><feGaussianBlur stdDeviation="9"/></filter></defs>
     <path id="trailGlow" d="" stroke="url(#trg)" stroke-width="40" fill="none" stroke-linecap="round" filter="url(#blur)" opacity=".85"/>
     <path id="trailDots" d="" stroke="#fff" stroke-width="9" fill="none" stroke-linecap="round" stroke-dasharray="3 26"/>
     <path id="track" d="" fill="none" stroke="none"/>
    </svg>
    <div class="burst" id="burst"></div>
    <img class="arrow3d" id="arrow" src="/img/arrow.webp?v=2" alt="" width="280" height="280">
    <div class="prod" id="prod" role="slider" tabindex="0" aria-label="Product — drag along the lifecycle" aria-valuemin="1" aria-valuemax="8" aria-valuenow="1"><img src="/img/p0.webp?v=2" alt="" width="360" height="360"><span class="plab mono" id="plab" aria-hidden="true"></span></div>
    <div class="toast" id="toast"></div>
   </div>
   <div class="hint mono">${ICON.hand}${L({ en: 'drag the box', ar: 'اسحب الصندوق' })}</div>
   <div class="tx" id="tx" dir="ltr" aria-live="polite"><pre id="txPre"></pre><button class="tb1" id="txBtn" type="button" hidden>run ▸</button></div>
  </div>
  <div class="stats-line mono" id="statsLine"></div>
 </section>
 <aside class="side">
  <div class="mewrap"><img class="me" src="/img/yousef.webp" alt="Yousef A Salem" width="618" height="1100"></div>
  <div class="soc" id="soc">
   ${sp(SITE.socials.work)}
   <div class="hr"></div>${sp(SITE.socials.social, true)}
  </div>
 </aside>
</main>
${foot}
</body></html>`);

/* ---------------- VIDEO PAGES ---------------- */
function extra(e) {
  if (!e) return '';
  if (e.type === 'quote') return `<div class="q">${L(e)}</div>`;
  if (e.type === 'examples') return `<div class="ex">${e.items.map(it => `<div>${ICON[it.icon]}<span>${L({ en: `<strong>${it.en[0]}</strong>${it.en[1]}`, ar: `<strong>${it.ar[0]}</strong>${it.ar[1]}` })}</span></div>`).join('')}</div>`;
  if (e.type === 'chips') return `<div class="chips">${e.items.map((c, i) => `<span class="c${i % 3}">${c}</span>`).join('')}${e.more ? `<span class="more">${L(e.more)}</span>` : ''}</div>`;
  if (e.type === 'chat') return `<div class="bub">${e.lines.map(l => `<div class="${l.who}"><small>${l.who === 'dev' ? 'DEVELOPER' : 'OPERATIONS'}</small>${L(l)}</div>`).join('')}</div>${e.quote ? `<div class="q">${L(e.quote)}</div>` : ''}`;
  if (e.type === 'teams') return `<div class="teams"><div class="dev">${L({ en: `<strong>${e.dev.en[0]}</strong>${e.dev.en[1]}`, ar: `<strong>${e.dev.ar[0]}</strong>${e.dev.ar[1]}` })}</div><div class="ops">${L({ en: `<strong>${e.ops.en[0]}</strong>${e.ops.en[1]}`, ar: `<strong>${e.ops.ar[0]}</strong>${e.ops.ar[1]}` })}</div></div>`;
  if (e.type === 'env') return `<table class="env"><tr><th></th><th>DEV</th><th>OPS</th></tr>${e.rows.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td><td class="x">${r[2]}</td></tr>`).join('')}</table>`;
  if (e.type === 'lifecycle') return `<div class="lcrow">${['Plan', 'Code', 'Build', 'Test'].map(s => `<span class="d">${s}</span>`).join('<em>→</em>')}<em>→</em>${['Release', 'Deploy', 'Operate', 'Monitor'].map(s => `<span class="o">${s}</span>`).join('<em>→</em>')}</div>`;
  return '';
}
for (const v of VIDEOS) {
  const yt = s => `${v.youtube}${v.youtube.includes('?') ? '&' : '?'}t=${s}`;
  const ytLink = s => v.youtube.includes('youtu') && !v.youtube.includes('@') ? yt(s) : v.youtube;
  const chs = v.chapters.map((c, i) => `
 <article class="ch${i % 2 ? ' rev' : ''}" id="part-${i + 1}">
  <div class="no" aria-hidden="true">${String(i + 1).padStart(2, '0')}</div>
  <a class="pic" data-t="${c.s}" href="${ytLink(c.s)}" target="_blank" rel="noopener"><img src="${c.img}" alt="" loading="lazy" width="960" height="540"><span class="mono">▶ ${c.t}</span></a>
  <div><span class="ts mono">${c.t} — ${L(c.label)}</span><h3>${L(c.title)}</h3>
   <ul>${c.points.en.map((p, j) => `<li>${L({ en: p, ar: c.points.ar[j] })}</li>`).join('')}</ul>${extra(c.extra)}</div>
 </article>`).join('');
  const readMin = Math.max(2, Math.round(v.chapters.length / 2));
  out(`${v.path.slice(1)}index.html`, head({ title: v.seo.title, desc: v.seo.desc, path: v.path, image: `/img/og_${v.id}.jpg`, entry: 'video' }) + nav(v.id) + `
<main class="wrap" data-video="${v.id}">
 <div class="tag">${L(v.tag)}</div>
 <h1 class="vh1">${L(v.title)}</h1>
 <p class="lead">${L(v.lead)}</p>
 <div class="quizbar">
  <a class="btn" href="/play/?v=${v.id}">${ICON.pad}${L(T.play)} <span class="arr">→</span></a>
  <div class="meta"><b>${v.levels.length} ${L(T.levels)}</b><span>${L(T.saved)}</span></div>
  <div class="lvls" id="lvlBar"><span class="n mono" id="lvlN">0/${v.levels.length}</span>${v.levels.map(l => `<i data-id="${l.id}"></i>`).join('')}</div>
 </div>
 <a class="vid${v.vertical ? ' vert' : ''}" id="player" data-yt="${v.youtube.split('/').pop().split('?')[0]}" href="${v.youtube}" target="_blank" rel="noopener" aria-label="Play video"><div class="frame"><div class="in"><img src="${v.cover}" alt="" width="${v.vertical ? 720 : 1280}" height="${v.vertical ? 1280 : 720}"><div class="play"${v.playAt ? ` style="left:${v.playAt[0]};top:${v.playAt[1]}"` : ''}>${ICON.play}</div><span class="dur mono">${v.duration}</span><span class="yt">${L({ en: 'Play here', ar: 'شغّل هنا' })} ▶</span></div></div></a>
 <a class="ytlink mono" href="${v.youtube}" target="_blank" rel="noopener">${L(T.watch)} ↗</a>
 <div class="rh"><h2>${L(T.review)}</h2><span class="mono" style="color:var(--muted);font-size:14px">${v.chapters.length} ${L(T.parts)} · ${readMin} ${L(T.min)}</span></div>
 <nav class="toc">${v.chapters.map((c, i) => `<a href="#part-${i + 1}"><b>${c.t}</b>${L(c.label)}</a>`).join('')}</nav>
 ${chs}
 <section class="key"><div class="t"><h4>${L(v.takeaways.title)}</h4><a class="btn" href="/play/?v=${v.id}">${L(T.test)} <span class="arr">→</span></a></div>
  ${v.takeaways.items.map(k => `<div class="k"><div class="n mono">${L(k.k)}</div><strong>${L(k.h)}</strong><p>${L(k.p)}</p></div>`).join('')}</section>
</main>
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'VideoObject', name: v.seo.title, description: v.seo.desc, thumbnailUrl: SITE.url + v.cover, uploadDate: '2026-11-01', embedUrl: v.youtube })}</script>
${foot}
</body></html>`);
}

/* ---------------- PLAY ---------------- */
out('play/index.html', head({ title: `Quiz — ${SITE.name}`, desc: 'Interactive DevOps quiz levels: connect, sort, order, swipe and more.', path: '/play/', entry: 'play' }) + nav('') + `
<main class="play" id="app"></main>
${foot}
</body></html>`);

/* ---------------- STATS ---------------- */
out('stats/index.html', head({ title: `Stats — ${SITE.name}`, desc: 'Anonymous stats: plays, completions, stars and accuracy.', path: '/stats/', entry: 'stats' }) + nav('stats') + `
<main class="wrap" id="statsApp"><div class="tag">${L({ en: 'anonymous · live', ar: 'من غير أسماء · لايف' })}</div><h1 class="vh1">${L({ en: 'Stats', ar: 'الإحصائيات' })}</h1><div id="statsBody"></div></main>
${foot}
</body></html>`);

out('404.html', head({ title: `Not found — ${SITE.name}`, desc: 'Page not found', path: '/404', entry: 'common' }) + nav('') + `
<main class="wrap" style="text-align:center;padding-top:120px"><div class="tag">404</div><h1 class="vh1">${L({ en: 'Lost in <em>production</em>', ar: 'تايه في <em>الـ production</em>' })}</h1><p class="lead" style="margin:16px auto 30px">${L({ en: 'This page doesn’t exist.', ar: 'الصفحة دي مش موجودة.' })}</p><a class="btn" href="/">${L(T.home)}</a></main>
${foot}</body></html>`);

/* ---------------- sitemap ---------------- */
writeFileSync(join(ROOT, 'public', 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['/', ...VIDEOS.map(v => v.path), '/stats/'].map(u => `  <url><loc>${SITE.url}${u}</loc></url>`).join('\n')}\n</urlset>\n`);
