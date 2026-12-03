export function initNavigation() {
  const header = document.querySelector('.site-header');
  const nav = document.querySelector('#primary-nav');
  const toggle = document.querySelector('.menu-toggle');
  const mobile = matchMedia('(max-width: 768px)');

  function setOpen(open) {
    toggle.setAttribute('aria-expanded', String(open));
    nav.toggleAttribute('data-open', open);
    nav.inert = mobile.matches && !open;
  }

  toggle.hidden = false;
  header.classList.add('nav-enhanced');
  setOpen(false);
  mobile.addEventListener('change', () => {
    if (mobile.matches && nav.contains(document.activeElement)) toggle.focus();
    if (!mobile.matches && document.activeElement === toggle) {
      setOpen(false);
      nav.querySelector('a').focus();
    }
    setOpen(false);
  });

  toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') === 'false'));

  nav.addEventListener('click', (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (!mobile.matches || !link) return;
    const target = document.querySelector(link.hash);
    target?.focus({ preventScroll: true });
    setOpen(false);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !nav.hasAttribute('data-open')) return;
    toggle.focus();
    setOpen(false);
  });

  document.addEventListener('click', (event) => {
    if (nav.hasAttribute('data-open') && !header.contains(event.target)) setOpen(false);
  });
}
