/**
 * Generic slider used by the product showcase and the "Let's talk" panel switcher.
 *
 * <div data-slider data-slides="6">
 *   <div data-slide data-index="0" class="is-active">…</div>   (any number of slide sets, matched by index)
 *   <button data-prev>  <button data-next>  <span data-current>  <button data-goto="2">
 * </div>
 */
export function initSliders(): () => void {
  const roots = [...document.querySelectorAll<HTMLElement>('[data-slider]')];
  const cleanups: Array<() => void> = [];

  for (const root of roots) {
    const slides = [...root.querySelectorAll<HTMLElement>('[data-slide]')];
    const count = Number(root.dataset.slides) || new Set(slides.map((s) => s.dataset.index)).size;
    if (count < 2) continue;

    const prev = root.querySelectorAll<HTMLButtonElement>('[data-prev]');
    const next = root.querySelectorAll<HTMLButtonElement>('[data-next]');
    const currents = root.querySelectorAll<HTMLElement>('[data-current]');
    const gotos = [...root.querySelectorAll<HTMLButtonElement>('[data-goto]')];
    const progress = root.querySelector<HTMLElement>('[data-progress]');
    const loop = root.dataset.loop !== 'false';
    let index = Math.max(
      0,
      slides.findIndex((s) => s.classList.contains('is-active')),
    );
    index = Number(slides[index]?.dataset.index ?? 0);

    const render = (dir?: number) => {
      if (dir) root.dataset.dir = dir > 0 ? 'next' : 'prev';
      for (const s of slides) {
        const active = Number(s.dataset.index) === index;
        s.classList.toggle('is-active', active);
        if (active) s.removeAttribute('inert');
        else s.setAttribute('inert', '');
        s.setAttribute('aria-hidden', String(!active));
      }
      currents.forEach((c) => (c.textContent = String(index + 1).padStart(2, '0')));
      gotos.forEach((g) => g.setAttribute('aria-current', String(Number(g.dataset.goto) === index)));
      if (progress) progress.style.setProperty('--p', String((index + 1) / count));
      if (!loop) {
        prev.forEach((b) => (b.disabled = index === 0));
        next.forEach((b) => (b.disabled = index === count - 1));
      }
    };
    const go = (to: number, dir?: number) => {
      const target = loop ? (to + count) % count : Math.min(count - 1, Math.max(0, to));
      if (target === index) return;
      const d = dir ?? (target > index ? 1 : -1);
      index = target;
      render(d);
      autoplay?.restart();
    };

    const autoplay = setupAutoplay(root, () => go(index + 1, 1));

    const onPrev = () => go(index - 1, -1);
    const onNext = () => go(index + 1, 1);
    prev.forEach((b) => b.addEventListener('click', onPrev));
    next.forEach((b) => b.addEventListener('click', onNext));
    const gotoHandlers = gotos.map((g) => {
      const h = () => go(Number(g.dataset.goto));
      g.addEventListener('click', h);
      return h;
    });

    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.matches('input, textarea, select')) return;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        onPrev();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        onNext();
      }
    };
    root.addEventListener('keydown', onKey);

    // Touch swipe on [data-swipe]
    const swipeArea = root.querySelector<HTMLElement>('[data-swipe]');
    let startX = 0;
    let startY = 0;
    let tracking = false;
    const onDown = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') return;
      tracking = true;
      startX = e.clientX;
      startY = e.clientY;
    };
    const onUp = (e: PointerEvent) => {
      if (!tracking) return;
      tracking = false;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3) (dx < 0 ? onNext : onPrev)();
    };
    swipeArea?.addEventListener('pointerdown', onDown);
    swipeArea?.addEventListener('pointerup', onUp);
    swipeArea?.addEventListener('pointercancel', () => (tracking = false));

    render();
    root.classList.add('is-ready');
    autoplay?.start();

    cleanups.push(() => {
      autoplay?.destroy();
      prev.forEach((b) => b.removeEventListener('click', onPrev));
      next.forEach((b) => b.removeEventListener('click', onNext));
      gotos.forEach((g, i) => g.removeEventListener('click', gotoHandlers[i]));
      root.removeEventListener('keydown', onKey);
      swipeArea?.removeEventListener('pointerdown', onDown);
      swipeArea?.removeEventListener('pointerup', onUp);
    });
  }

  return () => cleanups.forEach((fn) => fn());
}

/**
 * Auto-advance for <div data-slider data-autoplay="6000">.
 * Runs only while the slider is on screen, the tab is visible, the pointer is not over it
 * and it has no keyboard focus. A [data-autoplay-toggle] button pauses and resumes it
 * (WCAG 2.2.2). With reduced motion it starts paused.
 */
function setupAutoplay(root: HTMLElement, advance: () => void) {
  const interval = Number(root.dataset.autoplay);
  if (!interval) return null;

  const toggle = root.querySelector<HTMLButtonElement>('[data-autoplay-toggle]');
  const live = root.querySelector<HTMLElement>('[aria-live]');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let userPaused = reduced;
  let hovering = false;
  let focused = false;
  let onScreen = false;
  let running = false;
  let timer = 0;
  let remaining = interval;
  let startedAt = 0;

  root.style.setProperty('--autoplay', `${interval}ms`);

  const shouldRun = () => !userPaused && !hovering && !focused && onScreen && !document.hidden;

  const sync = () => {
    const run = shouldRun();
    if (run && !running) {
      running = true;
      startedAt = performance.now();
      timer = window.setTimeout(tick, remaining);
    } else if (!run && running) {
      running = false;
      clearTimeout(timer);
      remaining = Math.max(0, remaining - (performance.now() - startedAt));
    }
    root.classList.toggle('is-autoplay', !userPaused);
    root.classList.toggle('is-paused', !run);
    // Announce slide changes only when a person is driving the slider.
    live?.setAttribute('aria-live', userPaused ? 'polite' : 'off');
    if (toggle) {
      toggle.setAttribute('aria-pressed', String(userPaused));
      toggle.setAttribute('aria-label', userPaused ? 'Play slideshow' : 'Pause slideshow');
    }
  };

  function tick() {
    running = false;
    remaining = interval;
    advance(); // calls restart() through go()
  }

  const restart = () => {
    clearTimeout(timer);
    running = false;
    remaining = interval;
    // Restart the dot's fill animation for the new slide.
    root.classList.remove('is-ticking');
    void root.offsetWidth;
    root.classList.add('is-ticking');
    sync();
  };

  const onToggle = () => {
    userPaused = !userPaused;
    if (!userPaused) remaining = interval;
    restart();
  };
  const onEnter = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    hovering = true;
    sync();
  };
  const onLeave = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    hovering = false;
    sync();
  };
  const onFocusIn = (e: FocusEvent) => {
    focused = (e.target as HTMLElement).matches(':focus-visible');
    sync();
  };
  const onFocusOut = (e: FocusEvent) => {
    if (!root.contains(e.relatedTarget as Node | null)) {
      focused = false;
      sync();
    }
  };
  const onVisibility = () => sync();

  const io = new IntersectionObserver(
    ([entry]) => {
      onScreen = entry.isIntersecting;
      sync();
    },
    { threshold: 0.35 },
  );

  toggle?.addEventListener('click', onToggle);
  root.addEventListener('pointerenter', onEnter);
  root.addEventListener('pointerleave', onLeave);
  root.addEventListener('focusin', onFocusIn);
  root.addEventListener('focusout', onFocusOut);
  document.addEventListener('visibilitychange', onVisibility);

  return {
    start() {
      io.observe(root);
      restart();
    },
    restart,
    destroy() {
      clearTimeout(timer);
      io.disconnect();
      toggle?.removeEventListener('click', onToggle);
      root.removeEventListener('pointerenter', onEnter);
      root.removeEventListener('pointerleave', onLeave);
      root.removeEventListener('focusin', onFocusIn);
      root.removeEventListener('focusout', onFocusOut);
      document.removeEventListener('visibilitychange', onVisibility);
    },
  };
}
