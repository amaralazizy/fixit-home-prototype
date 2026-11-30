/* Mend it — state, rendering, navigation, actions, and screen presets. */

const clone = (o) => JSON.parse(JSON.stringify(o));
const QS = new URLSearchParams(location.search);
const EMBED = QS.has('embed');

const CHAT_SAMPLE = [
  { day: 'today' },
  { from: 'in', text: ["Hi there, tell us what's happening with your appliance", 'أهلًا بيك، احكيلنا إيه اللي حاصل في جهازك'], time: '10:40' },
  { from: 'out', text: ["My LG washing machine won't drain. I'm on step 3 of the guide.", 'غسالتي الـLG مش بتصرّف. أنا في خطوة 3 من الدليل.'], time: '10:41', status: 'seen' },
  { from: 'out', img: true, time: '10:41', status: 'seen' },
  { from: 'in', text: ['Thanks for the photo. The filter door is the small flap at the bottom right. Can you see it?', 'شكرًا على الصورة. باب الفلتر هو الغطا الصغير تحت على اليمين. شايفه؟'], time: '10:43' },
  { from: 'out', text: ['Yes, found it', 'أيوه، لقيته'], time: '10:44', status: 'seen' },
];
const CHAT_FIRST = [{ day: 'today' }, { from: 'in', text: CHAT_SAMPLE[1].text, time: '10:40' }];

function baseState(lang = 'en', theme = 'light') {
  return {
    lang, theme, ts: 1, screen: 'splash', stack: [], offline: false,
    sim: { diagFail: false, uploadFail: false, chatOffline: false, chatFail: false, reportFail: false, chatDown: false },
    onb: 0, homeQ: '', applQ: '', brandQ: '', bsQ: '', faqQ: '', repairQ: '', chatText: '',
    appliance: null, brand: null, model: '', problemText: '', problems: [], photo: null, listening: false, hint: false, cameraOk: false,
    freeUsed: 1, plan: null, paywallSeen: false, paywallPlan: 'yearly', paying: false,
    safety: {}, safetyHint: false, diagProgress: 0, fu: { i: 0 }, burning: false,
    step: 0, tools: {}, toolsOpen: false, bscOpen: false, zoomScale: 1, successPhase: 'ask', rated: null,
    repairs: clone(SAMPLE_REPAIRS), repairFilter: 'all', swiped: null, currentRepair: null, lastDeleted: null,
    saved: clone(SAVED_APPLIANCES), newSaved: { appliance: null, model: '' },
    notif: false, currency: 'EGP', units: 'metric',
    faqCat: 'all', faqOpen: null, faqVote: {},
    report: { type: null, text: '', photo: false, sending: false, failed: false, context: '' },
    chat: { msgs: clone(CHAT_SAMPLE), typing: false, ticketStatus: 'open', firstRun: false },
    sheet: null, toast: null,
  };
}
let S = baseState(QS.get('lang') || 'en', QS.get('theme') || 'light');

/* ---------- Rendering ---------- */
const root = document.getElementById('app');
let lastSheetKey = null;
const timers = new Set();
const later = (fn, ms) => { if (EMBED) return; const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); return id; };
const clearTimers = () => { timers.forEach(clearTimeout); timers.clear(); };

function render(anim) {
  const ae = document.activeElement;
  const focusId = ae && root.contains(ae) && ae.id ? ae.id : null;
  const sel = focusId && 'selectionStart' in ae ? [ae.selectionStart, ae.selectionEnd] : null;
  const scroller = root.querySelector('.content, .msgs');
  const keepScroll = !anim && scroller ? scroller.scrollTop : 0;

  const key = S.sheet ? S.sheet.type + (S.sheet.arg || '') : null;
  S._animOverlay = !!key && key !== lastSheetKey;
  lastSheetKey = key;

  root.className = `app theme-${S.theme}${EMBED ? ' static' : ''}`;
  root.dir = isAr() ? 'rtl' : 'ltr';
  root.lang = S.lang;
  root.style.setProperty('--ts', S.ts);
  const scr = SCREENS[S.screen]();
  const ov = S.sheet ? SHEETS[S.sheet.type](S.sheet.arg) : '';
  root.innerHTML = scr + ov + (S.toast ? UI.toast(S.toast) : '');

  const sc = root.querySelector('.screen');
  if (anim && sc) sc.classList.add('enter-' + anim);
  const newScroller = root.querySelector('.content, .msgs');
  if (newScroller && !anim) newScroller.scrollTop = keepScroll;
  const msgs = root.querySelector('#msgs');
  if (msgs) msgs.scrollTop = msgs.scrollHeight;
  if (focusId) {
    const el = root.querySelector('#' + focusId);
    if (el) { el.focus({ preventScroll: true }); if (sel && el.setSelectionRange) try { el.setSelectionRange(sel[0], sel[1]); } catch (e) {} }
  }
  if (typeof window.onAppRender === 'function') window.onAppRender(S);
}

/* ---------- Navigation ---------- */
function go(screen, anim = 'fwd') {
  if (screen === S.screen) return;
  if (S.screen === 'diagnosing') clearTimers();
  S.stack.push(S.screen);
  S.screen = screen; S.sheet = null; S.hint = false;
  render(anim);
}
function replace(screen, anim = 'fwd') { S.screen = screen; S.sheet = null; S.hint = false; render(anim); }
function back() {
  if (S.screen === 'diagnosing') clearTimers();
  S.sheet = null; S.hint = false;
  S.screen = S.stack.pop() || 'home';
  render('back');
}
function tab(id) { S.stack = []; S.sheet = null; S.swiped = null; S.screen = id; render('fade'); }
function toast(msg, ic = 'check-circle', action = null) {
  S.toast = { msg, ic, action };
  render();
  const mine = S.toast;
  later(() => { if (S.toast === mine) { S.toast = null; render(); } }, 3000);
}
function shake(sel) { const el = root.querySelector(sel); if (el) { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); } }
const cairoTime = () => new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Cairo', hour: '2-digit', minute: '2-digit' }).format(new Date());

function resetRepairInputs() {
  Object.assign(S, { appliance: null, brand: null, model: '', problemText: '', problems: [], photo: null, listening: false, hint: false, applQ: '', brandQ: '', safety: {}, safetyHint: false, burning: false });
}

/* ---------- Diagnosis run ---------- */
function startDiag(from = 0) {
  clearTimers();
  S.diagProgress = from; S.fu = { i: 0 }; S.burning = false;
  const tick = () => {
    if (S.screen !== 'diagnosing') return;
    S.diagProgress = Math.min(100, S.diagProgress + 2.5);
    if (S.diagProgress >= 100) {
      if (S.sim.diagFail) { S.sim.diagFail = false; replace('diagFailed'); return; }
      if (!S.plan) S.freeUsed = Math.min(3, S.freeUsed + 1);
      replace('result');
      return;
    }
    render();
    later(tick, 220);
  };
  later(tick, 400);
}

function startRepairRecord() {
  let r = S.repairs.find((x) => x.id === S.currentRepair);
  if (!r) {
    r = { id: 'r' + Date.now(), appliance: S.appliance || 'washer', brand: S.brand || 'unknown', status: 'progress', step: 0, date: '2026-11-30' };
    S.repairs.unshift(r); S.currentRepair = r.id;
  }
  return r;
}
const curRepair = () => S.repairs.find((x) => x.id === S.currentRepair);

/* ---------- Chat ---------- */
function agentReply(text) {
  const t = text.toLowerCase();
  const b = BRANDS[S.brand] ? S.brand : 'lg';
  let reply;
  if (/technician|فني/.test(t)) reply = [`Got it. ${L(BRANDS[b].name)}'s official service line is ${BRANDS[b].hotline}. Want me to stay on the chat while you call?`, `تمام. الخط الرسمي لخدمة ${BRANDS[b].name[1]} هو ${BRANDS[b].hotline}. تحب أفضل معاك على الشات وإنت بتتصل؟`];
  else if (/unclear|واضحة/.test(t)) reply = ['Sorry about that. Which step is confusing? I\'ll explain it another way.', 'آسفين على كده. أنهي خطوة مش واضحة؟ هشرحهالك بطريقة تانية.'];
  else if (/still|لسه/.test(t)) reply = ['Sorry to hear that. Did the test run in the last step show any error code?', 'آسفين إن ده حصل. التجربة في آخر خطوة طلّعت أي كود خطأ؟'];
  else if (/details|تفاصيل/.test(t)) reply = ['Thanks, I can see your appliance details now. Which step are you on?', 'شكرًا، شايف تفاصيل جهازك دلوقتي. إنت في أنهي خطوة؟'];
  else reply = ['Thanks for the details. Can you send a photo of the part you\'re stuck on?', 'شكرًا على التفاصيل. ممكن تبعت صورة للجزء اللي واقف عنده؟'];
  return reply;
}
function deliver(msg) {
  if (S.sim.chatOffline) { msg.status = 'pending'; render(); return; }
  if (S.sim.chatFail) { msg.status = 'failed'; S.sim.chatFail = false; render(); return; }
  msg.status = 'sent'; render();
  later(() => { msg.status = 'seen'; S.chat.typing = true; render(); }, 700);
  later(() => {
    S.chat.typing = false;
    S.chat.msgs.push({ from: 'in', text: agentReply(typeof msg.text === 'string' ? msg.text : msg.details ? 'details' : ''), time: cairoTime() });
    S.chat.ticketStatus = 'waiting';
    render();
  }, 2400);
}
function sendChat(text, extra = {}) {
  S.chat.firstRun = false;
  if (S.chat.ticketStatus === 'resolved') S.chat.ticketStatus = 'open';
  const msg = { from: 'out', time: cairoTime(), status: 'sent', ...extra };
  if (text) msg.text = text;
  S.chat.msgs.push(msg);
  S.chatText = '';
  deliver(msg);
}

/* ---------- Actions ---------- */
const A = {
  back, go: (s) => go(s), tab,
  skipSplash: () => { if (S.screen === 'splash') replace('onboarding', 'fade'); },
  onbNext: () => { S.onb = 1; render('fwd'); },
  finishOnb: () => { S.stack = []; replace('home', 'fade'); },
  startRepair: () => { resetRepairInputs(); go('newRepair'); },
  startWithProblem: (id) => { resetRepairInputs(); S.problems = [id]; S.homeQ = ''; go('newRepair'); },
  pickAppliance: (id) => {
    const from = S.screen;
    if (from !== 'newRepair') resetRepairInputs();
    S.appliance = id; S.brand = null; S.brandQ = ''; S.homeQ = '';
    if (from === 'newRepair') { render(); later(() => go('brand'), 220); if (EMBED) go('brand'); }
    else go('brand');
  },
  changeBrand: () => { S.sheet = null; S.brandReturn = true; go('brand'); },
  pickBrand: (id) => {
    S.brand = id; render();
    const next = () => { if (S.brandReturn) { S.brandReturn = false; back(); } else go('problem'); };
    if (EMBED) next(); else later(next, 250);
  },
  clear: (m) => { S[m] = ''; render(); const el = root.querySelector('#' + m); if (el) el.focus(); },
  addPhoto: (kind) => { if (kind === 'camera' && !S.cameraOk) { S.sheet = { type: 'cameraPerm' }; render(); return; } A.uploadPhoto(); },
  allowCamera: () => { S.cameraOk = true; S.sheet = null; A.uploadPhoto(); },
  uploadPhoto: () => { S.hint = false; S.photo = 'uploading'; render(); later(() => { S.photo = S.sim.uploadFail ? 'failed' : 'ok'; render(); }, 1200); },
  retryPhoto: () => { S.sim.uploadFail = false; A.uploadPhoto(); },
  removePhoto: () => { S.photo = null; render(); },
  voice: () => {
    S.listening = !S.listening; S.hint = false; render();
    if (S.listening) later(() => { if (!S.listening) return; S.listening = false; if (!S.problemText) S.problemText = T('It stops in the middle and the water stays inside.', 'بتقف في النص والمية بتفضل جوّه.'); render(); }, 2600);
  },
  toggleProblem: (id) => { S.hint = false; S.problems = S.problems.includes(id) ? S.problems.filter((p) => p !== id) : [...S.problems, id]; render(); },
  diagnose: () => {
    if (S.offline) { toast(T('No internet. Your progress is saved.', 'مفيش إنترنت. تقدمك محفوظ.'), 'wifi-off'); return; }
    if (S.photo !== 'ok' && !S.problemText.trim() && !S.problems.length) { S.hint = true; render(); shake('#diagBtn'); return; }
    if (!S.plan && S.freeUsed >= 3) { S.sheet = { type: 'limit' }; render(); return; }
    S.safety = {}; S.safetyHint = false; S.sheet = { type: 'safety' }; render();
  },
  safetyTick: (k) => { S.safety[k] = !S.safety[k]; render(); },
  safetyReady: () => {
    if (['unplug', 'dry', 'tools'].every((k) => S.safety[k])) { S.currentRepair = null; go('diagnosing'); startDiag(); }
    else { S.safetyHint = true; render(); shake('#readyWrap'); }
  },
  safetyTech: () => go('technician'),
  fuAnswer: (j) => {
    if (S.fu.i === 2 && j === '0') S.burning = true;
    S.fu.i = j === 'skip' ? 3 : S.fu.i + 1; render();
  },
  cancelDiag: () => { clearTimers(); S.screen = S.stack.pop() || 'problem'; S.sheet = null; render('back'); toast(T("Diagnosis cancelled. It didn't use a free diagnosis.", 'التشخيص اتلغى. ومتحسبش من المجاني.'), 'info'); },
  retryDiag: () => { replace('diagnosing'); startDiag(); },
  retryNet: () => { S.offline = false; toast(T("You're back online", 'رجعت أونلاين'), 'check-circle'); },
  startGuide: () => { S.step = 0; S.tools = {}; S.toolsOpen = false; S.bscOpen = false; startRepairRecord(); go('guided'); },
  openGuide: (appl) => { resetRepairInputs(); S.appliance = appl; S.currentRepair = null; S.step = 0; S.tools = {}; S.homeQ = ''; startRepairRecord(); go('guided'); },
  resume: (id) => { const r = S.repairs.find((x) => x.id === id); Object.assign(S, { appliance: r.appliance, brand: r.brand, step: r.step || 0, currentRepair: r.id, tools: {}, toolsOpen: false, bscOpen: false }); go('guided'); },
  openRepair: (id) => {
    if (S.justSwiped) { S.justSwiped = false; return; }
    if (S.swiped) { S.swiped = null; render(); return; }
    const r = S.repairs.find((x) => x.id === id);
    if (r.status === 'progress') return A.resume(id);
    Object.assign(S, { appliance: r.appliance, brand: r.brand, currentRepair: r.id }); go('result');
  },
  exitGuide: () => { tab('home'); toast(T('Progress saved. Continue anytime from Home.', 'تقدمك اتحفظ. كمّل في أي وقت من الرئيسية.')); },
  toggleTools: () => { S.toolsOpen = !S.toolsOpen; render(); },
  toggleTool: (k) => { S.tools[k] = !S.tools[k]; render(); },
  toggleBsc: () => { S.bscOpen = !S.bscOpen; render(); },
  zoom: () => { S.zoomScale = 1; S.sheet = { type: 'zoom' }; render(); },
  zoomBy: (d) => { S.zoomScale = Math.max(1, Math.min(3, S.zoomScale + parseFloat(d))); render(); },
  zoomToggle: () => { S.zoomScale = S.zoomScale > 1 ? 1 : 2; render(); },
  stepNext: () => {
    const n = diagFor(S.appliance).steps.length;
    const r = curRepair();
    if (S.step >= n - 1) { S.successPhase = 'ask'; S.rated = null; go('success'); return; }
    S.step++; if (r) r.step = S.step; S.bscOpen = false; render('fwd');
  },
  stepBack: () => { if (S.step === 0) return back(); S.step--; const r = curRepair(); if (r) r.step = S.step; render('back'); },
  worked: (v) => { S.successPhase = v; const r = curRepair(); if (r) r.status = v === 'yes' ? 'fixed' : 'notfixed'; render('fade'); },
  rate: (v) => { S.rated = v; toast(T('Thanks for the feedback', 'شكرًا على رأيك')); },
  doneSuccess: () => {
    if (!S.paywallSeen && !S.plan) { S.paywallSeen = true; S.stack = ['home']; S.screen = 'paywall'; S.sheet = null; render('fwd'); }
    else tab('home');
  },
  copySummary: () => { try { navigator.clipboard.writeText(`${applName(S.appliance)} · ${brandName(S.brand || 'unknown')} · ${S.model} · ${L(diagFor(S.appliance).cause)}`); } catch (e) {} toast(T('Summary copied', 'الملخص اتنسخ'), 'copy'); },
  closePaywall: () => { S.paying = false; back(); },
  plan: (p) => { S.paywallPlan = p; render(); },
  subscribe: () => { S.paying = true; render(); later(() => { S.paying = false; S.plan = S.paywallPlan; back(); toast(T("You're on Mend it Plus. Enjoy unlimited diagnoses.", 'إنت دلوقتي على Mend it Plus. استمتع بتشخيص بلا حدود.'), 'star'); }, 1400); },
  restore: () => toast(T('No previous purchase found on this account', 'ملقيناش اشتراك سابق على الحساب ده'), 'info'),
  repairFilter: (f) => { S.repairFilter = f; S.swiped = null; render(); },
  clearRepairFilters: () => { S.repairFilter = 'all'; S.repairQ = ''; render(); },
  delRepair: (id) => {
    const i = S.repairs.findIndex((r) => r.id === id);
    S.lastDeleted = { r: S.repairs[i], i }; S.repairs.splice(i, 1); S.swiped = null;
    toast(T('Repair deleted', 'التصليح اتمسح'), 'trash', { label: T('Undo', 'تراجع'), a: 'undoDelete' });
  },
  undoDelete: () => { if (S.lastDeleted) { S.repairs.splice(S.lastDeleted.i, 0, S.lastDeleted.r); S.lastDeleted = null; } S.toast = null; render(); },
  toggleTheme: () => { S.theme = S.theme === 'dark' ? 'light' : 'dark'; render(); },
  toggleNotif: () => { if (S.notif) { S.notif = false; toast(T('Notifications off', 'الإشعارات اتقفلت'), 'bell'); } else { S.afterNotif = null; S.sheet = { type: 'notifPerm' }; render(); } },
  allowNotif: () => { S.notif = true; S.sheet = null; toast(S.afterNotif === 'remind' ? T("We'll remind you on Dec 1", 'هنفكّرك يوم 1 ديسمبر') : T('Notifications on', 'الإشعارات اشتغلت'), 'bell'); },
  remindReset: () => { if (S.notif) { S.sheet = null; toast(T("We'll remind you on Dec 1", 'هنفكّرك يوم 1 ديسمبر'), 'bell'); } else { S.afterNotif = 'remind'; S.sheet = { type: 'notifPerm' }; render(); } },
  sheet: (t) => { S.sheet = { type: t }; render(); },
  modal: (t) => { S.sheet = { type: t }; render(); },
  brandSheet: (id) => { S.sheet = { type: 'brand', arg: id }; render(); },
  closeSheet: () => { S.sheet = null; S.hint = false; render(); },
  call: (id) => toast(T(`Opening your phone app to call ${BRANDS[id].hotline}…`, `بنفتح تطبيق الاتصال على ${BRANDS[id].hotline}…`), 'phone'),
  copy: (n) => { try { navigator.clipboard.writeText(n); } catch (e) {} toast(T('Number copied', 'الرقم اتنسخ'), 'copy'); },
  setLang: (l) => { S.lang = l; S.sheet = null; render(); },
  setTs: (v) => { S.ts = parseFloat(v); render(); },
  setCurrency: (c) => { S.currency = c; render(); },
  setUnits: (u) => { S.units = u; render(); },
  saveAccount: () => { S.sheet = null; toast(T('Changes saved', 'التعديلات اتحفظت')); },
  cancelPlan: () => { S.sheet = null; S.plan = null; toast(T('Subscription cancelled. Plus stays active until the end of this period.', 'الاشتراك اتلغى. المزايا هتفضل لآخر المدة.'), 'info'); },
  signout: () => toast(T('Signed out', 'خرجت من الحساب'), 'logout'),
  deleteAccount: () => { const l = S.lang, th = S.theme; S = baseState(l, th); S.screen = 'onboarding'; render('fade'); toast(T('Your account was deleted', 'حسابك اتمسح'), 'trash'); },
  startSaved: (k) => { const s = S.saved[k]; resetRepairInputs(); Object.assign(S, { appliance: s.appliance, brand: s.brand, model: s.model }); go('problem'); },
  newSaved: (id) => { S.newSaved.appliance = id; S.hint = false; render(); },
  saveSaved: () => { if (!S.newSaved.appliance) { S.hint = true; render(); return; } S.saved.push({ appliance: S.newSaved.appliance, brand: 'unknown', model: S.newSaved.model }); S.newSaved = { appliance: null, model: '' }; S.sheet = null; toast(T('Appliance saved', 'الجهاز اتحفظ')); },
  send: () => { const t = S.chatText.trim(); if (!t) { root.querySelector('#chatText')?.focus(); return; } sendChat(t); },
  quick: (q) => { if (/details|تفاصيل/.test(q)) return A.attachDetails(); sendChat(q); },
  retryMsg: (k) => { const m = S.chat.msgs[+k]; S.sim.chatFail = false; deliver(m); },
  attachImg: () => { S.sheet = null; sendChat(null, { img: true }); },
  attachDetails: () => { S.sheet = null; sendChat(null, { details: true }); },
  closeTicket: () => { S.chat.ticketStatus = 'resolved'; S.sheet = null; toast(T('Ticket closed', 'التذكرة اتقفلت')); },
  retryChat: () => { S.sim.chatDown = false; toast(T('Chat is back online', 'الشات رجع يشتغل'), 'message'); },
  report: (ctx) => {
    const d = diagFor(S.appliance);
    S.report = { type: ctx === 'diag' ? 'diag' : null, text: '', photo: false, sending: false, failed: false,
      context: ctx === 'step' ? T(`Step ${S.step + 1} · ${L(d.steps[S.step].t)}`, `خطوة ${S.step + 1} · ${L(d.steps[S.step].t)}`) : ctx === 'diag' ? L(d.cause) : '' };
    go('report');
  },
  reportType: (t) => { S.report.type = t; S.hint = false; render(); },
  reportPhoto: () => { S.report.photo = !S.report.photo; render(); },
  sendReport: () => {
    if (!S.report.type) { S.hint = true; render(); return; }
    S.report.sending = true; S.report.failed = false; render();
    later(() => { S.report.sending = false; if (S.sim.reportFail) { S.sim.reportFail = false; S.report.failed = true; render(); } else replace('reportSent'); }, 1200);
  },
  faqToggle: (k) => { S.faqOpen = S.faqOpen === +k ? null : +k; render(); },
  faqVote: (arg) => { const [k, v] = arg.split(':'); S.faqVote[k] = v; toast(T('Thanks for the feedback', 'شكرًا على رأيك')); },
  faqCat: (c) => { S.faqCat = c; S.faqOpen = null; render(); },
};

/* ---------- Events ---------- */
root.addEventListener('click', (e) => {
  const el = e.target.closest('[data-a]');
  if (!el || !root.contains(el)) return;
  const raw = el.dataset.a;
  const i = raw.indexOf(':');
  const name = i < 0 ? raw : raw.slice(0, i);
  const arg = i < 0 ? undefined : raw.slice(i + 1);
  if (!A[name]) return;
  if (name !== 'call') e.preventDefault(); // call links keep their tel: href so the dialer opens
  if (S.toast && name !== 'undoDelete') S.toast = null;
  e.stopPropagation();
  A[name](arg, el, e);
});
root.addEventListener('input', (e) => {
  const m = e.target.dataset.m;
  if (!m) return;
  const [a, b] = m.split('.');
  if (b) S[a][b] = e.target.value; else S[a] = e.target.value;
  S.hint = false;
  render();
});
root.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && e.target.id === 'chatText') { e.preventDefault(); A.send(); }
  if (e.key === 'Escape' && S.sheet) A.closeSheet();
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[role="button"][data-a]')) { e.preventDefault(); e.target.click(); }
});
root.addEventListener('wheel', (e) => { if (S.sheet?.type === 'zoom') { e.preventDefault(); A.zoomBy(e.deltaY < 0 ? 0.25 : -0.25); } }, { passive: false });

/* Swipe to delete on repair rows (mirrored in RTL) */
let sw = null;
root.addEventListener('pointerdown', (e) => {
  const f = e.target.closest('.sw-front');
  if (f) sw = { id: f.parentElement.dataset.swipe, x: e.clientX, el: f };
});
root.addEventListener('pointermove', (e) => {
  if (!sw) return;
  const dx = (e.clientX - sw.x) * (isAr() ? -1 : 1);
  if (Math.abs(dx) > 6) sw.el.parentElement.classList.add('dragging');
  if (Math.abs(dx) > 6) sw.el.style.transform = `translateX(${Math.max(-110, Math.min(0, dx + (S.swiped === sw.id ? -96 : 0))) * (isAr() ? -1 : 1)}px)`;
});
const endSwipe = (e) => {
  if (!sw) return;
  const dx = (e.clientX - sw.x) * (isAr() ? -1 : 1);
  sw.el.style.transform = '';
  sw.el.parentElement.classList.remove('dragging');
  if (dx < -40) { S.swiped = sw.id; S.justSwiped = true; render(); }
  else if (dx > 30 && S.swiped === sw.id) { S.swiped = null; S.justSwiped = true; render(); }
  setTimeout(() => { S.justSwiped = false; }, 50);
  sw = null;
};
root.addEventListener('pointerup', endSwipe);
root.addEventListener('pointercancel', () => { if (sw) sw.el.style.transform = ''; sw = null; });

/* ---------- Presets (used by the gallery pages and the prototype "jump to") ---------- */
function flowFilled() {
  Object.assign(S, { appliance: 'washer', brand: 'lg', model: 'F4R5VYL0W', photo: 'ok', problems: ['leak'], problemText: T("It stops mid-cycle and the water stays inside.", 'بتقف في نص البرنامج والمية بتفضل جوّه.'), stack: ['home', 'newRepair', 'brand'] });
}
const P = (group, label, fn) => ({ group, label, fn });
const PRESETS = {
  'splash': P('start', ['Splash', 'شاشة البداية'], () => { S.screen = 'splash'; }),
  'onboarding-1': P('start', ['Onboarding 1 of 2', 'التعريف 1 من 2'], () => { S.screen = 'onboarding'; }),
  'onboarding-2': P('start', ['Onboarding 2 of 2', 'التعريف 2 من 2'], () => { S.screen = 'onboarding'; S.onb = 1; }),
  'home': P('home', ['Home', 'الرئيسية'], () => { S.screen = 'home'; }),
  'home-search-empty': P('home', ['Home · empty search results', 'الرئيسية · بحث من غير نتايج'], () => { S.screen = 'home'; S.homeQ = T('toaster', 'توستر'); }),
  'home-search': P('home', ['Home · search results', 'الرئيسية · نتايج البحث'], () => { S.screen = 'home'; S.homeQ = T('wash', 'غسالة'); }),
  'home-offline': P('home', ['Home · no internet', 'الرئيسية · مفيش نت'], () => { S.screen = 'home'; S.offline = true; }),
  'new-repair': P('flow', ['New repair · appliance', 'تصليح جديد · الجهاز'], () => { S.screen = 'newRepair'; S.stack = ['home']; }),
  'new-repair-empty': P('flow', ['Appliance search · no results', 'بحث الأجهزة · مفيش نتايج'], () => { S.screen = 'newRepair'; S.applQ = T('Blender', 'خلاط'); }),
  'brand': P('flow', ['Choose the brand', 'اختيار الماركة'], () => { S.screen = 'brand'; S.appliance = 'washer'; }),
  'brand-selected': P('flow', ['Brand · selected', 'الماركة · متحددة'], () => { S.screen = 'brand'; S.appliance = 'washer'; S.brand = 'lg'; }),
  'brand-empty': P('flow', ['Brand · no brand found', 'الماركة · مفيش نتايج'], () => { S.screen = 'brand'; S.appliance = 'washer'; S.brandQ = T('Whirlpool', 'ويرلبول'); }),
  'problem': P('flow', ["Problem · what's wrong", 'المشكلة'], () => { flowFilled(); S.screen = 'problem'; }),
  'problem-hint': P('flow', ['Problem · inline hint', 'المشكلة · تنبيه'], () => { flowFilled(); Object.assign(S, { photo: null, problems: [], problemText: '', model: '', hint: true }); S.screen = 'problem'; }),
  'problem-voice': P('flow', ['Problem · voice note', 'المشكلة · رسالة صوتية'], () => { flowFilled(); Object.assign(S, { photo: null, problemText: '', listening: true }); S.screen = 'problem'; }),
  'camera-permission': P('flow', ['Camera permission (in context)', 'إذن الكاميرا'], () => { flowFilled(); S.photo = null; S.screen = 'problem'; S.sheet = { type: 'cameraPerm' }; }),
  'safety': P('flow', ['Safety check', 'فحص الأمان'], () => { flowFilled(); S.screen = 'problem'; S.safety = { unplug: true }; S.sheet = { type: 'safety' }; }),
  'safety-hint': P('flow', ['Safety check · not all ticked', 'فحص الأمان · ناقص'], () => { flowFilled(); S.screen = 'problem'; S.safety = { unplug: true }; S.safetyHint = true; S.sheet = { type: 'safety' }; }),
  'diagnosing': P('flow', ['Diagnosing', 'جاري التشخيص'], () => { flowFilled(); S.screen = 'diagnosing'; S.diagProgress = 45; S.fu = { i: 1 }; }),
  'result': P('flow', ['Diagnosis result', 'نتيجة التشخيص'], () => { flowFilled(); S.screen = 'result'; S.freeUsed = 2; }),
  'result-unsafe': P('flow', ['Result · not safe for beginners', 'النتيجة · مش آمن'], () => { flowFilled(); S.appliance = 'microwave'; S.brand = 'sharp'; S.screen = 'result'; }),
  'result-unknown-brand': P('flow', ['Result · brand not known', 'النتيجة · ماركة مش معروفة'], () => { flowFilled(); S.appliance = 'ac'; S.brand = 'unknown'; S.screen = 'result'; }),
  'guided': P('flow', ['Guided repair · step 3 of 8', 'التصليح · خطوة 3 من 8'], () => { flowFilled(); S.screen = 'guided'; S.step = 2; }),
  'guided-expanded': P('flow', ['Guided · tools + brand card open', 'التصليح · العدّة وكارت الماركة'], () => { flowFilled(); S.screen = 'guided'; S.step = 6; S.toolsOpen = true; S.tools = { 0: true, 1: true }; S.bscOpen = true; }),
  'guided-zoom': P('flow', ['Guided · zoomed photo', 'التصليح · تكبير الصورة'], () => { flowFilled(); S.screen = 'guided'; S.step = 4; S.zoomScale = 1.5; S.sheet = { type: 'zoom' }; }),
  'guided-help': P('flow', ['Guided · need help', 'التصليح · محتاج مساعدة'], () => { flowFilled(); S.screen = 'guided'; S.step = 2; S.sheet = { type: 'help' }; }),
  'guided-stop': P('flow', ['Stop, call a pro', 'وقّف، كلّم فني'], () => { flowFilled(); S.screen = 'guided'; S.step = 2; S.sheet = { type: 'stop' }; }),
  'success': P('flow', ['Success · did it work?', 'خلصت · اشتغلت؟'], () => { flowFilled(); S.screen = 'success'; }),
  'success-yes': P('flow', ['Fixed it!', 'اتصلّحت!'], () => { flowFilled(); S.screen = 'success'; S.successPhase = 'yes'; }),
  'success-no': P('flow', ['Not fixed · alternate cause', 'متصلّحتش · سبب تاني'], () => { flowFilled(); S.screen = 'success'; S.successPhase = 'no'; }),
  'technician': P('flow', ['Find a technician', 'دوّر على فني'], () => { flowFilled(); S.screen = 'technician'; }),
  'paywall': P('flow', ['Paywall (after first result)', 'الباقات'], () => { S.screen = 'paywall'; S.stack = ['home']; }),
  'diag-failed': P('errors', ['Diagnosis failed', 'التشخيص فشل'], () => { flowFilled(); S.screen = 'diagFailed'; }),
  'upload-failed': P('errors', ['Photo upload failed', 'رفع الصورة فشل'], () => { flowFilled(); S.photo = 'failed'; S.screen = 'problem'; }),
  'problem-offline': P('errors', ['No internet during a repair', 'مفيش نت أثناء التصليح'], () => { flowFilled(); S.offline = true; S.screen = 'problem'; }),
  'limit': P('errors', ['Free limit reached', 'خلصت التشخيصات المجانية'], () => { flowFilled(); S.freeUsed = 3; S.screen = 'problem'; S.sheet = { type: 'limit' }; }),
  'repairs': P('tabs', ['Repairs (history)', 'التصليحات'], () => { S.screen = 'repairs'; }),
  'repairs-swiped': P('tabs', ['Repairs · swipe to delete', 'التصليحات · اسحب للمسح'], () => { S.screen = 'repairs'; S.swiped = 'r2'; }),
  'repairs-search-empty': P('tabs', ['Repairs · no matches', 'التصليحات · مفيش نتايج'], () => { S.screen = 'repairs'; S.repairQ = T('kettle', 'غلاية'); }),
  'repairs-empty': P('tabs', ['Repairs · empty', 'التصليحات · فاضية'], () => { S.screen = 'repairs'; S.repairs = []; }),
  'library': P('tabs', ['Library', 'المكتبة'], () => { S.screen = 'library'; }),
  'profile': P('tabs', ['Profile and settings', 'الحساب والإعدادات'], () => { S.screen = 'profile'; }),
  'text-size': P('tabs', ['Text size', 'حجم الخط'], () => { S.screen = 'profile'; S.ts = 1.15; S.sheet = { type: 'textsize' }; }),
  'language': P('tabs', ['Language', 'اللغة'], () => { S.screen = 'profile'; S.sheet = { type: 'language' }; }),
  'delete-account': P('tabs', ['Delete account', 'مسح الحساب'], () => { S.screen = 'profile'; S.sheet = { type: 'delete' }; }),
  'saved': P('tabs', ['Saved appliances', 'الأجهزة المحفوظة'], () => { S.screen = 'saved'; }),
  'brand-support': P('support', ['Brand support', 'دعم الماركات'], () => { S.screen = 'brandSupport'; }),
  'brand-card': P('support', ['Brand support card + toast', 'كارت دعم الماركة'], () => { S.screen = 'brandSupport'; S.sheet = { type: 'brand', arg: 'samsung' }; S.toast = { msg: T('Number copied', 'الرقم اتنسخ'), ic: 'copy' }; }),
  'brand-support-empty': P('support', ['Brand support · no match', 'دعم الماركات · مفيش نتايج'], () => { S.screen = 'brandSupport'; S.bsQ = T('Carrier', 'كاريير'); }),
  'chat': P('support', ['Chat with support', 'شات الدعم'], () => { S.screen = 'chat'; S.brand = 'lg'; S.appliance = 'washer'; }),
  'chat-first': P('support', ['Chat · first run', 'الشات · أول مرة'], () => { S.screen = 'chat'; S.chat.msgs = clone(CHAT_FIRST); S.chat.firstRun = true; }),
  'chat-typing': P('support', ['Chat · support is typing', 'الشات · الدعم بيكتب'], () => { S.screen = 'chat'; S.brand = 'lg'; S.chat.typing = true; S.chat.ticketStatus = 'waiting'; }),
  'chat-offline': P('support', ['Chat · offline hours', 'الشات · خارج المواعيد'], () => { S.screen = 'chat'; S.brand = 'lg'; S.sim.chatOffline = true; S.chat.msgs.push({ from: 'out', text: ['The drain filter is stuck, it won\'t turn', 'الفلتر ناشف ومش راضي يلف'], time: '23:12', status: 'pending' }); }),
  'chat-error': P('support', ['Chat · message not sent', 'الشات · رسالة متبعتتش'], () => { S.screen = 'chat'; S.brand = 'lg'; S.chat.msgs.push({ from: 'out', text: ['Should I use pliers?', 'أستخدم زرادية؟'], time: '10:46', status: 'failed' }); }),
  'chat-attach': P('support', ['Chat · attach sheet', 'الشات · إرفاق'], () => { S.screen = 'chat'; S.brand = 'lg'; S.sheet = { type: 'attach' }; }),
  'chat-ticket': P('support', ['Chat · ticket details', 'الشات · تفاصيل التذكرة'], () => { S.screen = 'chat'; S.brand = 'lg'; S.appliance = 'washer'; S.sheet = { type: 'ticket' }; }),
  'help': P('support', ['Help and support hub', 'المساعدة والدعم'], () => { S.screen = 'help'; S.brand = 'lg'; }),
  'help-chat-down': P('support', ['Help · chat unavailable', 'المساعدة · الشات مش متاح'], () => { S.screen = 'help'; S.brand = 'lg'; S.sim.chatDown = true; }),
  'faq': P('support', ['FAQ', 'الأسئلة الشائعة'], () => { S.screen = 'faq'; S.faqOpen = 2; S.faqVote = { 2: 'up' }; }),
  'faq-empty': P('support', ['FAQ · no results', 'الأسئلة · مفيش نتايج'], () => { S.screen = 'faq'; S.faqQ = T('warranty', 'ضمان'); }),
  'report': P('support', ['Report a problem', 'بلّغ عن مشكلة'], () => { flowFilled(); S.screen = 'report'; S.report = { type: 'unsafe', text: T('Step 5 says turn the filter, but mine has a screw.', 'خطوة 5 بتقول لف الفلتر، بس اللي عندي فيه مسمار.'), photo: true, sending: false, failed: false, context: T('Step 5 · Unscrew the filter', 'خطوة 5 · فك الفلتر') }; }),
  'report-failed': P('support', ['Report · failed, retry', 'البلاغ · فشل'], () => { S.screen = 'report'; S.report = { type: 'bug', text: T('The app froze on the result screen.', 'التطبيق هنّج في شاشة النتيجة.'), photo: false, sending: false, failed: true, context: '' }; }),
  'report-sent': P('support', ['Report · sent', 'البلاغ · اتبعت'], () => { S.screen = 'reportSent'; }),
};
const PRESET_GROUPS = [
  ['start', ['Splash and onboarding', 'البداية والتعريف']], ['home', ['Home', 'الرئيسية']], ['flow', ['Repair flow', 'رحلة التصليح']],
  ['errors', ['Error and edge states', 'حالات الأخطاء']], ['tabs', ['Repairs, Library, Profile', 'التصليحات والمكتبة والحساب']], ['support', ['Brand support, chat and help', 'دعم الماركات والشات والمساعدة']],
];

function applyPreset(id, keep = {}) {
  clearTimers();
  S = baseState(keep.lang || S.lang, keep.theme || S.theme);
  S.screen = 'home';
  PRESETS[id].fn();
  lastSheetKey = EMBED ? (S.sheet ? S.sheet.type + (S.sheet.arg || '') : null) : null;
  render('fade');
  if (!EMBED && S.screen === 'diagnosing') startDiag(S.diagProgress);
}

/* ---------- Boot ---------- */
window.App = { get state() { return S; }, render, applyPreset, PRESETS, PRESET_GROUPS, A, setSim: (k, v) => { if (k === 'offline') S.offline = v; else S.sim[k] = v; if (k === 'limit') S.freeUsed = v ? 3 : 1; render(); } };
if (QS.get('p') && PRESETS[QS.get('p')]) applyPreset(QS.get('p'));
else { render(); later(() => A.skipSplash(), 1800); }
