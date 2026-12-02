# Yousef A Salem — learn DevOps by playing

A small static site built from my YouTube videos: a lifecycle drag game on the home page, a review page per video, and interactive quiz levels (connect, sort, order, swipe, fill, choose). English + Arabic (RTL), light + dark.

## Stack
- Static pages generated from `src/content/*.mjs` by `scripts/gen.mjs`, bundled with Vite.
- Anonymous stats: Firestore counters (Spark free plan). No accounts, no cookies.
- CI/CD: GitHub Actions builds every push and deploys `main` to Firebase Hosting.

## Add a new video
1. Copy `src/content/mindset.mjs` → `src/content/<id>.mjs` and fill it in (chapters, takeaways, levels).
2. Add it to `VIDEOS` in `src/content/index.mjs`.
3. Put its images in `public/img/` and push. The page, nav, quiz and stats appear automatically.

## Run locally
```
npm ci
cp .env.example .env   # optional: Firebase web config
npm run dev
```
