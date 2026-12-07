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

  /* Brand Strategy (Plus X essenherb):
     the first image grows once, then every 2s the big frame steps one slot
     to the right and the images fade in; seen images line up on the left. */
  const reelBox = $('.strategy__reel');
  const reel = $$('li', reelBox);
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let index = 0, timer = null, started = false;
  const swap = (el) => { el.classList.remove('is-swap'); void el.offsetWidth; el.classList.add('is-swap'); };
  const step = () => {
    const prev = reel[index];
    index = (index + 1) % reel.length;
    const cur = reel[index];
    prev.classList.remove('is-active');
    cur.classList.add('is-active');
    swap(prev); swap(cur);
  };
  if (!reduce) reel[0].classList.remove('is-active');
  new IntersectionObserver(([e]) => {
    clearInterval(timer);
    if (!e.isIntersecting) return;
    if (!started) {
      started = true;
      if (reduce) { timer = setInterval(step, 2000); return; }
      reelBox.classList.add('is-intro');
      requestAnimationFrame(() => requestAnimationFrame(() => reel[0].classList.add('is-active')));
      setTimeout(() => { reelBox.classList.remove('is-intro'); timer = setInterval(step, 2000); }, 1100);
    } else {
      timer = setInterval(step, 2000);
    }
  }, { threshold: 0.3 }).observe(reelBox);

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

  /* Typography: anatomy is drawn left → right, outline lines meet, glyphs are typed */
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const anatomy = $('.type-anatomy');
  const outline = $('.type-outline');
  const glyphs = $('.glyphs');
  $$('span', glyphs).forEach((g, i) => g.style.setProperty('--i', i));
  new IntersectionObserver(([e], obs) => {
    if (e.isIntersecting) { glyphs.classList.add('is-typed'); obs.disconnect(); }
  }, { threshold: 0.3 }).observe(glyphs);

  const clamp = (v) => Math.min(1, Math.max(0, v));
  const typeScroll = () => {
    if (reduceMotion) return;
    const vh = window.innerHeight;
    // anatomy: 0 when its top reaches 85% of the screen, 1 when its centre reaches 45%
    const a = anatomy.getBoundingClientRect();
    const pa = clamp((vh * 0.85 - a.top) / (vh * 0.85 - vh * 0.45 + a.height / 2));
    anatomy.style.setProperty('--draw', (pa * 100).toFixed(2) + '%');
    anatomy.style.setProperty('--pen', pa > 0 && pa < 1 ? 1 : 0);
    // outline: lines start 14% apart and meet when the block is mid-screen
    const o = outline.getBoundingClientRect();
    const po = clamp((vh - o.top) / (vh * 0.5 + o.height / 2));
    outline.style.setProperty('--slide', ((1 - po) * 14).toFixed(2));
  };
  if (!reduceMotion) {
    anatomy.style.setProperty('--draw', '0%');
    window.addEventListener('scroll', typeScroll, { passive: true });
    window.addEventListener('resize', typeScroll);
    typeScroll();
  }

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
