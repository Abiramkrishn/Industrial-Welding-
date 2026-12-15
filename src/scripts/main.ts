import { initReveal, initCounters, initTimeline } from './motion';
import { initHeader, initMobileMenu } from './nav';
import { initSliders } from './slider';
import { initForms } from './form';
import { initScrollSpy } from './scrollspy';
import { initHeroFx } from './hero-fx';

type Cleanup = () => void;
let cleanups: Cleanup[] = [];

function setup() {
  cleanups.forEach((fn) => fn());
  cleanups = [
    initHeader(),
    initMobileMenu(),
    initReveal(),
    initCounters(),
    initTimeline(),
    initSliders(),
    initForms(),
    initScrollSpy(),
    initHeroFx(),
  ];
}

document.addEventListener('astro:page-load', setup);
document.addEventListener('astro:before-swap', () => {
  cleanups.forEach((fn) => fn());
  cleanups = [];
  document.documentElement.classList.remove('menu-locked');
});
