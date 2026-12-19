(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;

  /* ------------------------------------------------------------ DATA */
  // Add your own links here — they appear automatically in the Contact section.
  const LINKS = { linkedin: '', github: '' };

  const PROJECTS = [
    {
      cat: 'nlp', org: 'NSS, IIT Roorkee', date: 'Jun 2026',
      title: 'Multilingual AI Chatbot for Welfare Scheme Awareness',
      desc: 'A Hindi–Marathi conversational assistant that helps citizens discover government welfare schemes they actually qualify for.',
      metric: ['RAG', 'grounded answers · Sarvam-105B'],
      tags: ['RAG', 'Sarvam-105B', 'NLP', 'Hindi', 'Marathi'],
      points: ['Eligibility assessment pipeline for scheme matching and benefit identification.', 'Surfaces document requirements and step-by-step application guidance.', 'Retrieval-augmented generation reduces hallucinations and keeps answers context-aware.']
    },
    {
      cat: 'dl', org: 'CIG, IIT Roorkee', date: 'May–Jun 2026',
      title: 'Distorted Visual Sequence Pattern Recognition',
      desc: 'A CRNN-based OCR system that reads noisy, distorted, overlapping and occluded text sequences.',
      metric: ['0.0008', 'Character Error Rate'],
      tags: ['PyTorch', 'CNN', 'BiLSTM', 'CTC Loss', 'OCR'],
      points: ['CNN feature extraction feeding a BiLSTM sequence model.', 'CTC loss enables alignment-free recognition.', 'Systematic hyperparameter tuning and training optimisation.']
    },
    {
      cat: 'agents', org: 'Self project', date: 'Jul 2026',
      title: 'AI-Powered Blog Writing Agent',
      desc: 'A LangGraph agent that researches, plans and writes structured technical blog posts end to end.',
      metric: ['Parallel', 'worker agents per section'],
      tags: ['LangGraph', 'LangChain', 'Tavily', 'Streamlit'],
      points: ['Tavily-powered web research with evidence tracking.', 'LLM orchestration with parallel workers generating independent sections.', 'Streamlit UI with live preview, AI-generated images and Markdown export.']
    },
    {
      cat: 'dl', org: 'IIT Roorkee', date: 'Jul–Nov 2025',
      title: 'Supervised Deep Learning for the Power Flow Problem',
      desc: 'ANNs, PINNs and GNNs benchmarked for predicting bus voltage magnitudes and phase angles in power systems.',
      metric: ['0.00002 p.u.', 'voltage MAE with PINNs · case-141'],
      tags: ['PINN', 'GNN', 'ANN', 'MATPOWER', 'PyTorch'],
      points: ['Evaluated on MATPOWER case-30, case-118 and case-141.', 'Compared architectures on MAE, physics constraints and topology-aware learning.', 'PINNs achieved the best accuracy: 0.00009° angle MAE on case-141.']
    },
    {
      cat: 'ml', org: 'Codec Technologies', date: 'May–Jul 2026',
      title: 'Fraud Detection System',
      desc: 'Benchmarked machine-learning classifiers to catch fraudulent transactions with an end-to-end pipeline.',
      metric: ['ROC-AUC', 'F1 · Precision · Recall benchmarked'],
      tags: ['Python', 'Scikit-learn', 'Feature Eng.', 'Pandas'],
      points: ['Engineered predictive features and applied feature selection.', 'Hyperparameter optimisation to improve model performance.', 'Pipeline: preprocessing → features → modelling → evaluation.']
    }
  ];
  const FILTERS = [['all', 'All'], ['ml', 'Machine Learning'], ['dl', 'Deep Learning'], ['nlp', 'NLP'], ['agents', 'Agentic AI']];

  const SKILLS = [
    ['Python', 95, 'My primary language for ML, data pipelines and agentic systems.'],
    ['C++', 75, 'Competitive programming and performance-sensitive work.'],
    ['SQL', 70, 'Querying and shaping data for analysis and modelling.'],
    ['PyTorch', 88, 'CRNN OCR, PINNs, GNNs and ANNs for power-flow prediction.'],
    ['NumPy', 90, 'Numerical foundation under everything I train.'],
    ['Pandas', 88, 'Data cleaning and feature engineering in the fraud detection pipeline.'],
    ['LangChain', 82, 'RAG pipelines and LLM tooling for the welfare-scheme chatbot.'],
    ['LangGraph', 85, 'Stateful multi-agent graphs in the blog-writing agent.'],
    ['RAG', 85, 'Grounded generation with Sarvam-105B to cut hallucinations.'],
    ['NLP', 80, 'Multilingual Hindi–Marathi understanding and generation.'],
    ['Generative AI', 82, 'LLM orchestration, image generation and content agents.'],
    ['Agentic AI', 85, 'Parallel worker agents, tool use and research loops.'],
    ['MATLAB', 72, 'Power system simulation with MATPOWER.'],
    ['Jupyter', 90, 'Fast experimentation and evaluation notebooks.'],
    ['Streamlit', 80, 'Turning models into usable interfaces quickly.'],
    ['CTC / CRNN', 78, 'Sequence recognition without explicit alignment.']
  ];

  /* ------------------------------------------------------------ HELPERS */
  const toast = (msg) => {
    const t = $('#toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 1800);
  };
  $('#year').textContent = new Date().getFullYear();

  /* ------------------------------------------------------------ VIBE */
  const THEMES = ['lime', 'violet', 'ember', 'ice'];
  let themeIdx = 0;
  const applyTheme = (name) => {
    document.documentElement.dataset.theme = name;
    themeIdx = THEMES.indexOf(name);
    try { localStorage.setItem('vibe', name); } catch (e) {}
    readColors();
  };
  const nextVibe = () => { applyTheme(THEMES[(themeIdx + 1) % THEMES.length]); toast('vibe: ' + THEMES[themeIdx]); };
  $('#vibeBtn').addEventListener('click', nextVibe);
  try { const s = localStorage.getItem('vibe'); if (s && THEMES.includes(s)) document.documentElement.dataset.theme = s, themeIdx = THEMES.indexOf(s); } catch (e) {}

  /* ------------------------------------------------------------ BACKGROUND CANVAS */
  const cv = $('#bg'), ctx = cv.getContext('2d');
  let W, H, DPR, particles = [], accent = '#c8ff3d', accent2 = '#7c5cff';
  const mouse = { x: -999, y: -999, vx: 0, vy: 0 };
  function readColors() {
    const cs = getComputedStyle(document.documentElement);
    accent = cs.getPropertyValue('--accent').trim() || accent;
    accent2 = cs.getPropertyValue('--accent2').trim() || accent2;
  }
  function resize() {
    DPR = Math.min(devicePixelRatio || 1, 2);
    W = cv.width = innerWidth * DPR; H = cv.height = innerHeight * DPR;
    cv.style.width = innerWidth + 'px'; cv.style.height = innerHeight + 'px';
    const n = Math.min(110, Math.floor(innerWidth * innerHeight / 14000));
    particles = Array.from({ length: n }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      vx: (Math.random() - .5) * .35 * DPR, vy: (Math.random() - .5) * .35 * DPR,
      r: (Math.random() * 1.4 + .6) * DPR
    }));
  }
  function draw() {
    ctx.clearRect(0, 0, W, H);
    const mx = mouse.x * DPR, my = mouse.y * DPR, link = 140 * DPR;
    for (const p of particles) {
      const dx = p.x - mx, dy = p.y - my, d2 = dx * dx + dy * dy, R = 170 * DPR;
      if (d2 < R * R) { const d = Math.sqrt(d2) || 1, f = (1 - d / R) * .9; p.vx += dx / d * f * .08; p.vy += dy / d * f * .08; }
      p.vx *= .985; p.vy *= .985;
      const sp = Math.hypot(p.vx, p.vy); if (sp < .12 * DPR) { p.vx += (Math.random() - .5) * .02; p.vy += (Math.random() - .5) * .02; }
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0) p.x = W; if (p.x > W) p.x = 0; if (p.y < 0) p.y = H; if (p.y > H) p.y = 0;
    }
    ctx.lineWidth = DPR * .7;
    for (let i = 0; i < particles.length; i++) {
      const a = particles[i];
      for (let j = i + 1; j < particles.length; j++) {
        const b = particles[j], dx = a.x - b.x, dy = a.y - b.y, d = dx * dx + dy * dy;
        if (d < link * link) {
          ctx.globalAlpha = (1 - Math.sqrt(d) / link) * .28;
          ctx.strokeStyle = accent2; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
      const dm = Math.hypot(a.x - mx, a.y - my);
      if (dm < link * 1.4) { ctx.globalAlpha = (1 - dm / (link * 1.4)) * .7; ctx.strokeStyle = accent; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mx, my); ctx.stroke(); }
    }
    ctx.globalAlpha = .85; ctx.fillStyle = accent;
    for (const p of particles) { ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.2832); ctx.fill(); }
    ctx.globalAlpha = 1;
    if (!reduce) requestAnimationFrame(draw);
  }
  readColors(); resize(); draw();
  addEventListener('resize', resize);
  addEventListener('pointermove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });
  addEventListener('pointerleave', () => { mouse.x = mouse.y = -999; });
  // click burst
  addEventListener('click', e => {
    if (e.target.closest('button,a,input,.palette-box,.terminal')) return;
    for (const p of particles) {
      const dx = p.x - e.clientX * DPR, dy = p.y - e.clientY * DPR, d = Math.hypot(dx, dy) || 1;
      if (d < 320 * DPR) { p.vx += dx / d * 3 * DPR; p.vy += dy / d * 3 * DPR; }
    }
  });

  /* ------------------------------------------------------------ CURSOR */
  if (fine) {
    document.body.classList.add('has-cursor');
    const dot = $('#cursorDot'), ring = $('#cursorRing');
    let rx = 0, ry = 0, tx = 0, ty = 0;
    addEventListener('pointermove', e => { tx = e.clientX; ty = e.clientY; dot.style.transform = `translate(${tx}px,${ty}px)`; });
    (function loop() { rx += (tx - rx) * .18; ry += (ty - ry) * .18; ring.style.transform = `translate(${rx}px,${ry}px)`; requestAnimationFrame(loop); })();
    document.addEventListener('pointerover', e => { if (e.target.closest('a,button,.proj,.skill,.filter,input,li')) ring.classList.add('hover'); });
    document.addEventListener('pointerout', e => { if (e.target.closest('a,button,.proj,.skill,.filter,input,li')) ring.classList.remove('hover'); });
  }

  /* ------------------------------------------------------------ TYPED ROLE */
  const roles = ['ML Engineer in the making', 'Agentic AI builder', 'NLP for Indian languages', 'Placement Coordinator @ IIT Roorkee', 'Turning papers into products'];
  const typed = $('#typed');
  let ri = 0, ci = 0, del = false;
  (function type() {
    const r = roles[ri];
    typed.textContent = r.slice(0, ci);
    if (!del && ci === r.length) { del = true; return setTimeout(type, 1500); }
    if (del && ci === 0) { del = false; ri = (ri + 1) % roles.length; }
    ci += del ? -1 : 1;
    setTimeout(type, del ? 28 : 65);
  })();

  /* name glitch on hover */
  const nm = $('#heroName');
  nm.addEventListener('pointerenter', () => { nm.classList.add('glitch'); setTimeout(() => nm.classList.remove('glitch'), 450); });

  /* ------------------------------------------------------------ PROJECTS */
  const grid = $('#projectGrid'), fbar = $('#filters');
  FILTERS.forEach(([k, l], i) => {
    const b = document.createElement('button');
    b.className = 'filter' + (i === 0 ? ' on' : ''); b.textContent = l; b.dataset.k = k;
    b.addEventListener('click', () => {
      $$('.filter').forEach(x => x.classList.toggle('on', x === b));
      $$('.proj').forEach(p => p.classList.toggle('hide', k !== 'all' && p.dataset.cat !== k));
    });
    fbar.appendChild(b);
  });
  PROJECTS.forEach((p, i) => {
    const el = document.createElement('article');
    el.className = 'proj reveal'; el.dataset.cat = p.cat; el.style.setProperty('--d', (i % 2) * .08 + 's');
    el.innerHTML = `
      <div class="proj-top"><span class="org">${p.org}</span><span>${p.date}</span></div>
      <h3>${p.title}</h3>
      <p>${p.desc}</p>
      <div class="metric"><b>${p.metric[0]}</b><span>${p.metric[1]}</span></div>
      <ul>${p.points.map(x => `<li>${x}</li>`).join('')}</ul>
      <button class="proj-more"><i>+</i> <span>Details</span></button>
      <div class="tags">${p.tags.map(t => `<span>${t}</span>`).join('')}</div>`;
    const more = $('.proj-more', el);
    more.addEventListener('click', () => { el.classList.toggle('open'); $('span', more).textContent = el.classList.contains('open') ? 'Less' : 'Details'; });
    grid.appendChild(el);
  });
  // spotlight + 3D tilt
  function bindTilt(el, strength = 8) {
    if (!fine || reduce) return;
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      el.style.setProperty('--mx', x * 100 + '%'); el.style.setProperty('--my', y * 100 + '%');
      el.style.transform = `perspective(900px) rotateX(${(.5 - y) * strength}deg) rotateY(${(x - .5) * strength}deg) translateZ(0)`;
    });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; });
  }
  $$('.proj').forEach(el => bindTilt(el, 7));
  $$('[data-tilt]').forEach(el => bindTilt(el, el.classList.contains('hero-card') ? 12 : 6));

  /* ------------------------------------------------------------ SKILL CLOUD */
  const cloud = $('#cloud'); const nodes = [];
  SKILLS.forEach(([name, lvl, txt], i) => {
    const s = document.createElement('button');
    s.className = 'skill'; s.textContent = name; cloud.appendChild(s);
    nodes.push({ el: s, name, lvl, txt, x: 0, y: 0, vx: 0, vy: 0, hx: 0, hy: 0, w: 0, h: 0, ph: Math.random() * 6.28 });
    s.addEventListener('click', () => selectSkill(i));
  });
  function selectSkill(i) {
    nodes.forEach((n, j) => n.el.classList.toggle('on', i === j));
    const n = nodes[i];
    $('#skillName').textContent = n.name; $('#skillText').textContent = n.txt; $('#skillBar').style.width = n.lvl + '%';
  }
  function layoutCloud() {
    const cw = cloud.clientWidth, ch = cloud.clientHeight;
    nodes.forEach((n, i) => {
      n.w = n.el.offsetWidth; n.h = n.el.offsetHeight;
      const a = i / nodes.length * Math.PI * 2 + (i % 2) * .4, rr = (i % 3 === 0 ? .18 : i % 3 === 1 ? .32 : .42);
      n.hx = cw / 2 + Math.cos(a) * cw * rr * 1.05 - n.w / 2; n.hy = ch / 2 + Math.sin(a) * ch * rr * 1.1 - n.h / 2;
      n.hx = Math.max(6, Math.min(cw - n.w - 6, n.hx)); n.hy = Math.max(6, Math.min(ch - n.h - 6, n.hy));
      if (!n.x && !n.y) { n.x = n.hx; n.y = n.hy; }
    });
  }
  let cm = { x: -999, y: -999 };
  cloud.addEventListener('pointermove', e => { const r = cloud.getBoundingClientRect(); cm.x = e.clientX - r.left; cm.y = e.clientY - r.top; });
  cloud.addEventListener('pointerleave', () => { cm.x = cm.y = -999; });
  let tt = 0;
  (function cloudLoop() {
    tt += .016;
    const cw = cloud.clientWidth, ch = cloud.clientHeight;
    for (const n of nodes) {
      const cx = n.x + n.w / 2, cy = n.y + n.h / 2, dx = cx - cm.x, dy = cy - cm.y, d = Math.hypot(dx, dy) || 1;
      if (d < 150) { const f = (1 - d / 150) * 2.2; n.vx += dx / d * f; n.vy += dy / d * f; }
      n.vx += (n.hx + Math.sin(tt + n.ph) * 8 - n.x) * .02; n.vy += (n.hy + Math.cos(tt * .9 + n.ph) * 8 - n.y) * .02;
      n.vx *= .86; n.vy *= .86; n.x += n.vx; n.y += n.vy;
      n.x = Math.max(0, Math.min(cw - n.w, n.x)); n.y = Math.max(0, Math.min(ch - n.h, n.y));
      n.el.style.transform = `translate(${n.x}px,${n.y}px)`;
    }
    requestAnimationFrame(cloudLoop);
  })();
  addEventListener('resize', layoutCloud);
  document.fonts && document.fonts.ready.then(layoutCloud);
  layoutCloud(); selectSkill(0);

  /* ------------------------------------------------------------ SCROLL: reveal, counters, progress, spy, timeline */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
  $$('.reveal').forEach((el, i) => { if (!el.style.getPropertyValue('--d')) el.style.setProperty('--d', (i % 4) * .06 + 's'); io.observe(el); });
  // refresh after dynamic content
  const cio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; cio.unobserve(e.target);
    const el = $('b', e.target) || e.target, to = +el.dataset.count, t0 = performance.now(), dur = 1400;
    (function step(t) { const p = Math.min(1, (t - t0) / dur); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); })(t0);
  }), { threshold: .6 });
  $$('.stat').forEach(s => cio.observe(s));

  const secs = $$('main section[id]'), links = $$('.nav-links a');
  const tl = $('.timeline'), tlLine = $('.tl-line');
  function onScroll() {
    const sc = scrollY, max = document.documentElement.scrollHeight - innerHeight;
    $('#progress').style.width = (max > 0 ? sc / max * 100 : 0) + '%';
    let cur = secs[0].id;
    for (const s of secs) if (s.getBoundingClientRect().top < innerHeight * .4) cur = s.id;
    links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + cur));
    const r = tl.getBoundingClientRect();
    tlLine.style.setProperty('--fill', Math.max(0, Math.min(100, (innerHeight * .6 - r.top) / r.height * 100)) + '%');
  }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* magnetic buttons */
  if (fine && !reduce) $$('[data-magnetic]').forEach(el => {
    el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .22}px,${(e.clientY - r.top - r.height / 2) * .3}px)`; });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; });
  });

  /* ------------------------------------------------------------ CONTACT */
  const EMAIL = 'ayushbairwa770@gmail.com';
  $('#copyMail').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(EMAIL); toast('Email copied ✓'); } catch (e) { toast(EMAIL); }
  });
  $('#topBtn').addEventListener('click', () => scrollTo({ top: 0, behavior: 'smooth' }));
  if (LINKS.linkedin) { const a = $('#linkedinLink'); a.href = LINKS.linkedin; a.classList.remove('hidden'); }
  if (LINKS.github) { const a = $('#githubLink'); a.href = LINKS.github; a.classList.remove('hidden'); }

  /* ------------------------------------------------------------ COMMAND PALETTE */
  const pal = $('#palette'), pin = $('#paletteInput'), plist = $('#paletteList');
  const go = id => () => { closePal(); document.getElementById(id).scrollIntoView({ behavior: 'smooth' }); };
  const COMMANDS = [
    ['Go to Home', 'nav', go('home')], ['Go to About', 'nav', go('about')], ['Go to Experience', 'nav', go('experience')],
    ['Go to Projects', 'nav', go('projects')], ['Go to Skills', 'nav', go('skills')], ['Go to Contact', 'nav', go('contact')],
    ['Open résumé', 'file', () => { closePal(); open('resume.pdf', '_blank'); }],
    ['Copy email', 'action', () => { closePal(); navigator.clipboard && navigator.clipboard.writeText(EMAIL).then(() => toast('Email copied ✓')); }],
    ['Send an email', 'action', () => { closePal(); location.href = 'mailto:' + EMAIL; }],
    ['Change vibe', 'theme', () => { nextVibe(); }],
    ['Open terminal', 'fun', () => { closePal(); openTerm(); }],
    ['Show: Machine Learning projects', 'filter', () => { closePal(); $('.filter[data-k=ml]').click(); go('projects')(); }],
    ['Show: NLP projects', 'filter', () => { closePal(); $('.filter[data-k=nlp]').click(); go('projects')(); }],
    ['Show: all projects', 'filter', () => { closePal(); $('.filter[data-k=all]').click(); go('projects')(); }]
  ];
  let sel = 0, shown = COMMANDS;
  function renderPal() {
    const q = pin.value.toLowerCase().trim();
    shown = COMMANDS.filter(c => c[0].toLowerCase().includes(q) || c[1].includes(q));
    sel = Math.min(sel, Math.max(0, shown.length - 1));
    plist.innerHTML = shown.map((c, i) => `<li class="${i === sel ? 'sel' : ''}" data-i="${i}">${c[0]}<small>${c[1]}</small></li>`).join('') || '<li>No match</li>';
  }
  function openPal() { pal.classList.add('open'); pal.setAttribute('aria-hidden', 'false'); pin.value = ''; sel = 0; renderPal(); setTimeout(() => pin.focus(), 10); }
  function closePal() { pal.classList.remove('open'); pal.setAttribute('aria-hidden', 'true'); }
  $('#paletteBtn').addEventListener('click', openPal);
  pal.addEventListener('click', e => { if (e.target === pal) closePal(); });
  pin.addEventListener('input', () => { sel = 0; renderPal(); });
  plist.addEventListener('click', e => { const li = e.target.closest('li[data-i]'); if (li) shown[+li.dataset.i][2](); });
  pin.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown') { sel = (sel + 1) % shown.length; renderPal(); e.preventDefault(); }
    else if (e.key === 'ArrowUp') { sel = (sel - 1 + shown.length) % shown.length; renderPal(); e.preventDefault(); }
    else if (e.key === 'Enter' && shown[sel]) shown[sel][2]();
  });

  /* ------------------------------------------------------------ TERMINAL */
  const term = $('#terminal'), tb = $('#termBody'), ti = $('#termInput');
  const hist = []; let hi = 0, booted = false;
  const print = (t, cls) => { const d = document.createElement('div'); if (cls) d.className = cls; d.textContent = t; tb.appendChild(d); tb.scrollTop = tb.scrollHeight; };
  const CMDS = {
    help: () => print('commands: about · skills · projects · experience · contact · resume · theme · matrix · whoami · sudo · clear · exit', 'm'),
    about: () => print('Ayush Bairwa — B.Tech EE @ IIT Roorkee (2027). Builds ML, NLP and agentic AI systems. Placement Coordinator at the Placement & Internship Cell.'),
    whoami: () => print('a curious engineer who ships.'),
    skills: () => print('Python · C++ · SQL · PyTorch · NumPy · Pandas · LangChain · LangGraph · RAG · NLP · GenAI · MATLAB', 'c'),
    projects: () => PROJECTS.forEach((p, i) => print(`[${i + 1}] ${p.title}  →  ${p.metric[0]} ${p.metric[1]}`)),
    experience: () => { print('• Data Science Intern, Codec Technologies (May–Jul 2026)'); print('• Placement Coordinator, IIT Roorkee (May 2025 – present)'); },
    contact: () => { print('email : ' + EMAIL, 'c'); print('phone : +91 79765 82567'); },
    resume: () => { print('opening résumé…', 'm'); open('resume.pdf', '_blank'); },
    theme: () => { nextVibe(); print('vibe switched → ' + THEMES[themeIdx], 'm'); },
    clear: () => { tb.innerHTML = ''; },
    exit: () => closeTerm(),
    sudo: () => print('nice try. permission denied — but you can hire me without root.', 'e'),
    matrix: () => { document.body.classList.add('matrixing'); matrix(); print('wake up, recruiter…', 'c'); }
  };
  function run(raw) {
    const c = raw.trim().toLowerCase(); if (!c) return;
    print('$ ' + raw, 'm'); hist.push(raw); hi = hist.length;
    const f = CMDS[c.split(' ')[0]]; f ? f() : print(`command not found: ${c}. try 'help'`, 'e');
  }
  function openTerm() {
    term.classList.add('open'); term.setAttribute('aria-hidden', 'false');
    if (!booted) { booted = true; print('Ayush OS v1.0 — type "help" to begin.', 'c'); }
    setTimeout(() => ti.focus(), 300);
  }
  function closeTerm() { term.classList.remove('open'); term.setAttribute('aria-hidden', 'true'); ti.blur(); }
  $('#termClose').addEventListener('click', closeTerm);
  ti.addEventListener('keydown', e => {
    if (e.key === 'Enter') { run(ti.value); ti.value = ''; }
    else if (e.key === 'ArrowUp') { if (hi > 0) ti.value = hist[--hi]; e.preventDefault(); }
    else if (e.key === 'ArrowDown') { ti.value = hi < hist.length - 1 ? hist[++hi] : (hi = hist.length, ''); e.preventDefault(); }
  });
  function matrix() {
    const o = document.createElement('canvas'); Object.assign(o.style, { position: 'fixed', inset: 0, zIndex: 240, pointerEvents: 'none', width: '100%', height: '100%' });
    document.body.appendChild(o); const c = o.getContext('2d'); o.width = innerWidth; o.height = innerHeight;
    const cols = Math.floor(o.width / 16), drops = Array(cols).fill(0).map(() => Math.random() * -40), t0 = performance.now();
    (function f(t) {
      c.fillStyle = 'rgba(0,0,0,.08)'; c.fillRect(0, 0, o.width, o.height); c.fillStyle = accent; c.font = '15px monospace';
      drops.forEach((y, i) => { c.fillText(String.fromCharCode(0x30A0 + Math.random() * 96), i * 16, y * 16); drops[i] = y * 16 > o.height && Math.random() > .975 ? 0 : y + 1; });
      if (t - t0 < 4500) requestAnimationFrame(f); else { o.style.transition = 'opacity .8s'; o.style.opacity = 0; setTimeout(() => o.remove(), 800); }
    })(t0);
  }

  /* ------------------------------------------------------------ KEYBOARD */
  addEventListener('keydown', e => {
    const typing = /INPUT|TEXTAREA/.test(document.activeElement.tagName);
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); pal.classList.contains('open') ? closePal() : openPal(); }
    else if (e.key === 'Escape') { closePal(); closeTerm(); }
    else if (e.key === '`' && !typing) { e.preventDefault(); term.classList.contains('open') ? closeTerm() : openTerm(); }
  });
  // konami
  const K = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a']; let ki = 0;
  addEventListener('keydown', e => { ki = e.key === K[ki] ? ki + 1 : (e.key === K[0] ? 1 : 0); if (ki === K.length) { ki = 0; toast('🎮 +30 lives. hire me?'); matrix(); } });

  console.log('%cHey there 👋', 'font-size:20px;color:#c8ff3d', '\nCurious how it works? Open the terminal with ` — or just email ' + EMAIL);
})();
