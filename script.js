// Violation messages
const violations = {
    1: "VIOLATION: Poor Color Contrast - Text is hard to read against the background color.",
    2: "VIOLATION: Distracting Animations - Elements that move or blink can be distracting and make the site hard to use.",
    3: "VIOLATION: Inconsistent Navigation - Navigation changes position or style unexpectedly.",
    4: "VIOLATION: Missing Alt Text - Images lack proper alternative text for screen readers.",
    5: "VIOLATION: Auto-playing Content - Auto-playing videos or audio can be disruptive.",
    6: "VIOLATION: Poor Form Labels - Form elements lack proper labels.",
    7: "VIOLATION: Inconsistent Layout - Elements jump around when the page loads.",
    8: "VIOLATION: Non-Responsive Design - The site doesn't work well on mobile devices.",
    9: "VIOLATION: Small Click Targets - Buttons and links are too small to tap easily.",
    10: "VIOLATION: Pop-up Windows - Unexpected pop-ups disrupt the user experience.",
};

// Tooltip element
let tip;

function ensureTip() {
  if (!tip) {
    tip = document.createElement('div');
    tip.className = 'a11y-tip';
    tip.setAttribute('role', 'status');
    document.body.appendChild(tip);
  }
}

function showTip(message, x, y) {
  ensureTip();
  tip.textContent = message;
  tip.style.display = 'block';
  const offset = 14;
  tip.style.left = x + offset + 'px';
  tip.style.top = y + offset + 'px';
}

function hideTip() {
  if (tip) tip.style.display = 'none';
}

document.addEventListener('DOMContentLoaded', () => {
  const vEls = document.querySelectorAll('[data-violation]');
  vEls.forEach(el => {
    el.addEventListener('mouseover', e => {
      const id = el.getAttribute('data-violation');
      const msg = violations[id];
      if (msg) showTip(msg, e.pageX, e.pageY);
    });
    el.addEventListener('mousemove', e => {
      if (tip && tip.style.display === 'block') {
        tip.style.left = (e.pageX + 14) + 'px';
        tip.style.top = (e.pageY + 14) + 'px';
      }
    });
    el.addEventListener('mouseout', hideTip);
    el.addEventListener('focus', e => {
      const rect = el.getBoundingClientRect();
      const x = rect.left + window.scrollX;
      const y = rect.top + window.scrollY;
      const id = el.getAttribute('data-violation');
      const msg = violations[id];
      if (msg) showTip(msg, x, y);
    });
    el.addEventListener('blur', hideTip);
  });
});

