(() => {
  'use strict';

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  const META = {
    'index.html': { num: '00', cn: '工作室', en: 'STUDIO' },
    'about.html': { num: '01', cn: '关于我', en: 'ABOUT' },
    'experience.html': { num: '02', cn: '个人经历', en: 'EXPERIENCE' },
    'work.html': { num: '03', cn: '代表作品', en: 'WORK' },
    'library.html': { num: '04', cn: '作品库', en: 'LIBRARY' },
    'contact.html': { num: '05', cn: '联系', en: 'CONTACT' }
  };
  const currentFile = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  const pageId = document.body.dataset.page || 'home';

  const overlay = $('#pageTransition');
  const paperEn = $('#ptEn');
  const paperCn = $('#ptCn');
  const paperNum = $('#ptNum');
  const mobileMenu = $('#mobileMenu');
  const menuBtn = $('#menuBtn');
  const nav = $('#siteNav');
  const scrollBar = $('#scrollBar');

  let transitioning = false;
  let arriving = document.documentElement.classList.contains('is-arriving');
  let revealStarted = false;

  /* ------------------------------------------------------------
     Page transition (paper / printer)
     ------------------------------------------------------------ */
  function setPaper(meta) {
    if (!meta) return;
    if (paperEn) paperEn.textContent = meta.en;
    if (paperCn) paperCn.textContent = meta.cn;
    if (paperNum) paperNum.textContent = meta.num + ' / 05';
  }

  function go(href) {
    if (transitioning) return;
    let target;
    try {
      target = new URL(href, location.href);
    } catch (err) {
      location.href = href;
      return;
    }

    const samePage = target.pathname === location.pathname;
    if (samePage) {
      if (target.hash) {
        const el = document.querySelector(target.hash);
        if (el) scrollToEl(el);
      } else {
        window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
      }
      return;
    }

    const meta = META[(target.pathname.split('/').pop() || 'index.html').toLowerCase()] || META['index.html'];
    closeMenu();
    document.body.classList.remove('nav-open');

    if (!overlay || reduce) {
      location.href = target.href;
      return;
    }

    transitioning = true;
    setPaper(meta);
    overlay.classList.remove('is-lifting');
    overlay.classList.add('is-printing');
    document.body.classList.add('space-lock');

    window.setTimeout(() => {
      try { sessionStorage.setItem('spaceTransition', '1'); } catch (err) { /* file:// */ }
      target.searchParams.set('space', '1');
      location.href = target.href;
    }, 1080);
  }

  window.SiteTransition = { go };

  /* ------------------------------------------------------------
     Arrival animation (paper lifts)
     ------------------------------------------------------------ */
  function cleanSpaceQuery() {
    try {
      const u = new URL(location.href);
      if (!u.searchParams.has('space')) return;
      u.searchParams.delete('space');
      history.replaceState(null, '', u.pathname + u.search + u.hash);
    } catch (err) { /* file:// */ }
  }

  function beginArrival() {
    const preloader = $('#preloader');
    if (preloader) {
      preloader.classList.add('is-done');
      preloader.style.display = 'none';
      preloader.setAttribute('aria-hidden', 'true');
    }
    document.body.classList.remove('is-loading');

    // Block wheel / touch while the printed page is lifting, but leave
    // programmatic scrolling available for deep links such as #cat-film.
    const block = (e) => e.preventDefault();
    window.addEventListener('wheel', block, { passive: false });
    window.addEventListener('touchmove', block, { passive: false });

    window.setTimeout(() => {
      if (overlay) overlay.classList.add('is-lifting');
    }, 380);

    window.setTimeout(() => {
      document.documentElement.classList.remove('is-arriving');
      if (overlay) overlay.classList.remove('is-lifting', 'is-printing');
      window.removeEventListener('wheel', block);
      window.removeEventListener('touchmove', block);
      arriving = false;
      try { sessionStorage.removeItem('spaceTransition'); } catch (err) { /* file:// */ }
      cleanSpaceQuery();
      startReveals();
    }, 1420);
  }

  /* ------------------------------------------------------------
     Mobile menu
     ------------------------------------------------------------ */
  function setMenu(open) {
    if (!mobileMenu || !menuBtn) return;
    mobileMenu.classList.toggle('is-open', open);
    document.body.classList.toggle('menu-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? '关闭菜单' : '打开菜单');
    mobileMenu.setAttribute('aria-hidden', String(!open));
  }
  function closeMenu() {
    if (mobileMenu && mobileMenu.classList.contains('is-open')) setMenu(false);
  }
  if (menuBtn) {
    menuBtn.addEventListener('click', () => setMenu(!mobileMenu.classList.contains('is-open')));
  }

  /* ------------------------------------------------------------
     Navigation / active state / links
     ------------------------------------------------------------ */
  function markCurrentNav() {
    $$('.nav-menu a[data-page], .mobile-menu a[data-page]').forEach((a) => {
      if (a.dataset.page === pageId) {
        a.classList.add('is-current');
        a.setAttribute('aria-current', 'page');
      }
    });
  }

  function onDocumentClick(e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const link = e.target.closest('a[href]');
    if (!link) return;
    if (link.target === '_blank' || link.hasAttribute('download')) return;

    const raw = link.getAttribute('href');
    if (!raw) return;

    if (raw.startsWith('#')) {
      const target = document.querySelector(raw);
      if (!target) return;
      e.preventDefault();
      closeMenu();
      scrollToEl(target);
      return;
    }

    let url;
    try { url = new URL(link.href, location.href); } catch (err) { return; }
    if (!/^https?:$/.test(url.protocol) && url.protocol !== 'file:') return;
    if (!/\.html?$/i.test(url.pathname)) return;

    e.preventDefault();
    closeMenu();
    go(url.href);
  }

  function scrollToEl(el) {
    const top = el.getBoundingClientRect().top + window.scrollY - 84;
    window.scrollTo({ top: Math.max(0, top), behavior: reduce ? 'auto' : 'smooth' });
  }

  /* ------------------------------------------------------------
     Reveal on scroll
     ------------------------------------------------------------ */
  function startReveals() {
    if (revealStarted) return;
    revealStarted = true;
    const els = $$('.reveal');
    if (!els.length) return;
    els.forEach((el) => {
      if (el.dataset.delay) el.style.setProperty('--d', el.dataset.delay);
    });
    if (!('IntersectionObserver' in window) || reduce) {
      els.forEach((el) => el.classList.add('in'));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -7% 0px', threshold: 0.06 });
    els.forEach((el) => io.observe(el));
  }

  /* ------------------------------------------------------------
     Scroll: progress + nav
     ------------------------------------------------------------ */
  let ticking = false;
  function updateScroll() {
    const y = window.scrollY || window.pageYOffset;
    if (nav) nav.classList.toggle('is-scrolled', y > 28);
    if (scrollBar) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      scrollBar.style.transform = `scaleX(${max > 0 ? clamp(y / max, 0, 1) : 0})`;
    }
    ticking = false;
  }
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(updateScroll);
  }

  /* ------------------------------------------------------------
     Cursor
     ------------------------------------------------------------ */
  function initCursor() {
    if (!finePointer || reduce) return;
    const dot = $('.cursor-dot');
    const ring = $('.cursor-ring');
    if (!dot || !ring) return;
    let tx = window.innerWidth / 2;
    let ty = window.innerHeight / 2;
    let rx = tx;
    let ry = ty;
    let started = false;

    window.addEventListener('pointermove', (e) => {
      tx = e.clientX;
      ty = e.clientY;
      if (!started) {
        started = true;
        rx = tx; ry = ty;
        ring.style.transform = `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%)`;
      }
      dot.style.transform = `translate3d(${tx}px, ${ty}px, 0) translate(-50%, -50%)`;
      document.body.classList.add('has-cursor', 'cursor-live');
      const interactive = e.target.closest('a, button, .screen-hit, .scene-hotspot, .badge, .work-row, .lib-card, .skill-card, .work-frame');
      ring.classList.toggle('is-hover', !!interactive);
    }, { passive: true });

    function loop() {
      rx += (tx - rx) * 0.18;
      ry += (ty - ry) * 0.18;
      ring.style.transform = `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%)`;
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);

    document.addEventListener('pointerdown', () => ring.classList.add('is-down'));
    document.addEventListener('pointerup', () => ring.classList.remove('is-down'));
  }

  /* ------------------------------------------------------------
     Tilt / magnetic / parallax
     ------------------------------------------------------------ */
  function initTilt() {
    if (!finePointer || reduce) return;
    $$('.skill-card, .lib-card, .work-frame').forEach((el) => {
      if (el.dataset.tiltReady) return;
      el.dataset.tiltReady = '1';
      el.classList.add('tilt-on');
      el.addEventListener('pointerenter', () => { el.style.transitionDelay = '0s'; });
      el.addEventListener('pointermove', (e) => {
        el.style.transitionDelay = '0s';
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        el.classList.add('is-tilting');
        el.style.transform =
          `perspective(1100px) rotateX(${(-py * 5).toFixed(2)}deg) rotateY(${(px * 6).toFixed(2)}deg) translateZ(0)`;
      });
      el.addEventListener('pointerleave', () => {
        el.classList.remove('is-tilting');
        el.style.transform = '';
      });
    });
  }

  function initMagnetic() {
    if (!finePointer || reduce) return;
    $$('[data-magnetic]').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const x = clamp(e.clientX - (r.left + r.width / 2), -r.width / 2, r.width / 2);
        const y = clamp(e.clientY - (r.top + r.height / 2), -r.height / 2, r.height / 2);
        el.style.transform = `translate3d(${(x * 0.12).toFixed(2)}px, ${(y * 0.12).toFixed(2)}px, 0)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }

  function initParallax() {
    if (reduce) return;
    const els = $$('[data-parallax]');
    if (!els.length) return;
    let raf = 0;
    function update() {
      const vh = window.innerHeight;
      els.forEach((el) => {
        const speed = parseFloat(el.dataset.parallax || '0.08');
        const r = el.getBoundingClientRect();
        const offset = (r.top + r.height / 2 - vh / 2) * speed;
        el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
      });
      raf = 0;
    }
    window.addEventListener('scroll', () => {
      if (!raf) raf = requestAnimationFrame(update);
    }, { passive: true });
    update();
  }

  /* ------------------------------------------------------------
     Hash + boot
     ------------------------------------------------------------ */
  function handleInitialHash() {
    if (!location.hash) return;
    const target = document.querySelector(location.hash);
    if (!target) return;
    window.setTimeout(() => {
      const top = target.getBoundingClientRect().top + window.scrollY - 96;
      window.scrollTo(0, Math.max(0, top));
    }, 120);
  }

  function boot() {
    markCurrentNav();
    document.addEventListener('click', onDocumentClick);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', () => {
      if (window.innerWidth > 980) closeMenu();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeMenu();
    });
    initCursor();
    initTilt();
    initMagnetic();
    initParallax();
    updateScroll();
    handleInitialHash();

    if (arriving) {
      beginArrival();
      window.setTimeout(startReveals, 760);
    } else {
      startReveals();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
