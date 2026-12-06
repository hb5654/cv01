/* 以身造物 — shared interactions */
(function () {
  const doc = document;
  const head = doc.querySelector('.site-head');
  const toggle = doc.querySelector('.nav-toggle');
  const menu = doc.querySelector('.mobile-menu');

  // sticky header
  let lastY = window.scrollY;
  const onScroll = () => {
    if (!head) return;
    const y = window.scrollY;
    head.classList.toggle('is-scrolled', y > 24);
    lastY = y;
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // mobile menu
  if (toggle && menu) {
    const setOpen = (open) => {
      menu.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      doc.body.style.overflow = open ? 'hidden' : '';
      toggle.querySelector('span').style.background = open ? 'var(--red)' : '';
    };
    toggle.addEventListener('click', () => setOpen(!menu.classList.contains('is-open')));
    menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setOpen(false)));
    doc.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') setOpen(false);
    });
  }

  // reveal on scroll
  const reveals = [...doc.querySelectorAll('.reveal')];
  if ('IntersectionObserver' in window && reveals.length) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-in'));
  }

  // lightbox
  const lb = doc.querySelector('#lightbox');
  if (lb) {
    const img = lb.querySelector('img');
    const cap = lb.querySelector('.lb-cap');
    const close = lb.querySelector('.lb-close');
    let lastFocus = null;
    const open = (src, text) => {
      lastFocus = doc.activeElement;
      img.src = src;
      img.alt = text || '';
      if (cap) cap.textContent = text || '';
      lb.classList.add('is-open');
      lb.setAttribute('aria-hidden', 'false');
      doc.body.style.overflow = 'hidden';
      close.focus();
    };
    const hide = () => {
      lb.classList.remove('is-open');
      lb.setAttribute('aria-hidden', 'true');
      doc.body.style.overflow = '';
      if (lastFocus) lastFocus.focus();
    };
    doc.querySelectorAll('[data-lightbox]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        open(el.getAttribute('data-lightbox'), el.getAttribute('data-caption'));
      });
    });
    close.addEventListener('click', hide);
    lb.addEventListener('click', (e) => {
      if (e.target === lb) hide();
    });
    doc.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && lb.classList.contains('is-open')) hide();
    });
  }

  // current year in footer
  doc.querySelectorAll('[data-year]').forEach((el) => {
    el.textContent = String(new Date().getFullYear());
  });

  // image fallback: if a webp is missing, show a quiet placeholder
  doc.querySelectorAll('img').forEach((im) => {
    im.addEventListener('error', () => {
      im.style.background = 'linear-gradient(135deg, #ded3c0, #cbbda5)';
      im.alt = im.alt || 'image';
    });
  });
})();
