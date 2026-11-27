// BrainGym — landing.
// PT/EN copy, the nav pill, and the scroll scenes: scrolling drives the
// mascot putting itself together, a study day playing out, and a pinned phone
// changing screens. Between scenes the colour is carried by an object rather
// than cut: the mascot's cover grows into the green, the mascot comes back and
// opens into a white page, and the phone's frame widens into the black the
// page ends on. With reduced motion every scene shows its final state.
// The language choice is stored under `braingym.lang`, shared with legal.js.

(() => {
  const root = document.documentElement;
  root.classList.remove('no-js');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion) root.classList.add('rm');

  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (t) => t * t * (3 - 2 * t);
  const range = (p, a, b) => clamp((p - a) / (b - a));

  // ------------------------------------------------------------------ copy

  const KEY = 'braingym.lang';
  let lang = 'pt';

  const EN = {
    'nav.how': 'How it works',
    'nav.features': 'Features',
    'nav.pro': 'PRO',
    'nav.download': 'Get the app',
    'open.intro': 'Every day counts.',
    'open.hint': 'Scroll to build it',
    'hero.title1': 'Every day',
    'hero.title2': 'counts.',
    'hero.lead': 'Study, check in with a photo and watch your streak grow. With friends alongside, it gets a lot harder to stop.',
    'hero.store_small': 'Download on the',
    'hero.how': 'See how it works',
    'how.overline': 'How it works',
    'how.title': 'One day at a time.',
    'how.s1.title': 'Study',
    'how.s1.body': 'Run the timer or log it afterwards. Any subject counts: exams, college, languages, coding.',
    'how.s2.title': 'Check in with a photo',
    'how.s2.body': 'A photo of your desk, taken on the spot, proves the studying happened. No tapping a box and moving on.',
    'how.s3.title': 'Keep the streak',
    'how.s3.body': 'One check-in a day adds to your streak. Days turn at midnight in your time zone, and we remind you if today is still open.',
    'stage.subject': 'Math · focus',
    'stage.days': 'day streak',
    'f1.overline': 'Streak',
    'f1.title': "Don't break the chain.",
    'f1.body': 'When today is still open, the app shows how long you have until midnight. One photo and the day is safe.',
    'f2.overline': 'Challenges',
    'f2.title': 'Challenge your crew.',
    'f2.body': 'Start a challenge, invite your crew with a WhatsApp link and set up study meetups, online or in person. A ranking and a weekly goal keep everyone on pace.',
    'f3.overline': 'Feed',
    'f3.title': 'Nobody studies alone.',
    'f3.body': "Follow the people who keep you going and see your study crew first. React to check-ins, or hold ⚡ to answer with a selfie.",
    'f4.overline': 'Progress',
    'f4.title': 'Your progress, day by day.',
    'f4.body': "A map of your year of studying, records, level and achievements. All on your profile, so you can see how far you've come.",
    'pill.ends': 'Ends in 1h30min',
    'pro.title': "A bad day doesn't erase your streak.",
    'pro.body': 'PRO protects your streak once a week and unlocks everything for people who take studying seriously.',
    'pro.l1': 'Streak protection, once a week',
    'pro.l2': 'Unlimited subjects and challenges',
    'pro.l3': 'Challenges with up to 50 people',
    'pro.l4': 'Advanced stats and your full photo history',
    'pro.l5': 'Global ranking and a PRO badge on your profile',
    'pro.fine': 'The app is free. PRO is optional, comes with a free trial and can be cancelled anytime.',
    'cta.title1': 'Start today.',
    'cta.title2': 'Tomorrow already counts.',
    'cta.body': 'BrainGym is on the App Store. Free to download on iPhone.',
    'footer.privacy': 'Privacy',
    'footer.terms': 'Terms of Use',
    'footer.contact': 'Contact',
    'footer.made': 'Made in Brazil',
  };

  const PT = {};
  document.querySelectorAll('[data-i18n]').forEach((el) => { PT[el.dataset.i18n] = el.textContent; });

  function applyLang(next) {
    lang = next === 'en' ? 'en' : 'pt';
    const dict = lang === 'en' ? EN : PT;
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const text = dict[el.dataset.i18n];
      if (text) el.textContent = text;
    });
    // The store buttons are links: their accessible name follows the language too.
    document.querySelectorAll('[data-store]').forEach((el) => {
      el.setAttribute('aria-label', lang === 'en' ? 'Download on the App Store' : 'Baixar na App Store');
    });
    document.querySelectorAll('[data-lang]').forEach((btn) => btn.classList.toggle('is-active', btn.dataset.lang === lang));
    root.lang = lang === 'en' ? 'en' : 'pt-BR';
    document.title = lang === 'en' ? 'BrainGym · Every day counts.' : 'BrainGym · Cada dia conta.';
    try { localStorage.setItem(KEY, lang); } catch (_) {}
    buildWeek();
    layout();
  }

  document.querySelectorAll('[data-lang]').forEach((btn) => btn.addEventListener('click', () => applyLang(btn.dataset.lang)));

  // ----------------------------------------------------------- the mascot
  // The 2D mascot (docs/brand/marca-2d in the app repo), drawn inline in
  // index.html as separate parts. At progress 0 the parts float apart; at 1
  // they sit where the mascot has them. Each part: where it waits (dx, dy,
  // turn, scale) and the point it turns and scales around, in SVG units.

  const PARTS = [
    { name: 'back', from: { dx: 120, dy: -40, r: 14 }, at: [218, 255] },
    { name: 'cover', from: { dx: -110, dy: 30, r: -12 }, at: [196, 255] },
    { name: 'ribbon', from: { dx: 40, dy: -150, r: 28 }, at: [316, 92] },
    { name: 'legs', from: { dx: 0, dy: 90, r: 0 }, at: [204, 411] },
    { name: 'armL', from: { dx: -80, dy: 30, r: -40 }, at: [108, 262] },
    { name: 'armR', from: { dx: 80, dy: 30, r: 40 }, at: [330, 262] },
    { name: 'browL', from: { dx: -40, dy: -110, r: -30 }, at: [160, 197] },
    { name: 'browR', from: { dx: 40, dy: -110, r: 30 }, at: [240, 185] },
    { name: 'eyeL', from: { s: 0 }, at: [161, 236] },
    { name: 'eyeR', from: { s: 0 }, at: [238, 236] },
    { name: 'mouth', from: { s: 0, dy: 20 }, at: [201, 296] },
  ];
  const SPAN = 0.4;
  const STAGGER = (1 - SPAN) / (PARTS.length - 1);
  const back = (t) => { const c = 1.6; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };

  function drawMascot(svg, p) {
    if (!svg) return;
    if (!svg._parts) svg._parts = PARTS.map((part) => ({ ...part, el: svg.querySelector(`[data-part="${part.name}"]`) }));
    svg._parts.forEach((part, i) => {
      const t = clamp((p - i * STAGGER) / SPAN);
      const e = part.from.s === 0 ? back(t) : smooth(t);
      const f = part.from, [cx, cy] = part.at;
      const dx = lerp(f.dx || 0, 0, e), dy = lerp(f.dy || 0, 0, e), r = lerp(f.r || 0, 0, e);
      const k = f.s === 0 ? Math.max(0, e) : 1;
      part.el.setAttribute('transform',
        `translate(${dx.toFixed(2)} ${dy.toFixed(2)}) rotate(${r.toFixed(2)} ${cx} ${cy}) translate(${cx} ${cy}) scale(${k.toFixed(3)}) translate(${-cx} ${-cy})`);
    });
    svg.classList.toggle('is-alive', p >= 0.999);
  }

  // ---------------------------------------------------------------- scenes

  const vp = { w: 0, h: 0 };
  const sceneProgress = (el) => {
    const r = el.getBoundingClientRect();
    const total = r.height - vp.h;
    return total > 0 ? clamp(-r.top / total) : (r.top < 0 ? 1 : 0);
  };

  // 1 · Opening
  const open = document.querySelector('[data-scene="open"]');
  const mascot = document.querySelector('[data-open-mark]');
  const openSticky = document.querySelector('.s-open__sticky');
  const grow = document.querySelector('[data-open-grow]');
  const cover = mascot && mascot.querySelector('[data-part="cover"] > rect');
  // Everything but the plain cover fades before the cover grows.
  const fading = mascot ? [
    ...mascot.querySelectorAll('[data-part]:not([data-part="cover"])'),
    ...mascot.querySelectorAll('.shade'),
  ] : [];
  const intro = document.querySelector('[data-open-intro]');
  const copy = document.querySelector('[data-open-copy]');
  const hint = document.querySelector('[data-open-hint]');
  const geo = { S: 0, m: 0, startY: 0, endY: 0, copyTop: 0 };

  function layoutOpen() {
    if (!open) return;
    // The parts wait outside the mascot's box; keep the box small enough
    // for them to stay on screen.
    const S = Math.round(Math.min(vp.h * 0.5, vp.w * 0.62, 460));
    mascot.style.width = S + 'px'; mascot.style.height = S + 'px';
    const m = Math.round(clamp(vp.h * 0.17, 92, 150));
    const gap = 18;
    const hc = copy.offsetHeight;
    const total = m + gap + hc;
    const top = Math.max(72, (vp.h - total) / 2);
    Object.assign(geo, { S, m, startY: vp.h / 2 + S * 0.02, endY: top + m / 2, copyTop: top + m + gap });
    copy.style.top = geo.copyTop + 'px';
    intro.style.top = Math.max(84, geo.startY - S / 2 - 8) + 'px';
  }

  function renderOpen(p) {
    if (!open) return;
    const build = range(p, 0.02, 0.36);              // parts → mascot
    const shrink = smooth(range(p, 0.36, 0.52));     // mascot moves up and shrinks
    const reveal = smooth(range(p, 0.44, 0.58));     // copy comes in
    const g = range(p, 0.72, 1);                     // the cover grows into the green
    const fade = 1 - smooth(range(g, 0, 0.3));
    drawMascot(mascot, build);
    const k = lerp(1, geo.m / geo.S, shrink);
    const cy = lerp(geo.startY, geo.endY, shrink);
    mascot.style.transform = `translate(${vp.w / 2 - geo.S / 2}px, ${cy - geo.S / 2}px) scale(${k})`;
    intro.style.opacity = 1 - range(build, 0, 0.45);
    intro.style.transform = `translateY(${-24 * range(build, 0, 0.45)}px)`;
    copy.style.opacity = reveal * fade;
    copy.style.transform = `translate(-50%, ${36 * (1 - reveal)}px)`;
    copy.style.pointerEvents = reveal > 0.6 && fade > 0.5 ? 'auto' : 'none';
    hint.style.opacity = 1 - range(p, 0.02, 0.12);
    fading.forEach((el) => { el.style.opacity = fade; });

    if (g > 0.2 && cover) {
      const r = cover.getBoundingClientRect();
      const box = openSticky.getBoundingClientRect();
      const t = smooth(range(g, 0.25, 1));
      const radius = 34 * (r.width / 200);
      grow.style.visibility = 'visible';
      grow.style.clipPath = `inset(${lerp(r.top - box.top, 0, t)}px ${lerp(box.right - r.right, 0, t)}px ${lerp(box.bottom - r.bottom, 0, t)}px ${lerp(r.left - box.left, 0, t)}px round ${lerp(radius, 0, t)}px)`;
    } else {
      grow.style.visibility = 'hidden';
    }
  }

  // 2 · A study day
  const day = document.querySelector('[data-scene="day"]');
  const steps = [...document.querySelectorAll('[data-day-step]')];
  const layers = [...document.querySelectorAll('[data-day-layer]')];
  const clock = document.querySelector('[data-day-clock]');
  const ring = document.querySelector('[data-day-ring]');
  const photo = document.querySelector('[data-day-photo]');
  const flash = document.querySelector('[data-day-flash]');
  const check = document.querySelector('[data-day-check]');
  const count = document.querySelector('[data-day-count]');
  const week = document.querySelector('[data-day-week]');
  const dayMascot = document.querySelector('[data-day-mascot]');
  let lastStep = -1, lastFilled = -1;

  function buildWeek() {
    if (!week) return;
    const fmt = new Intl.DateTimeFormat(lang === 'en' ? 'en' : 'pt-BR', { weekday: 'narrow' });
    const today = new Date();
    week.innerHTML = '';
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today); d.setDate(today.getDate() - i);
      const el = document.createElement('span');
      el.className = 'streak__day';
      el.innerHTML = `<b>✓</b><small>${fmt.format(d).toUpperCase()}</small>`;
      week.appendChild(el);
    }
    lastFilled = -1;
  }

  // The book that ends the day: the mascot pops back in on the green, its
  // face and limbs fade until only the cover is left, the cover swings open
  // on its spine, and the white page underneath grows to fill the screen.
  const book = document.querySelector('[data-day-book]');
  const bookSvg = book && book.querySelector('svg');
  const bookCoverRect = bookSvg && bookSvg.querySelector('[data-bpart="cover"] > rect');
  const bookFading = bookSvg ? [
    ...bookSvg.querySelectorAll('[data-bpart]:not([data-bpart="cover"])'),
    ...bookSvg.querySelectorAll('.shade'),
  ] : [];
  const bookPage = document.querySelector('[data-day-page]');
  const bookCover = document.querySelector('[data-day-cover]');
  const dayText = document.querySelector('.s-day__text');
  const dayStage = document.querySelector('.s-day .stage');

  function renderBook(t) {
    if (!book) return;
    const away = 1 - smooth(range(t, 0, 0.16));
    dayText.style.opacity = away; dayStage.style.opacity = away;
    if (t <= 0) { book.style.visibility = 'hidden'; return; }
    book.style.visibility = 'visible';

    const box = book.getBoundingClientRect();
    const S = Math.round(Math.min(vp.h * 0.5, vp.w * 0.62, 420));
    bookSvg.style.width = S + 'px'; bookSvg.style.height = S + 'px';
    const pop = range(t, 0.04, 0.24);
    const k = pop < 1 ? Math.max(0, 1 + 2.6 * Math.pow(pop - 1, 3) + 1.6 * Math.pow(pop - 1, 2)) : 1;
    bookSvg.style.transform = `translate(-50%, -50%) scale(${k.toFixed(3)})`;
    const fade = 1 - smooth(range(t, 0.32, 0.46));
    bookFading.forEach((el) => { el.style.opacity = fade; });

    // From here the cover and the page are plain boxes laid over the cover.
    const open = t >= 0.46;
    bookSvg.style.visibility = open ? 'hidden' : 'visible';
    bookPage.style.visibility = bookCover.style.visibility = open ? 'visible' : 'hidden';
    if (!open) return;
    const r = bookCoverRect.getBoundingClientRect();
    const radius = 34 * (r.width / 200);
    const shadow = 10;
    const swing = smooth(range(t, 0.48, 0.7));
    const angle = -180 * swing;
    const grow = smooth(range(t, 0.68, 1));
    // Slide right by half a cover as it opens, so the open spread is centred.
    const shift = (r.width / 2) * swing;
    const x = lerp(r.left - box.left + shift, 0, grow), y = lerp(r.top - box.top, 0, grow);
    const w = lerp(r.width, box.width, grow), h = lerp(r.height, box.height, grow);
    Object.assign(bookPage.style, {
      left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px',
      borderRadius: lerp(radius, 0, grow) + 'px',
      boxShadow: `${shadow * (1 - grow)}px ${shadow * (1 - grow)}px 0 #161A18`,
      zIndex: angle < -90 ? 2 : 1,
    });
    Object.assign(bookCover.style, {
      left: (r.left - box.left + shift) + 'px', top: (r.top - box.top) + 'px', width: r.width + 'px', height: r.height + 'px',
      borderRadius: radius + 'px',
      background: angle < -90 ? '#1F8F3A' : '#45D02E',
      boxShadow: `${shadow}px ${shadow}px 0 #161A18`,
      transform: `perspective(1400px) rotateY(${angle}deg)`,
      zIndex: angle < -90 ? 1 : 2,
    });
  }

  function renderDay(pp) {
    if (!day) return;
    renderBook(range(pp, 0.68, 1));
    const p = clamp(pp / 0.66);
    const step = p < 0.34 ? 0 : p < 0.67 ? 1 : 2;
    if (step !== lastStep) {
      steps.forEach((li, i) => li.classList.toggle('is-on', i === step));
      lastStep = step;
    }
    const o = [
      1 - range(p, 0.3, 0.36),
      range(p, 0.3, 0.36) * (1 - range(p, 0.63, 0.69)),
      range(p, 0.63, 0.69),
    ];
    layers.forEach((l, i) => {
      l.style.opacity = o[i];
      l.style.transform = `scale(${0.96 + 0.04 * o[i]})`;
    });

    // Timer: a 25-minute session runs out as you scroll.
    const t = range(p, 0.02, 0.3);
    const left = Math.round(25 * 60 * (1 - t));
    clock.textContent = `${String(Math.floor(left / 60)).padStart(2, '0')}:${String(left % 60).padStart(2, '0')}`;
    ring.style.strokeDashoffset = 339.3 * (1 - t);

    // Photo: lands on the desk, flashes, gets its check.
    const ph = range(p, 0.36, 0.6);
    const drop = smooth(range(ph, 0, 0.7));
    photo.style.transform = `translateY(${(1 - drop) * 180}px) rotate(${lerp(14, -4, drop)}deg)`;
    flash.style.opacity = Math.max(0, 1 - Math.abs(ph - 0.78) / 0.08) * 0.9;
    const c = range(ph, 0.82, 1);
    check.style.transform = `scale(${c < 1 ? smooth(c) * 1.15 : 1})`;

    // Streak: the week fills in and the count climbs to seven.
    const filled = Math.min(7, Math.floor(range(p, 0.7, 0.96) * 7 + 0.0001));
    if (filled !== lastFilled) {
      [...week.children].forEach((d, i) => d.classList.toggle('is-on', i < filled));
      count.textContent = filled;
      dayMascot && dayMascot.classList.toggle('is-on', filled === 7);
      lastFilled = filled;
    }
  }

  // 3 · Features
  const feat = document.querySelector('[data-scene="feat"]');
  const chapters = [...document.querySelectorAll('[data-chapter]')];
  const screens = [...document.querySelectorAll('[data-feat-screen]')];
  const phone = document.querySelector('[data-feat-phone]');
  const pill = document.querySelector('[data-feat-pill]');
  let lastChapter = -1;

  const exit = document.querySelector('[data-feat-exit]');
  const exitStick = exit && exit.firstElementChild;
  const exitShape = document.querySelector('[data-feat-exit-shape]');
  let exitE = 0;

  // The phone (pinned on wide screens, a phone-sized shape on narrow ones)
  // widens until its black frame is the whole screen.
  function renderExit() {
    if (!exit) return;
    const r = exit.getBoundingClientRect();
    exitE = clamp(-r.top / (r.height - vp.h));
    if (exitE <= 0) { exitShape.style.visibility = 'hidden'; return; }
    let from;
    if (vp.w > 960 && phone) {
      from = phone.getBoundingClientRect();
    } else {
      const w = Math.min(330, vp.w * 0.74), h = w * 1434 / 660;
      from = { left: (vp.w - w) / 2, right: (vp.w + w) / 2, top: (vp.h - h) / 2, bottom: (vp.h + h) / 2, width: w };
    }
    const box = exitStick.getBoundingClientRect();
    const t = smooth(range(exitE, 0.2, 1));
    const radius = 54 * (from.width / 330);
    exitShape.style.visibility = 'visible';
    exitShape.style.opacity = smooth(range(exitE, 0, 0.22));
    exitShape.style.clipPath = `inset(${lerp(from.top - box.top, 0, t)}px ${lerp(box.right - from.right, 0, t)}px ${lerp(box.bottom - from.bottom, 0, t)}px ${lerp(from.left - box.left, 0, t)}px round ${lerp(radius, 0, t)}px)`;
  }

  function renderFeat(p) {
    if (!feat) return;
    let best = 0, bestD = Infinity;
    chapters.forEach((c, i) => {
      const r = c.getBoundingClientRect();
      const d = Math.abs(r.top + r.height / 2 - vp.h / 2);
      if (d < bestD) { bestD = d; best = i; }
    });
    if (best !== lastChapter) {
      chapters.forEach((c, i) => c.classList.toggle('is-on', i === best));
      screens.forEach((s, i) => s.classList.toggle('is-on', i === best));
      pill.classList.toggle('is-on', best === 0);
      lastChapter = best;
    }
    const still = 1 - exitE;
    phone.style.transform = `rotate(${lerp(-3, 3, p) * still}deg) translateY(${lerp(16, -16, p) * still}px)`;
  }

  // Parallax and the reading bar
  const parallax = [...document.querySelectorAll('[data-speed]')];
  const bar = document.querySelector('[data-scrollbar]');
  const nav = document.querySelector('[data-nav]');

  function frame() {
    ticking = false;
    const y = window.scrollY;
    nav && nav.classList.toggle('is-scrolled', y > 16);
    const max = document.documentElement.scrollHeight - vp.h;
    if (bar) bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    if (reduceMotion) return;

    if (open) { const r = open.getBoundingClientRect(); if (r.bottom > 0 && r.top < vp.h) renderOpen(sceneProgress(open)); }
    if (day) { const r = day.getBoundingClientRect(); if (r.bottom > 0 && r.top < vp.h) renderDay(sceneProgress(day)); }
    if (feat) {
      const r = feat.getBoundingClientRect();
      if (r.bottom > 0 && r.top < vp.h) { renderExit(); if (vp.w > 960) renderFeat(sceneProgress(feat)); }
    }
    parallax.forEach((el) => {
      const r = el.parentElement.getBoundingClientRect();
      const d = r.top + r.height / 2 - vp.h / 2;
      el.style.transform = `translateY(${d * parseFloat(el.dataset.speed)}px)`;
    });
  }

  let ticking = false;
  const request = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };

  function layout() {
    vp.w = window.innerWidth; vp.h = window.innerHeight;
    layoutOpen();
    // The exit layer spans the screen although it sits in the left column.
    if (exitStick) { exitStick.style.marginLeft = '0px'; exitStick.style.marginLeft = -exitStick.getBoundingClientRect().left + 'px'; }
    if (reduceMotion) {
      // Finished states, laid out once, without the colour transitions.
      renderOpen(0.65); renderDay(0.66);
      chapters.forEach((c) => c.classList.add('is-on'));
      screens.forEach((s, i) => s.classList.toggle('is-on', i === 0));
    }
    lastStep = -1; lastFilled = -1; lastChapter = -1;
    frame();
  }

  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', () => { layout(); });

  let saved = null;
  try { saved = localStorage.getItem(KEY); } catch (_) {}
  if (!saved) saved = (navigator.language || '').toLowerCase().startsWith('pt') ? 'pt' : 'en';
  applyLang(saved);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);

  // Simple reveals for the sections after the scenes.
  const targets = document.querySelectorAll('.reveal, .mark');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { threshold: 0.18, rootMargin: '0px 0px -40px 0px' });
    targets.forEach((t) => io.observe(t));
  } else {
    targets.forEach((t) => t.classList.add('is-in'));
  }

  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();
