(() => {
  'use strict';

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ============================================================
     Lanyard badge (about page)
     ============================================================ */
  const badge = $('#badge');
  const hanger = $('#badgeHanger');
  let badgeDrag = null;
  let returnTimer = null;

  function badgeAngle(dx) {
    return clamp(dx / 6.4, -42, 42);
  }

  if (badge && hanger) {
    badge.addEventListener('pointerdown', (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      e.preventDefault();
      clearTimeout(returnTimer);
      const rect = badge.getBoundingClientRect();
      badgeDrag = { id: e.pointerId, cx: rect.left + rect.width / 2 };
      hanger.classList.remove('is-returning');
      hanger.classList.add('is-dragging');
      try { badge.setPointerCapture(e.pointerId); } catch (err) { /* noop */ }
    });

    badge.addEventListener('pointermove', (e) => {
      if (!badgeDrag || e.pointerId !== badgeDrag.id) return;
      hanger.style.transform = `rotate(${badgeAngle(e.clientX - badgeDrag.cx)}deg)`;
    });

    function endBadgeDrag(e) {
      if (!badgeDrag) return;
      badgeDrag = null;
      hanger.classList.remove('is-dragging');
      hanger.classList.add('is-returning');
      hanger.style.transform = 'rotate(0deg)';
      clearTimeout(returnTimer);
      returnTimer = setTimeout(() => {
        hanger.classList.remove('is-returning');
        hanger.style.transform = '';
      }, 1050);
    }
    badge.addEventListener('pointerup', endBadgeDrag);
    badge.addEventListener('pointercancel', endBadgeDrag);
    badge.addEventListener('lostpointercapture', endBadgeDrag);

    badge.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      clearTimeout(returnTimer);
      hanger.classList.remove('is-returning');
      hanger.classList.add('is-dragging');
      hanger.style.transform = `rotate(${e.key === 'ArrowLeft' ? -12 : 12}deg)`;
      returnTimer = setTimeout(() => {
        hanger.style.transform = 'rotate(0deg)';
        hanger.classList.remove('is-dragging');
        hanger.classList.add('is-returning');
        returnTimer = setTimeout(() => {
          hanger.classList.remove('is-returning');
          hanger.style.transform = '';
        }, 1000);
      }, 260);
    });
  }

  /* ============================================================
     Experience timeline
     ============================================================ */
  const timeline = $('#timeline');
  const timelineFill = $('#timelineFill');
  const tlItems = $$('.tl-item');
  if (timeline && timelineFill) {
    tlItems.forEach((item, i) => {
      item.classList.add('reveal');
      item.style.setProperty('--d', String(i * 90));
    });
    const updateTimeline = () => {
      const rect = timeline.getBoundingClientRect();
      const anchor = window.innerHeight * 0.5;
      const progress = clamp((anchor - rect.top) / Math.max(1, rect.height - 80), 0, 1);
      timelineFill.style.height = (progress * 100).toFixed(2) + '%';
      let activeItem = tlItems[0];
      tlItems.forEach((item) => {
        if (item.getBoundingClientRect().top < window.innerHeight * 0.46) activeItem = item;
      });
      tlItems.forEach((item) => item.classList.toggle('is-active', item === activeItem));
    };
    window.addEventListener('scroll', updateTimeline, { passive: true });
    window.addEventListener('resize', updateTimeline);
    updateTimeline();
  }

  /* ============================================================
     Representative work page
     ============================================================ */
  const workData = [
    {
      cat: '品牌视觉 · 2025',
      kicker: 'BRAND VISUAL / 2025',
      title: '珠宝品牌视觉内容',
      tags: ['金丽祥珠宝', '产品演绎', '短视频脚本', '剪映'],
      summary: '在金丽祥珠宝负责品牌视觉内容创作、珠宝产品演绎与短视频后期，从镜头表现到成片交付参与完整链路。',
      metrics: ['40% → 65% 镜头利用率', '6 条独立剪辑', '15000+ 累计播放'],
      points: [
        '完成珠宝产品的上镜演绎与镜头情绪把控，优化画面构图与呈现效果，有效镜头利用率由 40% 提升至 65%。',
        '参与脚本创意研讨，输出多项原创表演创意，其中 2 条方案成功落地并用于正式成片。',
        '独立使用剪映完成 6 条短视频全流程剪辑，精准贴合品牌调性、突出产品核心卖点。',
        '协同团队完成 12 条短视频上线发布，全网累计播放量突破 15000 次，互动数据表现良好。'
      ]
    },
    {
      cat: '影视表演 · 2025',
      kicker: 'PERFORMANCE / 2025',
      title: '影视项目角色创作',
      tags: ['深圳华梦影业', '剧本围读', '角色塑造', '片场协作'],
      summary: '在深圳华梦影业参与影视项目拍摄，从剧本研读、角色塑造到片场走位，完整体验影视摄制流程。',
      metrics: ['8 场剧本围读', '3 个客串角色', '6h → 4.5h 重点戏份'],
      points: [
        '参与 8 场剧本围读与片场排练，积累扎实的镜头表演、人物剖析与场景调度实操经验。',
        '出演 3 个影视客串角色并参与多组群戏拍摄，为剧组演员提供情绪与肢体表演参考。',
        '深度拆解 5 个以上影视角色，输出完整表演思路，助力群戏拍摄效率提升 15%–20%。',
        '协助导演把控拍摄节奏与演员走位，将重点戏份拍摄时长由 6 小时优化至 4.5 小时。',
        '参与影片粗剪审片，围绕镜头逻辑与情绪连贯性提出优化建议。'
      ]
    },
    {
      cat: 'AI 与新媒体 · 2025—26',
      kicker: 'AI CREATION / 2025—26',
      title: 'AI 辅助内容创作',
      tags: ['香港岭南大学', 'MScATB', 'AI 工具', '智能媒体'],
      summary: '在硕士课程中系统研习智能媒体数字化创作，把 AI 工具纳入内容生产流程，探索更高效的内容表达。',
      metrics: ['MScATB 在读', 'AI 工具', '智能媒体'],
      points: [
        '熟练运用 AI 工具开展内容创作，持续学习 AI 辅助 APP 制作与智能数字化项目搭建。',
        '融合传统艺术与数字新媒体技术，具备现代化的内容创作思维与项目落地实操能力。',
        '将表演专业优势与 AI 内容创作、新媒体表达结合，形成更完整的内容生产能力。'
      ]
    },
    {
      cat: '短视频 · 2025',
      kicker: 'SHORT VIDEO / 2025',
      title: '短视频内容矩阵',
      tags: ['脚本策划', '拍摄执行', '后期剪辑', '数据反馈'],
      summary: '围绕珠宝品牌内容，从脚本创意到拍摄、剪辑与上线，参与短视频内容矩阵的完整制作。',
      metrics: ['12 条上线', '+20% 拍摄效率', '15000+ 播放'],
      points: [
        '参与脚本创意研讨与现场镜头走位，优化拍摄流程，整体拍摄效率提升 20%。',
        '负责现场镜头走位、场景互动与台词配合，让短视频内容更贴合品牌调性。',
        '独立完成 6 条短视频全流程剪辑，协同团队完成 12 条上线，累计播放 15000+。'
      ]
    }
  ];

  const workList = $('.work-list');
  if (workList) {
    const posters = $$('.poster');
    const workRows = $$('.work-row');
    const workCounter = $('#workCounter');
    const workCat = $('#workCat');
    const workFrame = $('#workFrame');
    let currentWork = 0;

    const setWork = (index) => {
      if (!workData.length) return;
      currentWork = (index + workData.length) % workData.length;
      posters.forEach((poster, i) => poster.classList.toggle('is-active', i === currentWork));
      workRows.forEach((row, i) => {
        row.classList.toggle('is-active', i === currentWork);
        if (i === currentWork) row.setAttribute('aria-current', 'true');
        else row.removeAttribute('aria-current');
      });
      if (workCounter) {
        workCounter.textContent = String(currentWork + 1).padStart(2, '0') + ' / ' + String(workData.length).padStart(2, '0');
      }
      if (workCat) workCat.textContent = workData[currentWork].cat;
    };

    workRows.forEach((row, i) => {
      row.addEventListener('mouseenter', () => setWork(i));
      row.addEventListener('focus', () => setWork(i));
      row.addEventListener('click', () => {
        setWork(i);
        openModal(i);
      });
    });

    const prevBtn = $('#prevWork');
    const nextBtn = $('#nextWork');
    if (prevBtn) prevBtn.addEventListener('click', () => setWork(currentWork - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => setWork(currentWork + 1));
    if (workFrame) workFrame.addEventListener('click', () => openModal(currentWork));

    const modal = $('#modal');
    const modalPanel = $('.modal-panel');
    const modalMedia = $('#modalMedia');
    const modalKicker = $('#modalKicker');
    const modalTitle = $('#modalTitle');
    const modalSummary = $('#modalSummary');
    const modalMetrics = $('#modalMetrics');
    const modalPoints = $('#modalPoints');
    const modalTags = $('#modalTags');
    const modalClose = $('.modal-close');
    let lastFocused = null;

    function openModal(index) {
      if (!modal) return;
      const data = workData[index];
      if (!data) return;
      lastFocused = document.activeElement;
      const poster = posters[index];
      if (modalMedia && poster) modalMedia.innerHTML = poster.innerHTML;
      if (modalKicker) modalKicker.textContent = data.kicker;
      if (modalTitle) modalTitle.textContent = data.title;
      if (modalSummary) modalSummary.textContent = data.summary;
      if (modalMetrics) modalMetrics.innerHTML = data.metrics.map((m) => '<span>' + m + '</span>').join('');
      if (modalPoints) modalPoints.innerHTML = data.points.map((p) => '<li>' + p + '</li>').join('');
      if (modalTags) modalTags.innerHTML = data.tags.map((t) => '<span>' + t + '</span>').join('');
      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
      document.body.classList.add('modal-open');
      window.setTimeout(() => {
        if (modalPanel) modalPanel.focus({ preventScroll: true });
      }, 80);
    }

    function closeModal() {
      if (!modal || !modal.classList.contains('is-open')) return;
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('modal-open');
      if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
    }

    $$('[data-close]').forEach((el) => el.addEventListener('click', closeModal));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeModal();
      if (e.key !== 'Tab' || !modal || !modal.classList.contains('is-open')) return;
      const focusable = $$('button, a[href], [tabindex]:not([tabindex="-1"])', modal)
        .filter((el) => el.offsetParent !== null);
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    });

    setWork(0);
    if (modalClose) modalClose.setAttribute('aria-label', '关闭案例详情');
  }

  /* ============================================================
     Library page
     ============================================================ */
  function thumb(theme, num, tag) {
    const uid = `th-${theme}-${num}`;
    const filmFont = tag.length > 8 ? 38 : 62;
    const film = `
      <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <rect width="400" height="300" fill="#0d1838"/>
        <rect x="22" y="22" width="356" height="256" fill="none" stroke="#6e86d6" stroke-width="1.4"/>
        <g fill="#050b1e">
          <rect x="0" y="0" width="16" height="18"/><rect x="0" y="32" width="16" height="18"/><rect x="0" y="64" width="16" height="18"/><rect x="0" y="96" width="16" height="18"/><rect x="0" y="128" width="16" height="18"/><rect x="0" y="160" width="16" height="18"/><rect x="0" y="192" width="16" height="18"/><rect x="0" y="224" width="16" height="18"/><rect x="0" y="256" width="16" height="18"/><rect x="0" y="288" width="16" height="12"/>
          <rect x="384" y="0" width="16" height="18"/><rect x="384" y="32" width="16" height="18"/><rect x="384" y="64" width="16" height="18"/><rect x="384" y="96" width="16" height="18"/><rect x="384" y="128" width="16" height="18"/><rect x="384" y="160" width="16" height="18"/><rect x="384" y="192" width="16" height="18"/><rect x="384" y="224" width="16" height="18"/><rect x="384" y="256" width="16" height="18"/><rect x="384" y="288" width="16" height="12"/>
        </g>
        <text x="38" y="52" font-family="Cascadia Mono, Consolas, monospace" font-size="9" letter-spacing="2" fill="#93a6de">TAKE ${num}</text>
        <text x="360" y="52" text-anchor="end" font-family="Cascadia Mono, Consolas, monospace" font-size="9" fill="#93a6de">2025</text>
        <text x="200" y="170" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-size="${filmFont}" letter-spacing="-3" fill="#e8eefc">${tag}</text>
        <text x="200" y="206" text-anchor="middle" font-family="Cascadia Mono, Consolas, monospace" font-size="8" letter-spacing="3" fill="#93a6de">PERFORMANCE / 35MM</text>
        <circle cx="200" cy="238" r="4" fill="#c94b3b"/>
      </svg>`;
    const brand = `
      <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs><radialGradient id="${uid}" cx=".7" cy=".2" r=".9"><stop offset="0" stop-color="#6d3a2b"/><stop offset=".55" stop-color="#3c1b15"/><stop offset="1" stop-color="#170a08"/></radialGradient></defs>
        <rect width="400" height="300" fill="url(#${uid})"/>
        <circle cx="268" cy="126" r="76" fill="none" stroke="#d9b26a" stroke-width="12"/>
        <circle cx="268" cy="126" r="76" fill="none" stroke="#f7e5bd" stroke-width="1" opacity=".6"/>
        <path d="M268 62L271 73L282 76L271 79L268 90L265 79L254 76L265 73Z" fill="#f6e4bc"/>
        <text x="24" y="34" font-family="Cascadia Mono, Consolas, monospace" font-size="8" letter-spacing="2" fill="#d6b889">BRAND VISUAL</text>
        <text x="24" y="238" font-family="Microsoft YaHei, sans-serif" font-size="46" font-weight="700" fill="#f4ead9">光泽</text>
        <text x="26" y="262" font-family="Microsoft YaHei, sans-serif" font-size="10" fill="#bda17a">珠宝品牌视觉内容 / 2025</text>
        <text x="372" y="270" text-anchor="end" font-family="Cascadia Mono, Consolas, monospace" font-size="8" fill="#bda17a">${num}</text>
      </svg>`;
    const ai = `
      <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <rect width="400" height="300" fill="#c9e94f"/>
        <g stroke="#141414" stroke-width=".8" opacity=".25">
          <path d="M0 75H400M0 150H400M0 225H400M100 0V300M200 0V300M300 0V300"/>
        </g>
        <g fill="#141414">
          <circle cx="100" cy="75" r="5"/><circle cx="300" cy="75" r="5"/><circle cx="100" cy="225" r="5"/><circle cx="300" cy="225" r="5"/><circle cx="200" cy="150" r="10"/>
        </g>
        <g stroke="#141414" stroke-width="1.4" opacity=".7">
          <path d="M105 80L190 140M295 80L210 140M105 220L190 160M295 220L210 160"/>
        </g>
        <text x="24" y="34" font-family="Cascadia Mono, Consolas, monospace" font-size="8" letter-spacing="2" fill="#141414">AI CREATION / ${num}</text>
        <text x="22" y="246" font-family="Arial Black, Arial, sans-serif" font-size="76" letter-spacing="-4" fill="#141414">AI</text>
        <text x="128" y="244" font-family="Microsoft YaHei, sans-serif" font-size="22" font-weight="700" fill="#141414">× 内容</text>
        <text x="24" y="276" font-family="Microsoft YaHei, sans-serif" font-size="10" fill="#3c3c2b">工具提效 / 内容生成 / 新媒体表达</text>
      </svg>`;
    const image = `
      <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <rect width="400" height="300" fill="#f0c22f"/>
        <circle cx="200" cy="150" r="74" fill="none" stroke="#141414" stroke-width="1.4"/>
        <g stroke="#141414" stroke-width="1.2" fill="none">
          <path d="M200 76L242 138L214 138L256 200L200 200L144 200L186 138L158 138Z"/>
          <circle cx="200" cy="150" r="26"/>
        </g>
        <text x="24" y="34" font-family="Cascadia Mono, Consolas, monospace" font-size="8" letter-spacing="2" fill="#141414">MOVING IMAGE / ${num}</text>
        <text x="24" y="266" font-family="Microsoft YaHei, sans-serif" font-size="18" font-weight="700" fill="#141414">${tag}</text>
        <text x="376" y="34" text-anchor="end" font-family="Cascadia Mono, Consolas, monospace" font-size="8" fill="#141414">REC ●</text>
      </svg>`;
    const study = `
      <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <rect width="400" height="300" fill="#e8e3d8"/>
        <g stroke="#141414" stroke-width=".7" opacity=".22">
          <path d="M0 210H400M0 232H400M0 254H400"/>
        </g>
        <text x="24" y="34" font-family="Cascadia Mono, Consolas, monospace" font-size="8" letter-spacing="2" fill="#141414">EDUCATION / ${num}</text>
        <text x="22" y="148" font-family="Arial Black, Arial, sans-serif" font-size="82" letter-spacing="-5" fill="#141414">MSc</text>
        <rect x="24" y="164" width="64" height="6" fill="#141414"/>
        <text x="24" y="206" font-family="Microsoft YaHei, sans-serif" font-size="14" font-weight="700" fill="#141414">${tag}</text>
        <text x="24" y="226" font-family="Cascadia Mono, Consolas, monospace" font-size="8" fill="#6e6b62">LINGNAN UNIVERSITY / HK</text>
        <text x="376" y="268" text-anchor="end" font-family="Cascadia Mono, Consolas, monospace" font-size="8" fill="#6e6b62">2026</text>
      </svg>`;
    return { film, brand, ai, image, study }[theme] || film;
  }

  const libraryData = [
    {
      id: 'cat-film', num: '01', label: 'PERFORMANCE', title: '影视表演',
      color: '#1a47e8', text: '#ffffff', accent: '#1a47e8',
      desc: '从剧本到片场，在镜头前完成角色的情绪与行动。',
      items: [
        { kicker: '影视表演 · 2025', title: '影视项目角色创作', desc: '8 场围读 · 3 个客串角色 · 片场拍摄', theme: 'film', tag: 'TAKE 03', link: 'experience.html', linkText: '查看相关经历' },
        { kicker: '角色研究 · 2025', title: '角色拆解与情绪参考', desc: '5+ 角色分析 · 情绪与肢体表演参考', theme: 'film', tag: 'ROLE STUDY', link: 'experience.html', linkText: '查看相关经历' }
      ]
    },
    {
      id: 'cat-brand', num: '02', label: 'BRAND VISUAL', title: '品牌视觉',
      color: '#f05024', text: '#ffffff', accent: '#f05024',
      desc: '把产品、镜头与品牌调性，整理成可以被记住的画面。',
      items: [
        { kicker: '品牌视觉 · 2025', title: '珠宝品牌视觉内容', desc: '产品演绎 · 镜头情绪 · 画面构图', theme: 'brand', tag: '光泽', link: 'work.html', linkText: '查看相关案例' },
        { kicker: '短视频 · 2025', title: '短视频内容矩阵', desc: '6 条剪辑 · 12 条上线 · 15000+ 播放', theme: 'brand', tag: '短视频', link: 'work.html', linkText: '查看相关案例' }
      ]
    },
    {
      id: 'cat-ai', num: '03', label: 'AI CREATION', title: 'AI 创作',
      color: '#c9e94f', text: '#141414', accent: '#7f9a12',
      desc: '用 AI 工具把创意更快地变成内容，也保留人的判断。',
      items: [
        { kicker: 'AI 与新媒体 · 2025—26', title: 'AI 辅助内容创作', desc: 'AI 工具 · 内容生成 · 效率提升', theme: 'ai', tag: 'AI', link: 'work.html', linkText: '查看相关案例' },
        { kicker: '智能媒体 · 硕士课程', title: 'MScATB 数字化创作', desc: '智能媒体 · 数字内容 · 项目搭建', theme: 'ai', tag: 'MScATB', link: 'experience.html', linkText: '查看相关经历' }
      ]
    },
    {
      id: 'cat-image', num: '04', label: 'MOVING IMAGE', title: '影像记录',
      color: '#f0c22f', text: '#141414', accent: '#b58a09',
      desc: '记录拍摄现场、镜头练习与那些还没有名字的瞬间。',
      items: [
        { kicker: '影像 · 2025', title: '品牌短视频与拍摄现场', desc: '镜头走位 · 画面构图 · 后期剪辑', theme: 'image', tag: '品牌短视频', link: 'experience.html', linkText: '查看相关经历' },
        { kicker: '记录 · 2025', title: '片场排练与镜头练习', desc: '围读 · 排练 · 镜头表演', theme: 'image', tag: '片场记录', link: 'experience.html', linkText: '查看相关经历' }
      ]
    },
    {
      id: 'cat-study', num: '05', label: 'EDUCATION', title: '学习项目',
      color: '#e8e3d8', text: '#141414', accent: '#6e6b62',
      desc: '两条学习路径：表演艺术的身体训练，和智能媒体的新技术。',
      items: [
        { kicker: '教育 · 在读', title: '香港岭南大学 MScATB', desc: '智能媒体 · 数字化创作 · 项目搭建', theme: 'study', tag: '香港岭南大学', link: 'experience.html', linkText: '查看相关经历' },
        { kicker: '教育 · 已毕业', title: '表演艺术文学学士', desc: '镜头表演 · 剧本解读 · 角色塑造', theme: 'study', tag: '表演艺术', link: 'experience.html', linkText: '查看相关经历' }
      ]
    }
  ];

  const libSections = $('#libSections');
  if (libSections) {
    libSections.innerHTML = libraryData.map((cat) => `
      <section class="lib-cat" id="${cat.id}" style="--cat:${cat.color};--cat-text:${cat.text};--accent:${cat.accent}">
        <div class="cat-band">
          <span class="cat-label">${cat.num} / ${cat.label}</span>
          <h3>${cat.title}</h3>
          <p>${cat.desc}</p>
        </div>
        <div class="cat-cards">
          ${cat.items.map((item, i) => `
            <article class="lib-card reveal" data-tilt data-delay="${i * 80}">
              <div class="lib-thumb">${thumb(item.theme, String(i + 1).padStart(2, '0'), item.tag)}</div>
              <div class="lib-info">
                <span class="lib-kicker">${item.kicker}</span>
                <h4>${item.title}</h4>
                <p>${item.desc}</p>
                <a class="lib-link" href="${item.link}">${item.linkText} ↗</a>
              </div>
            </article>`).join('')}
        </div>
      </section>`).join('');
  }

  const tabs = $$('.lib-tab');
  const categories = $$('.lib-cat');
  let tabLockUntil = 0;

  const setActiveTab = (id) => {
    tabs.forEach((tab) => {
      const on = tab.dataset.target === id;
      tab.classList.toggle('is-active', on);
      tab.setAttribute('aria-selected', String(on));
    });
  };

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      tabLockUntil = performance.now() + 1000;
      setActiveTab(tab.dataset.target);
    });
  });

  if ('IntersectionObserver' in window && categories.length) {
    const catObserver = new IntersectionObserver((entries) => {
      if (performance.now() < tabLockUntil) return;
      entries.forEach((entry) => {
        if (entry.isIntersecting) setActiveTab(entry.target.id);
      });
    }, { rootMargin: '-32% 0px -54% 0px', threshold: 0 });
    categories.forEach((cat) => catObserver.observe(cat));
  }

  if (location.hash && location.hash.indexOf('#cat-') === 0) {
    setActiveTab(location.hash.slice(1));
  } else if (tabs.length) {
    setActiveTab(tabs[0].dataset.target);
  }
})();
