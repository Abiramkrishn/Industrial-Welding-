/**
 * Product-type gallery on the Products & Services page.
 * - Tabs: [data-types] [role=tab] switch [role=tabpanel] (all panels show without JS).
 * - Links to #types-<group> open that tab and scroll to the gallery.
 * - Tiles [data-type-open] open a larger view in dialog[data-type-box] with prev/next and an enquiry link.
 */
export function initTypes(): () => void {
  const root = document.querySelector<HTMLElement>('[data-types]');
  if (!root) return () => {};

  const offs: Array<() => void> = [];
  const on = (el: EventTarget, type: string, fn: (e: Event) => void) => {
    el.addEventListener(type, fn);
    offs.push(() => el.removeEventListener(type, fn));
  };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── tabs ── */
  const tabs = [...root.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
  const panels = [...root.querySelectorAll<HTMLElement>('[role="tabpanel"]')];
  const track = root.querySelector<HTMLElement>('[data-types-tabs]');
  const idOf = (t: HTMLElement) => (t.getAttribute('aria-controls') ?? '').replace(/^types-/, '');

  const select = (id: string, focus = false) => {
    if (!panels.some((p) => p.id === `types-${id}`)) return false;
    for (const t of tabs) {
      const sel = idOf(t) === id;
      t.setAttribute('aria-selected', String(sel));
      t.tabIndex = sel ? 0 : -1;
      t.classList.toggle('is-active', sel);
      if (sel) {
        if (focus) t.focus();
        if (track && track.scrollWidth > track.clientWidth) {
          // Centre the active tab inside the strip (measured against the strip, not the page).
          const kr = track.getBoundingClientRect();
          const tr = t.getBoundingClientRect();
          const left = track.scrollLeft + (tr.left - kr.left) - (kr.width - tr.width) / 2;
          track.scrollTo({ left, behavior: reduce ? 'auto' : 'smooth' });
        }
      }
    }
    for (const p of panels) p.classList.toggle('is-active', p.id === `types-${id}`);
    return true;
  };

  tabs.forEach((t, i) => {
    on(t, 'click', () => select(idOf(t)));
    on(t, 'keydown', (e) => {
      const k = (e as KeyboardEvent).key;
      let n = -1;
      if (k === 'ArrowRight') n = (i + 1) % tabs.length;
      else if (k === 'ArrowLeft') n = (i - 1 + tabs.length) % tabs.length;
      else if (k === 'Home') n = 0;
      else if (k === 'End') n = tabs.length - 1;
      if (n < 0) return;
      e.preventDefault();
      select(idOf(tabs[n]), true);
    });
  });

  // Scroll so the tabs sit just below the sticky sub-navigation.
  const goTo = (id: string, smooth: boolean) => {
    if (!select(id)) return;
    const anchor = track && getComputedStyle(track).display !== 'none' ? track : root;
    const top = anchor.getBoundingClientRect().top + window.scrollY - 104;
    window.scrollTo({ top, behavior: smooth && !reduce ? 'smooth' : 'auto' });
  };
  for (const a of document.querySelectorAll<HTMLAnchorElement>('a[href^="#types-"]')) {
    on(a, 'click', (e) => {
      const id = a.hash.slice('#types-'.length);
      if (!panels.some((p) => p.id === `types-${id}`)) return;
      e.preventDefault();
      history.replaceState(history.state, '', a.hash);
      goTo(id, true);
    });
  }
  if (location.hash.startsWith('#types-')) {
    const id = decodeURIComponent(location.hash.slice('#types-'.length));
    requestAnimationFrame(() => goTo(id, false));
  }

  /* ── larger view ── */
  const box = root.querySelector<HTMLDialogElement>('dialog[data-type-box]');
  if (box && typeof box.showModal === 'function') {
    const q = <T extends HTMLElement>(sel: string) => box.querySelector<T>(sel)!;
    const image = q<HTMLImageElement>('[data-tbox-img]');
    const title = q<HTMLElement>('[data-tbox-title]');
    const product = q<HTMLElement>('[data-tbox-product]');
    const enquire = q<HTMLAnchorElement>('[data-tbox-enquire]');
    const pos = q<HTMLElement>('[data-tbox-pos]');
    let list: HTMLAnchorElement[] = [];
    let index = 0;

    const preload = (a?: HTMLAnchorElement) => {
      if (a) new Image().src = a.href;
    };
    const show = (i: number) => {
      index = (i + list.length) % list.length;
      const a = list[index];
      const label = a.dataset.label ?? '';
      image.src = a.href;
      image.alt = label;
      title.textContent = label;
      product.textContent = a.dataset.productTitle ?? '';
      enquire.href = `/contact/?product=${encodeURIComponent(a.dataset.product ?? '')}&type=${encodeURIComponent(label)}#enquiry`;
      pos.textContent = `${index + 1} / ${list.length}`;
      preload(list[(index + 1) % list.length]);
      preload(list[(index - 1 + list.length) % list.length]);
    };

    for (const a of root.querySelectorAll<HTMLAnchorElement>('a[data-type-open]')) {
      on(a, 'click', (e) => {
        e.preventDefault();
        const panel = a.closest('[role="tabpanel"]');
        list = [...(panel ?? root).querySelectorAll<HTMLAnchorElement>('a[data-type-open]')];
        show(list.indexOf(a));
        box.showModal();
        document.documentElement.classList.add('menu-locked');
      });
    }
    on(q('[data-tbox-prev]'), 'click', () => show(index - 1));
    on(q('[data-tbox-next]'), 'click', () => show(index + 1));
    on(q('[data-tbox-close]'), 'click', () => box.close());
    on(box, 'click', (e) => {
      if (e.target === box) box.close();
    });
    on(box, 'keydown', (e) => {
      const k = (e as KeyboardEvent).key;
      if (k === 'ArrowRight') show(index + 1);
      else if (k === 'ArrowLeft') show(index - 1);
    });
    on(box, 'close', () => {
      document.documentElement.classList.remove('menu-locked');
      const a = list[index];
      if (a && root.contains(a)) a.focus({ preventScroll: true });
    });
    offs.push(() => {
      if (box.open) box.close();
    });
  }

  return () => offs.forEach((fn) => fn());
}
