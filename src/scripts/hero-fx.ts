/**
 * Home hero effects.
 *
 * 1. Background footage: the poster photo is the LCP image; the clip is fetched only after the
 *    page has loaded and the browser is idle, and never with reduced motion, data saver or a
 *    2G connection. It fades in over the matching poster frame.
 * 2. Sparks across the whole hero card: moving the pointer throws grinder sparks from the cursor
 *    (gravity, drag, a bounce off the floor, white-hot to red as they cool); a click or tap throws
 *    a burst. The layer sits beneath the text, buttons and stats card, so copy stays readable.
 * 3. Embers: a few glowing embers drift up from the forge glow behind the text.
 *
 * Footage and embers pause off screen, in a hidden tab, and with the pause button (WCAG 2.2.2).
 * Nothing runs with reduced motion.
 */
type Spark = { x: number; y: number; vx: number; vy: number; life: number; max: number; w: number };
type Ember = { x: number; y: number; vx: number; vy: number; life: number; max: number; r: number; ph: number };

type Part = { sync: () => void; destroy: () => void };

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function initHeroFx(): () => void {
  const hero = document.querySelector<HTMLElement>('[data-hero]');
  const media = hero?.querySelector<HTMLElement>('[data-hero-media]');
  if (!hero || !media || reducedMotion()) return () => {};

  const toggle = hero.querySelector<HTMLButtonElement>('[data-hero-video-toggle]');
  let userPaused = false;
  let onScreen = true;
  const active = () => !userPaused && onScreen && !document.hidden;

  const parts: Part[] = [setupVideo(media, active), setupSparks(hero, active)];
  const notify = () => {
    parts.forEach((p) => p.sync());
    if (toggle) {
      toggle.setAttribute('aria-pressed', String(userPaused));
      toggle.setAttribute('aria-label', userPaused ? 'Play background motion' : 'Pause background motion');
    }
  };

  const onToggle = () => {
    userPaused = !userPaused;
    notify();
  };
  const io = new IntersectionObserver(
    ([entry]) => {
      onScreen = entry.isIntersecting;
      notify();
    },
    { threshold: 0.1 },
  );
  io.observe(hero);
  document.addEventListener('visibilitychange', notify);
  if (toggle) {
    toggle.hidden = false;
    toggle.addEventListener('click', onToggle);
  }
  notify();

  return () => {
    io.disconnect();
    document.removeEventListener('visibilitychange', notify);
    toggle?.removeEventListener('click', onToggle);
    parts.forEach((p) => p.destroy());
  };
}

/* ------------------------------------------------------------------ video */

function setupVideo(media: HTMLElement, active: () => boolean): Part {
  const video = media.querySelector<HTMLVideoElement>('video');
  const none = { sync() {}, destroy() {} };
  if (!video) return none;

  const conn = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  if (conn?.saveData || /(^|-)2g$/.test(conn?.effectiveType ?? '')) return none;

  let started = false;
  let idleId = 0;
  let timerId = 0;

  const sync = () => {
    if (!started) return;
    if (active()) video.play().catch(() => {});
    else video.pause();
  };
  const onPlaying = () => media.classList.add('is-video');

  const start = () => {
    if (started) return;
    started = true;
    video.src = (window.innerWidth < 900 ? video.dataset.srcSm : video.dataset.srcLg) ?? '';
    video.addEventListener('playing', onPlaying);
    sync();
  };

  // Wait for the load event, then an idle moment, so the clip never competes with the page.
  const schedule = () => {
    const ric = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number })
      .requestIdleCallback;
    if (ric) idleId = ric(start, { timeout: 2500 });
    else timerId = window.setTimeout(start, 1200);
  };
  if (document.readyState === 'complete') schedule();
  else window.addEventListener('load', schedule, { once: true });

  return {
    sync,
    destroy() {
      window.removeEventListener('load', schedule);
      const cic = (window as Window & { cancelIdleCallback?: (id: number) => void }).cancelIdleCallback;
      if (idleId && cic) cic(idleId);
      clearTimeout(timerId);
      video.removeEventListener('playing', onPlaying);
      video.pause();
    },
  };
}

/* ---------------------------------------------------------- sparks + embers */

const MAX_SPARKS = 700;

function setupSparks(hero: HTMLElement, active: () => boolean): Part {
  const canvas = hero.querySelector<HTMLCanvasElement>('.hero-home__sparks');
  const content = hero.querySelector<HTMLElement>('.hero-home__content');
  const ctx = canvas?.getContext('2d');
  if (!canvas || !ctx) return { sync() {}, destroy() {} };

  const sparks: Spark[] = [];
  const embers: Ember[] = [];
  let w = 0;
  let h = 0;
  let dpr = 1;
  let raf = 0;
  let last = 0;
  let lastX = NaN;
  let lastY = NaN;
  let emberClock = 0;
  // Where embers rise from: the bottom of the text column (the forge glow), in canvas space.
  let zone = { x0: 0, x1: 0, y: 0 };
  let maxEmbers = 40;

  const resize = () => {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    w = r.width;
    h = r.height;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    const c = content?.getBoundingClientRect();
    zone = c
      ? { x0: c.left - r.left, x1: c.right - r.left, y: c.bottom - r.top }
      : { x0: 0, x1: w * 0.55, y: h };
    maxEmbers = w < 700 ? 26 : 55;
  };
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);

  const rand = (a: number, b: number) => a + Math.random() * (b - a);

  const emit = (x: number, y: number, angle: number, spread: number, speedMin: number, speedMax: number) => {
    if (sparks.length >= MAX_SPARKS) sparks.shift();
    const a = angle + rand(-spread, spread);
    const sp = rand(speedMin, speedMax);
    sparks.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0, max: rand(32, 78), w: rand(0.6, 1.5) });
  };

  const spawnEmber = () => {
    embers.push({
      x: rand(zone.x0, zone.x1),
      y: zone.y - rand(0, 40),
      vx: rand(-0.25, 0.25),
      vy: rand(-0.35, -1.1),
      life: 0,
      max: rand(220, 420),
      r: rand(1, 2.4),
      ph: rand(0, Math.PI * 2),
    });
  };

  const local = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top] as const;
  };

  const kick = () => {
    if (!raf) {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  };

  const onMove = (e: PointerEvent) => {
    if (e.pointerType === 'touch') return;
    const [x, y] = local(e);
    if (Number.isNaN(lastX)) {
      lastX = x;
      lastY = y;
      return;
    }
    const dx = x - lastX;
    const dy = y - lastY;
    const dist = Math.hypot(dx, dy);
    lastX = x;
    lastY = y;
    if (dist < 1.5) return;
    // Sparks trail behind the movement, lifted slightly, like a disc dragged across steel.
    const back = Math.atan2(-dy, -dx);
    const angle = back + (-Math.PI / 2 - back) * 0.25;
    const n = Math.min(14, Math.round(dist / 5) + 1);
    for (let i = 0; i < n; i++) {
      const t = Math.random();
      emit(x - dx * t, y - dy * t, angle, 0.75, 2.5, 9);
    }
    kick();
  };
  const onLeave = () => {
    lastX = NaN;
    lastY = NaN;
  };
  const onDown = (e: PointerEvent) => {
    if ((e.target as HTMLElement).closest('button, a, input, .hero-stats')) return;
    const [x, y] = local(e);
    for (let i = 0; i < 70; i++) emit(x, y, -Math.PI / 2, Math.PI * 0.62, 3, 13);
    kick();
  };

  function frame(now: number) {
    const dt = Math.min(2.5, (now - last) / 16.667);
    last = now;
    const c = ctx!;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, w, h);
    c.globalCompositeOperation = 'lighter';
    c.lineCap = 'round';

    // Embers: spawn while active, then let the live ones finish their drift.
    const ambient = active();
    if (ambient) {
      emberClock += dt;
      while (emberClock > 6 && embers.length < maxEmbers) {
        emberClock -= 6;
        spawnEmber();
      }
      if (emberClock > 6) emberClock = 0;
    }
    for (let i = embers.length - 1; i >= 0; i--) {
      const e = embers[i];
      e.life += dt;
      if (e.life >= e.max || e.y < -10) {
        embers.splice(i, 1);
        continue;
      }
      e.vy -= 0.004 * dt;
      e.x += (e.vx + Math.sin(e.life * 0.045 + e.ph) * 0.35) * dt;
      e.y += e.vy * dt;
      const t = e.life / e.max;
      const fade = Math.min(1, e.life / 24) * (t > 0.55 ? 1 - (t - 0.55) / 0.45 : 1);
      const flicker = 0.65 + 0.35 * Math.sin(e.life * 0.28 + e.ph);
      const a = fade * flicker;
      const g = 96 + 70 * (1 - t);
      c.fillStyle = `rgba(255,${g | 0},60,${(a * 0.2).toFixed(3)})`;
      c.beginPath();
      c.arc(e.x, e.y, e.r * 4, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = `rgba(255,${Math.min(255, g + 60) | 0},120,${a.toFixed(3)})`;
      c.beginPath();
      c.arc(e.x, e.y, e.r, 0, Math.PI * 2);
      c.fill();
    }

    const drag = Math.pow(0.986, dt);
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.life += dt;
      if (s.life >= s.max || s.x < -40 || s.x > w + 40) {
        sparks.splice(i, 1);
        continue;
      }
      s.vy += 0.3 * dt;
      s.vx *= drag;
      s.vy *= drag;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      if (s.y > h - 2) {
        s.y = h - 2;
        s.vy *= -0.32;
        s.vx *= 0.72;
      }

      const t = s.life / s.max;
      // Cooling: white-hot → yellow → orange → deep red
      const g = t < 0.25 ? 240 - t * 200 : Math.max(40, 190 - (t - 0.25) * 230);
      const b = t < 0.15 ? 200 - t * 900 : Math.max(0, 70 - t * 120);
      const alpha = 1 - t * t;
      const x0 = s.x - s.vx * 3;
      const y0 = s.y - s.vy * 3;

      c.strokeStyle = `rgba(255,${g | 0},${b | 0},${(alpha * 0.16).toFixed(3)})`;
      c.lineWidth = s.w * 3.6;
      c.beginPath();
      c.moveTo(x0, y0);
      c.lineTo(s.x, s.y);
      c.stroke();

      c.strokeStyle = `rgba(255,${Math.min(255, g + 40) | 0},${Math.min(255, b + 60) | 0},${alpha.toFixed(3)})`;
      c.lineWidth = s.w * (1 - t * 0.5);
      c.beginPath();
      c.moveTo(x0, y0);
      c.lineTo(s.x, s.y);
      c.stroke();
    }

    if (sparks.length || embers.length || ambient) raf = requestAnimationFrame(frame);
    else {
      raf = 0;
      c.clearRect(0, 0, w, h);
    }
  }

  hero.addEventListener('pointermove', onMove);
  hero.addEventListener('pointerleave', onLeave);
  hero.addEventListener('pointerdown', onDown);

  return {
    sync() {
      if (active()) kick();
    },
    destroy() {
      cancelAnimationFrame(raf);
      raf = 0;
      ro.disconnect();
      hero.removeEventListener('pointermove', onMove);
      hero.removeEventListener('pointerleave', onLeave);
      hero.removeEventListener('pointerdown', onDown);
    },
  };
}
