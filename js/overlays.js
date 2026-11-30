/* FixIt Home — bottom sheets and modals. */

const SHEETS = {};
const radioRow = (on, label, a, sub = '') => `<button class="check-row" role="radio" aria-checked="${on}" data-a="${a}"><span class="radio${on ? ' on' : ''}"></span><span class="grow stack"><span>${label}</span>${sub ? `<span class="t-caption c-2">${sub}</span>` : ''}</span></button>`;

/* E. Safety check modal */
SHEETS.safety = () => {
  const items = [
    ['unplug', 'plug', T('Unplug the device', 'افصل الجهاز من الكهربا'), T('Or switch it off at the breaker', 'أو اقفله من لوحة الكهربا')],
    ['dry', 'droplet', T('Dry hands and floor', 'إيدك والأرض ناشفين'), T('Water and electricity never mix', 'المية والكهربا عمرهم ما يتجمعوا')],
    ['tools', 'wrench', T('Use insulated tools', 'استخدم عدّة معزولة'), T('Rubber or plastic handles', 'إيد كاوتش أو بلاستيك')],
  ];
  const all = items.every(([k]) => S.safety[k]);
  return UI.modal(`
    <div class="stack gap-3">
      <div class="row-between" style="align-items:flex-start"><span class="tile lg amber">${icon('shield', 28)}</span>${UI.iconBtn({ ic: 'x', a: 'closeSheet', label: T('Close', 'إغلاق') })}</div>
      <h2 class="t-title">${T('Safety check', 'فحص الأمان')}</h2>
      <p class="t-body c-2">${T('Unplug it first, safety comes first. Tick each one when done.', 'افصل الكهربا الأول، الأمان أولًا. علّم على كل واحدة لما تخلّصها.')}</p>
      <div>${UI.brandChip()}</div>
      <div role="group" aria-label="${T('Safety checklist', 'قايمة الأمان')}">${items.map(([k, ic, t, sub]) => `
        <button class="check-row" role="checkbox" aria-checked="${!!S.safety[k]}" data-a="safetyTick:${k}">
          <span class="cbox${S.safety[k] ? ' on' : ''}">${icon('check', 18)}</span>
          <span class="grow stack"><span class="t-body t-strong">${t}</span><span class="t-caption c-2">${sub}</span></span>
          <span class="c-2">${icon(ic, 22)}</span></button>`).join('')}</div>
      ${S.safetyHint && !all ? UI.hint(T(`Tick all 3 to continue. ${3 - items.filter(([k]) => S.safety[k]).length} left.`, `علّم على التلاتة عشان تكمّل. فاضل ${3 - items.filter(([k]) => S.safety[k]).length}.`)) : ''}
      <div id="readyWrap">${UI.btn({ label: T("I'm ready", 'أنا جاهز'), ic: 'check', a: 'safetyReady' })}</div>
      ${UI.btn({ label: T('Call a technician instead', 'كلّم فني بدل كده'), kind: 'text', a: 'safetyTech' })}
    </div>`, { label: T('Safety check', 'فحص الأمان') });
};

/* Free limit reached */
SHEETS.limit = () => UI.sheet(`
  <div class="stack gap-4">
    <div class="stack center gap-3"><span class="tile xl amber" style="border-radius:999px">${icon('calendar', 36)}</span>
    <p class="t-body c-2" style="text-align:center">${T('Your 3 free diagnoses come back on December 1. Your saved guides and brand hotlines still work anytime.', 'التشخيصات المجانية الـ3 هترجع يوم 1 ديسمبر. أدلتك المحفوظة وخطوط الماركات شغالة في أي وقت.')}</p></div>
    ${UI.progress(0, true, '')}
    <p class="t-caption c-2" style="text-align:center">${T('0 of 3 free diagnoses left this month', 'فاضلك 0 من 3 تشخيصات مجانية الشهر ده')}</p>
    ${UI.btn({ label: T('See FixIt Plus plans', 'شوف باقات FixIt Plus'), a: 'go:paywall' })}
    ${UI.btn({ label: T('Remind me on Dec 1', 'فكّرني يوم 1 ديسمبر'), ic: 'bell', kind: 'secondary', a: 'remindReset' })}
    ${UI.btn({ label: T('Call a brand hotline instead', 'اتصل بخط الماركة بدل كده'), kind: 'text', a: 'go:brandSupport' })}
  </div>`, { title: T("You've used this month's free diagnoses", 'استخدمت التشخيصات المجانية بتاعة الشهر ده') });

/* Contextual permission pre-prompts (asked when needed, not at onboarding) */
SHEETS.cameraPerm = () => UI.sheet(`
  <div class="stack gap-4">
    <div class="stack center gap-3"><span class="tile xl" style="border-radius:999px">${icon('camera', 36)}</span>
    <p class="t-body c-2" style="text-align:center">${T("A photo helps us spot the problem faster. We only use the camera when you tap it.", 'الصورة بتساعدنا نعرف المشكلة أسرع. بنستخدم الكاميرا بس لما تدوس عليها.')}</p></div>
    ${UI.btn({ label: T('Allow camera', 'اسمح بالكاميرا'), a: 'allowCamera' })}
    ${UI.btn({ label: T('Not now', 'مش دلوقتي'), kind: 'text', a: 'closeSheet' })}
  </div>`, { title: T('Use your camera?', 'نستخدم الكاميرا؟') });

SHEETS.notifPerm = () => UI.sheet(`
  <div class="stack gap-4">
    <div class="stack center gap-3"><span class="tile xl" style="border-radius:999px">${icon('bell', 36)}</span>
    <p class="t-body c-2" style="text-align:center">${T("We'll only send repair reminders and replies from support. No ads.", 'هنبعتلك بس تذكير بالتصليح وردود الدعم. من غير إعلانات.')}</p></div>
    ${UI.btn({ label: T('Allow notifications', 'اسمح بالإشعارات'), a: 'allowNotif' })}
    ${UI.btn({ label: T('Not now', 'مش دلوقتي'), kind: 'text', a: 'closeSheet' })}
  </div>`, { title: T('Turn on notifications?', 'نشغّل الإشعارات؟') });

/* Guided repair: Stop, call a pro */
SHEETS.stop = () => UI.sheet(`
  <div class="stack gap-4">
    <p class="t-body c-2">${T("That's a smart call if anything feels unsafe. Your progress is saved, so you can come back anytime.", 'ده قرار صح لو حاسس إن فيه حاجة مش آمنة. تقدمك محفوظ وتقدر ترجع في أي وقت.')}</p>
    ${UI.brandSupport(S.brand, 'full')}
    ${BRANDS[S.brand] ? UI.btn({ label: T('Chat with support', 'كلّم الدعم'), ic: 'message', kind: 'secondary', a: 'go:chat' }) : ''}
    ${UI.btn({ label: T('Back to the steps', 'ارجع للخطوات'), kind: 'text', a: 'closeSheet' })}
  </div>`, { title: T('Stop and call a pro', 'وقّف وكلّم فني') });

/* Guided repair: Need help? */
SHEETS.help = () => UI.sheet(`
  <div class="stack gap-3">
    <div class="list">
      ${UI.li({ ic: 'message', title: T('Chat with support', 'كلّم الدعم'), sub: T('We usually reply within a few hours', 'بنرد عادةً خلال كام ساعة'), a: 'go:chat' })}
      ${UI.li({ ic: 'flag', title: T('Report a wrong step', 'بلّغ عن خطوة غلط'), sub: T(`Step ${S.step + 1}: ${L(curDiag().steps[S.step].t)}`, `خطوة ${S.step + 1}: ${L(curDiag().steps[S.step].t)}`), a: 'report:step' })}
      ${UI.li({ ic: 'help', title: T('Help and support', 'المساعدة والدعم'), sub: T('Questions and answers', 'أسئلة وإجابات'), a: 'go:help' })}
    </div>
    ${BRANDS[S.brand] ? UI.brandSupport(S.brand, 'compact') : ''}
  </div>`, { title: T('Need help with this step?', 'محتاج مساعدة في الخطوة دي؟') });

/* Full brand support card in a sheet */
SHEETS.brand = (id) => UI.sheet(UI.brandSupport(id, 'full'), { title: T('Brand support', 'دعم الماركة') });

SHEETS.language = () => UI.sheet(`<div role="radiogroup">${radioRow(!isAr(), 'English', 'setLang:en', 'Left to right')}${radioRow(isAr(), 'العربية', 'setLang:ar', 'من اليمين للشمال')}</div>`, { title: T('Language', 'اللغة') });

SHEETS.textsize = () => UI.sheet(`
  <div class="card flat mb" style="margin-bottom:12px"><p class="t-body">${T('Unplug it first, safety comes first.', 'افصل الكهربا الأول، الأمان أولًا.')}</p><p class="t-caption c-2">${T('Preview', 'معاينة')}</p></div>
  <div role="radiogroup">${[[1, T('Default', 'عادي')], [1.15, T('Large', 'كبير')], [1.3, T('Extra large', 'كبير جدًا')]].map(([v, l]) => radioRow(S.ts === v, `<span style="font-size:${16 * v}px">${l}</span>`, `setTs:${v}`)).join('')}</div>
  <p class="t-caption c-2 mt-2">${T('Also follows your phone\'s text size setting.', 'بيتبع كمان حجم الخط في إعدادات موبايلك.')}</p>`, { title: T('Text size', 'حجم الخط') });

SHEETS.units = () => UI.sheet(`
  <h3 class="group-title" style="margin-top:0">${T('Currency', 'العملة')}</h3>
  <div role="radiogroup">${[['EGP', T('Egyptian pound', 'جنيه مصري')], ['SAR', T('Saudi riyal', 'ريال سعودي')], ['USD', T('US dollar', 'دولار أمريكي')]].map(([c, l]) => radioRow(S.currency === c, `${l} <span class="c-2">(${c})</span>`, `setCurrency:${c}`)).join('')}</div>
  <h3 class="group-title">${T('Units', 'الوحدات')}</h3>
  <div role="radiogroup">${radioRow(S.units === 'metric', T('Metric (°C, cm)', 'متري (°م، سم)'), 'setUnits:metric')}${radioRow(S.units === 'imperial', T('Imperial (°F, in)', 'إمبريال (°ف، بوصة)'), 'setUnits:imperial')}</div>`, { title: T('Units and currency', 'الوحدات والعملة') });

SHEETS.account = () => UI.sheet(`
  <div class="stack gap-4">
    <div class="field"><label for="accName">${T('Name', 'الاسم')}</label><div class="input"><input id="accName" value="${T('Sara Hassan', 'سارة حسن')}"></div></div>
    <div class="field"><label for="accEmail">${T('Email', 'الإيميل')}</label><div class="input"><input id="accEmail" value="sara.h@example.com" dir="ltr"></div></div>
    ${UI.btn({ label: T('Save changes', 'احفظ التعديلات'), a: 'saveAccount' })}
  </div>`, { title: T('Account', 'الحساب') });

SHEETS.subscription = () => UI.sheet(`
  <div class="stack gap-4">
    <div class="card stack gap-1"><span class="t-heading">FixIt Plus · ${S.plan === 'yearly' ? T('Yearly', 'سنوي') : T('Monthly', 'شهري')}</span>
    <span class="t-caption c-2">${T(`Renews ${S.plan === 'yearly' ? '30 Nov 2027' : '30 Dec 2026'}`, `بيتجدد ${S.plan === 'yearly' ? '30 نوفمبر 2027' : '30 ديسمبر 2026'}`)}</span></div>
    <p class="t-body c-2">${T('You manage billing in your App Store or Google Play account. If you cancel, you keep Plus until the end of this period.', 'الدفع بيتدار من حسابك على App Store أو Google Play. لو لغيت، هتفضل معاك المزايا لآخر المدة.')}</p>
    ${UI.btn({ label: T('Manage in store', 'إدارة من المتجر'), ic: 'external', kind: 'secondary', a: 'closeSheet' })}
    ${UI.btn({ label: T('Cancel subscription', 'إلغاء الاشتراك'), kind: 'text', cls: 'danger', a: 'cancelPlan' })}
  </div>`, { title: T('Your subscription', 'اشتراكك') });

const textSheet = (title, paras) => UI.sheet(`<div class="stack gap-3">${paras.map((p) => `<p class="t-body">${p}</p>`).join('')}</div>`, { title });
SHEETS.disclaimer = () => textSheet(T('Safety disclaimer', 'إخلاء مسؤولية الأمان'), [
  T('FixIt Home gives general guidance for simple, low-risk checks. It does not replace a qualified technician.', 'FixIt Home بيقدّم إرشادات عامة لفحوصات بسيطة وقليلة المخاطر. ومش بديل عن الفني المتخصص.'),
  T('Always unplug the appliance or switch off its breaker before touching it. Never open sealed parts, gas lines or high-voltage parts such as microwave casings.', 'افصل الجهاز أو اقفل المفتاح بتاعه دايمًا قبل ما تلمسه. متفتحش أبدًا الأجزاء المقفولة أو خطوط الغاز أو الأجزاء اللي فيها كهربا عالية زي غطا الميكروويف.'),
  T('If something smells burnt, sparks or feels unsafe, stop and call a professional. Repairs may affect your warranty, so check with the brand first.', 'لو فيه ريحة حريق أو شرار أو حسيت إن فيه خطر، وقّف وكلّم فني. التصليح ممكن يأثر على الضمان، فاسأل الماركة الأول.'),
]);
SHEETS.privacy = () => textSheet(T('Privacy', 'الخصوصية'), [
  T('Your photos and notes are used only to diagnose your appliance and are never sold.', 'صورك وملاحظاتك بتتستخدم بس لتشخيص جهازك ومبتتباعش أبدًا.'),
  T('You can download or delete your data anytime from Profile.', 'تقدر تنزّل بياناتك أو تمسحها في أي وقت من حسابك.'),
]);
SHEETS.about = () => textSheet(T('About FixIt Home', 'عن FixIt Home'), [
  T('Version 1.0.0. Made to help everyone fix home appliances safely.', 'إصدار 1.0.0. معمول عشان يساعد الكل يصلّح أجهزة البيت بأمان.'),
  T('Brand hotlines were checked on each brand\'s official Egypt page in November 2026.', 'خطوط الماركات اتراجعت على الصفحة الرسمية لكل ماركة في مصر في نوفمبر 2026.'),
]);

SHEETS.addSaved = () => UI.sheet(`
  <div class="stack gap-4">
    <h3 class="t-heading">${T('Appliance', 'الجهاز')}</h3>
    <div class="chips">${Object.keys(APPLIANCES).map((id) => UI.chip({ label: applName(id), selected: S.newSaved.appliance === id, a: `newSaved:${id}` })).join('')}</div>
    <div class="field"><label for="savedModel">${T('Model number (optional)', 'رقم الموديل (اختياري)')}</label><div class="input"><input id="savedModel" data-m="newSaved.model" value="${esc(S.newSaved.model)}" dir="ltr"></div></div>
    ${S.hint ? UI.hint(T('Pick an appliance to continue', 'اختار جهاز عشان تكمّل')) : ''}
    ${UI.btn({ label: T('Save appliance', 'احفظ الجهاز'), a: 'saveSaved' })}
  </div>`, { title: T('Add appliance', 'ضيف جهاز') });

/* Chat: attach */
SHEETS.attach = () => UI.sheet(`<div class="list">
  ${UI.li({ ic: 'camera', title: T('Camera', 'الكاميرا'), a: 'attachImg' })}
  ${UI.li({ ic: 'image', title: T('Gallery', 'الصور'), a: 'attachImg' })}
  ${UI.li({ ic: 'file', title: T('Your repair details', 'تفاصيل التصليح'), sub: T('Appliance, brand and model', 'الجهاز والماركة والموديل'), a: 'attachDetails' })}
</div>`, { title: T('Attach', 'إرفاق') });

SHEETS.ticket = () => {
  const c = S.chat;
  const rows = [[T('Ticket', 'التذكرة'), num('#FX-20431')], [T('Status', 'الحالة'), UI.badge(c.ticketStatus)], [T('Created', 'اتعملت'), fmtDate('2026-11-30', { day: 'numeric', month: 'short', year: 'numeric' })], [T('Appliance', 'الجهاز'), applName(S.appliance || 'washer')], [T('Brand', 'الماركة'), brandName(S.brand || 'lg')]];
  return UI.sheet(`<div class="stack gap-4">
    <div class="list">${rows.map(([k, v]) => `<div class="li"><span class="grow c-2">${k}</span><span class="t-strong">${v}</span></div>`).join('')}</div>
    ${c.ticketStatus === 'resolved' ? UI.banner({ kind: 'success', text: T('This ticket is closed. Send a message to reopen it.', 'التذكرة دي اتقفلت. ابعت رسالة عشان تفتحها تاني.') }) : UI.btn({ label: T('Close ticket', 'اقفل التذكرة'), kind: 'secondary', a: 'closeTicket' })}
  </div>`, { title: T('Ticket details', 'تفاصيل التذكرة') });
};

/* Delete account confirmation */
SHEETS.delete = () => UI.modal(`
  <div class="stack gap-3">
    <span class="tile lg danger">${icon('trash', 26)}</span>
    <h2 class="t-title">${T('Delete your account?', 'تمسح حسابك؟')}</h2>
    <p class="t-body c-2">${T("This removes your repairs, saved appliances and chats. This can't be undone.", 'ده هيمسح تصليحاتك وأجهزتك المحفوظة والمحادثات. ومينفعش يترجع.')}</p>
    ${UI.btn({ label: T('Delete account', 'امسح الحساب'), kind: 'danger', a: 'deleteAccount' })}
    ${UI.btn({ label: T('Keep my account', 'خلّي الحساب'), kind: 'text', a: 'closeSheet' })}
  </div>`, { label: T('Delete account', 'مسح الحساب') });

/* Zoomable step photo */
SHEETS.zoom = () => {
  const st = curDiag().steps[S.step];
  return `<div class="zoomer" role="dialog" aria-modal="true" aria-label="${T('Step photo', 'صورة الخطوة')}">
    <div style="height:var(--safe-top)"></div>
    <div class="row-between" style="padding:0 8px">${UI.iconBtn({ ic: 'x', a: 'closeSheet', label: T('Close', 'إغلاق') })}<span class="t-body t-strong">${L(st.t)}</span><span style="width:48px"></span></div>
    <div class="zm-stage" data-a="zoomToggle"><div style="transform:scale(${S.zoomScale})">${UI.stepArt(S.appliance || 'washer', st.ic, true)}</div></div>
    <div class="zm-bar">
      ${UI.iconBtn({ ic: 'zoom-out', a: 'zoomBy:-0.5', label: T('Zoom out', 'تصغير') })}
      <span class="num t-body" style="min-width:56px;text-align:center">${Math.round(S.zoomScale * 100)}%</span>
      ${UI.iconBtn({ ic: 'zoom-in', a: 'zoomBy:0.5', label: T('Zoom in', 'تكبير') })}
    </div>
    <p class="t-caption" style="text-align:center;opacity:.7;padding-bottom:var(--safe-bottom)">${T('Pinch or double-tap to zoom', 'قرّب بصباعين أو دوس مرتين للتكبير')}</p>
  </div>`;
};
