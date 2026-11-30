/* Prototype sidebar: flow links, simulations, jump menu. */
(function () {
  if (EMBED) return;
  const FLOW = [
    ['splash', 'Splash'], ['onboarding', 'Onboarding'], ['home', 'Home'], ['newRepair', 'New repair'], ['brand', 'Brand'], ['problem', 'Problem'],
    ['safety', 'Safety check'], ['diagnosing', 'Diagnosing'], ['result', 'Result'], ['guided', 'Guided repair'], ['success', 'Success'],
    ['paywall', 'Paywall'], ['brandSupport', 'Brand support'], ['chat', 'Chat with support'],
  ];
  const presetFor = { splash: 'splash', onboarding: 'onboarding-1', home: 'home', newRepair: 'new-repair', brand: 'brand', problem: 'problem', safety: 'safety', diagnosing: 'diagnosing', result: 'result', guided: 'guided', success: 'success', paywall: 'paywall', brandSupport: 'brand-support', chat: 'chat' };
  const flow = document.getElementById('flow');
  flow.innerHTML = FLOW.map(([id, l]) => `<li><button data-flow="${id}">${l}</button></li>`).join('');
  flow.addEventListener('click', (e) => { const b = e.target.closest('[data-flow]'); if (b) App.applyPreset(presetFor[b.dataset.flow]); });

  const SIMS = [['offline', 'No internet'], ['uploadFail', 'Photo upload fails'], ['diagFail', 'Diagnosis fails'], ['limit', 'Free limit reached'], ['chatOffline', 'Support offline'], ['chatFail', 'Chat message fails'], ['chatDown', 'Chat unavailable'], ['reportFail', 'Report fails to send']];
  const sims = document.getElementById('sims');
  sims.innerHTML = SIMS.map(([k, l]) => `<label><input type="checkbox" data-sim="${k}">${l}</label>`).join('');
  sims.addEventListener('change', (e) => App.setSim(e.target.dataset.sim, e.target.checked));

  const jump = document.getElementById('jump');
  jump.innerHTML = '<option value="">Choose a screen or state…</option>' + App.PRESET_GROUPS.map(([g, n]) =>
    `<optgroup label="${n[0]}">${Object.entries(App.PRESETS).filter(([, p]) => p.group === g).map(([id, p]) => `<option value="${id}">${p.label[0]}</option>`).join('')}</optgroup>`).join('');
  jump.addEventListener('change', () => { if (jump.value) App.applyPreset(jump.value); jump.value = ''; });

  document.getElementById('langSeg').addEventListener('click', (e) => { const b = e.target.closest('[data-lang]'); if (b) { App.state.lang = b.dataset.lang; App.render(); } });
  document.getElementById('themeSeg').addEventListener('click', (e) => { const b = e.target.closest('[data-theme]'); if (b) { App.state.theme = b.dataset.theme; App.render(); } });
  document.getElementById('reset').addEventListener('click', () => { location.href = 'index.html?lang=' + App.state.lang + '&theme=' + App.state.theme; });

  const cap = document.getElementById('cap');
  window.onAppRender = (s) => {
    document.querySelectorAll('#langSeg button').forEach((b) => b.classList.toggle('on', b.dataset.lang === s.lang));
    document.querySelectorAll('#themeSeg button').forEach((b) => b.classList.toggle('on', b.dataset.theme === s.theme));
    const cur = s.sheet && s.sheet.type === 'safety' ? 'safety' : s.screen;
    document.querySelectorAll('[data-flow]').forEach((b) => b.classList.toggle('on', b.dataset.flow === cur));
    document.querySelectorAll('[data-sim]').forEach((c) => { const k = c.dataset.sim; c.checked = k === 'offline' ? s.offline : k === 'limit' ? s.freeUsed >= 3 && !s.plan : !!s.sim[k]; });
    cap.textContent = `Screen: ${s.screen}${s.sheet ? ' · overlay: ' + s.sheet.type : ''} · 390 × 844`;
  };
  window.onAppRender(App.state);
})();
