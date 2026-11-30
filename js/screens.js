/* FixIt Home — screens. Each returns the full .screen markup for the current state S. */

const SCREENS = {};
const offlineBanner = () => S.offline ? `<div class="banner-top">${UI.banner({ kind: 'warning', ic: 'wifi-off', title: T('No internet. Your progress is saved.', 'مفيش إنترنت. تقدمك محفوظ.'), text: T('We\'ll reconnect automatically. Saved guides still work.', 'هنتصل تاني تلقائيًا. الأدلة المحفوظة شغالة عادي.'), action: UI.btn({ label: T('Try again', 'حاول تاني'), kind: 'text', full: false, a: 'retryNet' }) })}</div>` : '';
const curDiag = () => diagFor(S.appliance);
const isUnsafe = () => !!(curDiag().unsafe || S.burning);

/* A. Splash */
SCREENS.splash = () => `
  <div class="screen" style="background:var(--primary)" data-a="skipSplash">
    ${UI.statusbar(true)}
    <div class="grow stack center" style="justify-content:center;gap:20px;color:var(--on-primary)">
      <div style="background:var(--surface);border-radius:32px;padding:4px">${UI.mark(104)}</div>
      <h1 class="t-display" style="font-size:32px;line-height:40px">FixIt Home</h1>
      <p class="t-body" style="opacity:.92;max-width:260px;text-align:center">${T('Fix home appliances safely, step by step', 'صلّح أجهزة بيتك بأمان، خطوة بخطوة')}</p>
    </div>
    <div class="stack center" style="padding-bottom:56px;color:var(--on-primary);gap:10px"><span class="spinner" style="width:28px;height:28px"></span><span class="t-caption" style="opacity:.85">${T('Loading', 'جاري التحميل')}</span></div>
  </div>`;

/* B. Onboarding (2 slides + Skip) */
SCREENS.onboarding = () => {
  const i = S.onb;
  const slides = [
    { art: ILLUS.fixer(), t: T('Fix it yourself, safely', 'صلّحها بنفسك، بأمان'), d: T("Clear steps for your washing machine, fridge, AC and more. We'll tell you when it's a job for a pro.", 'خطوات واضحة للغسالة والتلاجة والتكييف وغيرهم. وهنقولك إمتى الأحسن تكلّم فني.') },
    { art: ILLUS.snap(), t: T('Snap, describe, get steps', 'صوّر، اوصف، وخد الخطوات'), d: T("Take a photo or say what's wrong. Get the likely cause and a guided fix in about a minute.", 'صوّر الجهاز أو قول المشكلة. هتعرف السبب المحتمل وخطوات التصليح في حوالي دقيقة.') },
  ];
  const s = slides[i];
  return `<div class="screen">
    ${UI.statusbar()}
    <div class="row-between" style="padding:4px 8px 0 20px;padding-inline:20px 8px;min-height:56px">
      <div class="dots" aria-label="${T(`Slide ${i + 1} of 2`, `شريحة ${i + 1} من 2`)}"><i class="${i === 0 ? 'on' : ''}"></i><i class="${i === 1 ? 'on' : ''}"></i></div>
      ${UI.btn({ label: T('Skip', 'تخطي'), kind: 'text', full: false, a: 'finishOnb' })}
    </div>
    <div class="content stack" style="justify-content:center;gap:28px">
      <div class="illus">${s.art}</div>
      <div class="stack gap-3 center"><h1 class="t-display" style="text-align:center">${s.t}</h1><p class="t-body c-2" style="text-align:center">${s.d}</p></div>
    </div>
    <div class="actionbar" style="border:0;background:transparent">
      ${i === 0 ? UI.btn({ label: T('Next', 'التالي'), ic: 'arrow-right', a: 'onbNext' }) : UI.btn({ label: T('Get started', 'يلا نبدأ'), a: 'finishOnb' })}
    </div>
  </div>`;
};

/* C. Home */
SCREENS.home = () => {
  const hour = 9; // matches the 9:41 status bar in the mockups
  const greet = hour < 12 ? T('Good morning', 'صباح الخير') : hour < 18 ? T('Good afternoon', 'مساء الخير') : T('Good evening', 'مساء الخير');
  const q = S.homeQ.trim();
  const last = S.repairs.find((r) => r.status === 'progress');
  let body;
  if (q) {
    const ql = q.toLowerCase();
    const apps = Object.keys(APPLIANCES).filter((id) => APPLIANCES[id].name.some((n) => n.toLowerCase().includes(ql)));
    const guides = GUIDES.filter((g) => g.title.some((n) => n.toLowerCase().includes(ql)) || APPLIANCES[g.appliance].name.some((n) => n.toLowerCase().includes(ql)));
    const probs = PROBLEMS.filter((p) => p.name.some((n) => n.toLowerCase().includes(ql)));
    body = apps.length + guides.length + probs.length === 0
      ? UI.empty({ ic: 'search', title: T(`No results for "${esc(q)}"`, `مفيش نتايج لـ "${esc(q)}"`), text: T("Try a simpler word like \"fridge\" or \"leaking\", or describe the problem and we'll figure it out.", 'جرّب كلمة أبسط زي "تلاجة" أو "تسريب"، أو اوصف المشكلة وإحنا نعرفها.'), action: UI.btn({ label: T('Describe the problem', 'اوصف المشكلة'), ic: 'camera', a: 'startRepair' }) })
      : `<div class="stack gap-4">
          ${apps.length ? `<div><h2 class="group-title" style="margin-top:8px">${T('Appliances', 'الأجهزة')}</h2><div class="list">${apps.map((id) => UI.li({ ic: APPLIANCES[id].icon, title: applName(id), a: `pickAppliance:${id}` })).join('')}</div></div>` : ''}
          ${probs.length ? `<div><h2 class="group-title">${T('Problems', 'المشاكل')}</h2><div class="list">${probs.map((p) => UI.li({ ic: 'alert-circle', title: L(p.name), sub: T('Start a repair with this problem', 'ابدأ تصليح بالمشكلة دي'), a: `startWithProblem:${p.id}` })).join('')}</div></div>` : ''}
          ${guides.length ? `<div><h2 class="group-title">${T('Guides', 'الأدلة')}</h2><div class="list">${guides.map((g) => UI.li({ ic: 'book', title: L(g.title), sub: applName(g.appliance), a: `openGuide:${g.appliance}` })).join('')}</div></div>` : ''}
        </div>`;
  } else {
    body = `
      <button class="card-hero" data-a="startRepair">
        <span class="hero-ic">${icon('camera', 30)}</span>
        <span class="grow stack gap-1"><span class="t-title">${T('Start a repair', 'ابدأ تصليح')}</span><span class="t-body" style="opacity:.92">${T("Snap a photo or describe the problem. We'll guide you.", 'صوّر أو اوصف المشكلة، وإحنا هنمشّيك خطوة بخطوة.')}</span></span>
        ${icon('chev-right', 24)}
      </button>
      <section class="section">
        <div class="section-head" style="margin-bottom:4px"><h2 class="t-heading">${T('Common appliances', 'الأجهزة الأكثر استخدامًا')}</h2>${UI.btn({ label: T('See all', 'عرض الكل'), kind: 'text', full: false, a: 'startRepair' })}</div>
        <div class="appl-row">${COMMON.map((id) => UI.applCard(id, { a: `pickAppliance:${id}` })).join('')}</div>
      </section>
      ${last ? `<section class="section"><h2 class="t-heading" style="margin-bottom:12px">${T('Continue your last repair', 'كمّل آخر تصليح')}</h2>
        <button class="card tap stack gap-3" data-a="resume:${last.id}">
          <span class="row"><span class="tile sq lg">${icon(APPLIANCES[last.appliance].icon, 28)}</span>
          <span class="grow stack"><span class="t-body t-strong">${applName(last.appliance)} · ${brandName(last.brand)}</span><span class="t-caption c-2">${L(diagFor(last.appliance).cause)}</span></span></span>
          <span class="stack gap-2">${UI.progress(((last.step + 1) / diagFor(last.appliance).steps.length) * 100, false, '')}
          <span class="row-between"><span class="t-caption c-2">${T(`Step ${last.step + 1} of ${diagFor(last.appliance).steps.length}`, `خطوة ${last.step + 1} من ${diagFor(last.appliance).steps.length}`)}</span><span class="t-body t-strong c-primary row" style="gap:4px">${T('Continue', 'كمّل')}${icon('chev-right', 18)}</span></span></span>
        </button></section>` : ''}
      <section class="section"><div class="card row" style="align-items:flex-start;background:var(--accent-15);border-color:transparent">
        <span class="tile amber">${icon('shield', 24)}</span>
        <span class="grow stack gap-1"><span class="t-body t-strong">${T('Safety tip of the day', 'نصيحة الأمان النهارده')}</span><span class="t-body">${L(SAFETY_TIPS[0])}</span></span>
      </div></section>
      <section class="section">${UI.freeMeter()}</section>`;
  }
  return `<div class="screen">
    ${UI.statusbar()}
    <div class="content" style="padding-top:8px">
      <header style="margin-bottom:16px"><p class="t-body c-2">${greet}, ${T('Sara', 'سارة')}</p><h1 class="t-display">${T('What needs fixing today?', 'إيه اللي محتاج تصليح النهارده؟')}</h1></header>
      ${S.offline ? offlineBanner().replace('banner-top', '') + '<div style="height:12px"></div>' : ''}
      <div style="margin-bottom:20px">${UI.search({ ph: T('Search appliance or problem', 'دوّر على جهاز أو مشكلة'), model: 'homeQ', value: S.homeQ, id: 'homeQ' })}</div>
      ${body}
    </div>
    ${UI.tabbar('home')}
  </div>`;
};

/* D1. New repair: appliance picker */
SCREENS.newRepair = () => {
  const q = S.applQ.trim().toLowerCase();
  const ids = Object.keys(APPLIANCES).filter((id) => !q || APPLIANCES[id].name.some((n) => n.toLowerCase().includes(q)));
  return `<div class="screen">
    ${UI.statusbar()}${UI.topbar({ title: T('New repair', 'تصليح جديد') })}
    <div class="content">
      ${UI.stepper(0)}
      <h1 class="t-title">${T('What needs fixing?', 'إيه الجهاز اللي عايز تصلّحه؟')}</h1>
      <p class="t-body c-2 mt-2">${T('Pick the appliance. You can add a photo next.', 'اختار الجهاز. هتقدر تضيف صورة في الخطوة الجاية.')}</p>
      <div class="sticky-top mt-4">${UI.search({ ph: T('Search appliance', 'دوّر على جهاز'), model: 'applQ', value: S.applQ, id: 'applQ' })}</div>
      ${ids.length ? `<div class="grid-3">${ids.map((id) => UI.applCard(id, { a: `pickAppliance:${id}`, selected: S.appliance === id })).join('')}</div>`
        : UI.empty({ ic: 'search', title: T('No appliance found', 'مفيش جهاز بالاسم ده'), text: T("Try another name, or tell our support team what you have and we'll help.", 'جرّب اسم تاني، أو قول لفريق الدعم عندك إيه وهنساعدك.'), action: UI.btn({ label: T('Chat with support', 'كلّم الدعم'), ic: 'message', kind: 'secondary', a: 'go:chat' }) })}
    </div>
  </div>`;
};

/* D2. Brand step */
SCREENS.brand = () => {
  const appl = APPLIANCES[S.appliance] || APPLIANCES.washer;
  const q = S.brandQ.trim().toLowerCase();
  const ids = appl.brands.filter((id) => !q || BRANDS[id].name.some((n) => n.toLowerCase().includes(q)));
  return `<div class="screen">
    ${UI.statusbar()}${UI.topbar({ title: T('New repair', 'تصليح جديد') })}
    <div class="content">
      ${UI.stepper(1)}
      <h1 class="t-title">${T('Which brand is it?', 'ماركة الجهاز إيه؟')}</h1>
      <p class="t-body c-2 mt-2">${T("We'll show the right guide and the brand's hotline.", 'هنعرضلك الدليل المناسب والخط الساخن بتاع الماركة.')}</p>
      <div class="sticky-top mt-4">${UI.search({ ph: T('Search brand', 'دوّر على الماركة'), model: 'brandQ', value: S.brandQ, id: 'brandQ' })}</div>
      ${ids.length ? `<div class="grid-2">${ids.map((id) => UI.brandCard(id, { selected: S.brand === id, a: `pickBrand:${id}` })).join('')}</div>`
        : UI.empty({ ic: 'tag', title: T('No brand found', 'مفيش ماركة بالاسم ده'), text: T("That's fine. Continue with \"Other brand\" and our support team can help with service.", 'مفيش مشكلة. كمّل بـ"ماركة تانية" وفريق الدعم هيساعدك في الصيانة.'), action: UI.btn({ label: T('Use Other brand', 'استخدم ماركة تانية'), kind: 'secondary', a: 'pickBrand:other' }) })}
    </div>
    <div class="actionbar">
      <div class="ab-row">
        ${UI.btn({ label: T('Other brand', 'ماركة تانية'), kind: 'secondary', a: 'pickBrand:other' })}
        ${UI.btn({ label: T("I don't know", 'مش عارف'), kind: 'secondary', a: 'pickBrand:unknown' })}
      </div>
      <p class="t-caption c-2 ab-note">${T('Both continue. Our support chat helps instead of a brand hotline.', 'الاتنين بيكمّلوا. شات الدعم بتاعنا هيساعدك بدل خط الماركة.')}</p>
    </div>
  </div>`;
};

/* D3. Problem */
SCREENS.problem = () => {
  const photo = S.photo === 'ok'
    ? `<div class="card row" style="padding:10px"><span class="tile xl" style="background:var(--primary-20)">${icon(APPLIANCES[S.appliance].icon, 36)}</span>
        <span class="grow stack"><span class="t-body t-strong row" style="gap:6px">${icon('check-circle', 18, 'c-primary')}${T('Photo added', 'الصورة اتضافت')}</span><span class="t-caption c-2">IMG_2041.jpg · 1.8 MB</span></span>
        ${UI.iconBtn({ ic: 'trash', a: 'removePhoto', label: T('Remove photo', 'شيل الصورة') })}</div>`
    : S.photo === 'uploading'
    ? `<div class="card stack gap-2"><span class="row t-body t-strong"><span class="spinner" style="color:var(--primary)"></span>${T('Uploading photo…', 'جاري رفع الصورة…')}</span>${UI.progress(60)}</div>`
    : S.photo === 'failed'
    ? UI.banner({ kind: 'danger', ic: 'upload', title: T("Photo didn't upload", 'الصورة مترفعتش'), text: T("Check your connection and try again. You can also diagnose without a photo.", 'اتأكد من النت وحاول تاني. وتقدر تشخّص من غير صورة كمان.'), action: `<div class="row" style="gap:16px">${UI.btn({ label: T('Retry', 'حاول تاني'), kind: 'text', full: false, a: 'retryPhoto' })}${UI.btn({ label: T('Remove', 'شيلها'), kind: 'text', full: false, a: 'removePhoto' })}</div>` })
    : `<div class="ab-row row">${UI.btn({ label: T('Camera', 'الكاميرا'), ic: 'camera', kind: 'secondary', a: 'addPhoto:camera' })}${UI.btn({ label: T('Gallery', 'الصور'), ic: 'image', kind: 'secondary', a: 'addPhoto:gallery' })}</div>`;
  const left = Math.max(0, 3 - S.freeUsed);
  return `<div class="screen">
    ${UI.statusbar()}${UI.topbar({ title: T('New repair', 'تصليح جديد') })}
    ${offlineBanner()}
    <div class="content">
      ${UI.stepper(2)}
      <div style="margin-bottom:16px">${UI.brandChip()}</div>
      <h1 class="t-title">${T("What's wrong?", 'إيه المشكلة؟')}</h1>
      <p class="t-body c-2 mt-2">${T('Add a photo, a note or pick a problem. Any one is enough.', 'ضيف صورة أو ملاحظة أو اختار مشكلة. أي واحدة كفاية.')}</p>

      <section class="section stack gap-3"><h2 class="t-heading">${T('Photo', 'صورة')} <span class="t-caption c-2">(${T('optional', 'اختياري')})</span></h2>${photo}</section>

      <section class="section field">
        <label for="problemText" class="t-heading" style="font-size:calc(18px*var(--ts))">${T('Describe it', 'اوصف المشكلة')}</label>
        <div class="input multi"><textarea id="problemText" data-m="problemText" rows="3" placeholder="${T('e.g. It stops mid-cycle and water stays inside', 'مثلًا: بتقف في نص البرنامج والمية بتفضل جوّه')}">${esc(S.problemText)}</textarea>
          <button class="icon-btn ${S.listening ? 'filled' : 'tinted'}" data-a="voice" aria-label="${S.listening ? T('Stop recording', 'وقّف التسجيل') : T('Record a voice note', 'سجّل رسالة صوتية')}">${icon(S.listening ? 'x' : 'mic')}</button></div>
        ${S.listening ? `<span class="listening"><i></i>${T('Listening… tap ✕ to stop', 'بسمعك… دوس ✕ عشان توقف')}</span>` : `<span class="t-caption c-2">${T('Tap the mic to speak instead', 'دوس على الميكروفون لو عايز تتكلم بدل الكتابة')}</span>`}
      </section>

      <section class="section"><h2 class="t-heading" style="margin-bottom:12px">${T('Quick pick', 'اختيار سريع')}</h2>
        <div class="chips">${PROBLEMS.map((p) => UI.chip({ label: L(p.name), selected: S.problems.includes(p.id), a: `toggleProblem:${p.id}` })).join('')}</div></section>

      <section class="section field">
        <label for="model" class="t-heading" style="font-size:calc(18px*var(--ts))">${T('Model number', 'رقم الموديل')} <span class="t-caption c-2">(${T('optional', 'اختياري')})</span></label>
        <div class="input">${icon('hash', 20, 'c-2')}<input id="model" data-m="model" value="${esc(S.model)}" placeholder="${T('e.g. F4R5VYL0W', 'مثلًا F4R5VYL0W')}" dir="ltr" style="text-align:${isAr() ? 'right' : 'left'}"></div>
        <span class="t-caption c-2">${T('On the sticker behind or inside the door', 'على الاستيكر اللي ورا الجهاز أو جوّه الباب')}</span>
      </section>
    </div>
    <div class="actionbar">
      ${S.hint ? UI.hint(T('Add a photo, a short note or pick a problem to continue', 'ضيف صورة أو ملاحظة قصيرة أو اختار مشكلة عشان تكمّل'), 'warn', 'info') : ''}
      ${UI.btn({ label: T('Diagnose', 'شخّص المشكلة'), ic: 'search', a: 'diagnose', id: 'diagBtn' })}
      <p class="t-caption c-2 ab-note">${S.plan ? T('Unlimited with FixIt Plus', 'بلا حدود مع FixIt Plus') : T(`Uses 1 of your ${left} free diagnoses left`, `هيستخدم 1 من ${left} تشخيصات مجانية فاضلة`)}</p>
    </div>
  </div>`;
};

/* F. Diagnosing */
SCREENS.diagnosing = () => {
  const p = S.diagProgress;
  const stages = [
    S.photo === 'ok' ? T('Analyzing your photo…', 'بنحلّل الصورة…') : T('Reading your description…', 'بنقرا وصفك…'),
    T('Checking common causes…', 'بنراجع الأسباب الشائعة…'),
    T(`Matching ${brandName(S.brand || 'unknown')} guides…`, `بنطابق أدلة ${brandName(S.brand || 'unknown')}…`),
    T('Preparing your steps…', 'بنجهّز الخطوات…'),
  ];
  const stage = p < 30 ? 0 : p < 60 ? 1 : p < 85 ? 2 : 3;
  const fu = FOLLOWUPS[S.fu.i];
  const C = 2 * Math.PI * 76;
  return `<div class="screen">
    ${UI.statusbar()}
    <header class="topbar"><div class="tb-side"></div><h1 class="tb-title">${T("Let's find the problem", 'يلا نعرف المشكلة')}</h1><div class="tb-side"></div></header>
    <div class="content stack gap-4">
      <div class="stack center">${UI.brandChip()}</div>
      <div class="ring" role="img" aria-label="${T(`${Math.round(p)} percent done`, `خلصنا ${Math.round(p)}٪`)}">
        <svg class="ring-svg" width="168" height="168" viewBox="0 0 168 168"><circle cx="84" cy="84" r="76" fill="none" style="stroke:var(--border)" stroke-width="8"/><circle cx="84" cy="84" r="76" fill="none" style="stroke:var(--primary);transition:stroke-dashoffset 300ms" stroke-width="8" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - p / 100)}"/></svg>
        <div class="ring-mid">${icon(APPLIANCES[S.appliance]?.icon || 'wrench', 56)}</div><div class="scan"></div>
      </div>
      <p class="t-heading" style="text-align:center" aria-live="polite">${stages[stage]} <span class="num c-2">${Math.round(p)}%</span></p>
      <div class="status-line card">${stages.map((s, i) => `<div class="sl ${i < stage ? 'done' : i === stage ? 'now' : ''}"><span class="dot">${i < stage ? icon('check', 14) : ''}</span><span>${s.replace('…', '')}</span></div>`).join('')}</div>
      ${fu && S.fu.i < 3 ? `<div class="card stack gap-3" style="border-color:var(--primary-20)">
        <div class="row-between"><span class="t-caption c-2">${T(`Quick question ${S.fu.i + 1} of 3 · optional`, `سؤال سريع ${S.fu.i + 1} من 3 · اختياري`)}</span>${UI.btn({ label: T('Skip', 'تخطي'), kind: 'text', full: false, a: 'fuAnswer:skip' })}</div>
        <p class="t-body t-strong">${L(fu.q)}</p>
        <div class="chips">${fu.a.map((ans, j) => UI.chip({ label: L(ans), a: `fuAnswer:${j}` })).join('')}</div>
      </div>` : `<div class="banner success">${icon('check-circle', 22)}<div class="bn-body">${T('Thanks, that helps us be more accurate.', 'شكرًا، ده بيخلّي التشخيص أدق.')}</div></div>`}
    </div>
    <div class="actionbar" style="background:transparent;border:0">${UI.btn({ label: T('Cancel', 'إلغاء'), kind: 'text', a: 'cancelDiag' })}<p class="t-caption c-2 ab-note">${T("Cancelling won't use a free diagnosis", 'الإلغاء مش هيحسب تشخيص مجاني')}</p></div>
  </div>`;
};

SCREENS.diagFailed = () => `<div class="screen">
  ${UI.statusbar()}${UI.topbar({ title: '', back: 'close' })}
  <div class="content stack" style="justify-content:center">
    ${UI.empty({ ic: 'alert-circle', tone: 'danger', title: T("We couldn't finish the diagnosis", 'مقدرناش نكمّل التشخيص'), text: T("Something went wrong on our side. Your details are saved and this didn't use a free diagnosis.", 'حصلت مشكلة عندنا. بياناتك محفوظة والمحاولة دي متحسبتش من التشخيصات المجانية.') })}
  </div>
  <div class="actionbar">${UI.btn({ label: T('Try again', 'حاول تاني'), ic: 'refresh', a: 'retryDiag' })}${UI.btn({ label: T('Chat with support', 'كلّم الدعم'), kind: 'text', a: 'go:chat' })}</div>
</div>`;

/* G. Diagnosis result */
SCREENS.result = () => {
  const d = curDiag();
  const unsafe = isUnsafe();
  const b = S.brand;
  const diffKey = d.difficulty === 'medium' ? 'mediumD' : d.difficulty;
  return `<div class="screen">
    ${UI.statusbar()}${UI.topbar({ title: T('Your result', 'النتيجة'), back: UI.iconBtn({ ic: 'x', a: 'tab:home', label: T('Close and go home', 'اقفل وارجع للرئيسية') }) })}
    <div class="content stack gap-4">
      <div>${UI.brandChip()}</div>
      ${unsafe ? UI.banner({ kind: 'danger', cls: 'solid', ic: 'alert', title: T('Not safe for a beginner', 'مش آمن للمبتدئين'), text: S.burning && !d.unsafe ? T('You noticed a burning smell or sparks. Keep it unplugged and call a technician.', 'لاحظت ريحة حريق أو شرار. خليه مفصول وكلّم فني.') : L(d.unsafeWhy) }) : ''}
      <div class="card stack gap-3">
        <div class="row-between" style="align-items:flex-start"><span class="t-caption c-2">${T('Likely cause', 'السبب المحتمل')}</span>${UI.badge(d.confidence)}</div>
        <h1 class="t-title">${L(d.cause)}</h1>
        <p class="t-body c-2">${L(d.why)}</p>
      </div>
      <div class="kv">
        <div class="card"><div class="k">${icon('wrench', 16)}${T('Difficulty', 'الصعوبة')}</div><div class="v">${UI.badge(diffKey)}</div></div>
        <div class="card"><div class="k">${icon('clock', 16)}${T('Time', 'الوقت')}</div><div class="v">${L(d.time)}</div></div>
        <div class="card" style="grid-column:1/-1"><div class="k">${icon('coins', 16)}${T('Estimated part cost', 'تكلفة القطع المتوقعة')}</div><div class="v">${L(d.cost)}</div></div>
      </div>
      <div class="card"><h2 class="t-heading" style="margin-bottom:8px">${T('Tools needed', 'العدّة المطلوبة')}</h2>
        <ul class="tools" style="margin:0;padding:0;list-style:none">${d.tools.map((tl) => `<li class="row" style="min-height:36px">${icon('check', 18, 'c-primary')}<span>${L(tl)}</span></li>`).join('')}</ul></div>
      <section><h2 class="t-heading" style="margin-bottom:12px">${BRANDS[b] ? T(`Contact ${brandName(b)} support`, `كلّم دعم ${brandName(b)}`) : T('Need a hand?', 'محتاج مساعدة؟')}</h2>${UI.brandSupport(b, 'compact')}</section>
      ${UI.btn({ label: T('Wrong diagnosis? Tell us', 'التشخيص غلط؟ قولّنا'), ic: 'flag', kind: 'text', a: 'report:diag' })}
    </div>
    <div class="actionbar">
      ${unsafe
        ? UI.btn({ label: T('Find a technician', 'دوّر على فني'), ic: 'phone', a: 'go:technician' }) + UI.btn({ label: T('See safe checks only', 'شوف الفحوصات الآمنة بس'), kind: 'secondary', a: 'startGuide' })
        : UI.btn({ label: T('Start guided fix', 'ابدأ التصليح خطوة بخطوة'), ic: 'arrow-right', a: 'startGuide' }) + UI.btn({ label: T('Find a technician', 'دوّر على فني'), kind: 'secondary', a: 'go:technician' })}
    </div>
  </div>`;
};

/* H. Guided repair */
SCREENS.guided = () => {
  const d = curDiag();
  const n = d.steps.length;
  const i = S.step;
  const st = d.steps[i];
  const left = n - i - 1;
  const ready = d.tools.filter((_, k) => S.tools[k]).length;
  return `<div class="screen">
    ${UI.statusbar()}
    <header class="topbar" style="padding-inline-end:12px">
      ${UI.iconBtn({ ic: 'x', a: 'exitGuide', label: T('Exit, progress is saved', 'خروج، تقدمك محفوظ') })}
      <h1 class="grow t-heading" style="padding-inline-start:4px">${T('Guided fix', 'التصليح')}</h1>
      <button class="btn btn-text danger" data-a="sheet:stop" style="white-space:nowrap;border:1.5px solid var(--danger);border-radius:999px;min-height:48px;padding:0 14px">${icon('phone', 18)}${T('Stop, call a pro', 'وقّف، كلّم فني')}</button>
    </header>
    ${offlineBanner()}
    <div class="content stack gap-4" style="padding-bottom:88px">
      <div class="stack gap-2">
        <div class="row-between"><span class="t-body t-strong">${T(`Step ${i + 1} of ${n}`, `خطوة ${i + 1} من ${n}`)}</span><span class="t-caption c-2">${left === 0 ? T('Last step!', 'آخر خطوة!') : left <= 2 ? T(`Almost there, ${left} step${left > 1 ? 's' : ''} left`, `قرّبنا، فاضل ${left === 1 ? 'خطوة واحدة' : 'خطوتين'}`) : T(`${left} steps left`, `فاضل ${left} خطوات`)}</span></div>
        ${UI.progress(((i + 1) / n) * 100, false, T('Repair progress', 'تقدم التصليح'))}
      </div>
      <div>${UI.brandChip()}</div>
      <div class="card" style="padding:0;overflow:hidden">
        <button class="row-between" data-a="toggleTools" style="width:100%;min-height:56px;padding:0 16px" aria-expanded="${S.toolsOpen}">
          <span class="row" style="gap:10px">${icon('wrench', 20, 'c-primary')}<span class="t-body t-strong">${T('Tools for this repair', 'العدّة المطلوبة')}</span><span class="badge neutral">${ready}/${d.tools.length}</span></span>
          <span class="c-2" style="transform:rotate(${S.toolsOpen ? 180 : 0}deg)">${icon('chev-down')}</span></button>
        ${S.toolsOpen ? `<div style="padding:0 16px 8px">${d.tools.map((tl, k) => `<button class="check-row" data-a="toggleTool:${k}" role="checkbox" aria-checked="${!!S.tools[k]}"><span class="cbox${S.tools[k] ? ' on' : ''}">${icon('check', 18)}</span><span>${L(tl)}</span></button>`).join('')}</div>` : ''}
      </div>
      <article class="card stack gap-4" style="padding:12px">
        <div class="step-img" role="img" aria-label="${esc(L(st.t))}">${UI.stepArt(S.appliance || 'washer', st.ic)}
          <button class="zoom-btn" data-a="zoom">${icon('zoom-in', 18)}${T('Zoom', 'تكبير')}</button></div>
        <div class="row" style="align-items:flex-start;padding:0 4px"><span class="step-num">${i + 1}</span><div class="stack gap-2 grow"><h2 class="t-heading">${L(st.t)}</h2><p class="t-body">${L(st.d)}</p></div></div>
        ${st.warn ? `<div style="padding:0 4px 4px">${UI.banner({ kind: 'warning', ic: 'plug', text: T('Unplug it first, safety comes first.', 'افصل الكهربا الأول، الأمان أولًا.') })}</div>` : ''}
      </article>
      ${UI.brandSupport(S.brand, BRANDS[S.brand] ? 'collapsed' : 'compact')}
    </div>
    <button class="fab" data-a="sheet:help">${icon('headset', 22)}${T('Need help?', 'محتاج مساعدة؟')}</button>
    <div class="actionbar"><div class="ab-row">
      <div style="flex:0 0 38%">${UI.btn({ label: T('Back', 'رجوع'), ic: 'arrow-left', kind: 'secondary', a: 'stepBack', cls: 'tall' })}</div>
      ${UI.btn({ label: i === n - 1 ? T('Finish', 'خلصت') : T('Next', 'التالي'), ic: i === n - 1 ? 'check' : 'arrow-right', a: 'stepNext' })}
    </div></div>
  </div>`;
};

/* I. Success */
SCREENS.success = () => {
  const d = curDiag();
  const ph = S.successPhase;
  if (ph === 'yes') return `<div class="screen">
    ${UI.statusbar()}
    <div class="content stack center" style="justify-content:center;gap:16px">
      ${ILLUS.celebrate(true)}
      <h1 class="t-display">${T('Fixed it!', 'اتصلّحت!')}</h1>
      <p class="t-body c-2" style="text-align:center">${T('Nice work. You just saved a repair visit. We added this to your Repairs.', 'شغل عالي. وفّرت زيارة فني. ضفنا التصليح ده لتصليحاتك.')}</p>
      <div class="card stack gap-3" style="width:100%"><p class="t-body t-strong" style="text-align:center">${T('Were the steps clear?', 'الخطوات كانت واضحة؟')}</p>
        <div class="row" style="justify-content:center">${UI.chip({ label: T('Yes', 'أيوه'), ic: 'thumb-up', selected: S.rated === 'up', a: 'rate:up' })}${UI.chip({ label: T('Not really', 'مش أوي'), ic: 'thumb-down', selected: S.rated === 'down', a: 'rate:down' })}</div></div>
    </div>
    <div class="actionbar">${UI.btn({ label: T('Back to home', 'ارجع للرئيسية'), a: 'doneSuccess' })}</div>
  </div>`;
  if (ph === 'no') return `<div class="screen">
    ${UI.statusbar()}${UI.topbar({ title: '', back: UI.iconBtn({ ic: 'x', a: 'doneSuccess', label: T('Close', 'إغلاق') }) })}
    <div class="content stack gap-4">
      ${ILLUS.celebrate(false)}
      <h1 class="t-title" style="text-align:center">${T("Sorry it's still not working", 'آسفين إنها لسه مش شغالة')}</h1>
      <p class="t-body c-2" style="text-align:center">${T("Let's look at what else it could be. We saved this as Not fixed.", 'تعالى نشوف ممكن يكون إيه كمان. سجّلناه "متصلّحش".')}</p>
      <div class="card stack gap-2"><span class="t-caption c-2">${T('It might be this instead', 'ممكن يكون ده بدلًا منه')}</span>
        <h2 class="t-heading">${L(d.alt.cause)}</h2>
        <div class="row">${UI.badge(d.alt.difficulty === 'medium' ? 'mediumD' : d.alt.difficulty)}<span class="t-caption c-2">${d.alt.difficulty === 'hard' ? T('Best handled by a technician', 'الأفضل يتعمل مع فني') : T('You can check this yourself', 'تقدر تفحصه بنفسك')}</span></div></div>
      ${UI.brandSupport(S.brand, 'compact')}
    </div>
    <div class="actionbar">${UI.btn({ label: T('Find a technician', 'دوّر على فني'), ic: 'phone', a: 'go:technician' })}${UI.btn({ label: T('Chat with support', 'كلّم الدعم'), kind: 'secondary', a: 'go:chat' })}</div>
  </div>`;
  return `<div class="screen">
    ${UI.statusbar()}
    <div class="content stack center" style="justify-content:center;gap:16px">
      ${ILLUS.celebrate(true)}
      <h1 class="t-display">${T('All steps done!', 'خلصت كل الخطوات!')}</h1>
      <p class="t-body c-2" style="text-align:center">${T('Great work. Plug it back in and give it a try.', 'شغل عالي. رجّع الفيشة وجرّب.')}</p>
      <h2 class="t-title mt-4">${T('Did it work?', 'اشتغلت؟')}</h2>
    </div>
    <div class="actionbar">${UI.btn({ label: T('Yes, it works', 'أيوه، اشتغلت'), ic: 'check', a: 'worked:yes' })}${UI.btn({ label: T('No, still broken', 'لأ، لسه عطلانة'), kind: 'secondary', a: 'worked:no' })}</div>
  </div>`;
};

/* Find a technician */
SCREENS.technician = () => {
  const d = curDiag();
  return `<div class="screen">
    ${UI.statusbar()}${UI.topbar({ title: T('Find a technician', 'دوّر على فني') })}
    <div class="content stack gap-4">
      <p class="t-body c-2">${T("The brand's official service center is the safest choice. Call them with the details below.", 'مركز الخدمة الرسمي للماركة هو الاختيار الأأمن. كلّمهم بالتفاصيل اللي تحت.')}</p>
      ${UI.brandSupport(S.brand, 'full')}
      <div class="card stack gap-3"><div class="row-between"><h2 class="t-heading">${T('What to tell them', 'تقولّهم إيه')}</h2>${UI.btn({ label: T('Copy', 'انسخ'), ic: 'copy', kind: 'text', full: false, a: 'copySummary' })}</div>
        <dl class="stack gap-2" style="margin:0">
          ${[[T('Appliance', 'الجهاز'), applName(S.appliance)], [T('Brand', 'الماركة'), brandName(S.brand || 'unknown')], [T('Model', 'الموديل'), S.model ? `<span dir="ltr">${esc(S.model)}</span>` : T('Not added', 'مش مضاف')], [T('Likely cause', 'السبب المحتمل'), L(d.cause)]]
            .map(([k, v]) => `<div class="row" style="align-items:flex-start"><dt class="c-2" style="width:110px;flex:none">${k}</dt><dd style="margin:0" class="t-strong">${v}</dd></div>`).join('')}
        </dl></div>
      ${UI.banner({ kind: 'info', text: T("We don't book technicians yet. Brand service centers can send one to your home.", 'لسه مش بنحجز فنيين. مراكز خدمة الماركات تقدر تبعتلك فني للبيت.') })}
    </div>
    <div class="actionbar">${UI.btn({ label: T('Chat with support', 'كلّم الدعم'), ic: 'message', kind: 'secondary', a: 'go:chat' })}</div>
  </div>`;
};

/* L. Paywall */
SCREENS.paywall = () => {
  const y = S.paywallPlan === 'yearly';
  const benefits = [
    [T('Unlimited diagnoses', 'تشخيص بلا حدود'), 'search'],
    [T('Every step-by-step guide, with photos', 'كل أدلة التصليح خطوة بخطوة بالصور'), 'book'],
    [T('Priority chat with our support team', 'شات بأولوية مع فريق الدعم'), 'message'],
    [T('Guides that work offline', 'أدلة بتشتغل من غير نت'), 'wifi-off'],
    [T('Full repair history for every appliance', 'سجل كامل لتصليحات كل جهاز'), 'repairs'],
  ];
  return `<div class="screen">
    ${UI.statusbar()}
    <header class="topbar"><div class="tb-side"></div><div class="grow"></div><div class="tb-side end">${UI.iconBtn({ ic: 'x', a: 'closePaywall', label: T('Close', 'إغلاق') })}</div></header>
    <div class="content stack gap-4">
      <div class="stack center gap-3">${UI.mark(64)}<h1 class="t-display" style="text-align:center">${T('Fix more with FixIt Plus', 'صلّح أكتر مع FixIt Plus')}</h1>
        <p class="t-body c-2" style="text-align:center">${T("You've seen how it works. Get help every time something breaks.", 'شفت بيشتغل إزاي. خليك جاهز كل ما حاجة تعطل.')}</p></div>
      <ul class="card stack gap-3" style="margin:0;list-style:none">${benefits.map(([b, ic]) => `<li class="row">${`<span class="tile" style="width:36px;height:36px">${icon(ic, 18)}</span>`}<span class="t-body">${b}</span></li>`).join('')}</ul>
      <div class="stack gap-4" role="radiogroup" aria-label="${T('Choose a plan', 'اختار الباقة')}" style="margin-top:8px">
        <button class="plan${y ? ' on' : ''}" role="radio" aria-checked="${y}" data-a="plan:yearly"><span class="badge amber save">${T('Save 40%', 'وفّر 40%')}</span>
          <span class="radio${y ? ' on' : ''}"></span><span class="grow stack"><span class="t-heading">${T('Yearly', 'سنوي')}</span><span class="t-caption c-2">${T(`EGP ${Math.round(PRICES.yearly / 12)} a month, billed once a year`, `${Math.round(PRICES.yearly / 12)} جنيه في الشهر، بتدفع مرة في السنة`)}</span></span>
          <span class="t-heading">${T(`EGP ${PRICES.yearly}`, `${PRICES.yearly} جنيه`)}<span class="t-caption c-2" style="display:block;text-align:end">${T('/year', '/سنة')}</span></span></button>
        <button class="plan${!y ? ' on' : ''}" role="radio" aria-checked="${!y}" data-a="plan:monthly">
          <span class="radio${!y ? ' on' : ''}"></span><span class="grow stack"><span class="t-heading">${T('Monthly', 'شهري')}</span><span class="t-caption c-2">${T('Flexible, billed every month', 'مرن، بتدفع كل شهر')}</span></span>
          <span class="t-heading">${T(`EGP ${PRICES.monthly}`, `${PRICES.monthly} جنيه`)}<span class="t-caption c-2" style="display:block;text-align:end">${T('/month', '/شهر')}</span></span></button>
      </div>
      <p class="t-caption c-2 row" style="justify-content:center;gap:6px">${icon('check-circle', 16)}${T("Cancel anytime in Settings. You won't be charged until you confirm.", 'تقدر تلغي في أي وقت من الإعدادات. مش هتدفع غير لما تأكد.')}</p>
      ${UI.btn({ label: T('Restore purchase', 'استرجاع الاشتراك'), kind: 'text', a: 'restore' })}
    </div>
    <div class="actionbar">
      ${UI.btn({ label: S.paying ? T('Confirming…', 'جاري التأكيد…') : y ? T('Continue with Yearly', 'كمّل بالسنوي') : T('Continue with Monthly', 'كمّل بالشهري'), loading: S.paying, a: 'subscribe' })}
      ${UI.btn({ label: T('Maybe later', 'بعدين'), kind: 'text', a: 'closePaywall' })}
    </div>
  </div>`;
};

/* J. Repairs (history) */
SCREENS.repairs = () => {
  const filters = [['all', T('All', 'الكل')], ['progress', T('In progress', 'جاري')], ['fixed', T('Fixed', 'اتصلّح')], ['notfixed', T('Not fixed', 'متصلّحش')]];
  const q = S.repairQ.trim().toLowerCase();
  const list = S.repairs.filter((r) => (S.repairFilter === 'all' || r.status === S.repairFilter) &&
    (!q || [...APPLIANCES[r.appliance].name, ...(BRANDS[r.brand]?.name || []), ...diagFor(r.appliance).cause].some((n) => n.toLowerCase().includes(q))));
  let body;
  if (!S.repairs.length) body = UI.empty({ ic: 'repairs', title: T('No repairs yet', 'لسه مفيش تصليحات'), text: T('When you start a repair it shows up here, so you can pick up where you left off.', 'لما تبدأ تصليح هيظهر هنا، عشان تكمّل من مكان ما وقفت.'), action: UI.btn({ label: T('Start a repair', 'ابدأ تصليح'), ic: 'camera', a: 'startRepair' }) });
  else if (!list.length) body = UI.empty({ ic: 'search', title: q ? T(`No repairs match "${esc(S.repairQ)}"`, `مفيش تصليحات بـ"${esc(S.repairQ)}"`) : T('Nothing here yet', 'مفيش حاجة هنا لسه'), text: T('Try another word or filter.', 'جرّب كلمة أو فلتر تاني.'), action: UI.btn({ label: T('Show all repairs', 'اعرض كل التصليحات'), kind: 'secondary', a: 'clearRepairFilters' }) });
  else body = `<div class="stack gap-3">${list.map((r) => `
    <div class="swipe${S.swiped === r.id ? ' open' : ''}" data-swipe="${r.id}">
      <button class="sw-del" data-a="delRepair:${r.id}" aria-label="${T('Delete repair', 'امسح التصليح')}">${icon('trash', 22)}${T('Delete', 'مسح')}</button>
      <div class="sw-front" data-a="openRepair:${r.id}" role="button" tabindex="0">
        <span class="tile sq lg">${icon(APPLIANCES[r.appliance].icon, 28)}</span>
        <span class="grow stack gap-1"><span class="t-body t-strong">${applName(r.appliance)} · ${brandName(r.brand)}</span>
          <span class="t-caption c-2">${L(diagFor(r.appliance).cause)}</span>
          <span class="row-between mt-2" style="flex-wrap:wrap;gap:8px"><span class="t-caption c-2 row" style="gap:4px">${icon('calendar', 14)}${fmtDate(r.date)}</span>${UI.badge(r.status)}</span></span>
      </div>
    </div>`).join('')}
    <p class="t-caption c-2" style="text-align:center">${T('Swipe a repair to delete it', 'اسحب أي تصليح عشان تمسحه')}</p></div>`;
  return `<div class="screen">
    ${UI.statusbar()}
    <div class="content" style="padding-top:8px">
      <h1 class="t-display" style="margin-bottom:16px">${T('Repairs', 'التصليحات')}</h1>
      ${S.repairs.length ? `${UI.search({ ph: T('Search your repairs', 'دوّر في تصليحاتك'), model: 'repairQ', value: S.repairQ, id: 'repairQ' })}
      <div class="chips scroll fit" style="margin-top:12px;margin-bottom:16px">${filters.map(([id, lbl]) => UI.chip({ label: lbl, selected: S.repairFilter === id, a: `repairFilter:${id}` })).join('')}</div>` : ''}
      ${body}
    </div>
    ${UI.tabbar('repairs')}
  </div>`;
};

/* K. Library */
SCREENS.library = () => `<div class="screen">
  ${UI.statusbar()}
  <div class="content" style="padding-top:8px">
    <h1 class="t-display" style="margin-bottom:16px">${T('Library', 'المكتبة')}</h1>
    <button class="card tap row" data-a="go:brandSupport">
      <span class="tile lg">${icon('headset', 26)}</span>
      <span class="grow stack"><span class="t-heading">${T('Brand support', 'دعم الماركات')}</span><span class="t-caption c-2">${T(`Official hotlines for ${Object.keys(BRANDS).length} brands`, `الخطوط الساخنة الرسمية لـ${Object.keys(BRANDS).length} ماركة`)}</span></span>
      ${icon('chev-right', 22, 'c-2')}
    </button>
    <section class="section"><h2 class="t-heading" style="margin-bottom:12px">${T('Popular guides', 'الأدلة الأشهر')}</h2>
      <div class="list">${GUIDES.map((g) => { const d = diagFor(g.appliance); return UI.li({ ic: APPLIANCES[g.appliance].icon, title: L(g.title), sub: `${UI.diffLabel(d.difficulty)} · ${L(d.time)} · ${d.steps.length} ${T('steps', 'خطوات')}`, a: `openGuide:${g.appliance}` }); }).join('')}</div></section>
    ${CATEGORIES.map((c) => `<section class="section"><h2 class="t-heading" style="margin-bottom:12px">${L(c.name)}</h2>
      <div class="grid-3">${Object.keys(APPLIANCES).filter((id) => APPLIANCES[id].cat === c.id).map((id) => UI.applCard(id, { a: `pickAppliance:${id}` })).join('')}</div></section>`).join('')}
  </div>
  ${UI.tabbar('library')}
</div>`;

/* M. Profile and settings */
SCREENS.profile = () => {
  const left = Math.max(0, 3 - S.freeUsed);
  return `<div class="screen">
  ${UI.statusbar()}
  <div class="content" style="padding-top:8px">
    <h1 class="t-display" style="margin-bottom:16px">${T('Profile', 'حسابي')}</h1>
    <button class="card tap row" data-a="sheet:account">
      <span class="avatar" style="width:56px;height:56px;font-weight:700;font-size:20px">${T('SH', 'س')}</span>
      <span class="grow stack"><span class="t-heading">${T('Sara Hassan', 'سارة حسن')}</span><span class="t-caption c-2" dir="ltr" style="text-align:start">sara.h@example.com</span></span>
      <span class="t-body c-primary t-strong">${T('Edit', 'تعديل')}</span>
    </button>
    <div class="card row mt-3" style="background:var(--primary-10);border-color:transparent">
      ${icon('star', 24, 'c-primary')}
      <span class="grow stack"><span class="t-body t-strong">${S.plan ? T(`FixIt Plus · ${S.plan === 'yearly' ? 'Yearly' : 'Monthly'}`, `FixIt Plus · ${S.plan === 'yearly' ? 'سنوي' : 'شهري'}`) : T('Free plan', 'الباقة المجانية')}</span>
      <span class="t-caption c-2">${S.plan ? T('Unlimited diagnoses', 'تشخيص بلا حدود') : T(`${left} of 3 free diagnoses left this month`, `فاضلك ${left} من 3 تشخيصات الشهر ده`)}</span></span>
      ${S.plan ? '' : UI.btn({ label: T('Upgrade', 'ترقية'), kind: 'text', full: false, a: 'go:paywall' })}
    </div>
    <h2 class="group-title">${T('Preferences', 'التفضيلات')}</h2>
    <div class="list">
      ${UI.li({ ic: 'globe', title: T('Language', 'اللغة'), value: isAr() ? 'العربية' : 'English', a: 'sheet:language' })}
      ${UI.li({ ic: 'moon', title: T('Dark mode', 'الوضع الداكن'), chevron: false, right: UI.toggle(S.theme === 'dark', 'toggleTheme', T('Dark mode', 'الوضع الداكن')) })}
      ${UI.li({ ic: 'text', title: T('Text size', 'حجم الخط'), value: { 1: T('Default', 'عادي'), 1.15: T('Large', 'كبير'), 1.3: T('Extra large', 'كبير جدًا') }[S.ts], a: 'sheet:textsize' })}
      ${UI.li({ ic: 'coins', title: T('Units and currency', 'الوحدات والعملة'), value: `${S.currency} · ${S.units === 'metric' ? '°C' : '°F'}`, a: 'sheet:units' })}
      ${UI.li({ ic: 'bell', title: T('Notifications', 'الإشعارات'), sub: T('Repair reminders and support replies', 'تذكير بالتصليح وردود الدعم'), chevron: false, right: UI.toggle(S.notif, 'toggleNotif', T('Notifications', 'الإشعارات')) })}
    </div>
    <h2 class="group-title">${T('My home', 'بيتي')}</h2>
    <div class="list">${UI.li({ ic: 'home', title: T('Saved appliances', 'أجهزتي المحفوظة'), value: num(S.saved.length), a: 'go:saved' })}</div>
    <h2 class="group-title">${T('Subscription', 'الاشتراك')}</h2>
    <div class="list">${UI.li({ ic: 'star', title: T('Manage subscription', 'إدارة الاشتراك'), value: S.plan ? 'Plus' : T('Free', 'مجاني'), a: S.plan ? 'sheet:subscription' : 'go:paywall' })}</div>
    <h2 class="group-title">${T('Support', 'الدعم')}</h2>
    <div class="list">
      ${UI.li({ ic: 'help', title: T('Help and support', 'المساعدة والدعم'), a: 'go:help' })}
      ${UI.li({ ic: 'headset', title: T('Brand support', 'دعم الماركات'), sub: T('Official hotlines', 'الخطوط الساخنة الرسمية'), a: 'go:brandSupport' })}
      ${UI.li({ ic: 'shield', title: T('Safety disclaimer', 'إخلاء مسؤولية الأمان'), a: 'sheet:disclaimer' })}
    </div>
    <h2 class="group-title">${T('About', 'عن التطبيق')}</h2>
    <div class="list">
      ${UI.li({ ic: 'lock', title: T('Privacy', 'الخصوصية'), a: 'sheet:privacy' })}
      ${UI.li({ ic: 'info', title: T('About FixIt Home', 'عن FixIt Home'), value: num('1.0.0'), a: 'sheet:about' })}
    </div>
    <div class="list mt-6">${UI.li({ ic: 'logout', title: T('Sign out', 'تسجيل الخروج'), a: 'signout', chevron: false })}${UI.li({ ic: 'trash', title: T('Delete account', 'مسح الحساب'), danger: true, chevron: false, a: 'modal:delete' })}</div>
  </div>
  ${UI.tabbar('profile')}
</div>`;
};

SCREENS.saved = () => `<div class="screen">
  ${UI.statusbar()}${UI.topbar({ title: T('Saved appliances', 'أجهزتي المحفوظة') })}
  <div class="content stack gap-4">
    <p class="t-body c-2">${T('Tap an appliance to start a repair with its brand and model already filled in.', 'دوس على أي جهاز تبدأ تصليح والماركة والموديل متعبّيين.')}</p>
    ${S.saved.length ? `<div class="list">${S.saved.map((s, k) => UI.li({ ic: APPLIANCES[s.appliance].icon, title: applName(s.appliance), sub: `${brandName(s.brand)}${s.model ? ` · <span dir="ltr">${esc(s.model)}</span>` : ''}`, a: `startSaved:${k}` })).join('')}</div>`
      : UI.empty({ ic: 'home', title: T('No saved appliances', 'مفيش أجهزة محفوظة'), text: T('Save your appliances once to start repairs faster.', 'احفظ أجهزتك مرة واحدة عشان تبدأ التصليح أسرع.') })}
  </div>
  <div class="actionbar">${UI.btn({ label: T('Add appliance', 'ضيف جهاز'), ic: 'plus', a: 'sheet:addSaved' })}</div>
</div>`;

/* E (v2). Brand support screen */
SCREENS.brandSupport = () => {
  const q = S.bsQ.trim().toLowerCase();
  const ids = Object.keys(BRANDS).filter((id) => !q || BRANDS[id].name.some((n) => n.toLowerCase().includes(q)) || BRANDS[id].hotline.includes(q))
    .sort((a, b) => brandName(a).localeCompare(brandName(b), isAr() ? 'ar' : 'en'));
  const groups = {};
  ids.forEach((id) => { const k = brandName(id).replace(/^ال/, '').charAt(0).replace(/[أإآ]/, 'ا').toUpperCase(); (groups[k] = groups[k] || []).push(id); });
  return `<div class="screen">
    ${UI.statusbar()}${UI.topbar({ title: T('Brand support', 'دعم الماركات') })}
    <div class="content">
      <p class="t-body c-2">${T("Official service hotlines in Egypt. Tap a brand for hours and details.", 'الخطوط الساخنة الرسمية في مصر. دوس على الماركة للمواعيد والتفاصيل.')}</p>
      <div class="sticky-top mt-3">${UI.search({ ph: T('Search brand or number', 'دوّر على ماركة أو رقم'), model: 'bsQ', value: S.bsQ, id: 'bsQ' })}</div>
      ${ids.length ? Object.entries(groups).map(([k, list]) => `<h2 class="group-title" style="margin-top:12px">${k}</h2><div class="list">${list.map((id) => UI.brandSupport(id, 'row')).join('')}</div>`).join('')
        : UI.empty({ ic: 'headset', title: T('No brand matches', 'مفيش ماركة مطابقة'), text: T('Try another name, or chat with our support.', 'جرّب اسم تاني، أو كلّم الدعم بتاعنا.'), action: UI.btn({ label: T('Chat with support', 'كلّم الدعم'), ic: 'message', kind: 'secondary', a: 'go:chat' }) })}
      <p class="t-caption c-2 row mt-4" style="gap:6px;align-items:flex-start">${icon('info', 16)}${T("Verify the number on the brand's official site", 'اتأكد من الرقم على موقع الماركة الرسمي')}</p>
    </div>
  </div>`;
};

/* F (v2). Customer service chat */
SCREENS.chat = () => {
  const c = S.chat;
  const online = !S.sim.chatOffline;
  const stLabel = { open: 'open', waiting: 'waiting', resolved: 'resolved' }[c.ticketStatus];
  const msgs = c.msgs.map((m, k) => {
    if (m.day) return `<div class="day">${m.day === 'today' ? T('Today', 'النهارده') : T('Yesterday', 'امبارح')}</div>`;
    const content = m.img ? `<div class="img-thumb" role="img" aria-label="${T('Photo of the appliance', 'صورة الجهاز')}">${icon('washer', 56)}</div>`
      : m.details ? `<div class="detail-card"><b>${T('Repair details', 'تفاصيل التصليح')}</b><br>${applName(S.appliance || 'washer')} · ${brandName(S.brand || 'lg')}<br>${T('Model', 'الموديل')}: <span dir="ltr">${esc(S.model || 'F4R5VYL0W')}</span></div>`
      : esc(Array.isArray(m.text) ? L(m.text) : m.text);
    const bubble = m.from === 'in'
      ? `<div class="msg in"><span class="avatar sm">${icon('headset', 14)}</span><div><div class="bubble">${content}</div><div class="meta">${m.time}</div></div></div>`
      : `<div class="msg out${m.status === 'failed' ? ' failed' : ''}"><div class="bubble"${m.img ? ' style="padding:4px"' : ''}>${content}</div></div>`;
    const meta = m.from === 'out' ? (m.status === 'failed'
      ? `<button class="meta-row out err" data-a="retryMsg:${k}">${icon('refresh', 16)}${T('Not sent. Tap to retry.', 'متبعتتش. دوس عشان تحاول تاني.')}</button>`
      : `<div class="meta-row out">${m.time} ${m.status === 'pending' ? `· ${icon('clock', 14)} ${T('Waiting', 'مستني')}` : m.status === 'seen' ? `· ${icon('check-double', 14)} ${T('Seen', 'اتشافت')}` : `· ${icon('check', 14)} ${T('Sent', 'اتبعتت')}`}</div>`) : '';
    return bubble + meta;
  }).join('');
  const empty = c.msgs.length <= 2 && c.firstRun;
  const quick = empty
    ? [T('My appliance won\'t turn on', 'الجهاز مش بيشتغل'), T('I\'m stuck on a step', 'وقفت عند خطوة'), T('Question about my plan', 'سؤال عن الباقة')]
    : [T("It still doesn't work", 'لسه مش شغال'), T('I need a technician', 'محتاج فني'), T('The steps are unclear', 'الخطوات مش واضحة'), T('Send my repair details', 'ابعت تفاصيل التصليح')];
  return `<div class="screen">
    ${UI.statusbar()}
    <header class="chat-head">
      ${UI.iconBtn({ ic: 'arrow-left', a: 'back', label: T('Back', 'رجوع') })}
      <span class="avatar">${icon('headset', 20)}<i class="online${online ? '' : ' off'}"></i></span>
      <div class="grow" style="padding-inline-start:4px"><div class="t-body t-strong">FixIt Support</div>
        <div class="t-caption c-2">${online ? T('Online, replies in a few minutes', 'أونلاين، بنرد خلال دقايق') : T('Offline, we reply within a few hours', 'أوفلاين، بنرد خلال كام ساعة')}</div></div>
      ${UI.iconBtn({ ic: 'phone', a: BRANDS[S.brand] ? `brandSheet:${S.brand}` : 'go:brandSupport', label: T('Call brand hotline', 'اتصل بخط الماركة'), cls: 'tinted' })}
    </header>
    ${empty ? '' : `<div class="ticket"><span class="t-caption c-2">${T('Ticket', 'تذكرة')}</span><span class="t-caption t-strong num">#FX-20431</span>${UI.badge(stLabel)}<span class="grow"></span>${UI.btn({ label: T('View details', 'التفاصيل'), kind: 'text', full: false, a: 'sheet:ticket' })}</div>`}
    ${online ? '' : `<div style="padding:12px 16px 0">${UI.banner({ kind: 'info', ic: 'clock', text: T("We're offline now. Leave a message and we'll reply within a few hours.", 'إحنا أوفلاين دلوقتي. سيب رسالتك وهنرد عليك خلال كام ساعة.') })}</div>`}
    <div class="msgs" id="msgs" aria-live="polite">${msgs}
      ${c.typing ? `<div class="msg in"><span class="avatar sm">${icon('headset', 14)}</span><div><div class="bubble typing" aria-hidden="true"><i></i><i></i><i></i></div><div class="meta">${T('Support is typing', 'الدعم بيكتب')}</div></div></div>` : ''}
    </div>
    <div class="qr chips scroll" style="margin:0;padding-inline:16px">${quick.map((q) => UI.chip({ label: q, a: `quick:${q}` })).join('')}</div>
    <div class="composer">
      ${UI.iconBtn({ ic: 'clip', a: 'sheet:attach', label: T('Attach', 'إرفاق') })}
      <label class="input"><span class="sr-only">${T('Message', 'رسالة')}</span><input id="chatText" data-m="chatText" value="${esc(S.chatText)}" placeholder="${T('Write a message', 'اكتب رسالة')}" enterkeyhint="send"></label>
      ${UI.iconBtn({ ic: 'send', a: 'send', label: T('Send', 'إرسال'), cls: 'filled' })}
    </div>
  </div>`;
};

/* G (v2). Help and support hub */
SCREENS.help = () => {
  const down = S.sim.chatDown;
  const b = BRANDS[S.brand] ? S.brand : 'lg';
  return `<div class="screen">
    ${UI.statusbar()}${UI.topbar({ title: T('Help and support', 'المساعدة والدعم') })}
    <div class="content stack gap-4">
      <button class="search" data-a="go:faq" style="width:100%">${icon('search', 22)}<span class="t-body" style="color:#64748B;padding:14px 0">${T('Search questions', 'دوّر في الأسئلة')}</span></button>
      ${down ? UI.banner({ kind: 'warning', ic: 'alert', title: T("Chat isn't available right now", 'الشات مش متاح دلوقتي'), text: T("We're fixing it. Call your brand's hotline if it's urgent.", 'بنصلّحه. لو الموضوع مستعجل، كلّم الخط الساخن بتاع الماركة.'), action: `<a class="btn btn-text" href="${telHref(BRANDS[b].hotline)}" data-a="call:${b}">${T('Call hotline', 'اتصل بالخط الساخن')} ${num(BRANDS[b].hotline)}</a>` }) : ''}
      <div class="card stack gap-3">
        <div class="row"><span class="avatar">${icon('headset', 20)}<i class="online${down ? ' off' : ''}"></i></span>
          <div class="grow"><div class="t-heading">${T('Chat with support', 'كلّم الدعم')}</div><div class="t-caption c-2">${down ? T('Temporarily unavailable', 'مش متاح مؤقتًا') : T('We usually reply within a few hours', 'بنرد عادةً خلال كام ساعة')}</div></div></div>
        ${down ? UI.btn({ label: T('Try again', 'حاول تاني'), ic: 'refresh', kind: 'secondary', a: 'retryChat' }) : UI.btn({ label: T('Start a chat', 'ابدأ محادثة'), ic: 'message', a: 'go:chat', sm: true })}
      </div>
      <section><h2 class="t-heading" style="margin-bottom:12px">${T("Call your brand's hotline", 'اتصل بالخط الساخن للماركة')}</h2>
        ${UI.brandSupport(b, 'compact')}
        ${UI.btn({ label: T('See all brand hotlines', 'كل خطوط الماركات'), kind: 'text', a: 'go:brandSupport' })}</section>
      <div class="list">
        ${UI.li({ ic: 'help', title: T('Frequently asked questions', 'الأسئلة الشائعة'), a: 'go:faq' })}
        ${UI.li({ ic: 'flag', title: T('Report a problem', 'بلّغ عن مشكلة'), sub: T('Wrong diagnosis, unsafe step, app bug or billing', 'تشخيص غلط، خطوة مش آمنة، مشكلة في التطبيق أو الدفع'), a: 'report:' })}
        ${UI.li({ ic: 'book', title: T('Report a wrong step', 'بلّغ عن خطوة غلط'), sub: T('Inside any guide, tap "Need help?"', 'جوّه أي دليل، دوس "محتاج مساعدة؟"'), a: 'report:step' })}
      </div>
    </div>
  </div>`;
};

SCREENS.faq = () => {
  const q = S.faqQ.trim().toLowerCase();
  const items = FAQ.map((f, k) => ({ ...f, k })).filter((f) => (S.faqCat === 'all' || f.cat === S.faqCat) && (!q || [...f.q, ...f.a].some((s) => s.toLowerCase().includes(q))));
  return `<div class="screen">
    ${UI.statusbar()}${UI.topbar({ title: T('Questions', 'الأسئلة الشائعة') })}
    <div class="content">
      ${UI.search({ ph: T('Search questions', 'دوّر في الأسئلة'), model: 'faqQ', value: S.faqQ, id: 'faqQ' })}
      <div class="chips scroll" style="margin:12px calc(-1*var(--screen-pad)) 16px">${FAQ_CATS.map((c) => UI.chip({ label: L(c.name), selected: S.faqCat === c.id, a: `faqCat:${c.id}` })).join('')}</div>
      ${items.length ? `<div class="list">${items.map((f) => { const open = S.faqOpen === f.k; const v = S.faqVote[f.k]; return `<div class="acc${open ? ' open' : ''}">
        <button class="acc-h" data-a="faqToggle:${f.k}" aria-expanded="${open}"><span class="grow">${L(f.q)}</span><span class="chev">${icon('chev-down')}</span></button>
        ${open ? `<div class="acc-b stack gap-3"><p class="t-body c-2">${L(f.a)}</p>
          <div class="row" style="flex-wrap:wrap"><span class="t-caption c-2">${T('Was this helpful?', 'الإجابة مفيدة؟')}</span>
          ${UI.chip({ label: T('Yes', 'أيوه'), ic: 'thumb-up', selected: v === 'up', a: `faqVote:${f.k}:up` })}${UI.chip({ label: T('No', 'لأ'), ic: 'thumb-down', selected: v === 'down', a: `faqVote:${f.k}:down` })}</div></div>` : ''}
      </div>`; }).join('')}</div>`
        : UI.empty({ ic: 'help', title: T('No answers found', 'ملقيناش إجابات'), text: q ? T(`Nothing matches "${esc(S.faqQ)}". Try fewer words, or ask us directly.`, `مفيش حاجة مطابقة لـ"${esc(S.faqQ)}". جرّب كلمات أقل، أو اسألنا على طول.`) : T('No questions in this category yet.', 'مفيش أسئلة في القسم ده لسه.') })}
      <div class="card stack gap-3 mt-6 center"><p class="t-heading">${T('Still need help?', 'لسه محتاج مساعدة؟')}</p>${UI.btn({ label: T('Chat with us', 'كلّمنا'), ic: 'message', kind: 'secondary', a: 'go:chat' })}</div>
    </div>
  </div>`;
};

SCREENS.report = () => {
  const r = S.report;
  return `<div class="screen">
    ${UI.statusbar()}${UI.topbar({ title: T('Report a problem', 'بلّغ عن مشكلة') })}
    <div class="content stack gap-6">
      ${r.context ? `<div class="card row flat">${icon('book', 20, 'c-primary')}<span class="t-caption">${T('About', 'بخصوص')}: <b>${r.context}</b></span></div>` : ''}
      ${r.failed ? UI.banner({ kind: 'danger', title: T("Your report didn't send", 'البلاغ متبعتش'), text: T('Check your connection and try again. Nothing you wrote is lost.', 'اتأكد من النت وحاول تاني. اللي كتبته محفوظ.'), action: UI.btn({ label: T('Retry', 'حاول تاني'), kind: 'text', full: false, a: 'sendReport' }) }) : ''}
      <section><h2 class="t-heading" style="margin-bottom:12px">${T('What went wrong?', 'إيه اللي حصل؟')}</h2>
        <div class="chips">${REPORT_TYPES.map((t) => UI.chip({ label: L(t.name), selected: r.type === t.id, a: `reportType:${t.id}` })).join('')}</div></section>
      <section class="field"><label for="reportText" class="t-heading" style="font-size:calc(18px*var(--ts))">${T('Tell us more', 'احكيلنا أكتر')}</label>
        <div class="input multi"><textarea id="reportText" data-m="report.text" rows="4" placeholder="${T('What happened, and on which screen?', 'إيه اللي حصل، وفي أنهي شاشة؟')}">${esc(r.text)}</textarea></div></section>
      <section class="stack gap-2"><h2 class="t-heading">${T('Screenshot or photo', 'سكرين شوت أو صورة')} <span class="t-caption c-2">(${T('optional', 'اختياري')})</span></h2>
        ${r.photo ? `<div class="card row" style="padding:10px"><span class="tile sq">${icon('image', 22)}</span><span class="grow t-body">screenshot.png</span>${UI.iconBtn({ ic: 'trash', a: 'reportPhoto', label: T('Remove', 'شيل') })}</div>` : UI.btn({ label: T('Attach photo', 'ارفق صورة'), ic: 'image', kind: 'secondary', a: 'reportPhoto' })}</section>
    </div>
    <div class="actionbar">${S.hint ? UI.hint(T('Pick what went wrong to continue', 'اختار نوع المشكلة عشان تكمّل')) : ''}${UI.btn({ label: r.sending ? T('Sending…', 'جاري الإرسال…') : T('Send report', 'ابعت البلاغ'), ic: 'send', loading: r.sending, a: 'sendReport' })}</div>
  </div>`;
};

SCREENS.reportSent = () => `<div class="screen">
  ${UI.statusbar()}${UI.topbar({ title: '', back: 'close' })}
  <div class="content stack" style="justify-content:center">
    ${UI.empty({ ic: 'check-circle', title: T('Thanks, we got it', 'شكرًا، البلاغ وصل'), text: T("We'll reply in your support chat within a few hours.", 'هنرد عليك في شات الدعم خلال كام ساعة.') })}
    <div class="card row" style="justify-content:center"><span class="c-2">${T('Ticket number', 'رقم التذكرة')}</span><b class="num">#FX-20457</b></div>
  </div>
  <div class="actionbar">${UI.btn({ label: T('Open support chat', 'افتح شات الدعم'), ic: 'message', a: 'go:chat' })}${UI.btn({ label: T('Back to Help', 'ارجع للمساعدة'), kind: 'text', a: 'go:help' })}</div>
</div>`;
