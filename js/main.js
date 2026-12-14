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
  // play while on screen; if a play request is dropped (video not ready yet), retry once it can play
  const tryPlay = (v) => { if (v.dataset.visible === '1' && v.paused) v.play().catch(() => {}); };
  const videoIO = new IntersectionObserver((entries) => {
    entries.forEach(({ target, isIntersecting }) => {
      target.dataset.visible = isIntersecting ? '1' : '0';
      if (isIntersecting) tryPlay(target);
      else target.pause();
    });
  }, { threshold: 0.05 });
  $$('video[data-inview]').forEach((v) => {
    v.muted = true;
    ['loadedmetadata', 'canplay', 'canplaythrough'].forEach((ev) => v.addEventListener(ev, () => tryPlay(v)));
    videoIO.observe(v);
  });

  /* Hero: plays once and rests on the logo */
  const hero = $('.hero__video');
  hero.play().catch(() => {});

  /* Closing: plays the logo motion again each time it comes into view */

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

  /* Background cards: hover fades the overlay in place; on touch screens a tap toggles it */
  const canHover = window.matchMedia('(hover: hover)').matches;
  $$('.bg-card').forEach((card) => card.addEventListener('click', () => {
    if (canHover) return;
    const on = card.classList.toggle('is-on');
    card.setAttribute('aria-pressed', String(on));
  }));

  /* Competitor cards: once revealed (hover or tap) they stay revealed */
  $$('.comp-card').forEach((card) => {
    const reveal = () => { card.classList.add('is-on'); card.setAttribute('aria-pressed', 'true'); };
    card.addEventListener('mouseenter', reveal);
    card.addEventListener('click', reveal);
    card.addEventListener('focus', reveal);
  });

  /* Brand Status: Strength rises, then Weakness, then Opportunity is typed (under 3s) */
  const status = $('.status');
  const typeTargets = $$('.status__item--o [data-type]');
  const reducedStatus = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reducedStatus) typeTargets.forEach((el) => { el.firstElementChild.textContent = ''; });
  const typeInto = (el, speed) => new Promise((done) => {
    const span = el.firstElementChild;
    const text = el.dataset.type;
    let i = 0;
    span.classList.add('is-typing');
    const tick = () => {
      span.textContent = text.slice(0, ++i);
      if (i < text.length) setTimeout(tick, speed);
      else { span.classList.remove('is-typing'); done(); }
    };
    tick();
  });
  new IntersectionObserver(([e], obs) => {
    if (!e.isIntersecting) return;
    obs.disconnect();
    status.classList.add('is-in');
    if (reducedStatus) return;
    // Weakness finishes rising at ~2.1s; typing then takes ~2.8s in total
    setTimeout(async () => {
      await typeInto(typeTargets[0], 55);
      await typeInto(typeTargets[1], 38);
    }, 2100);
  }, { threshold: 0.35 }).observe(status);

  /* Ending lettering is written once when it comes into view */
  const writes = $$('.write');
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) document.documentElement.classList.add('write-ready');
  new IntersectionObserver(([e], obs) => {
    if (!e.isIntersecting) return;
    writes.forEach((w) => w.classList.add('is-written'));
    obs.disconnect();
  }, { threshold: 0.4 }).observe($('.st-end'));

  /* Instagram Story: the active progress bar follows the video */
  $$('video[data-story]').forEach((v) => {
    const bar = v.closest('.story').querySelector('.story__bar--now');
    let raf = 0;
    const tick = () => {
      if (v.duration) bar.style.setProperty('--prog', (v.currentTime / v.duration).toFixed(4));
      raf = requestAnimationFrame(tick);
    };
    v.addEventListener('play', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); });
    v.addEventListener('pause', () => cancelAnimationFrame(raf));
  });

  /* Quick, fixed-length scroll (about 0.9s however far) */
  const glideTo = (y) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { window.scrollTo(0, y); return; }
    const from = window.scrollY, dist = y - from, dur = 900, t0 = performance.now();
    const ease = (k) => (k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
    const step = (now) => {
      const k = Math.min(1, (now - t0) / dur);
      window.scrollTo(0, from + dist * ease(k));
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  /* Tab bar: hover tints (CSS); a click keeps that tab tinted and scrolls to its section */
  const tabs = $$('.tabbar a');
  tabs.forEach((t) => t.addEventListener('click', (e) => {
    e.preventDefault();
    tabs.forEach((o) => o.classList.toggle('is-active', o === t));
    const target = $(t.getAttribute('href'));
    const offset = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
    glideTo(target.getBoundingClientRect().top + window.scrollY - offset);
  }));

  /* Top button: appears after the hero, matches the background under it */
  const totop = $('.totop');
  const lightBlocks = $$('.hero, .strategy, .status');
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
  onScroll();
  const toTop = () => glideTo(0);
  totop.addEventListener('click', toTop);
})();
