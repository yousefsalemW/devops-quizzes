// Video 04 — CKA Series EP 01 (Kubernetes). A YouTube Short, so the player is vertical.
export default {
  id: 'cka',
  no: 4,
  path: '/cka/',
  youtube: 'https://youtu.be/IFPtFDVyaM4',
  vertical: true,
  duration: '0:54',
  cover: '/img/cka_cover.webp',
  playAt: ['50%', '86%'],
  nav: { en: 'EP 01 · The CKA exam', ar: 'الحلقة 01 · امتحان CKA' },
  tag: { en: 'video 04 · CKA series · ep 01 · 0:54', ar: 'فيديو 04 · سلسلة CKA · الحلقة 01 · 0:54' },
  title: { en: 'The CKA exam: <em>what you need to know</em>', ar: 'امتحان CKA: <em>كل اللي محتاج تعرفه</em>' },
  lead: {
    en: 'The first episode of the CKA series: what the Certified Kubernetes Administrator exam is, how it works, and why it tests real hands-on skills.',
    ar: 'أول حلقة في سلسلة CKA: يعني إيه شهادة Certified Kubernetes Administrator، والامتحان بيمشي إزاي، وليه بيختبر hands-on skills حقيقية.',
  },
  seo: {
    title: 'CKA exam explained — Kubernetes review & quiz | Yousef A Salem',
    desc: 'CKA Series EP 01: what the Certified Kubernetes Administrator exam is, how it works and how to use the official docs, plus a 4-level interactive quiz.',
  },
  chapters: [
    {
      t: '0:00', s: 0, img: '/img/cka_5.webp',
      label: { en: 'the certification', ar: 'الشهادة' },
      title: { en: 'Kubernetes and the CKA series', ar: 'Kubernetes وسلسلة CKA' },
      points: {
        en: ['<b>Kubernetes</b> is one of the most important technologies in the world.', 'The <b>CKA series</b> prepares you for the <b>Certified Kubernetes Administrator</b> exam.'],
        ar: ['<b>Kubernetes</b> من أهم التكنولوجيا اللي في العالم.', '<b>سلسلة CKA</b> هتحضّرك لشهادة <b>Certified Kubernetes Administrator</b>.'],
      },
      extra: { type: 'quote', en: '“We’re starting the CKA series.”', ar: '«هنبدأ CKA series.»' },
    },
    {
      t: '0:09', s: 9, img: '/img/cka_10.webp',
      label: { en: 'the exam', ar: 'الامتحان' },
      title: { en: 'How the exam works', ar: 'الامتحان بيمشي إزاي' },
      points: {
        en: ['If you don’t pass, you get a <b>free second attempt</b> within <b>12 months</b>.', 'The exam is <b>online</b>, and you can book it <b>any time</b>.', 'You are <b>proctored</b> (watched) during the exam.'],
        ar: ['لو ما نجحتش، ليك <b>محاولة تانية مجانية</b> في خلال <b>12 شهر</b>.', 'الامتحان <b>أونلاين</b>، وتقدر تقدّم عليه <b>في أي وقت</b>.', 'وهتكون <b>مُراقَب</b> (proctored) وقت الامتحان.'],
      },
    },
    {
      t: '0:15', s: 15, img: '/img/cka_18.webp',
      label: { en: 'hands-on', ar: 'عملي' },
      title: { en: 'Hands-on, not multiple choice', ar: 'عملي، مش اختيارات' },
      points: {
        en: ['The CKA is <b>not multiple choice</b>.', 'It tests <b>hands-on skills</b>: you solve real tasks on Kubernetes.', 'So you must understand <b>how Kubernetes works</b> and <b>what it does</b>.'],
        ar: ['شهادة CKA <b>مش multiple choice</b>.', 'هي <b>hands-on skills</b>: بتحل مهام حقيقية على Kubernetes.', 'عشان كده لازم تبقى فاهم Kubernetes <b>بيشتغل إزاي</b> و<b>بيعمل إيه</b>.'],
      },
      extra: { type: 'quote', en: '“You need to understand how the technology works.”', ar: '«لازم تبقى فاهم التكنولوجيا بتشتغل إزاي.»' },
    },
    {
      t: '0:27', s: 27, img: '/img/cka_27.webp',
      label: { en: 'the docs', ar: 'الـ docs' },
      title: { en: 'The official docs are allowed', ar: 'الـ documentation الرسمية مسموحة' },
      points: {
        en: ['During the exam you can use the <b>official Kubernetes documentation</b>.', 'In the series you’ll learn to <b>find exactly what you need</b> in the docs, fast.'],
        ar: ['وقت الامتحان تقدر ترجع لـ <b>documentation Kubernetes الرسمية</b>.', 'وفي السلسلة هتتعلم <b>توصل للمعلومة اللي محتاجها</b> في الـ docs بسرعة.'],
      },
    },
  ],
  takeaways: {
    title: { en: 'Remember these three', ar: 'افتكر التلاتة دول' },
    items: [
      { k: { en: '01', ar: '01' }, h: { en: 'Hands-on', ar: 'عملي' }, p: { en: 'No multiple choice: you solve real tasks.', ar: 'مافيش اختيارات: بتحل مهام حقيقية.' } },
      { k: { en: '02', ar: '02' }, h: { en: 'Online, any time', ar: 'أونلاين وفي أي وقت' }, p: { en: 'Proctored, with a free second attempt within 12 months.', ar: 'مُراقَب، ومعاه محاولة تانية مجانية في خلال 12 شهر.' } },
      { k: { en: '03', ar: '03' }, h: { en: 'Use the docs', ar: 'استخدم الـ docs' }, p: { en: 'Learn to find answers in the official docs fast.', ar: 'اتعلم تلاقي الإجابة في الـ docs الرسمية بسرعة.' } },
    ],
  },
  // ---------- QUIZ ----------
  levels: [
    {
      id: 'k1', title: { en: 'The certification', ar: 'الشهادة' }, ask: 4,
      pool: [
        { type: 'fill', t: 4, q: { en: 'CKA stands for Certified Kubernetes ___.', ar: 'CKA اختصار Certified Kubernetes ___.' },
          options: { en: ['Administrator', 'Architect', 'Analyst', 'Assistant'], ar: ['Administrator', 'Architect', 'Analyst', 'Assistant'] }, answer: 0 },
        { type: 'choice', t: 0, q: { en: 'What is the CKA series about?', ar: 'سلسلة CKA عن إيه؟' },
          options: { en: ['Preparing for the Certified Kubernetes Administrator exam', 'Learning to design logos', 'Building mobile apps', 'Writing SQL reports'], ar: ['التحضير لامتحان Certified Kubernetes Administrator', 'تعلّم تصميم اللوجوهات', 'بناء تطبيقات موبايل', 'كتابة تقارير SQL'] }, answer: 0 },
        { type: 'tf', t: 0, q: { en: 'Kubernetes is one of the most important technologies today.', ar: 'Kubernetes من أهم التكنولوجيا النهارده.' }, answer: true },
        { type: 'choice', t: 0, q: { en: 'What does Kubernetes mainly do?', ar: 'Kubernetes بيعمل إيه أساسًا؟' },
          options: { en: ['Runs and manages containers across many machines', 'Edits videos', 'Sends marketing emails', 'Designs databases by hand'], ar: ['بيشغّل ويدير الـ containers على أجهزة كتير', 'بيعمل مونتاج فيديو', 'بيبعت إيميلات تسويق', 'بيصمم داتابيز بالإيد'] }, answer: 0 },
        { type: 'connect', t: 4, q: { en: 'Connect each short name to its meaning.', ar: 'وصّل كل اختصار بمعناه.' },
          left: { en: ['K8s', 'CKA'], ar: ['K8s', 'CKA'] },
          right: { en: ['Kubernetes', 'Certified Kubernetes Administrator'], ar: ['Kubernetes', 'Certified Kubernetes Administrator'] } },
      ],
    },
    {
      id: 'k2', title: { en: 'The exam', ar: 'الامتحان' }, ask: 4,
      pool: [
        { type: 'tf', t: 12, q: { en: 'The CKA exam is online, and you can book it any time.', ar: 'امتحان CKA أونلاين، وتقدر تقدّم عليه في أي وقت.' }, answer: true },
        { type: 'tf', t: 14, q: { en: 'Nobody watches you during the exam.', ar: 'محدش بيراقبك وقت الامتحان.' }, answer: false },
        { type: 'fill', t: 9, q: { en: 'If you don’t pass, you get a free second attempt within ___ months.', ar: 'لو ما نجحتش، ليك محاولة تانية مجانية في خلال ___ شهر.' },
          options: { en: ['12', '3', '6', '24'], ar: ['12', '3', '6', '24'] }, answer: 0 },
        { type: 'choice', t: 9, q: { en: 'You failed your first try. What now?', ar: 'ما نجحتش في أول مرة. تعمل إيه؟' },
          options: { en: ['Use the free second attempt within 12 months', 'You can never take it again', 'Wait 5 years', 'Pass automatically next time'], ar: ['تستخدم المحاولة التانية المجانية في خلال 12 شهر', 'مش هتقدر تمتحن تاني خالص', 'تستنى 5 سنين', 'تنجح أوتوماتيك المرة الجاية'] }, answer: 0 },
        { type: 'sort', t: 12, q: { en: 'True about the CKA exam, or not?', ar: 'صح عن امتحان CKA ولا لأ؟' },
          buckets: { en: ['True', 'Not true'], ar: ['صح', 'مش صح'] },
          items: [{ en: 'It is online', ar: 'أونلاين', b: 0 }, { en: 'It is proctored', ar: 'مُراقَب', b: 0 }, { en: 'Only on one fixed date a year', ar: 'في يوم واحد ثابت في السنة بس', b: 1 }, { en: 'No second attempt at all', ar: 'مافيش محاولة تانية خالص', b: 1 }] },
      ],
    },
    {
      id: 'k3', title: { en: 'Hands-on', ar: 'عملي' }, ask: 4,
      pool: [
        { type: 'tf', t: 16, q: { en: 'The CKA exam is multiple choice.', ar: 'امتحان CKA اختيار من متعدد.' }, answer: false },
        { type: 'choice', t: 18, q: { en: 'What does the CKA exam test?', ar: 'امتحان CKA بيختبر إيه؟' },
          options: { en: ['Hands-on skills in using Kubernetes', 'How fast you type', 'Memorised definitions only', 'Your English grammar'], ar: ['الـ hands-on skills في استخدام Kubernetes', 'سرعتك في الكتابة', 'تعريفات محفوظة بس', 'قواعد اللغة الإنجليزي'] }, answer: 0 },
        { type: 'fill', t: 21, q: { en: 'You need to understand how Kubernetes ___ and what it does.', ar: 'لازم تبقى فاهم Kubernetes بيـ___ إزاي وبيعمل إيه.' },
          options: { en: ['works', 'looks', 'sells', 'sounds'], ar: ['شتغل', 'تباع', 'تشاف', 'تسمع'] }, answer: 0 },
        { type: 'choice', t: 18, q: { en: 'Best way to prepare for a hands-on exam?', ar: 'أحسن طريقة تذاكر بيها لامتحان hands-on؟' },
          options: { en: ['Practise real tasks on a cluster', 'Only read slides', 'Memorise answer letters', 'Watch videos at 3x and skip practice'], ar: ['تتمرن على مهام حقيقية على cluster', 'تقرا slides بس', 'تحفظ حروف الإجابات', 'تتفرج على فيديوهات بسرعة 3x من غير تمرين'] }, answer: 0 },
        { type: 'sort', t: 18, q: { en: 'Does it help you for a hands-on exam?', ar: 'تفيدك في امتحان hands-on ولا لأ؟' },
          buckets: { en: ['Helps', 'Doesn’t help'], ar: ['بتفيد', 'مش بتفيد'] },
          items: [{ en: 'Practising with kubectl', ar: 'تتمرن على kubectl', b: 0 }, { en: 'Understanding how it works', ar: 'تفهم بيشتغل إزاي', b: 0 }, { en: 'Memorising A/B/C answers', ar: 'تحفظ إجابات A/B/C', b: 1 }, { en: 'Skipping practice', ar: 'تسيب التمرين', b: 1 }] },
      ],
    },
    {
      id: 'k4', title: { en: 'The docs', ar: 'الـ docs' }, ask: 4,
      pool: [
        { type: 'tf', t: 28, q: { en: 'You can use the official Kubernetes documentation during the exam.', ar: 'تقدر ترجع لـ documentation Kubernetes الرسمية وقت الامتحان.' }, answer: true },
        { type: 'choice', t: 31, q: { en: 'What will the series teach you about the docs?', ar: 'السلسلة هتعلمك إيه عن الـ docs؟' },
          options: { en: ['How to find exactly the information you need', 'How to avoid the docs', 'How to translate the docs', 'How to print the docs'], ar: ['إزاي توصل للمعلومة اللي محتاجها بالظبط', 'إزاي تتجنب الـ docs', 'إزاي تترجم الـ docs', 'إزاي تطبع الـ docs'] }, answer: 0 },
        { type: 'fill', t: 28, q: { en: 'During the exam you can use the official Kubernetes ___.', ar: 'وقت الامتحان تقدر تستخدم الـ ___ الرسمية بتاعة Kubernetes.' },
          options: { en: ['documentation', 'chat group', 'search engine', 'video course'], ar: ['documentation', 'شات جروب', 'محرك بحث', 'كورس فيديو'] }, answer: 0 },
        { type: 'order', t: 31, q: { en: 'Order a smart way to use the docs in the exam.', ar: 'رتّب طريقة ذكية تستخدم بيها الـ docs في الامتحان.' },
          items: { en: ['Read the task', 'Search the docs for the right page', 'Copy the example YAML', 'Edit it and apply it'], ar: ['تقرا المطلوب', 'تدوّر في الـ docs على الصفحة الصح', 'تنسخ مثال الـ YAML', 'تعدّله وتعمله apply'] } },
        { type: 'choice', t: 34, q: { en: 'Why practise searching the docs before the exam?', ar: 'ليه تتمرن على البحث في الـ docs قبل الامتحان؟' },
          options: { en: ['So you find answers fast when time matters', 'Because the docs change every hour', 'So you can skip learning Kubernetes', 'There is no reason'], ar: ['عشان توصل للإجابة بسرعة والوقت مهم', 'عشان الـ docs بتتغير كل ساعة', 'عشان ماتتعلمش Kubernetes', 'مافيش سبب'] }, answer: 0 },
      ],
    },
  ],
};
