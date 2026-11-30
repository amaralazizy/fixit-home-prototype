/* Flat illustrations drawn with palette tokens (no stock photos). */
const ILLUS = {
  fixer: () => `
  <svg width="300" height="240" viewBox="0 0 300 240" role="img" aria-label="${T('A person fixing a washing machine with a wrench', 'شخص بيصلّح غسالة بمفتاح')}">
    <ellipse cx="150" cy="214" rx="128" ry="16" style="fill:var(--primary-10)"/>
    <circle cx="232" cy="46" r="26" style="fill:var(--accent-15)"/>
    <path d="M232 30l10 4v8c0 8-10 13-10 13s-10-5-10-13v-8z" style="fill:var(--accent)"/>
    <path d="m227 42 4 4 6-7" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="150" y="70" width="100" height="140" rx="12" style="fill:var(--surface);stroke:var(--border)" stroke-width="3"/>
    <path d="M150 98h100" style="stroke:var(--border)" stroke-width="3"/>
    <circle cx="166" cy="84" r="4" style="fill:var(--accent)"/><circle cx="180" cy="84" r="4" style="fill:var(--border)"/>
    <circle cx="200" cy="152" r="36" style="fill:var(--primary-10);stroke:var(--primary)" stroke-width="4"/>
    <path d="M178 158c8-7 15-7 22 0s14 7 22 0" fill="none" style="stroke:var(--primary)" stroke-width="3" stroke-linecap="round"/>
    <path d="M250 196c14 0 18 8 18 14" fill="none" style="stroke:var(--text-2)" stroke-width="3" stroke-linecap="round"/>
    <rect x="260" y="206" width="16" height="10" rx="3" style="fill:var(--text-2)"/>
    <circle cx="84" cy="78" r="20" fill="#E8B98A"/>
    <path d="M64 74a20 20 0 0 1 40 0c-6-6-14-8-20-8s-14 2-20 8z" style="fill:var(--text)"/>
    <rect x="58" y="104" width="54" height="72" rx="22" style="fill:var(--primary)"/>
    <path d="M100 124l42 14" style="stroke:var(--primary)" stroke-width="14" stroke-linecap="round"/>
    <circle cx="146" cy="140" r="8" fill="#E8B98A"/>
    <path d="M146 140l14-22" style="stroke:var(--accent)" stroke-width="6" stroke-linecap="round"/>
    <circle cx="162" cy="115" r="7" fill="none" style="stroke:var(--accent)" stroke-width="5"/>
    <rect x="64" y="168" width="16" height="44" rx="8" style="fill:var(--primary-dark)"/>
    <rect x="90" y="168" width="16" height="44" rx="8" style="fill:var(--primary-dark)"/>
  </svg>`,
  snap: () => `
  <svg width="300" height="240" viewBox="0 0 300 240" role="img" aria-label="${T('A phone camera pointed at a fridge, with a checklist of steps', 'كاميرا موبايل بتصوّر تلاجة وجنبها قايمة خطوات')}">
    <ellipse cx="150" cy="218" rx="120" ry="14" style="fill:var(--primary-10)"/>
    <rect x="96" y="20" width="108" height="192" rx="20" style="fill:var(--text)"/>
    <rect x="103" y="30" width="94" height="172" rx="14" style="fill:var(--surface)"/>
    <path d="M118 52v-8h8M182 44h8v8M190 136v8h-8M126 144h-8v-8" fill="none" style="stroke:var(--accent)" stroke-width="3.5" stroke-linecap="round"/>
    <rect x="132" y="54" width="36" height="82" rx="6" style="fill:var(--primary-10);stroke:var(--primary)" stroke-width="3"/>
    <path d="M132 86h36M140 64v8M140 94v12" style="stroke:var(--primary)" stroke-width="3" stroke-linecap="round"/>
    <circle cx="150" cy="176" r="14" style="fill:var(--primary)"/>
    <circle cx="150" cy="176" r="8" fill="none" stroke="#fff" stroke-width="3"/>
    <g transform="translate(206 66)">
      <rect width="84" height="96" rx="14" style="fill:var(--surface);stroke:var(--border)" stroke-width="2"/>
      <circle cx="18" cy="22" r="8" style="fill:var(--success)"/><path d="m14 22 3 3 5-6" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>
      <rect x="32" y="18" width="40" height="8" rx="4" style="fill:var(--border)"/>
      <circle cx="18" cy="48" r="8" style="fill:var(--success)"/><path d="m14 48 3 3 5-6" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>
      <rect x="32" y="44" width="32" height="8" rx="4" style="fill:var(--border)"/>
      <circle cx="18" cy="74" r="8" fill="none" style="stroke:var(--primary)" stroke-width="2.5"/>
      <rect x="32" y="70" width="40" height="8" rx="4" style="fill:var(--primary-20)"/>
    </g>
    <g transform="translate(26 92)">
      <rect width="70" height="44" rx="14" style="fill:var(--primary)"/>
      <path d="M14 30 4 44l20-8z" style="fill:var(--primary)"/>
      <rect x="22" y="12" width="6" height="20" rx="3" fill="#fff"/><path d="M16 22a9 9 0 0 0 18 0" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M44 16v12M52 12v20M60 18v8" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
    </g>
  </svg>`,
  celebrate: (ok = true) => `
  <div style="position:relative;width:200px;height:180px;margin:0 auto" aria-hidden="true">
    ${ok ? [['#F59E0B', 20, 30, 20], ['#0F766E', 160, 20, -25], ['#2563EB', 30, 120, 40], ['#16A34A', 170, 110, -15], ['#F59E0B', 140, 150, 60], ['#DC2626', 50, 10, -40], ['#0F766E', 6, 76, 10], ['#2563EB', 184, 66, 35]]
      .map(([c, x, y, r]) => `<i style="position:absolute;left:${x}px;top:${y}px;width:10px;height:16px;border-radius:3px;background:${c};transform:rotate(${r}deg)"></i>`).join('') : ''}
    <div style="position:absolute;inset:20px 30px;border-radius:999px;background:${ok ? 'var(--success-bg)' : 'var(--warning-bg)'};display:flex;align-items:center;justify-content:center">
      <div style="width:96px;height:96px;border-radius:999px;background:${ok ? 'var(--success)' : 'var(--accent)'};color:${ok ? '#fff' : 'var(--on-accent)'};display:flex;align-items:center;justify-content:center">${icon(ok ? 'check' : 'wrench', 52)}</div>
    </div>
  </div>`,
};
