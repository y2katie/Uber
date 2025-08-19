// Uber One (Subscription/Upgrade)
const $ = (s, c=document) => c.querySelector(s);
const $$ = (s, c=document) => Array.from(c.querySelectorAll(s));
const MODE = new URLSearchParams(location.search).get('mode') || 'accessible';

// Stepper
const steps = ['Take a ride','Hit paywall','Review plans','Enter payment','Confirm'];
function renderSteps(){
  const wrap = $('#steps');
  wrap.innerHTML = '';
  steps.forEach((s,i)=>{
    const el = document.createElement('div');
    el.className = 'step' + (i===0?' done':'');
    el.textContent = `${i+1}. ${s}`;
    wrap.appendChild(el);
  });
}
function markStepDone(idx){
  const nodes = $$('.steps .step');
  if (nodes[idx]) nodes[idx].classList.add('done');
}
renderSteps();

function setNotes() {
  const box = document.getElementById('a11y-notes-body');
  if (!box) return;
  if (MODE === 'inaccessible') {
    box.innerHTML = `
      <p><strong>Mode:</strong> Inaccessible (legacy)</p>
      <h4>What's wrong</h4>
      <ul>
        <li><strong>Validation:</strong> Errors/success via <code>alert()</code> (blocking, not contextual).</li>
        <li><strong>Status:</strong> No persistent inline feedback; cannot be re‑read.</li>
        <li><strong>Plans:</strong> In the wild, plans are often non‑semantic clickable tiles.</li>
      </ul>
      <h4>How to fix</h4>
      <ul>
        <li>Use inline status via a polite live region.</li>
        <li>Prefer native controls: <code>fieldset</code> + <code>legend</code> + radios.</li>
        <li>Ensure labels, <code>autocomplete</code>, and <code>inputmode</code> on payment fields.</li>
      </ul>`;
  } else {
    box.innerHTML = `
      <p><strong>Mode:</strong> Accessible</p>
      <h4>What's done right</h4>
      <ul>
        <li><strong>Plans:</strong> <code>fieldset</code> with <code>legend</code> and native radios.</li>
        <li><strong>Payment:</strong> Labeled inputs with <code>autocomplete</code> and <code>inputmode</code>.</li>
        <li><strong>Announcements:</strong> Validation and success via polite live region <code>#form-status</code>.</li>
      </ul>
      <h4>Tester tip</h4>
      <ul>
        <li>Submit invalid payment to hear/see inline error, then correct and confirm success.</li>
      </ul>`;
  }
}
setNotes();

function initA11yNote() {
  const note = document.getElementById('a11y-notes');
  if (!note) return;
  note.classList.remove('accessible','inaccessible');
  note.classList.add(MODE === 'inaccessible' ? 'inaccessible' : 'accessible');
  const toggle = note.querySelector('.toggle');
  if (!toggle) return;
  const storageKey = `a11yNoteCollapsed:${location.pathname}`;
  const sync = () => {
    const expanded = toggle.getAttribute('aria-expanded') === 'true';
    note.classList.toggle('collapsed', !expanded);
    toggle.textContent = expanded ? 'Hide' : 'Show';
  };
  toggle.addEventListener('click', () => {
    const expanded = toggle.getAttribute('aria-expanded') === 'true';
    const nextExpanded = !expanded;
    toggle.setAttribute('aria-expanded', String(nextExpanded));
    try { localStorage.setItem(storageKey, nextExpanded ? '0' : '1'); } catch {}
    sync();
  });
  let stored;
  try { stored = localStorage.getItem(storageKey); } catch {}
  if (stored === '1') {
    toggle.setAttribute('aria-expanded', 'false');
  } else if (stored === '0') {
    toggle.setAttribute('aria-expanded', 'true');
  } else {
    const prefersCollapsed = window.matchMedia && window.matchMedia('(max-width: 720px)').matches;
    toggle.setAttribute('aria-expanded', prefersCollapsed ? 'false' : 'true');
  }
  sync();
}

initA11yNote();

const actions = {
  'sub.use': () => {
    const el = $('#quota-left');
    let left = parseInt(el.textContent, 10);
    if (left <= 0) {
      $('#paywall').classList.remove('hidden');
      markStepDone(1);
      return;
    }
    left -= 1;
    el.textContent = left;
    if (left === 0) $('#paywall').classList.remove('hidden');
    markStepDone(0);
    if (left === 0) markStepDone(1);
  },
  'sub.showPlans': () => {
    $('#plans').classList.remove('hidden');
  },
  'sub.checkout': () => {
    $('#payment-form').classList.remove('hidden');
    markStepDone(2);
  },
  'sub.pay': () => {
    const card = $('#card').value.replace(/\s+/g,'');
    const expiry = $('#expiry').value;
    const cvc = $('#cvc').value;
    const status = $('#form-status');
    const invalid = () => {
      if (MODE === 'inaccessible') { alert('Enter valid payment details'); }
      else { status.textContent = 'Enter valid payment details (check card, expiry MM/YY, and CVC).'; }
    };
    if (card.length < 13 || !/^[0-9]{2}\/[0-9]{2}$/.test(expiry) || cvc.length < 3) { invalid(); return; }
    const payBtn = document.querySelector('[data-action="sub.pay"]');
    const prevText = payBtn.textContent;
    payBtn.disabled = true;
    payBtn.textContent = 'Processing…';
    if (MODE !== 'inaccessible') status.textContent = 'Processing payment…';
    setTimeout(() => {
      $('#confirm').classList.remove('hidden');
      markStepDone(3);
      markStepDone(4);
      payBtn.disabled = false;
      payBtn.textContent = prevText;
      if (MODE === 'inaccessible') { alert('Payment successful'); }
      else { status.textContent = 'Payment successful. Uber One activated.'; }
    }, 700);
  }
};

addEventListener('click', (e) => {
  const btn = e.target.closest('[data-action]');
  if (!btn) return;
  const a = btn.dataset.action;
  if (actions[a]) actions[a]();
});

// Micro interactions: input formatters
$('#card')?.addEventListener('input', (e) => {
  e.target.value = e.target.value.replace(/[^0-9]/g,'').replace(/(.{4})/g,'$1 ').trim();
});
$('#expiry')?.addEventListener('input', (e) => {
  let v = e.target.value.replace(/[^0-9]/g,'');
  if (v.length > 4) v = v.slice(0,4);
  if (v.length >= 3) v = v.slice(0,2) + '/' + v.slice(2);
  e.target.value = v;
});
