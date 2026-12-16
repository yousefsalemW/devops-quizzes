import mindset from './mindset.mjs';
import whydevops from './whydevops.mjs';
import winwin from './winwin.mjs';
import cka from './cka.mjs';
// Add a new video: import it and append it here. Pages, nav, quiz and stats pick it up automatically.
export const VIDEOS = [mindset, whydevops, winwin, cka];
export const byId = Object.fromEntries(VIDEOS.map(v => [v.id, v]));
// Top-nav groups. Put each video id in one group; `soon` lists videos not on the site yet.
export const GROUPS = [
  { id: 'devops', label: { en: 'DevOps Learning', ar: 'تعلّم DevOps' }, videos: ['mindset', 'whydevops'] },
  { id: 'work', label: { en: 'Work Mindset', ar: 'عقلية الشغل' }, videos: ['winwin'] },
  { id: 'cka', label: { en: 'CKA Series', ar: 'سلسلة CKA' }, videos: ['cka'] },
];
export const SITE = {
  name: 'Yousef A Salem',
  url: 'https://yousefsalem-devops.web.app',
  socials: {
    work: [
      ['portfolio', 'Portfolio', 'https://portfolio-phi-beige-14.vercel.app/'],
      ['youtube', '@yousef-salem', 'https://www.youtube.com/@yousef-salem'],
      ['linkedin', 'Yousef Salem', 'https://www.linkedin.com/in/yousef-salem-1a5757401'],
      ['github', '@yousefsalemW', 'https://github.com/yousefsalemW'],
    ],
    social: [
      ['instagram', '@yousef_salem777', 'https://www.instagram.com/yousef_salem777'],
      ['tiktok', '@yousef_salem777', 'https://www.tiktok.com/@yousef_salem777'],
      ['x', '@Yousef_Salem777', 'https://x.com/Yousef_Salem777'],
      ['facebook', 'Yousef Salem', 'https://www.facebook.com/profile.php?id=61596587133583'],
    ],
  },
};
