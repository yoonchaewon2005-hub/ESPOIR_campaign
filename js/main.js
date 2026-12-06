/* espoir — Shine your way. Be yourself.
   Interactions: works without GSAP (basic), enhanced when GSAP + ScrollTrigger load. */
(() => {
  'use strict';

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = () => window.matchMedia('(max-width: 760px)').matches;

  const header = $('.hd');
  const nowNum = $('.hd__num');
  const nowName = $('.hd__name');
  const sections = $$('[data-section]');

  /* ───────── Index menu ───────── */
  const menuBtn = $('.hd__menu');
  const idx = $('#index');
  idx.removeAttribute('hidden');
  idx.setAttribute('aria-hidden', 'true');
  idx.inert = true;
  let headerThemeBeforeMenu = null;

  const setMenu = (open) => {
    idx.classList.toggle('is-open', open);
    idx.setAttribute('aria-hidden', String(!open));
    idx.inert = !open;
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.textContent = open ? 'Close' : 'Index';
    if (open) {
      headerThemeBeforeMenu = header.dataset.theme;
      header.dataset.theme = 'dark';
      header.classList.remove('is-hidden');
      lenis && lenis.stop();
      if (window.gsap && !reduce) {
        gsap.fromTo($$('.idx__list a'), { yPercent: 110 }, { yPercent: 0, duration: .9, ease: 'expo.out', stagger: .045, delay: .15 });
      }
    } else {
      if (headerThemeBeforeMenu) header.dataset.theme = headerThemeBeforeMenu;
      lenis && lenis.start();
    }
  };
  menuBtn.addEventListener('click', () => setMenu(!idx.classList.contains('is-open')));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && idx.classList.contains('is-open')) setMenu(false); });

  /* ───────── Anchor scrolling ───────── */
  let lenis = null;
  const scrollToTarget = (target) => {
    if (lenis) lenis.scrollTo(target, { duration: 1.6, easing: (t) => 1 - Math.pow(1 - t, 4) });
    else (typeof target === 'number' ? window.scrollTo({ top: target, behavior: reduce ? 'auto' : 'smooth' }) : target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }));
  };
  $$('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      const target = id === '#top' ? 0 : $(id);
      if (target === null) return;
      e.preventDefault();
      if (idx.classList.contains('is-open')) {
        setMenu(false);
        setTimeout(() => scrollToTarget(target), 350);
      } else scrollToTarget(target);
    });
  });

  /* ───────── Header: current section + theme ───────── */
  let currentSection = null;
  const setCurrent = (sec) => {
    if (!sec || sec === currentSection) return;
    currentSection = sec;
    if (!idx.classList.contains('is-open')) header.dataset.theme = sec.dataset.theme || 'dark';
    totop.dataset.theme = sec.dataset.theme || 'dark';
    const num = sec.dataset.num, name = sec.dataset.section;
    if (window.gsap && !reduce) {
      gsap.to([nowNum, nowName], {
        yPercent: -110, duration: .25, ease: 'power2.in', onComplete: () => {
          nowNum.textContent = num; nowName.textContent = name;
          gsap.fromTo([nowNum, nowName], { yPercent: 110 }, { yPercent: 0, duration: .45, ease: 'expo.out' });
        }
      });
    } else { nowNum.textContent = num; nowName.textContent = name; }
  };
  const probe = () => {
    const y = 40; // header line
    for (const s of sections) {
      const r = s.getBoundingClientRect();
      if (r.top <= y && r.bottom > y) { setCurrent(s); break; }
    }
  };

  /* ───────── Top button ───────── */
  const totop = $('.totop');
  totop.addEventListener('click', () => scrollToTarget(0));

  // hide header on scroll down, show on scroll up
  let lastY = window.scrollY;
  const progress = $('.hd__progress');
  const onScroll = () => {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    if (!idx.classList.contains('is-open')) header.classList.toggle('is-hidden', y > lastY && y > window.innerHeight * .6);
    lastY = y;
    totop.classList.toggle('is-visible', y > window.innerHeight * .8 && !idx.classList.contains('is-open'));
    probe();
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  probe();

  /* ───────── Videos: play only in view ───────── */
  const autoVideos = $$('video[data-autoplay]');
  const vio = new IntersectionObserver((entries) => {
    entries.forEach(({ target, isIntersecting }) => {
      if (isIntersecting) { target.play().catch(() => {}); }
      else target.pause();
    });
  }, { threshold: .15 });
  autoVideos.forEach((v) => vio.observe(v));

  // hero: plays once and rests on the logo frame
  const heroVideo = $('.hero__video');
  $('.hero__replay').addEventListener('click', () => { heroVideo.currentTime = 0; heroVideo.play().catch(() => {}); });
  heroVideo.play().catch(() => {});

  // closing: replays the logo motion each time it comes into view
  const closingVideo = $('.closing__video');
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting) { closingVideo.preload = 'auto'; closingVideo.currentTime = 0; closingVideo.play().catch(() => {}); }
  }, { threshold: .5 }).observe(closingVideo);

  /* ───────── Palette: click to copy ───────── */
  const toast = $('.palette__toast');
  let toastTimer;
  $$('.swatch').forEach((b) => b.addEventListener('click', async () => {
    const hex = b.dataset.copy;
    try { await navigator.clipboard.writeText(hex); toast.textContent = `${hex} copied`; }
    catch { toast.textContent = hex; }
    toast.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-on'), 1600);
  }));

  /* ───────── Enhanced motion (GSAP) ───────── */
  const start = () => {
    if (!window.gsap || !window.ScrollTrigger || reduce) return;
    gsap.registerPlugin(ScrollTrigger);
    document.documentElement.classList.add('has-motion');

    // smooth scroll
    if (window.Lenis && !isMobile()) {
      lenis = new Lenis({ lerp: .1, wheelMultiplier: 1 });
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((t) => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    }

    const mm = gsap.matchMedia();

    /* split helpers */
    const splitChars = (el) => {
      const words = el.textContent.trim().split(/\s+/);
      el.setAttribute('aria-label', el.textContent.trim());
      el.innerHTML = words.map((w) =>
        `<span class="split-w" aria-hidden="true"><span class="split-mask">${[...w].map((c) => `<span class="split-c">${c}</span>`).join('')}</span></span>`
      ).join(' ');
      return $$('.split-c', el);
    };
    const splitWords = (el) => {
      const words = el.textContent.trim().split(/\s+/);
      el.innerHTML = words.map((w) => `<span class="fw">${w}</span>`).join(' ');
      return $$('.fw', el);
    };

    /* Hero — the poster frame closes into a window as you leave */
    const hero = $('.hero');
    gsap.timeline({ scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } })
      .fromTo('.hero__stage', { clipPath: 'inset(0% 0% 0% 0%)' }, { clipPath: 'inset(8% 6% 14% 6%)', ease: 'none' }, 0)
      .to('.hero__video', { scale: 1.08, ease: 'none' }, 0)
      .to(['.hero__meta', '.hero__cue'], { opacity: 0, y: -30, ease: 'none' }, 0);
    gsap.from('.hero__meta > *', { opacity: 0, y: 14, duration: 1, ease: 'expo.out', stagger: .08, delay: 1.2 });

    /* About — words fill in as you read */
    const aboutWords = splitWords($('[data-fill]'));
    gsap.fromTo(aboutWords, { opacity: .22 }, {
      opacity: 1, ease: 'none', stagger: .08,
      scrollTrigger: { trigger: '.about__lead', start: 'top 78%', end: 'bottom 45%', scrub: true }
    });
    gsap.from('.about__title', { yPercent: 100, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: '.about', start: 'top 75%' } });

    /* Generic fade-up for paragraphs/blocks */
    $$('[data-reveal]').forEach((el) => {
      gsap.from(el.matches('.block') ? el.children : el, {
        y: 40, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: .12,
        scrollTrigger: { trigger: el, start: 'top 86%' }
      });
    });

    /* Headlines — characters rise through a mask */
    $$('[data-split]').forEach((el) => {
      const chars = splitChars(el);
      gsap.from(chars, {
        yPercent: 115, rotate: 6, duration: 1.1, ease: 'expo.out', stagger: .018,
        scrollTrigger: { trigger: el, start: 'top 88%' }
      });
    });

    /* Staggered lists */
    $$('[data-stagger]').forEach((el) => {
      gsap.from(el.children, {
        y: 30, opacity: 0, duration: 1, ease: 'expo.out', stagger: .1,
        scrollTrigger: { trigger: el, start: 'top 85%' }
      });
    });

    /* Image wipes */
    const wipeFrom = { up: 'inset(100% 0% 0% 0%)', right: 'inset(0% 100% 0% 0%)', left: 'inset(0% 0% 0% 100%)' };
    $$('[data-wipe]').forEach((el) => {
      const inner = el.querySelector('img, video');
      const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 82%' } });
      tl.fromTo(el, { clipPath: wipeFrom[el.dataset.wipe] }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'expo.inOut' })
        .from(inner, { scale: 1.25, duration: 1.8, ease: 'expo.out' }, .2);
    });

    /* Strategy — product image drifts slower than the page */
    mm.add('(min-width: 761px)', () => {
      gsap.to('.strategy__hero img', {
        yPercent: -6, scale: 1.06, ease: 'none',
        scrollTrigger: { trigger: '.strategy', start: 'top bottom', end: 'bottom top', scrub: true }
      });
    });

    /* Concept keywords — slide in from the side */
    gsap.from('.concept__keys li', {
      xPercent: 12, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: .12,
      scrollTrigger: { trigger: '.concept__keys', start: 'top 88%' }
    });

    /* Visual Identity — the main image opens up to full width */
    mm.add('(min-width: 761px)', () => {
      gsap.fromTo('.visual__frame', { clipPath: 'inset(14% 20% 14% 20%)' }, {
        clipPath: 'inset(0% 0% 0% 0%)', ease: 'none',
        scrollTrigger: { trigger: '.visual__main', start: 'top 95%', end: 'center 55%', scrub: true }
      });
      gsap.fromTo('.visual__frame img', { scale: 1.25 }, {
        scale: 1, ease: 'none',
        scrollTrigger: { trigger: '.visual__main', start: 'top 95%', end: 'bottom top', scrub: true }
      });
      // three images move at different speeds
      $$('.visual__row [data-speed]').forEach((el) => {
        const s = parseFloat(el.dataset.speed);
        gsap.fromTo(el, { yPercent: s }, {
          yPercent: -s, ease: 'none',
          scrollTrigger: { trigger: '.visual__row', start: 'top bottom', end: 'bottom top', scrub: true }
        });
      });
    });
    gsap.from('.visual__row .media img', {
      scale: 1.2, opacity: 0, duration: 1.6, ease: 'expo.out', stagger: .15,
      scrollTrigger: { trigger: '.visual__row', start: 'top 85%' }
    });

    /* Design System — colors spread, glyphs sharpen, motifs draw */
    gsap.from('.swatch', {
      scaleX: 0, duration: 1.4, ease: 'expo.inOut', stagger: .14,
      scrollTrigger: { trigger: '.palette', start: 'top 80%' }
    });
    gsap.from('.swatch > *', {
      opacity: 0, y: 16, duration: .9, ease: 'expo.out', stagger: .06, delay: .7,
      scrollTrigger: { trigger: '.palette', start: 'top 80%' }
    });
    $$('.type__glyph').forEach((g, i) => {
      gsap.from(g, {
        yPercent: 40, opacity: 0, skewX: i ? 0 : -12, letterSpacing: '.12em', duration: 1.6, ease: 'expo.out',
        scrollTrigger: { trigger: '.type', start: 'top 80%' }
      });
    });
    gsap.from('.type__scale tr', {
      opacity: 0, x: -30, duration: 1, ease: 'expo.out', stagger: .08,
      scrollTrigger: { trigger: '.type__scale', start: 'top 85%' }
    });
    gsap.fromTo('.motif__shapes path', { strokeDashoffset: 1 }, {
      strokeDashoffset: 0, duration: 2, ease: 'power2.inOut', stagger: .2,
      scrollTrigger: { trigger: '.motif', start: 'top 80%' }
    });
    gsap.from('.mat', {
      clipPath: 'inset(100% 0% 0% 0%)', duration: 1.3, ease: 'expo.inOut', stagger: .1,
      scrollTrigger: { trigger: '.motif__materials', start: 'top 85%' }
    });

    /* Package — the three objects rise in sequence */
    gsap.from('.package__row .media', {
      yPercent: 18, clipPath: 'inset(100% 0% 0% 0%)', duration: 1.5, ease: 'expo.out', stagger: .14,
      scrollTrigger: { trigger: '.package__row', start: 'top 82%' }
    });

    /* Pop-up — pinned; the space opens from a small window to full screen */
    mm.add('(min-width: 761px)', () => {
      const tl = gsap.timeline({
        scrollTrigger: { trigger: '.popup__pin', start: 'top top', end: '+=120%', scrub: true, pin: true, anticipatePin: 1 }
      });
      tl.fromTo('.popup__window', { clipPath: 'inset(24% 32% 24% 32%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'power1.inOut' })
        .fromTo('.popup__window video', { scale: 1.3 }, { scale: 1, ease: 'power1.inOut' }, 0)
        .from('.popup__tags li', { opacity: 0, y: 20, stagger: .05, ease: 'none' }, .6);
    });

    /* Instagram — nine tiles land one by one */
    const order = [4, 0, 8, 2, 6, 1, 7, 3, 5];
    const tiles = $$('.feed span');
    gsap.from(order.map((i) => tiles[i]), {
      opacity: 0, scale: .82, duration: 1.1, ease: 'expo.out', stagger: .08,
      scrollTrigger: { trigger: '.feed', start: 'top 75%' }
    });
    mm.add('(min-width: 761px)', () => {
      gsap.to('.social .label', { y: () => window.innerHeight * .4, ease: 'none', scrollTrigger: { trigger: '.feed', start: 'top 30%', end: 'bottom 70%', scrub: true } });
      gsap.to('.social__grid .caption', { y: () => window.innerHeight * .5, ease: 'none', scrollTrigger: { trigger: '.feed', start: 'top 30%', end: 'bottom 70%', scrub: true } });
    });

    /* Closing — the marquee leans with scroll velocity */
    const marquee = $('.closing__marquee p');
    ScrollTrigger.create({
      trigger: '.closing', start: 'top bottom', end: 'bottom bottom',
      onUpdate: (self) => gsap.to(marquee, { skewX: gsap.utils.clamp(-10, 10, self.getVelocity() / -250), duration: .4, ease: 'power3.out', overwrite: true })
    });

    // refresh after media loads
    window.addEventListener('load', () => ScrollTrigger.refresh());
    document.fonts && document.fonts.ready.then(() => ScrollTrigger.refresh());
  };

  start();
})();
