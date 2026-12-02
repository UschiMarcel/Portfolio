(function(){
'use strict';
const HOLDS = window.DEMO_HOLDS || [];
const s = document.querySelector('.slide.sim'), CAPS = window.DEMO_CAPS, n = CAPS.length;
const vp = document.getElementById('vp'), box = vp.querySelector('.sbox'), stage = vp.querySelector('.stage');
const dots = document.getElementById('dots'), tx = document.getElementById('tx'), num = document.getElementById('num'), st = document.getElementById('st'), pp = document.getElementById('pp');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
let step = -1, auto = !reduce, timer = 0;
const ICON = { pause:'<svg viewBox="0 0 14 14"><rect x="2.5" y="2" width="3" height="10" fill="currentColor"/><rect x="8.5" y="2" width="3" height="10" fill="currentColor"/></svg>',
               play:'<svg viewBox="0 0 14 14"><path d="M3.5 2 L12 7 L3.5 12 Z" fill="currentColor"/></svg>' };
dots.innerHTML = CAPS.map((c,i) => `<button class="dp-dot" type="button" aria-label="Schritt ${i+1}: ${c.replace(/"/g,'&quot;')}"><i></i></button>`).join('');
const dl = [...dots.children];

// Fenster, die zwischen zwei Schritten stehen bleiben, nicht erneut aufploppen lassen (wie in der Präsentation)
function setStep(t){
  if (t === step) return; step = t;
  const sig = el => el.className.replace(/\bnopop\b/g,'').trim() + '|' + ((el.querySelector('.wt,h2,.k') || {}).textContent || '');
  const vis = el => !el.closest('.off');
  const before = new Set([...s.querySelectorAll('.pop')].filter(vis).map(sig));
  s.querySelectorAll('[data-in],[data-out]').forEach(el => {
    const a = el.dataset.in !== undefined ? +el.dataset.in : -1, b = el.dataset.out !== undefined ? +el.dataset.out : 1e9;
    el.classList.toggle('off', !(t >= a && t < b));
  });
  s.querySelectorAll('.pop').forEach(el => { if (vis(el)) el.classList.toggle('nopop', before.has(sig(el))); });
  num.textContent = `${t+1} / ${n}`;
  tx.textContent = CAPS[t] || '';
  dl.forEach((d,i) => { d.className = 'dp-dot' + (i < t ? ' done' : i === t ? ' cur' : ''); d.setAttribute('aria-current', i === t ? 'step' : 'false'); });
  // Füllbalken neu starten
  const cur = dl[t]; if (cur){ const i = cur.firstChild; i.style.animation = 'none'; void i.offsetWidth; i.style.animation = ''; }
  schedule();
}
function schedule(){
  clearTimeout(timer);
  const hold = (HOLDS[step] || 2) * 1000;
  document.body.style.setProperty('--hold', hold + 'ms');
  if (auto && !document.hidden) timer = setTimeout(() => setStep((step + 1) % n), hold);
}
function setAuto(on){
  auto = on; document.body.classList.toggle('auto', on);
  pp.innerHTML = on ? ICON.pause : ICON.play; pp.classList.toggle('play', !on);
  pp.setAttribute('aria-label', on ? 'Automatik anhalten' : 'Automatisch abspielen');
  st.innerHTML = on ? '<b></b>Läuft automatisch' : '<b></b>Du steuerst · ▶ für Automatik';
  if (on){ const cur = dl[step]; if (cur){ const i = cur.firstChild; i.style.animation = 'none'; void i.offsetWidth; i.style.animation = ''; } }
  schedule();
}
const take = t => { if (auto) setAuto(false); setStep(Math.max(0, Math.min(n - 1, t))); };
document.getElementById('prev').onclick = () => take(step - 1);
document.getElementById('next').onclick = () => take(step + 1 >= n ? 0 : step + 1);
pp.onclick = () => { if (!auto && step === n - 1) setStep(0); setAuto(!auto); };
dl.forEach((d,i) => d.onclick = () => take(i));
vp.addEventListener('click', () => take(step + 1 >= n ? 0 : step + 1));
addEventListener('keydown', e => {
  if (e.key === 'ArrowRight'){ e.preventDefault(); take(step + 1 >= n ? 0 : step + 1); }
  else if (e.key === 'ArrowLeft'){ e.preventDefault(); take(step - 1); }
  else if (e.key === ' ' && e.target === document.body){ e.preventDefault(); pp.click(); }
});
document.addEventListener('visibilitychange', schedule);

function layout(){
  const W = document.documentElement.clientWidth, k = W / 1920, H = Math.round(948 * k);
  vp.style.height = H + 'px';
  box.style.width = W + 'px'; box.style.height = H + 'px';
  stage.style.transform = `scale(${k}) translateY(-76px)`;
  report();
}
function report(){ try { parent.postMessage({ demoHeight: document.documentElement.scrollHeight, id: location.pathname }, '*'); } catch(_){} }
addEventListener('resize', layout);
new ResizeObserver(report).observe(document.getElementById('ctl'));
layout();
setStep(0); setAuto(auto);
})();
