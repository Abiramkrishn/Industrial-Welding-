export const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Scroll reveals: adds .is-in to [data-reveal] as elements enter the viewport. */
export function initReveal(): () => void {
  document.querySelectorAll<HTMLElement>('[data-stagger]').forEach((group) => {
    const step = Number(group.dataset.stagger) || 90;
    const base = Number(group.dataset.staggerBase) || 0;
    group.querySelectorAll<HTMLElement>(':scope > [data-reveal]').forEach((el, i) => {
      el.style.setProperty('--d', `${base + i * step}ms`);
    });
  });

  const els = [...document.querySelectorAll<HTMLElement>('[data-reveal]:not(.is-in)')];
  if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('is-in'));
    return () => {};
  }

  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      }
    },
    { rootMargin: '0px 0px -9% 0px', threshold: 0 },
  );
  els.forEach((el) => io.observe(el));
  return () => io.disconnect();
}

/** Count-up numbers: <span data-count="10">10</span> */
export function initCounters(): () => void {
  const els = [...document.querySelectorAll<HTMLElement>('[data-count]')];
  if (!els.length || prefersReducedMotion() || !('IntersectionObserver' in window)) return () => {};

  const frames = new Set<number>();
  const run = (el: HTMLElement) => {
    const to = Number(el.dataset.count);
    const duration = Number(el.dataset.duration) || 1600;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 4);
      el.textContent = String(Math.round(to * eased));
      if (t < 1) {
        const id = requestAnimationFrame(tick);
        frames.add(id);
      }
    };
    el.textContent = '0';
    frames.add(requestAnimationFrame(tick));
  };

  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          const el = entry.target as HTMLElement;
          const delay = Number(el.dataset.delay) || 0;
          window.setTimeout(() => run(el), delay);
          io.unobserve(el);
        }
      }
    },
    { threshold: 0.6 },
  );
  els.forEach((el) => io.observe(el));
  return () => {
    io.disconnect();
    frames.forEach((id) => cancelAnimationFrame(id));
  };
}

/** Vertical timeline whose line fills with scroll: [data-timeline] with [data-step] children. */
export function initTimeline(): () => void {
  const timelines = [...document.querySelectorAll<HTMLElement>('[data-timeline]')];
  if (!timelines.length) return () => {};

  let raf = 0;
  const update = () => {
    raf = 0;
    const vh = window.innerHeight;
    for (const tl of timelines) {
      const rect = tl.getBoundingClientRect();
      const anchor = vh * 0.62;
      const p = Math.min(1, Math.max(0, (anchor - rect.top) / rect.height));
      tl.style.setProperty('--progress', p.toFixed(4));
      tl.querySelectorAll<HTMLElement>('[data-step]').forEach((step) => {
        const r = step.getBoundingClientRect();
        step.classList.toggle('is-active', r.top + 24 < anchor);
      });
    }
  };
  const onScroll = () => {
    if (!raf) raf = requestAnimationFrame(update);
  };

  if (prefersReducedMotion()) {
    timelines.forEach((tl) => {
      tl.style.setProperty('--progress', '1');
      tl.querySelectorAll('[data-step]').forEach((s) => s.classList.add('is-active'));
    });
    return () => {};
  }

  update();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  return () => {
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onScroll);
    if (raf) cancelAnimationFrame(raf);
  };
}
