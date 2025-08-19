// Sleek Onboarding Logic
const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
const $ = (s, c = document) => c.querySelector(s);

let step = 0;
let installed = false;
let authed = false;
let slideIndex = 0;

const MODE = new URLSearchParams(location.search).get('mode') || 'accessible';
const views = $$('.view');
const dotsWrap = $('#progress');
const statusEl = $('#ob-status');
const announce = (msg) => {
  if (MODE === 'inaccessible') { alert(msg); return; }
  if (statusEl) statusEl.textContent = msg;
};

function setNotes() {
  const box = document.getElementById('a11y-notes-body');
  if (!box) return;
  if (MODE === 'inaccessible') {
    box.innerHTML = `
      <p><strong>Mode:</strong> Inaccessible (legacy)</p>
      <h4>What's wrong</h4>
      <ul>
        <li><strong>Progress:</strong> Decorative dots only; no <code>nav/ol</code> or <code>aria-current</code>.</li>
        <li><strong>Announcements:</strong> Uses blocking <code>alert()</code> for step/status messages.</li>
        <li><strong>Forms:</strong> Feedback is not inline; hard to re‑read.</li>
      </ul>
      <h4>How to fix</h4>
      <ul>
        <li>Provide structured progress (e.g., <code>nav</code> + <code>ol</code> with <code>aria-current</code>).</li>
        <li>Use a polite live region for status updates.</li>
        <li>Keep validation messages inline next to inputs.</li>
      </ul>`;
  } else {
    box.innerHTML = `
      <p><strong>Mode:</strong> Accessible</p>
      <h4>What's done right</h4>
      <ul>
        <li><strong>Progress:</strong> <code><nav></code> with <code><ol></code> and <code>aria-current="step"</code> for the active step.</li>
        <li><strong>Announcements:</strong> All updates go to polite live region <code>#ob-status</code>.</li>
        <li><strong>Inputs:</strong> Labeled fields with predictable navigation.</li>
      </ul>
      <h4>Tester tip</h4>
      <ul>
        <li>Navigate steps with buttons only and listen for live announcements per step.</li>
      </ul>`;
  }
}
setNotes();

function renderDots() {
  if (!dotsWrap) return;
  dotsWrap.innerHTML = '';
  for (let i = 0; i < views.length; i++) {
    if (MODE === 'inaccessible') {
      const d = document.createElement('div');
      d.className = 'dot' + (i === step ? ' active' : '');
      dotsWrap.appendChild(d);
    } else {
      const li = document.createElement('li');
      const d = document.createElement('div');
      d.className = 'dot' + (i === step ? ' active' : '');
      li.appendChild(d);
      li.setAttribute('aria-label', `Step ${i+1} of ${views.length}`);
      if (i === step) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
      dotsWrap.appendChild(li);
    }
  }
}

function showStep(n) {
  step = Math.max(0, Math.min(views.length - 1, n));
  views.forEach((v, i) => v.classList.toggle('active', i === step));
  renderDots();
  // Toggle Back/Continue labels
  const back = document.querySelector('[data-action="ob.prev"]');
  const next = document.querySelector('[data-action="ob.next"]');
  if (back) back.textContent = step === 0 ? 'Close' : 'Back';
  if (next) next.textContent = step === views.length - 1 ? 'Finish' : 'Continue';
  announce(`Onboarding step ${step + 1} of ${views.length}`);
}

function requireInstalledAndAuthed() {
  if (!installed) { announce('Please install the app first.'); return false; }
  if (!authed) { announce('Please sign up or login first.'); return false; }
  return true;
}

const slides = $$('#carousel .slide');
function setSlide(i){
  slideIndex = Math.max(0, Math.min(slides.length - 1, i));
  slides.forEach((s, idx) => s.classList.toggle('active', idx === slideIndex));
}

const actions = {
  'ob.install': () => { installed = true; announce('App installed. Opening App Store…'); },
  'ob.signup': () => {
    const email = $('#email').value.trim();
    const pass = $('#pass').value.trim();
    if (!email || !pass) { announce('Enter email and password.'); return; }
    authed = true; announce('Signed up successfully.');
  },
  'ob.login': () => {
    const email = $('#email').value.trim();
    const pass = $('#pass').value.trim();
    if (!email || !pass) { announce('Enter email and password.'); return; }
    authed = true; announce('Logged in.');
  },
  'ob.prevSlide': () => setSlide(slideIndex - 1),
  'ob.nextSlide': () => setSlide(slideIndex + 1),
  'ob.request': () => {
    if (!requireInstalledAndAuthed()) return;
    const p = $('#pickup').value.trim();
    const d = $('#drop').value.trim();
    if (!p || !d) { announce('Enter pickup and destination.'); return; }
    const li = document.createElement('li');
    li.textContent = `Requested ride: ${p} → ${d}`;
    $('#out').appendChild(li);
    announce('Ride requested! You are set.');
  },
  'ob.prev': () => {
    if (step === 0) { window.location.href = 'index.html'; return; }
    showStep(step - 1);
  },
  'ob.next': () => {
    if (step === 0) return showStep(1);
    if (step === 1) {
      if (!authed) { announce('Please sign up or login to continue.'); return; }
      return showStep(2);
    }
    if (step === 2) return showStep(3);
    if (step === 3) { window.location.href = 'index.html'; return; }
  }
};

addEventListener('click', (e) => {
  const btn = e.target.closest('[data-action]');
  if (!btn) return;
  const action = btn.dataset.action;
  if (actions[action]) actions[action]();
});

// Init
renderDots();
showStep(0);

// Accessibility note init: accent + collapsible
(function initA11yNote(){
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
})();
