/** Highlights the sub-nav link of the section in view: <nav data-scrollspy><a href="#id"> */
export function initScrollSpy(): () => void {
  const navs = [...document.querySelectorAll<HTMLElement>('[data-scrollspy]')];
  if (!navs.length || !('IntersectionObserver' in window)) return () => {};

  const observers: IntersectionObserver[] = [];
  for (const nav of navs) {
    const links = [...nav.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')];
    const sections = links
      .map((a) => document.getElementById(decodeURIComponent(a.hash.slice(1))))
      .filter((el): el is HTMLElement => !!el);
    const visible = new Map<string, number>();

    const setActive = (id: string) => {
      links.forEach((a) => {
        const on = a.hash.slice(1) === id;
        a.classList.toggle('is-active', on);
        if (on) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
      const active = links.find((a) => a.hash.slice(1) === id);
      const track = nav.querySelector<HTMLElement>('[data-scrollspy-track]');
      if (active && track && track.scrollWidth > track.clientWidth) {
        track.scrollTo({ left: active.offsetLeft - 16, behavior: 'smooth' });
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) visible.set(e.target.id, e.isIntersecting ? e.intersectionRatio : 0);
        let best = '';
        let bestRatio = 0;
        for (const s of sections) {
          const r = visible.get(s.id) ?? 0;
          if (r > bestRatio) {
            best = s.id;
            bestRatio = r;
          }
        }
        if (best) setActive(best);
      },
      { rootMargin: '-30% 0px -55% 0px', threshold: [0, 0.01, 0.25, 0.5, 1] },
    );
    sections.forEach((s) => io.observe(s));
    observers.push(io);
  }
  return () => observers.forEach((o) => o.disconnect());
}
