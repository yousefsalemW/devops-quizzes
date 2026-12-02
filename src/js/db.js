// Anonymous aggregate stats in Firestore (Spark free plan).
// Only counters are stored — no names, no IDs, no cookies.
// Config comes from .env (VITE_FB_*). If it's missing, every call is a no-op so the site still works.
const cfg = {
  apiKey: import.meta.env.VITE_FB_API_KEY,
  authDomain: import.meta.env.VITE_FB_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FB_PROJECT_ID,
  appId: import.meta.env.VITE_FB_APP_ID,
};
const enabled = !!cfg.projectId;
let ready;
function fb() {
  if (!enabled) return Promise.resolve(null);
  return ready ||= (async () => {
    const [{ initializeApp }, fs] = await Promise.all([import('firebase/app'), import('firebase/firestore/lite')]);
    const app = initializeApp(cfg);
    const key = import.meta.env.VITE_RECAPTCHA_KEY;
    if (key) {
      const { initializeAppCheck, ReCaptchaV3Provider } = await import('firebase/app-check');
      initializeAppCheck(app, { provider: new ReCaptchaV3Provider(key), isTokenAutoRefreshEnabled: true });
    }
    return { db: fs.getFirestore(app), fs };
  })().catch(() => null);
}

async function bump(path, fields) {
  const f = await fb(); if (!f) return;
  const { db, fs } = f; const inc = {};
  for (const [k, v] of Object.entries(fields)) inc[k] = fs.increment(v);
  try { await fs.setDoc(fs.doc(db, path), inc, { merge: true }); } catch { /* offline / quota: ignore */ }
}

export const stats = {
  enabled,
  visit() { if (sessionStorage.getItem('v')) return; sessionStorage.setItem('v', 1); bump('stats/global', { visits: 1 }); },
  levelStart(levelId) { bump('stats/global', { plays: 1 }); bump(`levels/${levelId}`, { plays: 1 }); },
  answer(qid, ok) { bump(`questions/${qid}`, { seen: 1, correct: ok ? 1 : 0 }); bump('stats/global', { answers: 1, correct: ok ? 1 : 0 }); },
  levelEnd(levelId, { stars, seconds, attempts }) {
    bump(`levels/${levelId}`, { completions: 1, stars, seconds: Math.round(seconds), attempts, [`s${stars}`]: 1 });
    bump('stats/global', { completions: 1, stars });
  },
  shipLoop() { bump('stats/global', { loops: 1 }); },
  async read() {
    const f = await fb(); if (!f) return null;
    const { db, fs } = f;
    try {
      const [g, lv, qs] = await Promise.all([fs.getDoc(fs.doc(db, 'stats/global')), fs.getDocs(fs.collection(db, 'levels')), fs.getDocs(fs.collection(db, 'questions'))]);
      const map = s => Object.fromEntries(s.docs.map(d => [d.id, d.data()]));
      return { global: g.data() || {}, levels: map(lv), questions: map(qs) };
    } catch { return null; }
  },
};
