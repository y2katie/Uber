// Web Onboarding flow: sign up/login → intro screens → first action
(function () {
  const params = new URLSearchParams(location.search);
  const MODE = params.get('mode') === 'inaccessible' ? 'inaccessible' : 'accessible';

  // Elements
  const stepsWrap = document.getElementById('steps');
  const viewAuth = document.getElementById('view-auth');
  const viewIntro = document.getElementById('view-intro');
  const viewFirst = document.getElementById('view-first');

  const emailEl = document.getElementById('wb-email');
  const passEl = document.getElementById('wb-pass');
  const authStatus = document.getElementById('wb-auth-status');

  const carousel = document.getElementById('wb-carousel');
  const slides = carousel ? Array.from(carousel.querySelectorAll('.slide')) : [];
  const introStatus = document.getElementById('wb-intro-status');

  const firstStatus = document.getElementById('wb-first-status');

  // Live announcer
  function announce(targetEl, msg) {
    if (MODE === 'inaccessible') { alert(msg); return; }
    if (targetEl) targetEl.textContent = msg;
  }

  // Steps state
  const views = [viewAuth, viewIntro, viewFirst];
  let step = 0;

  function setNotes() {
    const box = document.getElementById('a11y-notes-body');
    if (!box) return;
    if (MODE === 'inaccessible') {
      box.innerHTML = `
        <p><strong>Mode:</strong> Inaccessible (legacy)</p>
        <h4>What's wrong</h4>
        <ul>
          <li><strong>Status:</strong> Uses <code>alert()</code> dialogs for updates.</li>
          <li><strong>Progress:</strong> No structural indicator; just text.</li>
          <li><strong>Focus:</strong> Not managed between views/slides.</li>
        </ul>
        <h4>How to fix</h4>
        <ul>
          <li>Announce updates via polite live regions next to controls.</li>
          <li>Provide a visual/semantic stepper and mark current step.</li>
          <li>Move focus to the view's heading when the step changes.</li>
        </ul>`;
    } else {
      box.innerHTML = `
        <p><strong>Mode:</strong> Accessible</p>
        <h4>What's done right</h4>
        <ul>
          <li><strong>Status:</strong> Inline, non-blocking announcements.</li>
          <li><strong>Progress:</strong> Clear stepper with current step indicated.</li>
          <li><strong>Focus:</strong> Step changes move focus to the current view's heading.</li>
        </ul>
        <h4>Tester tip</h4>
        <ul>
          <li>Tab through controls; perform steps without the mouse and listen for live updates.</li>
        </ul>`;
    }
  }

  function saveToggle(isOpen) { try { localStorage.setItem('wb_notes_open', String(isOpen)); } catch(e){} }
  function readToggle() { try { return localStorage.getItem('wb_notes_open') !== 'false'; } catch(e){ return true; } }

  function initNotesToggle() {
    const wrap = document.getElementById('a11y-notes');
    if (!wrap) return;
    const btn = wrap.querySelector('.toggle');
    const body = wrap.querySelector('.note-body');
    const isOpen = readToggle();
    btn.setAttribute('aria-expanded', String(isOpen));
    if (!isOpen) wrap.classList.add('collapsed'); else wrap.classList.remove('collapsed');
    btn.addEventListener('click', () => {
      const nowOpen = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', String(nowOpen));
      wrap.classList.toggle('collapsed');
      btn.textContent = nowOpen ? 'Hide' : 'Show';
      saveToggle(nowOpen);
    });
    // Auto-collapse on small screens
    if (window.matchMedia('(max-width: 640px)').matches && isOpen) {
      btn.click();
    }
  }

  function renderSteps() {
    if (!stepsWrap) return;
    stepsWrap.innerHTML = '';
    const labels = ['Auth', 'Intro', 'First Action'];
    for (let i = 0; i < labels.length; i++) {
      const badge = document.createElement('div');
      badge.className = 'step' + (i <= step ? ' done' : '');
      badge.textContent = `${i+1}. ${labels[i]}`;
      if (MODE === 'accessible' && i === step) badge.setAttribute('aria-current', 'step');
      stepsWrap.appendChild(badge);
    }
  }

  function showStep(newStep) {
    step = Math.max(0, Math.min(views.length - 1, newStep));
    views.forEach((v, i) => {
      if (!v) return;
      v.classList.toggle('active', i === step);
      v.hidden = i !== step;
      v.setAttribute('aria-hidden', i !== step ? 'true' : 'false');
    });
    renderSteps();
    // Focus management: focus the heading inside current view
    if (MODE === 'accessible') {
      const h = views[step] && views[step].querySelector('h4, h3, h2');
      if (h) h.setAttribute('tabindex', '-1');
      if (h) h.focus();
    }
  }

  // Intro slides
  let slide = 0;
  function showSlide(idx) {
    slide = Math.max(0, Math.min(slides.length - 1, idx));
    slides.forEach((s, i) => s.classList.toggle('active', i === slide));
    announce(introStatus, `Slide ${slide + 1} of ${slides.length}`);
  }

  // Actions
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-action]');
    if (!t) return;
    const action = t.getAttribute('data-action');

    if (action === 'wb.signup' || action === 'wb.login') {
      const email = (emailEl && emailEl.value || '').trim();
      const pass = (passEl && passEl.value || '').trim();
      if (!email || !pass) {
        announce(authStatus, 'Please enter email and password.');
        return;
      }
      const verb = action === 'wb.signup' ? 'Signed up' : 'Logged in';
      announce(authStatus, `${verb} as ${email}.`);
      showStep(1);
      return;
    }

    if (action === 'wb.prevSlide') { showSlide(slide - 1); return; }
    if (action === 'wb.nextSlide') { showSlide(slide + 1); return; }
    if (action === 'wb.finishIntro') { announce(introStatus, 'Intro complete.'); showStep(2); return; }

    if (action === 'wb.createProject') {
      announce(firstStatus, 'Project created. You can now add tasks.');
      return;
    }
    if (action === 'wb.addFriend') {
      announce(firstStatus, 'Friend invite sent. They will receive an email.');
      return;
    }
  });

  // Init
  setNotes();
  initNotesToggle();
  renderSteps();
  showStep(0);
  showSlide(0);
})();
