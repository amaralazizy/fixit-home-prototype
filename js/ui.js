/* FixIt Home — reusable components. Each returns an HTML string.
   Interaction is wired with data-a="action:arg" (see app.js). */

const isAr = () => S.lang === 'ar';
const T = (en, ar) => (isAr() ? ar : en);
const L = (pair) => (pair ? pair[isAr() ? 1 : 0] : '');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = (s) => `<span class="num" dir="ltr">${esc(s)}</span>`; // hotline digits always LTR
const attrA = (a) => (a ? ` data-a="${esc(a)}"` : '');
const brandName = (id) => (BRANDS[id] ? L(BRANDS[id].name) : id === 'unknown' ? T("Brand not known", 'الماركة مش معروفة') : T('Other brand', 'ماركة تانية'));
const applName = (id) => (APPLIANCES[id] ? L(APPLIANCES[id].name) : '');
const initial = (id) => (BRANDS[id] ? BRANDS[id].name[0].charAt(0) : '?'); // logo placeholder uses the Latin brand mark in both languages
const telHref = (h) => 'tel:' + h.replace(/\D/g, '');
const fmtDate = (iso, opts = { day: 'numeric', month: 'short' }) =>
  new Date(iso + 'T12:00:00').toLocaleDateString(isAr() ? 'ar-EG-u-nu-latn' : 'en-GB', opts);

/* Cairo time helpers for brand "Available now / Closed" status. */
function cairoNow() {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'Africa/Cairo', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(S.now || new Date());
  const get = (t) => parts.find((p) => p.type === t).value;
  const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'));
  return { day, mins: (parseInt(get('hour'), 10) % 24) * 60 + parseInt(get('minute'), 10) };
}
function brandStatus(id) {
  const b = BRANDS[id];
  if (!b || !b.schedule) return null;
  const { day, mins } = cairoNow();
  const slot = b.schedule[day];
  if (!slot) return 'closed';
  const toM = (s) => +s.slice(0, 2) * 60 + +s.slice(3);
  return mins >= toM(slot[0]) && mins < toM(slot[1]) ? 'open' : 'closed';
}

/* ---------- Primitives ---------- */
const UI = {};

UI.statusbar = (onPrimary = false) => `
  <div class="statusbar${onPrimary ? ' on-primary' : ''}" aria-hidden="true">
    <span>9:41</span>
    <span class="sb-icons">
      <svg width="18" height="12" viewBox="0 0 18 12" fill="currentColor"><rect x="0" y="8" width="3" height="4" rx="1"/><rect x="5" y="5.5" width="3" height="6.5" rx="1"/><rect x="10" y="3" width="3" height="9" rx="1"/><rect x="15" y="0" width="3" height="12" rx="1"/></svg>
      ${S.offline ? '<svg width="16" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M2 2l20 20M8.5 16.5a5 5 0 0 1 7 0M12 20h.01"/></svg>'
        : '<svg width="16" height="12" viewBox="0 0 16 12" fill="currentColor"><path d="M8 2.5c2.3 0 4.4.9 6 2.4l1.2-1.3A10.3 10.3 0 0 0 8 .7 10.3 10.3 0 0 0 .8 3.6L2 4.9a8.6 8.6 0 0 1 6-2.4zm0 3.6c1.3 0 2.5.5 3.4 1.3l1.2-1.3A6.7 6.7 0 0 0 8 4.3 6.7 6.7 0 0 0 3.4 6.1l1.2 1.3c.9-.8 2.1-1.3 3.4-1.3zM8 9.6l2-2.1a3 3 0 0 0-4 0z"/></svg>'}
      <svg width="26" height="12" viewBox="0 0 26 12" fill="none"><rect x=".5" y=".5" width="22" height="11" rx="3" stroke="currentColor" opacity=".4"/><rect x="2" y="2" width="17" height="8" rx="1.6" fill="currentColor"/><rect x="24" y="4" width="1.6" height="4" rx=".8" fill="currentColor" opacity=".4"/></svg>
    </span>
  </div>`;

UI.icon = icon;

UI.btn = ({ label, kind = 'primary', ic, a, full = true, loading = false, disabled = false, sm = false, cls = '', href, id, aria }) => {
  const c = `btn btn-${kind}${full ? ' full' : ''}${sm ? ' sm' : ''}${loading ? ' is-loading' : ''}${disabled ? ' is-disabled' : ''} ${cls}`;
  const inner = loading ? `<span class="spinner" aria-hidden="true"></span><span>${label}</span>` : `${ic ? icon(ic, 20) : ''}<span>${label}</span>`;
  const extra = `${id ? ` id="${id}"` : ''}${aria ? ` aria-label="${esc(aria)}"` : ''}${loading ? ' aria-busy="true"' : ''}`;
  return href ? `<a class="${c}" href="${href}"${attrA(a)}${extra}>${inner}</a>` : `<button class="${c}"${attrA(a)}${extra}>${inner}</button>`;
};

/* Helper text under a button: used instead of a silently disabled button. */
UI.hint = (text, kind = 'warn', ic = 'info') => `<div class="helper ${kind}" role="status">${icon(ic, 18)}<span>${text}</span></div>`;

UI.iconBtn = ({ ic, a, label, cls = '', href }) =>
  href ? `<a class="icon-btn ${cls}" href="${href}" aria-label="${esc(label)}" title="${esc(label)}"${attrA(a)}>${icon(ic)}</a>`
       : `<button class="icon-btn ${cls}" aria-label="${esc(label)}" title="${esc(label)}"${attrA(a)}>${icon(ic)}</button>`;

UI.topbar = ({ title = '', back = 'back', end = '' } = {}) => `
  <header class="topbar">
    <div class="tb-side">${back === 'back' ? UI.iconBtn({ ic: 'arrow-left', a: 'back', label: T('Back', 'رجوع') }) : back === 'close' ? UI.iconBtn({ ic: 'x', a: 'back', label: T('Close', 'إغلاق') }) : back || ''}</div>
    <h1 class="tb-title">${title}</h1>
    <div class="tb-side end">${end}</div>
  </header>`;

UI.tabbar = (active) => {
  const tabs = [
    ['home', 'home', T('Home', 'الرئيسية')],
    ['repairs', 'repairs', T('Repairs', 'التصليحات')],
    ['library', 'book', T('Library', 'المكتبة')],
    ['profile', 'user', T('Profile', 'حسابي')],
  ];
  return `<nav class="tabbar" aria-label="${T('Main', 'التنقل الرئيسي')}">${tabs.map(([id, ic, lbl]) => `
    <button class="tab${active === id ? ' on' : ''}" data-a="tab:${id}" ${active === id ? 'aria-current="page"' : ''}>
      <span class="tab-ic">${icon(active === id ? ic + '-fill' : ic, 24)}</span><span>${lbl}</span>
    </button>`).join('')}</nav>`;
};

UI.chip = ({ label, selected = false, a, ic }) =>
  `<button class="chip${selected ? ' is-selected' : ''}"${attrA(a)} aria-pressed="${selected}">${selected && !ic ? icon('check', 16) : ic ? icon(ic, 16) : ''}${label}</button>`;

UI.badge = (kind) => {
  const map = {
    progress: ['warning', 'clock', T('In progress', 'جاري')],
    fixed: ['success', 'check-circle', T('Fixed', 'اتصلّح')],
    notfixed: ['danger', 'alert-circle', T('Not fixed', 'متصلّحش')],
    open: ['info', 'message', T('Open', 'مفتوحة')],
    waiting: ['warning', 'clock', T('Waiting for you', 'مستنيين ردك')],
    resolved: ['success', 'check-circle', T('Resolved', 'اتحلّت')],
    high: ['success', 'check-circle', T('High confidence', 'تأكد عالي')],
    medium: ['warning', 'info', T('Medium confidence', 'تأكد متوسط')],
    low: ['danger', 'alert-circle', T('Low confidence', 'تأكد منخفض')],
    easy: ['success', 'wrench', T('Easy', 'سهل')],
    mediumD: ['warning', 'wrench', T('Medium', 'متوسط')],
    hard: ['danger', 'wrench', T('Hard', 'صعب')],
  };
  const [k, ic, lbl] = map[kind];
  return `<span class="badge ${k}">${icon(ic, 14)}${lbl}</span>`;
};
UI.diffLabel = (d) => ({ easy: T('Easy', 'سهل'), medium: T('Medium', 'متوسط'), hard: T('Hard', 'صعب') }[d]);

UI.banner = ({ kind = 'info', ic, title, text, action, cls = '' }) => `
  <div class="banner ${kind} ${cls}" role="${kind === 'danger' ? 'alert' : 'status'}">
    ${icon(ic || { danger: 'alert', warning: 'alert', info: 'info', success: 'check-circle' }[kind], 22)}
    <div class="bn-body">${title ? `<div class="bn-title">${title}</div>` : ''}${text ? `<div class="t-caption" style="font-size:calc(14px*var(--ts));line-height:1.45">${text}</div>` : ''}${action || ''}</div>
  </div>`;

UI.search = ({ ph, model, value = '', id }) => `
  <label class="search">${icon('search', 22)}
    <span class="sr-only">${ph}</span>
    <input id="${id}" type="search" data-m="${model}" value="${esc(value)}" placeholder="${ph}" autocomplete="off">
    ${value ? UI.iconBtn({ ic: 'x', a: `clear:${model}`, label: T('Clear search', 'امسح البحث') }) : ''}
  </label>`;

UI.progress = (pct, amber = false, label = '') =>
  `<div class="progress${amber ? ' amber' : ''}" role="progressbar" aria-valuenow="${Math.round(pct)}" aria-valuemin="0" aria-valuemax="100"${label ? ` aria-label="${esc(label)}"` : ''}><i style="width:${pct}%"></i></div>`;

UI.toggle = (on, a, label) => `<button class="toggle${on ? ' on' : ''}" role="switch" aria-checked="${on}" aria-label="${esc(label)}"${attrA(a)}></button>`;

UI.li = ({ ic, title, sub, value, a, chevron = true, danger = false, right = '' }) => `
  <${a ? 'button' : 'div'} class="li${danger ? ' danger' : ''}"${attrA(a)}>
    ${ic ? `<span class="li-ic">${icon(ic)}</span>` : ''}
    <span class="grow"><span class="t-body" style="display:block;font-weight:500">${title}</span>${sub ? `<span class="t-caption c-2" style="display:block">${sub}</span>` : ''}</span>
    ${value ? `<span class="li-val">${value}</span>` : ''}${right}
    ${chevron ? `<span class="li-ic">${icon('chev-right', 20)}</span>` : ''}
  </${a ? 'button' : 'div'}>`;

UI.empty = ({ ic = 'search', tone = '', title, text, action = '' }) => `
  <div class="empty">
    <div class="em-ic ${tone}">${icon(ic, 44)}</div>
    <h2 class="t-heading">${title}</h2>
    ${text ? `<p class="t-body c-2">${text}</p>` : ''}
    ${action}
  </div>`;

UI.skeleton = () => `
  <div class="card stack gap-3" aria-hidden="true">
    <div class="skel" style="height:14px;width:40%"></div>
    <div class="skel" style="height:22px;width:85%"></div>
    <div class="skel" style="height:14px;width:100%"></div>
    <div class="row"><div class="skel" style="height:56px;flex:1;border-radius:12px"></div><div class="skel" style="height:56px;flex:1;border-radius:12px"></div></div>
  </div>`;

UI.applCard = (id, { a, selected = false } = {}) => `
  <button class="appl-card${selected ? ' is-selected' : ''}"${attrA(a)} aria-pressed="${selected}">
    ${selected ? `<span class="check-badge">${icon('check', 14)}</span>` : ''}
    <span class="tile">${icon(APPLIANCES[id].icon, 26)}</span>
    <span class="lbl">${applName(id)}</span>
  </button>`;

UI.logo = (id, size = '') => `<span class="logo ${size}" aria-hidden="true">${BRANDS[id] ? initial(id) : icon(id === 'unknown' ? 'help' : 'tag', size === 'sm' ? 16 : 22)}</span>`;

UI.brandCard = (id, { selected = false, a } = {}) => `
  <button class="brand-card${selected ? ' is-selected' : ''}"${attrA(a)} aria-pressed="${selected}">
    ${selected ? `<span class="check-badge">${icon('check', 14)}</span>` : ''}
    ${UI.logo(id)}
    <span class="bname">${brandName(id)}</span>
    <span class="t-caption c-2">${T('Hotline', 'الخط الساخن')} ${num(BRANDS[id].hotline)}</span>
  </button>`;

/* Brand chip shown on Problem, Safety, Diagnosing, Result, Guided repair. */
UI.brandChip = () => {
  const b = S.brand || 'unknown';
  return `<div class="brand-chip">${UI.logo(b, 'sm')}
    <span class="bc-text">${brandName(b)}${S.appliance ? ` · ${applName(S.appliance)}` : ''}</span>
    <button class="bc-change" data-a="changeBrand">${T('Change', 'تغيير')}</button></div>`;
};

UI.statusPill = (id) => {
  const st = brandStatus(id);
  if (!st) return '';
  return st === 'open'
    ? `<span class="status-pill open">${icon('check-circle', 16)}${T('Available now', 'متاح دلوقتي')}</span>`
    : `<span class="status-pill closed">${icon('clock', 16)}${T('Closed now', 'مقفول دلوقتي')}</span>`;
};

/* Brand support card — sizes: full | compact | row | collapsed */
UI.brandSupport = (id, size = 'full', opts = {}) => {
  const b = BRANDS[id];
  if (!b) return UI.appSupportCard();
  const hoursText = b.hours ? L(b.hours) : T('Working hours: see brand site', 'مواعيد العمل: شوف موقع الماركة');
  const copyA = `copy:${b.hotline}`;
  if (size === 'row') {
    return `<div class="li" style="min-height:72px">
      <button class="row grow" data-a="brandSheet:${id}" style="gap:14px;min-height:56px">
        ${UI.logo(id)}
        <span class="grow"><span class="t-body t-strong" style="display:block">${brandName(id)}</span>
        <span class="t-caption c-2" style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">${num(b.hotline)}${UI.statusPill(id)}</span></span>
      </button>
      ${UI.iconBtn({ ic: 'phone', href: telHref(b.hotline), a: `call:${id}`, label: T(`Call ${L(b.name)}`, `اتصل بـ${L(b.name)}`), cls: 'tinted' })}
    </div>`;
  }
  if (size === 'collapsed') {
    const open = S.bscOpen;
    return `<div class="bsc" style="padding:${open ? 16 : 8}px 16px">
      <button class="bsc-collapsed" data-a="toggleBsc" aria-expanded="${open}">
        ${UI.logo(id)}
        <span class="grow"><span class="t-body t-strong" style="display:block">${T(`${L(b.name)} support`, `دعم ${L(b.name)}`)}</span>
        <span class="t-caption c-2">${T('Hotline', 'الخط الساخن')} ${num(b.hotline)}</span></span>
        <span class="c-2" style="transform:rotate(${open ? 180 : 0}deg);transition:transform 250ms">${icon('chev-down')}</span>
      </button>
      ${open ? UI.brandSupportBody(id, hoursText, copyA, 'collapsed') : ''}
    </div>`;
  }
  return `<div class="bsc">
    <div class="row">${UI.logo(id, size === 'full' ? 'lg' : '')}
      <div class="grow"><div class="t-caption c-2">${T('Brand support', 'دعم الماركة')}${b.via ? ` · ${L(b.via)}` : ''}</div>
      <div class="t-heading">${brandName(id)}</div></div>
      ${UI.statusPill(id)}
    </div>
    ${UI.brandSupportBody(id, hoursText, copyA, size)}
  </div>`;
};
UI.brandSupportBody = (id, hoursText, copyA, size = 'full') => {
  const b = BRANDS[id];
  return `
    <div><div class="t-caption c-2">${T('Hotline', 'الخط الساخن')}</div><div class="hotline">${num(b.hotline)}</div></div>
    <div class="row" style="gap:8px">
      <div class="grow">${UI.btn({ label: T('Call now', 'اتصل دلوقتي'), ic: 'phone', href: telHref(b.hotline), a: `call:${id}`, sm: true, kind: size === 'full' ? 'primary' : 'secondary' })}</div>
      ${UI.btn({ label: T('Copy number', 'انسخ الرقم'), ic: 'copy', kind: 'text', full: false, a: copyA })}
    </div>
    <div class="bsc-meta">${icon('clock', 18)}<span>${hoursText}</span></div>
    ${size === 'full' ? `<a class="bsc-meta" href="https://${b.site}" target="_blank" rel="noopener" style="min-height:48px;align-items:center;color:var(--primary);font-weight:600">${icon('globe', 18)}<span>${T('Website', 'الموقع')}: <span dir="ltr">${b.site}</span></span></a>` : ''}
    <div class="bsc-foot">${icon('info', 16)}<span>${T("Verify the number on the brand's official site", 'اتأكد من الرقم على موقع الماركة الرسمي')}</span></div>`;
};
/* Used when brand is "Other" or "I don't know": the app's own support replaces brand hotline. */
UI.appSupportCard = () => `
  <div class="bsc">
    <div class="row"><span class="avatar">${icon('headset', 20)}</span>
      <div class="grow"><div class="t-heading">${T('FixIt Support', 'دعم FixIt')}</div>
      <div class="t-caption c-2">${T("We'll help you find the right service center", 'هنساعدك توصل لمركز الخدمة المناسب')}</div></div></div>
    ${UI.btn({ label: T('Chat with support', 'كلّم الدعم'), ic: 'message', a: 'go:chat', sm: true, kind: 'secondary' })}
    <div class="bsc-meta">${icon('clock', 18)}<span>${T('We usually reply within a few hours', 'بنرد عادةً خلال كام ساعة')}</span></div>
  </div>`;

UI.freeMeter = () => {
  if (S.plan) return `<div class="card row">${icon('star', 22, 'c-primary')}<span class="grow t-body t-strong">${T('FixIt Plus · Unlimited diagnoses', 'FixIt Plus · تشخيص بلا حدود')}</span></div>`;
  const left = Math.max(0, 3 - S.freeUsed);
  return `<div class="card stack gap-2">
    <div class="row-between"><span class="t-body t-strong">${T(`${left} of 3 free diagnoses left this month`, `فاضلك ${left} من 3 تشخيصات مجانية الشهر ده`)}</span></div>
    ${UI.progress((left / 3) * 100, true, T('Free diagnoses left', 'التشخيصات المجانية الفاضلة'))}
    <div class="row-between"><span class="t-caption c-2">${T('3 free every month · resets Dec 1', '3 مجانًا كل شهر · بتتجدد 1 ديسمبر')}</span>
    ${UI.btn({ label: T('See plans', 'شوف الباقات'), kind: 'text', full: false, a: 'go:paywall' })}</div>
  </div>`;
};

UI.stepper = (at) => {
  const items = [T('Appliance', 'الجهاز'), T('Brand', 'الماركة'), T('Problem', 'المشكلة')];
  return `<div class="stepper" aria-label="${T(`Step ${at + 1} of 3`, `خطوة ${at + 1} من 3`)}">${items.map((lbl, i) => `<div class="st${i < at ? ' done' : ''}${i === at ? ' on' : ''}"><i></i><span>${lbl}</span></div>`).join('')}</div>`;
};

UI.sheet = (body, { title = '', close = true, cls = '' } = {}) => `
  <div class="scrim${S._animOverlay ? ' anim-scrim' : ''}" data-a="closeSheet"></div>
  <section class="sheet ${cls}${S._animOverlay ? ' anim-sheet' : ''}" role="dialog" aria-modal="true" aria-label="${esc(title.replace(/<[^>]+>/g, ''))}">
    <div class="grabber"></div>
    ${title || close ? `<div class="sheet-head"><h2 class="t-title">${title}</h2>${close ? UI.iconBtn({ ic: 'x', a: 'closeSheet', label: T('Close', 'إغلاق') }) : ''}</div>` : ''}
    ${body}
  </section>`;

UI.modal = (body, { label = '', scrimClose = true } = {}) => `
  <div class="scrim${S._animOverlay ? ' anim-scrim' : ''}"${scrimClose ? ' data-a="closeSheet"' : ''}></div>
  <section class="modal${S._animOverlay ? ' anim-modal' : ''}" role="dialog" aria-modal="true" aria-label="${esc(label)}">${body}</section>`;

UI.toast = (t) => `<div class="toast" role="status">${icon(t.ic || 'check-circle', 22)}<span class="grow">${t.msg}</span>${t.action ? `<button class="btn btn-text" data-a="${t.action.a}">${t.action.label}</button>` : ''}</div>`;

/* Step illustration: appliance + action badge, palette colors only. */
UI.stepArt = (applianceId, stepIc, big = false) => {
  const s = big ? 1.6 : 1;
  return `<div style="position:relative;width:${150 * s}px;height:${150 * s}px">
    <div style="position:absolute;inset:0;border-radius:999px;background:var(--surface);opacity:.7"></div>
    <div style="position:absolute;inset:${22 * s}px;display:flex;align-items:center;justify-content:center;color:var(--primary)">${icon(APPLIANCES[applianceId]?.icon || 'wrench', 96 * s)}</div>
    <div style="position:absolute;bottom:${4 * s}px;inset-inline-end:${4 * s}px;width:${56 * s}px;height:${56 * s}px;border-radius:999px;background:var(--accent);color:var(--on-accent);display:flex;align-items:center;justify-content:center;box-shadow:var(--shadow-1)">${icon(stepIc, 28 * s)}</div>
  </div>`;
};

/* Logo mark: wrench + lightning bolt in a rounded square. */
UI.mark = (size = 96) => `
  <div class="mark" style="width:${size}px;height:${size}px" aria-hidden="true">
    <svg width="${size * 0.62}" height="${size * 0.62}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS.wrench}</svg>
    <svg style="position:absolute;top:${size * 0.12}px;inset-inline-start:${size * 0.14}px" width="${size * 0.3}" height="${size * 0.3}" viewBox="0 0 24 24"><path d="M13 2 3 14h9l-1 8 10-12h-9z" fill="#F59E0B" stroke="#F59E0B" stroke-width="1.5" stroke-linejoin="round"/></svg>
  </div>`;
