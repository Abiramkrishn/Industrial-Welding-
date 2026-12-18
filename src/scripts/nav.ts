/** Header: becomes a floating pill after the hero; hides on scroll down, shows on scroll up. */
export function initHeader(): () => void {
  const header = document.querySelector<HTMLElement>('[data-header]');
  if (!header) return () => {};

  const hero = document.querySelector<HTMLElement>('[data-hero]');
  let threshold = 480;
  const measure = () => {
    threshold = hero ? Math.max(320, hero.offsetTop + hero.offsetHeight - 40) : 480;
  };
  measure();

  let lastY = window.scrollY;
  let raf = 0;
  const update = () => {
    raf = 0;
    const y = window.scrollY;
    const floating = y > threshold;
    if (floating !== header.classList.contains('is-floating')) {
      header.classList.toggle('is-floating', floating);
      if (!floating) header.classList.remove('is-hidden');
    }
    if (floating) {
      const delta = y - lastY;
      if (delta > 6 && y > threshold + 120) header.classList.add('is-hidden');
      else if (delta < -6) header.classList.remove('is-hidden');
    }
    lastY = y;
    const state = !header.classList.contains('is-floating')
      ? 'top'
      : header.classList.contains('is-hidden')
        ? 'hidden'
        : 'shown';
    if (document.documentElement.dataset.nav !== state) document.documentElement.dataset.nav = state;
  };
  const onScroll = () => {
    if (!raf) raf = requestAnimationFrame(update);
  };
  const onResize = () => {
    measure();
    onScroll();
  };

  header.classList.remove('is-floating', 'is-hidden');
  update();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onResize);
  // Reveal the header when keyboard focus moves into it
  const onFocus = () => header.classList.remove('is-hidden');
  header.addEventListener('focusin', onFocus);

  return () => {
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onResize);
    header.removeEventListener('focusin', onFocus);
    if (raf) cancelAnimationFrame(raf);
  };
}

/** WhatsApp button: kept off the first screen, slides in once the visitor scrolls. */
export function initWaFab(): () => void {
  const fab = document.querySelector<HTMLElement>('.wa-fab');
  if (!fab) return () => {};

  const hero = document.querySelector<HTMLElement>('[data-hero]');
  let threshold = 0;
  const measure = () => {
    if (!hero) {
      threshold = -1;
      return;
    }
    // A quarter of the screen, capped; short pages that barely scroll show it right away
    const want = Math.min(window.innerHeight * 0.25, 240);
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    threshold = maxScroll < want + 40 ? -1 : want;
  };

  let raf = 0;
  const update = () => {
    raf = 0;
    fab.classList.toggle('is-shown', window.scrollY > threshold);
  };
  const onScroll = () => {
    if (!raf) raf = requestAnimationFrame(update);
  };
  const onResize = () => {
    measure();
    onScroll();
  };

  measure();
  update();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onResize);
  return () => {
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onResize);
    if (raf) cancelAnimationFrame(raf);
  };
}

/** Full-screen mobile menu with focus handling and Escape to close. */
export function initMobileMenu(): () => void {
  const toggle = document.querySelector<HTMLButtonElement>('[data-menu-toggle]');
  const menu = document.querySelector<HTMLElement>('[data-mobile-menu]');
  const header = document.querySelector<HTMLElement>('[data-header]');
  if (!toggle || !menu) return () => {};

  const focusables = () => [...menu.querySelectorAll<HTMLElement>('a, button')];

  const setOpen = (open: boolean) => {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.classList.toggle('is-open', open);
    menu.setAttribute('aria-hidden', String(!open));
    header?.classList.toggle('menu-open', open);
    document.documentElement.classList.toggle('menu-locked', open);
    focusables().forEach((el) => (el.tabIndex = open ? 0 : -1));
    if (open) window.setTimeout(() => focusables()[0]?.focus({ preventScroll: true }), 350);
  };

  const onToggle = () => setOpen(toggle.getAttribute('aria-expanded') !== 'true');
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && menu.classList.contains('is-open')) {
      setOpen(false);
      toggle.focus();
    }
  };
  const onLink = (e: Event) => {
    if ((e.target as HTMLElement).closest('a')) setOpen(false);
  };
  const mq = window.matchMedia('(min-width: 1141px)');
  const onMq = () => mq.matches && setOpen(false);

  toggle.addEventListener('click', onToggle);
  document.addEventListener('keydown', onKey);
  menu.addEventListener('click', onLink);
  mq.addEventListener('change', onMq);

  return () => {
    toggle.removeEventListener('click', onToggle);
    document.removeEventListener('keydown', onKey);
    menu.removeEventListener('click', onLink);
    mq.removeEventListener('change', onMq);
  };
}
