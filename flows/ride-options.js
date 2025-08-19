// Ride Options (Search & Discover)
const $ = (s, c=document) => c.querySelector(s);
const $$ = (s, c=document) => Array.from(c.querySelectorAll(s));

// Mode detection
const MODE = new URLSearchParams(location.search).get('mode') || 'accessible';

// Stepper
const steps = ['See nearby rides','Apply filters','Refine','Select ride'];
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
        <li><strong>Tiles:</strong> Non-semantic <code>div</code> grid; options are not exposed to assistive tech.</li>
        <li><strong>Keyboard:</strong> Click-only; no Arrow/Home/End navigation; Enter/Space may not select.</li>
        <li><strong>State:</strong> No <code>aria-selected</code> indicator on chosen ride.</li>
        <li><strong>Feedback:</strong> Uses <code>alert()</code> which is disruptive and not contextual.</li>
      </ul>
      <h4>How to fix</h4>
      <ul>
        <li>Use a <code>listbox</code> with <code>option</code> patterns and proper labeling.</li>
        <li>Support Arrow/Home/End navigation and Enter/Space selection.</li>
        <li>Reflect the selected state with <code>aria-selected</code>.</li>
        <li>Announce updates via a polite live region near the results.</li>
      </ul>`;
  } else {
    box.innerHTML = `
      <p><strong>Mode:</strong> Accessible</p>
      <h4>What's done right</h4>
      <ul>
        <li><strong>Listbox:</strong> <code>role="listbox"</code> with <code>role="option"</code> items.</li>
        <li><strong>Keyboard:</strong> ArrowUp/Down, Home/End for movement; Enter/Space to select.</li>
        <li><strong>State:</strong> <code>aria-selected</code> reflects the current choice.</li>
        <li><strong>Announcements:</strong> Selection announced via polite live region in <code>#selected</code>.</li>
      </ul>
      <h4>Tester tip</h4>
      <ul>
        <li>Try navigating only with the keyboard to confirm focus order and selection feedback.</li>
      </ul>`;
  }
}
setNotes();

function initA11yNote() {
  const note = document.getElementById('a11y-notes');
  if (!note) return;
  // Accent by mode
  note.classList.remove('accessible','inaccessible');
  note.classList.add(MODE === 'inaccessible' ? 'inaccessible' : 'accessible');
  // Toggle behavior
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
    // persist collapsed state
    try { localStorage.setItem(storageKey, nextExpanded ? '0' : '1'); } catch {}
    sync();
  });
  // Initial state: from storage or collapse on small screens by default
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

function selectResult(id, text){
  $('#selected').textContent = `Selected: ${text}`;
  markStepDone(3);
}

const actions = {
  'search.load': () => {
    const rideTypes = ['uberx','comfort','black'];
    const seatsFor = { uberx: 4, comfort: 4, black: 4 };
    const items = Array.from({length: 12}).map((_,i) => {
      const type = rideTypes[i % rideTypes.length];
      const eta = 2 + (i % 6);
      const base = type === 'uberx' ? 6 : type === 'comfort' ? 9 : 18;
      const price = base + (i % 5);
      return { id: i+1, type, seats: seatsFor[type], price, eta };
    });
    const list = $('#gallery');
    if (MODE === 'inaccessible') {
      // Non-semantic, click-only tiles
      list.removeAttribute('role');
      list.innerHTML = items.map(it => `
        <div class="tile" data-id="${it.id}" data-type="${it.type}" data-seats="${it.seats}" data-price="${it.price}">
          <div class="hdr">
            <div class="type">
              <span class="car">${it.type === 'black' ? '🚘' : it.type === 'comfort' ? '🚙' : '🚗'}</span>
              <span class="name">${it.type.toUpperCase()}</span>
            </div>
            <div class="price"><strong>€${it.price.toFixed(2)}</strong></div>
          </div>
          <div class="meta">
            <span>${it.seats} seats</span>
            <span class="dot">•</span>
            <span class="badge">~${it.eta} min</span>
          </div>
        </div>
      `).join('');
      $$('#gallery .tile').forEach(t => t.addEventListener('click', () => {
        selectResult(t.dataset.id, `${t.dataset.type.toUpperCase()} — €${Number(t.dataset.price).toFixed(2)} • ${t.dataset.seats} seats`);
        alert('Selected: ' + `${t.dataset.type.toUpperCase()} — €${Number(t.dataset.price).toFixed(2)} • ${t.dataset.seats} seats`);
      }));
    } else {
      // Accessible listbox with options
      list.setAttribute('role','listbox');
      list.innerHTML = items.map(it => `
        <li role="option" aria-selected="false">
          <button type="button" class="tile" data-id="${it.id}" data-type="${it.type}" data-seats="${it.seats}" data-price="${it.price}"
            aria-label="${it.type.toUpperCase()}, ${it.seats} seats, arrives in ${it.eta} minutes, €${it.price.toFixed(2)}">
            <div class="hdr">
              <div class="type">
                <span class="car">${it.type === 'black' ? '🚘' : it.type === 'comfort' ? '🚙' : '🚗'}</span>
                <span class="name">${it.type.toUpperCase()}</span>
              </div>
              <div class="price"><strong>€${it.price.toFixed(2)}</strong></div>
            </div>
            <div class="meta">
              <span>${it.seats} seats</span>
              <span class="dot">•</span>
              <span class="badge">~${it.eta} min</span>
            </div>
          </button>
        </li>
      `).join('');
      const options = $$('#gallery [role="option"]');
      const onSelect = (btn, li) => {
        options.forEach(o => o.setAttribute('aria-selected', 'false'));
        if (li) li.setAttribute('aria-selected', 'true');
        selectResult(btn.dataset.id, `${btn.dataset.type.toUpperCase()} — €${Number(btn.dataset.price).toFixed(2)} • ${btn.dataset.seats} seats`);
      };
      $$('#gallery .tile').forEach(btn => {
        const li = btn.closest('[role="option"]');
        btn.addEventListener('click', () => onSelect(btn, li));
        btn.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect(btn, li); }
        });
      });
      $('#gallery').addEventListener('keydown', (e) => {
        const focusBtn = document.activeElement.closest('#gallery .tile') ? document.activeElement : null;
        if (!['ArrowDown','ArrowUp','Home','End'].includes(e.key)) return;
        e.preventDefault();
        const buttons = $$('#gallery .tile');
        let idx = Math.max(0, buttons.indexOf(focusBtn));
        if (e.key === 'ArrowDown') idx = Math.min(buttons.length - 1, idx + 1);
        if (e.key === 'ArrowUp') idx = Math.max(0, idx - 1);
        if (e.key === 'Home') idx = 0;
        if (e.key === 'End') idx = buttons.length - 1;
        buttons[idx]?.focus();
      });
    }
    markStepDone(0);
  },
  'search.apply': () => {
    const type = $('#filter-type').value;
    const seats = $('#filter-tag').value;
    $$('#gallery .tile').forEach(t => {
      const matchType = type === 'all' || t.dataset.type === type;
      const matchSeats = seats === 'any' || t.dataset.seats === seats;
      t.style.display = matchType && matchSeats ? 'block' : 'none';
    });
    markStepDone(1);
  },
  'search.refine': () => {
    const q = $('#search-input').value.trim().toLowerCase();
    const max = Number(q);
    const hasBudget = !Number.isNaN(max) && q !== '';
    $$('#gallery .tile').forEach(t => {
      const price = Number(t.dataset.price);
      const text = t.textContent.toLowerCase();
      const show = hasBudget ? price <= max : text.includes(q);
      t.style.opacity = show ? '1' : '0.3';
    });
    markStepDone(2);
  }
};

addEventListener('click', (e) => {
  const btn = e.target.closest('[data-action]');
  if (!btn) return;
  const a = btn.dataset.action;
  if (actions[a]) actions[a]();
});
