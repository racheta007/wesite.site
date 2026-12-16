(() => {
  const root = document.documentElement;
  const phone = window.matchMedia('(max-width: 700px)');
  const toggle = document.querySelector('.menu-toggle');
  const close = document.querySelector('.menu-close');
  const layer = document.querySelector('.nav-layer');
  const nav = document.getElementById('menu');
  const behind = document.querySelectorAll('.skip, .mast-inner > .wordmark, .nav-cta, .menu-toggle, main, footer');
  const lastLink = nav.querySelector('.drawer-contact');
  let open = false;

  function showMenu(next, focusTarget) {
    open = next;
    root.classList.toggle('drawer-open', next);
    toggle.setAttribute('aria-expanded', String(next));
    for (const element of behind) element.inert = next;
    nav.inert = phone.matches && !next;
    if (next) {
      layer.setAttribute('role', 'dialog');
      layer.setAttribute('aria-modal', 'true');
      layer.setAttribute('aria-label', 'Menu');
      close.focus({preventScroll: true});
    } else {
      layer.removeAttribute('role');
      layer.removeAttribute('aria-modal');
      layer.removeAttribute('aria-label');
      focusTarget?.focus({preventScroll: true});
    }
  }
  toggle.addEventListener('click', () => {
    root.classList.add('drawer-animated');
    showMenu(true);
  });
  close.addEventListener('click', () => showMenu(false, toggle));
  layer.querySelector('.backdrop').addEventListener('click', () => showMenu(false, toggle));
  nav.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (link && open) showMenu(false, document.getElementById(link.hash.slice(1)));
  });
  document.addEventListener('keydown', event => {
    if (!open) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      showMenu(false, toggle);
    } else if (event.key === 'Tab') {
      if (event.shiftKey && document.activeElement === close) {
        event.preventDefault();
        lastLink.focus();
      } else if (!event.shiftKey && document.activeElement === lastLink) {
        event.preventDefault();
        close.focus();
      }
    }
  });
  phone.addEventListener('change', () => {
    root.classList.remove('drawer-animated');
    const focusInside = nav.contains(document.activeElement);
    showMenu(false, focusInside ? (phone.matches ? toggle : nav.querySelector('a')) : null);
  });
  window.addEventListener('pagehide', () => {
    root.classList.remove('drawer-animated');
    showMenu(false);
  });
  root.classList.add('enhanced');
  showMenu(false);
})();
