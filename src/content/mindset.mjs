// Video 01 — Mindset. Everything the page and the quiz need lives here.
// To add a new video: copy this file, fill it in, and register it in src/content/index.mjs.
export default {
  id: 'mindset',
  no: 1,
  path: '/mindset/',
  youtube: 'https://youtu.be/gh6DgBEe7V0',
  duration: '3:10',
  cover: '/img/mindset_cover.webp',
  nav: { en: 'Mindset', ar: 'Mindset' },
  tag: { en: 'video 01 · devops series · 3:10', ar: 'فيديو 01 · سلسلة DevOps · 3:10' },
  title: { en: 'The DevOps <em>mindset</em>', ar: 'عقلية <em>الـ DevOps</em>' },
  lead: {
    en: 'Before any tool or technology: how to think about systems — architecture, principles, and the habit of searching.',
    ar: 'قبل أي أداة أو تكنولوجيا: إزاي تفكر في الأنظمة — الـ Architecture والـ Principles وعادة البحث.',
  },
  seo: {
    title: 'The DevOps Mindset — review & quiz | Yousef A Salem',
    desc: 'Architecture, principles and search: a quick review of the Mindset video plus a 4-level interactive DevOps quiz.',
  },
  chapters: [
    {
      t: '0:00', s: 0, img: '/img/mindset_close.webp',
      label: { en: 'intro', ar: 'المقدمة' },
      title: { en: 'Mindset comes before tools', ar: 'العقلية قبل الأدوات' },
      points: {
        en: ['Something matters more than any tool or technology: <b>your mindset</b>.', 'Knowing <b>how to use</b> a tool isn’t enough — for DevOps or any role.'],
        ar: ['فيه حاجة أهم من أي أداة أو تكنولوجيا: <b>طريقة تفكيرك</b>.', 'إنك تعرف <b>تستخدم</b> الأداة مش كفاية — في الـ DevOps أو في أي مجال.'],
      },
      extra: { type: 'quote', en: '“It’s not enough to know how to use your tools.”', ar: '«مش كفاية إنك تعرف تستخدم أدواتك.»' },
    },
    {
      t: '0:24', s: 24, img: '/img/mindset_52.webp',
      label: { en: 'architecture', ar: 'الـ Architecture' },
      title: { en: 'Understand the architecture', ar: 'افهم الـ Architecture' },
      points: {
        en: ['<b>How</b> is it designed, and what is it made of?', 'How does <b>each part</b> work and relate to the rest?', '<b>Why</b> was it built this way — what problem does it solve?'],
        ar: ['<b>إزاي</b> اتصمم، ومتكوّن من إيه؟', 'كل <b>جزء</b> بيشتغل إزاي وعلاقته إيه بالباقي؟', '<b>ليه</b> اتعمل بالشكل ده — وبيحل مشكلة إيه؟'],
      },
      extra: {
        type: 'examples', items: [
          { icon: 'clock', en: ['Alarm clock', 'Made to wake you up on time.'], ar: ['المنبّه', 'معمول عشان يصحّيك في معادك.'] },
          { icon: 'pin', en: ['GPS', 'Made to get you where you’re going.'], ar: ['الـ GPS', 'معمول عشان يوصّلك للمكان اللي رايحه.'] },
        ],
      },
    },
    {
      t: '1:19', s: 79, img: '/img/mindset_92.webp',
      label: { en: 'why it matters', ar: 'ليه ده مهم' },
      title: { en: 'Understanding = better decisions', ar: 'الفهم = قرارات أحسن' },
      points: {
        en: ['The more you understand, the <b>better your decisions</b>.', 'More value for the <b>company</b> — and for <b>yourself</b>.', 'Read problems deeper, <b>pick the right solution</b>, earn your clients’ <b>trust</b>.'],
        ar: ['كل ما تفهم أكتر، <b>قراراتك تبقى أحسن</b>.', 'قيمة أكبر <b>للشركة</b> — <b>ولنفسك</b>.', 'تفهم المشاكل بعمق، <b>تختار الحل الصح</b>، وتكسب <b>ثقة</b> عملائك.'],
      },
    },
    {
      t: '1:52', s: 112, img: '/img/mindset_125.webp',
      label: { en: 'principles', ar: 'الـ Principles' },
      title: { en: 'Design by principles', ar: 'صمّم على أساس Principles' },
      points: {
        en: ['Systems reach their goals by <b>meeting principles</b> — the rules and core ideas behind the design.', 'Without them you work <b>randomly</b>.'],
        ar: ['الأنظمة بتحقق أهدافها لما <b>تحقق Principles</b> — القواعد والأفكار الأساسية ورا التصميم.', 'من غيرها هتشتغل <b>عشوائي</b>.'],
      },
      extra: { type: 'chips', items: ['High Availability', 'Observability', 'Reliability', 'Cost Optimization', 'Maintainability', 'Usability'], more: { en: '+ more', ar: '+ غيرهم' } },
    },
    {
      t: '2:31', s: 151, img: '/img/mindset_165.webp',
      label: { en: 'search', ar: 'البحث' },
      title: { en: 'Learn to search', ar: 'اتعلّم تدوّر' },
      points: {
        en: ['Finding information <b>yourself</b> is a core skill in this field.', 'New term? <b>Search</b> → find good <b>sources</b> → <b>understand</b> it.'],
        ar: ['إنك تلاقي المعلومة <b>بنفسك</b> مهارة أساسية في المجال ده.', 'مصطلح جديد؟ <b>دوّر</b> ← لاقي <b>مصادر</b> كويسة ← <b>افهمه</b>.'],
      },
      extra: { type: 'quote', en: '“Don’t stop, and don’t wait for anyone.”', ar: '«متقفش، ومتستناش حد.»' },
    },
  ],
  takeaways: {
    title: { en: 'Remember these three', ar: 'افتكر التلاتة دول' },
    items: [
      { k: { en: '01', ar: '01' }, h: { en: 'Architecture', ar: 'Architecture' }, p: { en: 'Know how it’s built, and why.', ar: 'اعرف اتبنى إزاي، وليه.' } },
      { k: { en: '02', ar: '02' }, h: { en: 'Principles', ar: 'Principles' }, p: { en: 'Design for a clear goal.', ar: 'صمّم عشان هدف واضح.' } },
      { k: { en: '03', ar: '03' }, h: { en: 'Search', ar: 'البحث' }, p: { en: 'Keep learning on your own.', ar: 'كمّل تتعلّم بنفسك.' } },
    ],
  },
  // ---------- QUIZ ----------
  // types: choice | tf | connect | sort | order | fill
  levels: [
    {
      id: 'm1', title: { en: 'Mindset', ar: 'العقلية' }, ask: 4,
      pool: [
        { type: 'choice', t: 0, q: { en: 'What matters more than any tool or technology?', ar: 'إيه الأهم من أي أداة أو تكنولوجيا؟' },
          options: { en: ['Your mindset', 'The newest tool', 'A fast laptop', 'Memorising commands'], ar: ['طريقة تفكيرك', 'أحدث أداة', 'لابتوب سريع', 'إنك تحفظ الأوامر'] }, answer: 0 },
        { type: 'tf', t: 0, q: { en: 'Knowing how to use your tools is enough to become a DevOps engineer.', ar: 'إنك تعرف تستخدم أدواتك كفاية عشان تبقى DevOps Engineer.' }, answer: false },
        { type: 'tf', t: 0, q: { en: 'The right mindset matters in DevOps — and in any other role.', ar: 'العقلية الصح مهمة في الـ DevOps — وفي أي مجال تاني.' }, answer: true },
        { type: 'fill', t: 0, q: { en: 'It’s not enough to know how to ___ your tools.', ar: 'مش كفاية إنك تعرف ___ أدواتك.' },
          options: { en: ['use', 'buy', 'install', 'name'], ar: ['تستخدم', 'تشتري', 'تنزّل', 'تسمّي'] }, answer: 0 },
        { type: 'choice', t: 0, q: { en: 'A beginner asks what to focus on first. Best advice?', ar: 'واحد لسه بيبدأ سألك يركّز على إيه الأول. أحسن نصيحة؟' },
          options: { en: ['Build the right way of thinking first', 'Collect as many tools as possible', 'Skip the fundamentals', 'Only watch tool tutorials'], ar: ['يبني طريقة التفكير الصح الأول', 'يجمع أكبر عدد أدوات', 'يتخطّى الأساسيات', 'يتفرج على شروحات أدوات بس'] }, answer: 0 },
      ],
    },
    {
      id: 'm2', title: { en: 'Architecture', ar: 'Architecture' }, ask: 5,
      pool: [
        { type: 'connect', t: 24, q: { en: 'Connect each question to what it uncovers.', ar: 'وصّل كل سؤال باللي بيكشفه.' },
          left: { en: ['How is it designed?', 'How does each part work?', 'Why was it built this way?'], ar: ['اتصمم إزاي؟', 'كل جزء بيشتغل إزاي؟', 'ليه اتعمل كده؟'] },
          right: { en: ['Its structure and components', 'How the parts relate', 'The problem it solves'], ar: ['تركيبه ومكوّناته', 'علاقة الأجزاء ببعض', 'المشكلة اللي بيحلها'] } },
        { type: 'connect', t: 43, q: { en: 'Connect each thing to the goal it was made for.', ar: 'وصّل كل حاجة بالهدف اللي اتعملت عشانه.' },
          left: { en: ['Alarm clock', 'GPS'], ar: ['المنبّه', 'الـ GPS'] },
          right: { en: ['Wake you up on time', 'Get you where you’re going'], ar: ['يصحّيك في معادك', 'يوصّلك للمكان اللي رايحه'] } },
        { type: 'tf', t: 43, q: { en: 'Almost everything we use was made to reach a goal or solve a problem.', ar: 'تقريبًا كل حاجة بنستخدمها اتعملت عشان تحقق هدف أو تحل مشكلة.' }, answer: true },
        { type: 'choice', t: 24, q: { en: 'Understanding a system’s architecture means…', ar: 'إنك تفهم الـ Architecture بتاع نظام معناه…' },
          options: { en: ['Knowing how it’s built, how parts relate, and why', 'Knowing which button to click', 'Knowing its price', 'Knowing who made it'], ar: ['تعرف اتبنى إزاي، والأجزاء مرتبطة ببعض إزاي، وليه', 'تعرف تدوس على أنهي زرار', 'تعرف سعره', 'تعرف مين عمله'] }, answer: 0 },
        { type: 'order', t: 79, q: { en: 'Put the chain in order.', ar: 'رتّب السلسلة.' },
          items: { en: ['Understand more', 'Make better decisions', 'Choose the right solution', 'Earn clients’ trust'], ar: ['تفهم أكتر', 'تاخد قرارات أحسن', 'تختار الحل الصح', 'تكسب ثقة العملاء'] } },
        { type: 'sort', t: 79, q: { en: 'Who gains from deep understanding?', ar: 'مين بيستفيد من الفهم العميق؟' },
          buckets: { en: ['The company', 'You'], ar: ['الشركة', 'إنت'] },
          items: [{ en: 'Better solutions for clients', ar: 'حلول أحسن للعملاء', b: 0 }, { en: 'Clients’ trust', ar: 'ثقة العملاء', b: 0 }, { en: 'Your career value', ar: 'قيمتك في الشغل', b: 1 }, { en: 'Your own growth', ar: 'تطوّرك الشخصي', b: 1 }] },
        { type: 'fill', t: 79, q: { en: 'The more you understand, the better your ___.', ar: 'كل ما تفهم أكتر، ___ بتبقى أحسن.' },
          options: { en: ['decisions', 'salary', 'laptop', 'luck'], ar: ['قراراتك', 'مرتّبك', 'اللابتوب بتاعك', 'حظك'] }, answer: 0 },
      ],
    },
    {
      id: 'm3', title: { en: 'Principles', ar: 'Principles' }, ask: 5,
      pool: [
        { type: 'choice', t: 128, q: { en: 'What are principles when designing a system?', ar: 'إيه هي الـ Principles لما بتصمم نظام؟' },
          options: { en: ['The rules and core ideas you follow', 'A list of tools', 'The project deadline', 'The team’s names'], ar: ['القواعد والأفكار الأساسية اللي بتمشي عليها', 'قايمة أدوات', 'ميعاد تسليم المشروع', 'أسامي الفريق'] }, answer: 0 },
        { type: 'sort', t: 112, q: { en: 'Principle or tool?', ar: 'Principle ولا أداة؟' },
          buckets: { en: ['Principle', 'Tool'], ar: ['Principle', 'أداة'] },
          items: [{ en: 'High Availability', ar: 'High Availability', b: 0 }, { en: 'Reliability', ar: 'Reliability', b: 0 }, { en: 'Observability', ar: 'Observability', b: 0 }, { en: 'Docker', ar: 'Docker', b: 1 }, { en: 'Jenkins', ar: 'Jenkins', b: 1 }] },
        { type: 'tf', t: 122, q: { en: 'If you don’t aim to meet principles, you end up working randomly.', ar: 'لو مش هدفك تحقق الـ Principles، هتلاقي نفسك بتشتغل عشوائي.' }, answer: true },
        { type: 'tf', t: 115, q: { en: 'Every system must meet exactly the same fixed list of principles.', ar: 'كل نظام لازم يحقق نفس قايمة الـ Principles بالظبط.' }, answer: false },
        { type: 'choice', t: 112, q: { en: 'Which of these is a design principle?', ar: 'أنهي واحدة دي Principle في التصميم؟' },
          options: { en: ['Maintainability', 'Kubernetes', 'Python', 'GitHub'], ar: ['Maintainability', 'Kubernetes', 'Python', 'GitHub'] }, answer: 0 },
        { type: 'fill', t: 108, q: { en: 'Systems reach their goals by meeting certain ___.', ar: 'الأنظمة بتحقق أهدافها لما تحقق ___ معينة.' },
          options: { en: ['principles', 'tools', 'colors', 'meetings'], ar: ['Principles', 'أدوات', 'ألوان', 'اجتماعات'] }, answer: 0 },
      ],
    },
    {
      id: 'm4', title: { en: 'Search', ar: 'البحث' }, ask: 4,
      pool: [
        { type: 'order', t: 160, q: { en: 'You meet a term you don’t know. Order the steps.', ar: 'قابلت مصطلح مش عارفه. رتّب الخطوات.' },
          items: { en: ['Search for it', 'Find good sources', 'Understand the information', 'Keep learning'], ar: ['دوّر عليه', 'لاقي مصادر كويسة', 'افهم المعلومة', 'كمّل اتعلّم'] } },
        { type: 'choice', t: 151, q: { en: 'Why is searching a core skill in tech?', ar: 'ليه البحث مهارة أساسية في التِك؟' },
          options: { en: ['You learn on your own instead of waiting', 'It replaces understanding', 'It avoids reading', 'It’s only for beginners'], ar: ['بتتعلم بنفسك بدل ما تستنى', 'بيغنيك عن الفهم', 'بيخليك متقراش', 'للمبتدئين بس'] }, answer: 0 },
        { type: 'tf', t: 170, q: { en: 'The best way to learn is to wait for someone to hand you the information.', ar: 'أحسن طريقة تتعلم بيها إنك تستنى حد يديك المعلومة.' }, answer: false },
        { type: 'fill', t: 178, q: { en: 'Don’t stop, and don’t ___ for anyone.', ar: 'متقفش، و___ حد.' },
          options: { en: ['wait', 'search', 'ask', 'work'], ar: ['متستناش', 'متدوّرش على', 'متسألش', 'متشتغلش مع'] }, answer: 0 },
        { type: 'sort', t: 165, q: { en: 'Good habit or bad habit?', ar: 'عادة كويسة ولا وحشة؟' },
          buckets: { en: ['Good habit', 'Bad habit'], ar: ['عادة كويسة', 'عادة وحشة'] },
          items: [{ en: 'Look up unknown terms', ar: 'تدوّر على المصطلحات اللي متعرفهاش', b: 0 }, { en: 'Compare a few sources', ar: 'تقارن كذا مصدر', b: 0 }, { en: 'Wait to be told', ar: 'تستنى حد يقولك', b: 1 }, { en: 'Stop when it gets hard', ar: 'توقف لما الموضوع يصعب', b: 1 }] },
      ],
    },
  ],
};
