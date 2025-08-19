// Notifications & Re-engagement
const $ = (s, c=document) => c.querySelector(s);
const $$ = (s, c=document) => Array.from(c.querySelectorAll(s));
const MODE = new URLSearchParams(location.search).get('mode') || 'accessible';

// Stepper
const steps = ['Trip update','Idle timer','Re-engage banner'];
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
        <li><strong>Announcements:</strong> Uses <code>alert()</code> for push/resume; no inline status for read/read‑all.</li>
        <li><strong>Persistence:</strong> Messages are not available after dismissal.</li>
        <li><strong>Markup:</strong> Often implemented with non‑semantic <code>div</code>s.</li>
      </ul>
      <h4>How to fix</h4>
      <ul>
        <li>Use a polite live region for push/read/resume updates.</li>
        <li>Keep messages available in an operable, labeled list.</li>
      </ul>`;
  } else {
    box.innerHTML = `
      <p><strong>Mode:</strong> Accessible</p>
      <h4>What's done right</h4>
      <ul>
        <li><strong>Inbox:</strong> <code><ul role="list"></code> with items and labeled action buttons.</li>
        <li><strong>Announcements:</strong> Push/read/read‑all/resume write to polite live region <code>#notify-status</code>.</li>
        <li><strong>Non‑disruptive:</strong> No blocking dialogs; updates are contextual and re‑readable.</li>
      </ul>
      <h4>Tester tip</h4>
      <ul>
        <li>Push twice, mark all read, then start idle and resume; confirm each is announced inline.</li>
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
  'notify.push': () => {
    const id = Math.random().toString(36).slice(2,7);
    const li = document.createElement('li');
    li.className = 'notice unread';
    li.innerHTML = `<span>🚗 Your driver is ${2 + Math.floor(Math.random()*5)} min away (Trip ${id})</span> <button class="btn small" data-id="${id}" data-action="notify.read">Read</button>`;
    $('#inbox').prepend(li);
    const status = $('#notify-status');
    if (MODE === 'inaccessible') { alert(`New update: Trip ${id}`); }
    else if (status) { status.textContent = `New update pushed for Trip ${id}.`; }
  },
  'notify.read': (btn) => {
    btn.closest('.notice').classList.remove('unread');
    const status = $('#notify-status');
    const id = btn.getAttribute('data-id');
    if (MODE === 'inaccessible') { /* no announcement */ }
    else if (status) { status.textContent = `Marked Trip ${id} as read.`; }
  },
  'notify.readAll': () => {
    $$('#inbox .notice').forEach(n => n.classList.remove('unread'));
    const status = $('#notify-status');
    if (MODE === 'inaccessible') { /* no announcement */ }
    else if (status) { status.textContent = 'All updates marked as read.'; }
  },
  'notify.startIdle': () => {
    if (window._idleTimer) clearTimeout(window._idleTimer);
    window._idleTimer = setTimeout(() => {
      $('#reengage').classList.remove('hidden');
      markStepDone(1);
    }, 5000);
  },
  'notify.stopIdle': () => {
    if (window._idleTimer) clearTimeout(window._idleTimer);
    $('#reengage').classList.add('hidden');
  },
  'notify.resume': () => {
    $('#reengage').classList.add('hidden');
    markStepDone(2);
    const status = $('#notify-status');
    if (MODE === 'inaccessible') { alert('Welcome back!'); }
    else if (status) { status.textContent = 'Welcome back to Uber.'; }
  }
};

addEventListener('click', (e) => {
  const btn = e.target.closest('[data-action]');
  if (!btn) return;
  const a = btn.dataset.action;
  if (a === 'notify.read') return actions[a](btn);
  if (actions[a]) actions[a]();
});
