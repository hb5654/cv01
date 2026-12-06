(() => {
  'use strict';

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  const arriving = document.documentElement.classList.contains('is-arriving');
  const preloader = $('#preloader');
  const preFill = $('#preFill');
  const prePct = $('#prePct');

  if (arriving) {
    if (preloader) {
      preloader.classList.add('is-done');
      preloader.style.display = 'none';
    }
    document.body.classList.remove('is-loading');
  } else if (preloader && preFill) {
    document.body.classList.add('is-loading');
    const start = performance.now();
    const duration = reduceMotion ? 260 : 1500;
    const hold = reduceMotion ? 380 : 2100;

    const tick = (now) => {
      const p = clamp((now - start) / duration, 0, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      const pct = Math.round(eased * 100);
      preFill.style.width = pct + '%';
      if (prePct) prePct.textContent = pct + '%';
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);

    window.setTimeout(() => {
      preloader.classList.add('is-done');
      document.body.classList.remove('is-loading');
      window.setTimeout(() => { preloader.style.display = 'none'; }, 1100);
      window.scrollTo(0, 0);
    }, hold);
  } else {
    document.body.classList.remove('is-loading');
  }

  /* ------------------------------------------------------------
     Studio scene
     ------------------------------------------------------------ */
  const sceneWrap = $('#sceneWrap');
  const sceneTilt = $('#sceneTilt');
  const roomWorld = $('#world');
  const hero = $('.hero');
  const viewBtn = $('#viewBtn');
  const lightBtn = $('#lightBtn');
  const screenHit = $('#screenHit');

  if (!sceneWrap || !sceneTilt || !roomWorld) return;

  function layoutRoom() {
    const t = clamp((window.innerHeight - 720) / 180, 0, 1);
    const y = Math.round((110 + t * 40) * 10) / 10;
    roomWorld.setAttribute('transform', `translate(130 ${y}) scale(0.72)`);
  }
  layoutRoom();
  window.addEventListener('resize', layoutRoom);

  const view = { mx: 0, my: 0, dx: 0, dy: 0, rot: 0, alt: false };
  let drag = null;
  let suppressClick = false;

  function applyScene() {
    const x = view.mx + view.dx + (view.alt ? -12 : 0);
    const y = view.my + view.dy + (view.alt ? 9 : 0);
    const zoom = view.alt ? 1.14 : 1.02;
    const rot = view.rot + (view.alt ? -1.1 : 0);
    sceneTilt.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${zoom}) rotate(${rot}deg)`;
  }
  if (reduceMotion) sceneTilt.style.transition = 'none';
  applyScene();

  function goPage(file) {
    if (window.SiteTransition) window.SiteTransition.go(file);
    else window.location.href = file;
  }

  sceneWrap.addEventListener('pointermove', (e) => {
    if (!finePointer || drag) return;
    if (e.target.closest('button, a, .screen-hit, .scene-hotspot')) return;
    view.mx = (e.clientX / window.innerWidth - 0.5) * -16;
    view.my = (e.clientY / window.innerHeight - 0.5) * -11;
    applyScene();
  });

  sceneWrap.addEventListener('pointerleave', () => {
    if (drag) return;
    view.mx = 0;
    view.my = 0;
    applyScene();
  });

  sceneWrap.addEventListener('pointerdown', (e) => {
    if (!finePointer || e.pointerType !== 'mouse') return;
    if (e.target.closest('button, a, .screen-hit, .scene-hotspot')) return;
    drag = { x: e.clientX, y: e.clientY, sx: view.dx, sy: view.dy, moved: false };
    sceneWrap.classList.add('is-dragging');
  });

  window.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    if (Math.abs(dx) + Math.abs(dy) > 5) {
      drag.moved = true;
      suppressClick = true;
    }
    view.dx = clamp(drag.sx + dx * 0.36, -80, 80);
    view.dy = clamp(drag.sy + dy * 0.26, -52, 52);
    view.rot = clamp(dx * 0.012, -1.3, 1.3);
    applyScene();
  });

  window.addEventListener('pointerup', () => {
    if (!drag) return;
    const moved = drag.moved;
    drag = null;
    sceneWrap.classList.remove('is-dragging');
    if (moved) {
      view.dx = 0;
      view.dy = 0;
      view.rot = 0;
      applyScene();
      window.setTimeout(() => { suppressClick = false; }, 120);
    }
  });

  if (viewBtn) {
    viewBtn.addEventListener('click', () => {
      view.alt = !view.alt;
      viewBtn.textContent = view.alt ? '恢复视角' : '调整视角';
      viewBtn.setAttribute('aria-pressed', String(view.alt));
      applyScene();
    });
  }
  if (lightBtn) {
    lightBtn.addEventListener('click', () => {
      const dark = hero.classList.toggle('is-dark');
      lightBtn.textContent = dark ? '恢复光线' : '调整光线';
      lightBtn.setAttribute('aria-pressed', String(dark));
    });
  }

  if (screenHit) {
    screenHit.addEventListener('pointerenter', () => hero.classList.add('screen-hover'));
    screenHit.addEventListener('pointerleave', () => hero.classList.remove('screen-hover'));
    screenHit.addEventListener('click', () => {
      if (suppressClick) return;
      goPage('about.html');
    });
    screenHit.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        goPage('about.html');
      }
    });
  }

  sceneWrap.addEventListener('dblclick', (e) => {
    if (e.target.closest('button, a, .screen-hit, .scene-hotspot')) return;
    goPage('about.html');
  });

  /* ------------------------------------------------------------
     Studio hotspots
     ------------------------------------------------------------ */
  $$('.scene-hotspot').forEach((hotspot) => {
    const activate = () => {
      const action = hotspot.dataset.action;
      if (action === 'music') {
        const musicBtn = $('#musicBtn');
        if (musicBtn) musicBtn.click();
      } else if (action === 'library') {
        goPage('library.html');
      } else if (action === 'experience') {
        goPage('experience.html');
      } else if (action === 'about') {
        goPage('about.html');
      }
    };
    hotspot.addEventListener('click', (e) => {
      e.stopPropagation();
      if (suppressClick) return;
      activate();
    });
    hotspot.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        activate();
      }
    });
  });

  /* ------------------------------------------------------------
     Ambient audio
     ------------------------------------------------------------ */
  const musicBtn = $('#musicBtn');
  const musicLabel = musicBtn ? $('.music-label', musicBtn) : null;
  let audio = null;
  let musicOn = false;

  function buildAudio() {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    const ctx = new Ctx();
    const master = ctx.createGain();
    master.gain.value = 0;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 720;
    filter.Q.value = 0.5;
    const notes = [110, 164.81, 220, 277.18];
    const gains = [0.05, 0.026, 0.018, 0.01];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const g = ctx.createGain();
      g.gain.value = gains[i];
      osc.connect(g);
      g.connect(filter);
      osc.start();
    });
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.06;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 210;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start();
    filter.connect(master);
    master.connect(ctx.destination);
    return { ctx, master };
  }

  function setMusicUi(on) {
    if (!musicBtn) return;
    musicBtn.classList.toggle('is-playing', on);
    musicBtn.setAttribute('aria-pressed', String(on));
    if (musicLabel) musicLabel.textContent = on ? '背景音乐 · 播放中' : '背景音乐 · 单击播放';
  }

  if (musicBtn) {
    musicBtn.addEventListener('click', () => {
      try {
        if (!audio) audio = buildAudio();
        if (!audio) {
          if (musicLabel) musicLabel.textContent = '音乐不可用';
          return;
        }
        musicOn = !musicOn;
        if (musicOn) {
          audio.ctx.resume();
          audio.master.gain.cancelScheduledValues(audio.ctx.currentTime);
          audio.master.gain.linearRampToValueAtTime(0.4, audio.ctx.currentTime + 2.2);
        } else {
          audio.master.gain.cancelScheduledValues(audio.ctx.currentTime);
          audio.master.gain.linearRampToValueAtTime(0, audio.ctx.currentTime + 0.8);
        }
        setMusicUi(musicOn);
      } catch (err) {
        if (musicLabel) musicLabel.textContent = '音乐不可用';
      }
    });
  }
})();
