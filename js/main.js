/* espoir — Shine your way. Be yourself.
   Quiet, Plus X-style interactions: opacity reveals, in-view video playback,
   a 1.5s image rotation in Brand Strategy, and a Top button. No libraries. */
(() => {
  'use strict';

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  /* Reveal: fade in once when 15% visible */
  const revealIO = new IntersectionObserver((entries, obs) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('in'); obs.unobserve(e.target); }
    });
  }, { threshold: 0.15 });
  $$('.fade').forEach((el) => revealIO.observe(el));

  /* Videos: play while on screen, pause when off */
  const videoIO = new IntersectionObserver((entries) => {
    entries.forEach(({ target, isIntersecting }) => {
      if (isIntersecting) target.play().catch(() => {});
      else target.pause();
    });
  }, { threshold: 0.05 });
  $$('video[data-inview]').forEach((v) => videoIO.observe(v));

  /* Hero: plays once and rests on the logo */
  const hero = $('.hero__video');
  hero.play().catch(() => {});

  /* Closing: plays the logo motion again each time it comes into view */
  const closing = $('.closing__video');
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting) { closing.preload = 'auto'; closing.currentTime = 0; closing.play().catch(() => {}); }
  }, { threshold: 0.5 }).observe(closing);

  /* Brand Strategy: every 1.5s the next image grows in place, the others shrink */
  const reel = $$('.strategy__reel li');
  let index = 0, timer = null;
  const next = () => {
    reel[index].classList.remove('is-active');
    index = (index + 1) % reel.length;
    reel[index].classList.add('is-active');
  };
  new IntersectionObserver(([e]) => {
    clearInterval(timer);
    if (e.isIntersecting) timer = setInterval(next, 1500);
  }, { threshold: 0.2 }).observe($('.strategy__reel'));

  /* Color palette: click to copy the HEX code */
  const toast = $('.palette__toast');
  let toastTimer;
  $$('.swatch').forEach((sw) => sw.addEventListener('click', async () => {
    const hex = sw.dataset.copy;
    try { await navigator.clipboard.writeText(hex); toast.textContent = `${hex} copied`; }
    catch { toast.textContent = hex; }
    toast.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-on'), 1600);
  }));

  /* Top button: appears after the hero, matches the background under it */
  const totop = $('.totop');
  const lightBlocks = $$('.hero, .strategy, .closing, .ft');
  const onScroll = () => {
    totop.classList.toggle('is-visible', window.scrollY > window.innerHeight * 0.8);
    const y = totop.getBoundingClientRect().top + totop.offsetHeight / 2;
    totop.classList.toggle('is-light', lightBlocks.some((b) => {
      const r = b.getBoundingClientRect();
      return r.top <= y && r.bottom >= y;
    }));
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  // the footer has its own "Back to top", so the circle steps aside there
  new IntersectionObserver(([e]) => totop.classList.toggle('is-off', e.isIntersecting)).observe($('.ft__meta'));
  onScroll();
  const toTop = () => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  };
  totop.addEventListener('click', toTop);
  $('.ft__top').addEventListener('click', toTop);
})();
