// The loading screen must never block a visitor, even if an embed stalls.
const loader = document.getElementById('preloader');
if (loader && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const dismiss = () => { loader.hidden = true; };
  loader.hidden = false;
  window.addEventListener('load', () => setTimeout(dismiss, 800), { once: true });
  window.addEventListener('keydown', dismiss, { once: true });
  window.addEventListener('pointerdown', dismiss, { once: true });
  window.addEventListener('focusin', dismiss, { once: true });
  setTimeout(dismiss, 2500);
}

const menu = document.getElementById('burger-pop');
const toggle = document.querySelector('.menu-btn');
if (menu && toggle) {
  const desktop = window.matchMedia('(min-width: 1000px)');
  const background = document.querySelectorAll('main, footer, .skip-link, .corner-logo');
  const first = menu.querySelector('a');
  const last = [...menu.querySelectorAll('a')].pop();

  function setMenu(open, returnFocus = false) {
    menu.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.classList.toggle('open', open);
    document.body.classList.toggle('menu-open', open);
    background.forEach(element => { element.inert = open; });
    if (open) {
      menu.scrollTop = 0;
      first.focus({ preventScroll: true });
    } else if (returnFocus) {
      toggle.focus();
    }
  }

  toggle.addEventListener('click', () => setMenu(menu.hidden, !menu.hidden));
  document.addEventListener('keydown', event => {
    if (menu.hidden) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      setMenu(false, true);
    } else if (event.key === 'Tab') {
      if (event.shiftKey && document.activeElement === toggle) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        toggle.focus();
      }
    }
  });
  desktop.addEventListener('change', () => {
    const needsFocus = menu.contains(document.activeElement) || document.activeElement === toggle;
    setMenu(false);
    if (needsFocus) (desktop.matches ? document.querySelector('.nav-desktop a') : toggle).focus();
  });
  window.addEventListener('pageshow', () => setMenu(false));
  document.body.classList.add('menu-ready');
}

// Standalone file previews cannot always request a separate WebVTT file.
if (window.location.protocol === 'file:') {
  const track = document.querySelector('video track[kind="captions"]');
  const embedded = document.getElementById('offline-captions');
  if (track && embedded) {
    track.src = URL.createObjectURL(new Blob([embedded.textContent], { type: 'text/vtt' }));
  }
}
