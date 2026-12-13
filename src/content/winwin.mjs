// Video 03 — Win-Win (Work Mindset). A YouTube Short, so the player is vertical.
export default {
  id: 'winwin',
  no: 3,
  path: '/win-win/',
  youtube: 'https://youtu.be/6D_RI92sy9I',
  vertical: true,
  duration: '0:15',
  cover: '/img/winwin_cover.webp',
  playAt: ['50%', '86%'], // below the face, above the labels
  nav: { en: 'Win-Win', ar: 'Win-Win' },
  tag: { en: 'video 03 · work mindset · 0:15', ar: 'فيديو 03 · عقلية الشغل · 0:15' },
  title: { en: 'Your success is <em>not a threat</em>', ar: 'نجاحك <em>مش تهديد</em> ليا' },
  lead: {
    en: 'Play it Win-Win at work: you win and I win too. The way of thinking that builds teams where everyone succeeds.',
    ar: 'العبها Win-Win في الشغل: إنت تكسب وأنا كمان أكسب. دي طريقة التفكير اللي بتخلّي الفريق كله ينجح.',
  },
  seo: {
    title: 'Win-Win Mindset at work — review & quiz | Yousef A Salem',
    desc: 'Why your colleague’s success is not a threat to yours: a quick review of the Win-Win short plus a 4-level interactive quiz.',
  },
  chapters: [
    {
      t: '0:00', s: 0, img: '/img/winwin_0.webp',
      label: { en: 'win-win', ar: 'Win-Win' },
      title: { en: 'You win, and I win too', ar: 'إنت تكسب، وأنا كمان أكسب' },
      points: {
        en: ['At work, <b>play it Win-Win</b>.', 'A Win-Win person thinks: how do <b>you</b> win, and <b>I</b> win too?', 'You succeed, and I succeed too: <b>both</b> sides come out ahead.'],
        ar: ['في الشغل، <b>العبها Win-Win</b>.', 'الشخص الـ Win-Win بيفكر: إزاي <b>إنت</b> تكسب، و<b>أنا</b> كمان أكسب؟', 'إنت تنجح، وأنا كمان أنجح: <b>الطرفين</b> كسبانين.'],
      },
      extra: { type: 'quote', en: '“You have to play it Win-Win at work.”', ar: '«لازم تلعبها Win-Win في الشغل.»' },
    },
    {
      t: '0:05', s: 5, img: '/img/winwin_6.webp',
      label: { en: 'no threat', ar: 'مش تهديد' },
      title: { en: 'Your success is not a threat', ar: 'نجاحك مش تهديد' },
      points: {
        en: ['He doesn’t see <b>your success</b> as a threat to <b>his own</b>.', 'He <b>wants good things for others</b>, not only for himself.'],
        ar: ['مش شايف إن <b>نجاحك</b> تهديد <b>لنجاحه</b>.', '<b>بيحب الخير لغيره</b>، مش لنفسه بس.'],
      },
      extra: { type: 'quote', en: '“Your success is not a threat to mine.”', ar: '«نجاحك مش تهديد ليا.»' },
    },
    {
      t: '0:09', s: 9, img: '/img/winwin_11.webp',
      label: { en: 'the environment', ar: 'البيئة' },
      title: { en: 'It builds the environment for success', ar: 'بيبني البيئة اللي بتحقق النجاح' },
      points: {
        en: ['This way of thinking creates the <b>environment</b> where success happens.', 'It isn’t just another <b>management concept</b>: it’s how great teams think.'],
        ar: ['طريقة التفكير دي هي اللي بتخلق <b>الـ environment</b> أو البيئة اللي بتحقق النجاح.', 'ودا مش مجرد <b>مفهوم إداري</b> جديد: دي طريقة تفكير الفرق الناجحة.'],
      },
    },
  ],
  takeaways: {
    title: { en: 'Remember these three', ar: 'افتكر التلاتة دول' },
    items: [
      { k: { en: '01', ar: '01' }, h: { en: 'You win, I win', ar: 'إنت تكسب وأنا أكسب' }, p: { en: 'Look for the way both sides succeed.', ar: 'دوّر على الطريقة اللي الطرفين ينجحوا بيها.' } },
      { k: { en: '02', ar: '02' }, h: { en: 'Not a threat', ar: 'مش تهديد' }, p: { en: 'A colleague’s success doesn’t take away yours.', ar: 'نجاح زميلك مش بياخد من نجاحك.' } },
      { k: { en: '03', ar: '03' }, h: { en: 'The environment', ar: 'البيئة' }, p: { en: 'This mindset is what builds a winning team.', ar: 'العقلية دي هي اللي بتبني فريق ناجح.' } },
    ],
  },
  // ---------- QUIZ ----------
  levels: [
    {
      id: 'w1', title: { en: 'Win-Win', ar: 'Win-Win' }, ask: 4,
      pool: [
        { type: 'choice', t: 1, q: { en: 'What does a Win-Win person think about?', ar: 'الشخص الـ Win-Win بيفكر في إيه؟' },
          options: { en: ['How you win and I win too', 'How I win, whatever happens to you', 'How to avoid working with others', 'How to win every argument'], ar: ['إزاي إنت تكسب وأنا كمان أكسب', 'إزاي أنا أكسب مهما حصلك', 'إزاي ميشتغلش مع حد', 'إزاي يكسب كل نقاش'] }, answer: 0 },
        { type: 'tf', t: 4, q: { en: 'Win-Win means you succeed and I succeed too.', ar: 'Win-Win معناها إنت تنجح وأنا كمان أنجح.' }, answer: true },
        { type: 'tf', t: 1, q: { en: 'In Win-Win, one side has to lose so the other can win.', ar: 'في الـ Win-Win، لازم طرف يخسر عشان التاني يكسب.' }, answer: false },
        { type: 'fill', t: 0, q: { en: 'You have to play it ___ at work.', ar: 'لازم تلعبها ___ في الشغل.' },
          options: { en: ['Win-Win', 'Win-Lose', 'Lose-Lose', 'solo'], ar: ['Win-Win', 'Win-Lose', 'Lose-Lose', 'لوحدك'] }, answer: 0 },
        { type: 'sort', t: 1, q: { en: 'Win-Win or Win-Lose?', ar: 'Win-Win ولا Win-Lose؟' },
          buckets: { en: ['Win-Win', 'Win-Lose'], ar: ['Win-Win', 'Win-Lose'] },
          items: [{ en: 'Both of us reach our goals', ar: 'إحنا الاتنين بنوصل لأهدافنا', b: 0 }, { en: 'We split the credit fairly', ar: 'بنقسم الـ credit بالعدل', b: 0 }, { en: 'I win only if you fail', ar: 'أكسب بس لو إنت فشلت', b: 1 }, { en: 'I take all the credit', ar: 'آخد الـ credit كله لنفسي', b: 1 }] },
      ],
    },
    {
      id: 'w2', title: { en: 'No threat', ar: 'مش تهديد' }, ask: 4,
      pool: [
        { type: 'tf', t: 5, q: { en: 'A Win-Win person sees a colleague’s success as a threat to his own.', ar: 'الشخص الـ Win-Win شايف نجاح زميله تهديد لنجاحه.' }, answer: false },
        { type: 'fill', t: 5, q: { en: 'He doesn’t see your success as a ___ to his own.', ar: 'مش شايف إن نجاحك ___ لنجاحه.' },
          options: { en: ['threat', 'gift', 'goal', 'lesson'], ar: ['تهديد', 'هدية', 'هدف', 'درس'] }, answer: 0 },
        { type: 'choice', t: 5, q: { en: 'Your teammate gets praised for a great release. The Win-Win reaction?', ar: 'زميلك اتشكر على release ممتاز. رد الفعل الـ Win-Win؟' },
          options: { en: ['Congratulate him and learn from what worked', 'Point out his small mistakes', 'Keep quiet and feel threatened', 'Say you could have done it better'], ar: ['تباركله وتتعلم من اللي نجح', 'تدوّر على غلطاته الصغيرة', 'تسكت وتحس إنه تهديد ليك', 'تقول إنك كنت هتعملها أحسن'] }, answer: 0 },
        { type: 'connect', t: 5, q: { en: 'Connect each thought to the mindset behind it.', ar: 'وصّل كل فكرة بالعقلية اللي وراها.' },
          left: { en: ['“Her success helps the whole team.”', '“If he grows, I fall behind.”'], ar: ['«نجاحها بيفيد الفريق كله.»', '«لو هو كبر، أنا هتأخر.»'] },
          right: { en: ['Win-Win', 'Win-Lose'], ar: ['Win-Win', 'Win-Lose'] } },
        { type: 'choice', t: 5, q: { en: 'Why isn’t a colleague’s success a threat to yours?', ar: 'ليه نجاح زميلك مش تهديد لنجاحك؟' },
          options: { en: ['Success isn’t limited: you can both succeed', 'Because only managers can succeed', 'Because success doesn’t matter at work', 'Because he will leave soon'], ar: ['النجاح مش حاجة محدودة: ممكن إنتوا الاتنين تنجحوا', 'عشان المديرين بس اللي بينجحوا', 'عشان النجاح مش مهم في الشغل', 'عشان هو هيمشي قريب'] }, answer: 0 },
      ],
    },
    {
      id: 'w3', title: { en: 'Good for others', ar: 'الخير لغيرك' }, ask: 4,
      pool: [
        { type: 'fill', t: 7, q: { en: 'A Win-Win person wants ___ things for others.', ar: 'الشخص الـ Win-Win بيحب ___ لغيره.' },
          options: { en: ['good', 'fewer', 'harder', 'secret'], ar: ['الخير', 'الشر', 'الصعب', 'التعب'] }, answer: 0 },
        { type: 'tf', t: 7, q: { en: 'Wanting good things for others is part of the Win-Win mindset.', ar: 'إنك تحب الخير لغيرك جزء من عقلية الـ Win-Win.' }, answer: true },
        { type: 'sort', t: 7, q: { en: 'Which habits show you want good for others?', ar: 'أنهي عادات بتبيّن إنك بتحب الخير لغيرك؟' },
          buckets: { en: ['Wants good for others', 'Only thinks of himself'], ar: ['بيحب الخير لغيره', 'بيفكر في نفسه بس'] },
          items: [{ en: 'Shares what he knows', ar: 'بيشارك اللي يعرفه', b: 0 }, { en: 'Helps a teammate who is stuck', ar: 'بيساعد زميل واقف في مشكلة', b: 0 }, { en: 'Hides useful information', ar: 'بيخبّي معلومة مفيدة', b: 1 }, { en: 'Takes credit for others’ work', ar: 'بياخد credit شغل غيره', b: 1 }] },
        { type: 'choice', t: 7, q: { en: 'A new colleague asks how the deploy works. You…', ar: 'زميل جديد سألك الـ deploy بيشتغل إزاي. إنت…' },
          options: { en: ['Explain it and point him to good docs', 'Say “figure it out yourself”', 'Give a wrong answer on purpose', 'Ignore the question'], ar: ['تشرحله وتوجّهه لـ docs كويسة', 'تقوله «اتصرف لوحدك»', 'تقوله حاجة غلط عن قصد', 'تتجاهل السؤال'] }, answer: 0 },
      ],
    },
    {
      id: 'w4', title: { en: 'The environment', ar: 'البيئة' }, ask: 4,
      pool: [
        { type: 'choice', t: 9, q: { en: 'What does the Win-Win way of thinking create?', ar: 'طريقة تفكير الـ Win-Win بتخلق إيه؟' },
          options: { en: ['The environment where success happens', 'More competition between teammates', 'Longer meetings', 'A new management title'], ar: ['البيئة اللي بتحقق النجاح', 'منافسة أكتر بين الزملاء', 'اجتماعات أطول', 'منصب جديد'] }, answer: 0 },
        { type: 'tf', t: 13, q: { en: 'Win-Win is just another new management concept.', ar: 'الـ Win-Win مجرد مفهوم إداري جديد.' }, answer: false },
        { type: 'order', t: 9, q: { en: 'Put the chain in order.', ar: 'رتّب السلسلة.' },
          items: { en: ['Think Win-Win', 'Help each other succeed', 'A healthy team environment', 'Everyone succeeds'], ar: ['تفكّر Win-Win', 'تساعدوا بعض تنجحوا', 'بيئة فريق صحية', 'الكل بينجح'] } },
        { type: 'fill', t: 9, q: { en: 'This mindset creates the ___ that leads to success.', ar: 'العقلية دي بتخلق الـ ___ اللي بتحقق النجاح.' },
          options: { en: ['environment', 'deadline', 'budget', 'server'], ar: ['environment', 'deadline', 'budget', 'server'] }, answer: 0 },
        { type: 'choice', t: 9, q: { en: 'Dev and Ops share one goal instead of blaming each other. That is…', ar: 'الـ Dev والـ Ops بيشتغلوا على هدف واحد بدل ما يلوموا بعض. ده…' },
          options: { en: ['Win-Win thinking in a DevOps team', 'Win-Lose thinking', 'Working randomly', 'Avoiding responsibility'], ar: ['تفكير Win-Win في فريق DevOps', 'تفكير Win-Lose', 'شغل عشوائي', 'هروب من المسؤولية'] }, answer: 0 },
      ],
    },
  ],
};
