// Simple state helpers
const $ = (sel, ctx=document) => ctx.querySelector(sel);
const $$ = (sel, ctx=document) => Array.from(ctx.querySelectorAll(sel));

// Tabs
const tabs = $$('.tab');
const panels = $$('.panel');
function setTab(name){
  panels.forEach(p => p.classList.toggle('active', p.id === name));
  tabs.forEach(t => t.setAttribute('aria-selected', String(t.dataset.tab === name)));
  renderSteps(name);
}

tabs.forEach(t => t.addEventListener('click', () => setTab(t.dataset.tab)));

// Stepper
const stepsMap = {
  onboarding: ['Download Uber', 'Sign up / Login', 'Intro screens', 'Request ride'],
  search: ['See nearby rides', 'Apply filters', 'Refine', 'Select ride'],
  subscription: ['Take a ride', 'Hit paywall', 'Review plans', 'Enter payment', 'Confirm'],
  notifications: ['Trip update', 'Idle timer', 'Re-engage banner']
};

function renderSteps(active){
  const wrap = $('#steps');
  wrap.innerHTML = '';
  const steps = stepsMap[active];
  steps.forEach((s,i) => {
    const el = document.createElement('div');
    el.className = 'step' + (i === 0 ? ' done': '');
    el.textContent = `${i+1}. ${s}`;
    wrap.appendChild(el);
  });
}

renderSteps('search');

// Onboarding flow
let installed = false;
let authed = false;
let introIndex = 0;

const introSlides = $$('#intro-carousel .slide');
function setIntro(i){
  introSlides.forEach((s, idx) => s.classList.toggle('active', idx === i));
}

function markStepDone(flow, idx){
  const active = $('.panel.active');
  const isFlow = active && active.id === flow;
  if (!isFlow) return;
  const nodes = $$('.steps .step');
  if (nodes[idx]) nodes[idx].classList.add('done');
}

const actions = {
  'onboarding.download': () => {
    installed = true;
    alert('App installed. Opening…');
    markStepDone('onboarding', 0);
  },
  'onboarding.signup': () => {
    const email = $('#ob-email').value.trim();
    const pass = $('#ob-pass').value.trim();
    if (!email || !pass) return alert('Enter email and password');
    authed = true;
    markStepDone('onboarding', 1);
    alert('Signed up successfully');
  },
  'onboarding.login': () => {
    const email = $('#ob-email').value.trim();
    const pass = $('#ob-pass').value.trim();
    if (!email || !pass) return alert('Enter email and password');
    authed = true;
    markStepDone('onboarding', 1);
    alert('Logged in');
  },
  'onboarding.prevIntro': () => {
    introIndex = Math.max(0, introIndex - 1);
    setIntro(introIndex);
  },
  'onboarding.nextIntro': () => {
    introIndex = Math.min(introSlides.length - 1, introIndex + 1);
    setIntro(introIndex);
  },
  'onboarding.finishIntro': () => {
    if (!installed || !authed) return alert('Complete install and auth first');
    markStepDone('onboarding', 2);
    alert('Intro complete');
  },
  'onboarding.requestRide': () => {
    const pickup = $('#pickup').value.trim();
    const drop = $('#dropoff').value.trim();
    if (!pickup || !drop) return alert('Enter pickup and destination');
    const li = document.createElement('li');
    li.textContent = `Requested ride: ${pickup} → ${drop}`;
    $('#rides').appendChild(li);
    markStepDone('onboarding', 3);
  },

  // Search & Discover
  'search.load': () => {
    const rideTypes = ['uberx','comfort','black'];
    const seatsFor = { uberx: 4, comfort: 4, black: 4 };
    const items = Array.from({length: 12}).map((_,i) => {
      const type = rideTypes[i % rideTypes.length];
      const eta = 2 + (i % 6); // 2-7 min
      const base = type === 'uberx' ? 6 : type === 'comfort' ? 9 : 18;
      const price = base + (i % 5);
      return {
        id: i+1,
        type,
        seats: seatsFor[type],
        price,
        eta
      };
    });
    $('#gallery').innerHTML = items.map(it => `
      <div class=\"tile\" data-id=\"${it.id}\" data-type=\"${it.type}\" data-seats=\"${it.seats}\" data-price=\"${it.price}\">
        <div class=\"k\">${it.type.toUpperCase()} • ${it.seats} seats • ~${it.eta} min</div>
        <div>€${it.price.toFixed(2)}</div>
      </div>
    `).join('');
    markStepDone('search', 0);
    $$('#gallery .tile').forEach(t => t.addEventListener('click', () => selectResult(t.dataset.id, `${t.dataset.type.toUpperCase()} — €${Number(t.dataset.price).toFixed(2)} • ${t.dataset.seats} seats`)));
  },
  'search.apply': () => {
    const type = $('#filter-type').value;
    const seats = $('#filter-tag').value; // seats selector
    $$('#gallery .tile').forEach(t => {
      const matchType = type === 'all' || t.dataset.type === type;
      const matchSeats = seats === 'any' || t.dataset.seats === seats;
      t.style.display = matchType && matchSeats ? 'block' : 'none';
    });
    markStepDone('search', 1);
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
    markStepDone('search', 2);
  },

  // Subscription / Upgrade
  'sub.use': () => {
    const el = $('#quota-left');
    let left = parseInt(el.textContent, 10);
    if (left <= 0) {
      $('#paywall').classList.remove('hidden');
      return;
    }
    left -= 1;
    el.textContent = left;
    if (left === 0) $('#paywall').classList.remove('hidden');
    markStepDone('subscription', 0);
    if (left === 0) markStepDone('subscription', 1);
  },
  'sub.showPlans': () => {
    $('#plans').classList.remove('hidden');
  },
  'sub.checkout': () => {
    $('#payment-form').classList.remove('hidden');
    markStepDone('subscription', 2);
  },
  'sub.pay': () => {
    const card = $('#card').value.replace(/\s+/g,'');
    const expiry = $('#expiry').value;
    const cvc = $('#cvc').value;
    if (card.length < 13 || !/^[0-9]{2}\/[0-9]{2}$/.test(expiry) || cvc.length < 3) return alert('Enter valid payment details');
    $('#confirm').classList.remove('hidden');
    markStepDone('subscription', 3);
    markStepDone('subscription', 4);
  },

  // Notifications & Re-engagement
  'notify.push': () => {
    const id = Math.random().toString(36).slice(2,7);
    const note = document.createElement('div');
    note.className = 'notice unread';
    note.innerHTML = `<span>🚗 Your driver is ${2 + Math.floor(Math.random()*5)} min away (Trip ${id})</span> <button class=\"btn small\" data-id=\"${id}\" data-action=\"notify.read\">Read</button>`;
    $('#inbox').prepend(note);
  },
  'notify.read': (btn) => {
    btn.closest('.notice').classList.remove('unread');
  },
  'notify.readAll': () => {
    $$('#inbox .notice').forEach(n => n.classList.remove('unread'));
  },
  'notify.startIdle': () => {
    if (window._idleTimer) clearTimeout(window._idleTimer);
    window._idleTimer = setTimeout(() => {
      $('#reengage').classList.remove('hidden');
    }, 5000);
  },
  'notify.stopIdle': () => {
    if (window._idleTimer) clearTimeout(window._idleTimer);
    $('#reengage').classList.add('hidden');
  },
  'notify.resume': () => {
    $('#reengage').classList.add('hidden');
    alert('Welcome back!');
  }
};

// Delegate clicks
addEventListener('click', (e) => {
  const btn = e.target.closest('[data-action]');
  if (!btn) return;
  const action = btn.dataset.action;
  if (!actions[action]) return;
  if (action === 'notify.read') return actions[action](btn);
  actions[action]();
});

// Format card input visually
$('#card')?.addEventListener('input', (e) => {
  e.target.value = e.target.value.replace(/[^0-9]/g,'').replace(/(.{4})/g,'$1 ').trim();
});
