// BrainGym · landing.
// Five scenes driven by GSAP ScrollTrigger, telling one study day:
//   1 opening (black → green: the page opens built, the mascot sitting on the
//     title; scrolling sends the copy out, the mascot dives at the camera and
//     its cover becomes the green),
//   2 one day at a time (07:40 study, 08:05 photo, 23:59 streak, then 00:00:
//     the book opens and its white page becomes the white),
//   3 features (a phone that changes screen, then goes dark and its frame
//     becomes the black),
//   4 PRO (the streak at risk, saved by the protection seal),
//   5 start today (the book closes and sits on the title).
// The mascot comes from assets/js/mascot.js (window.BGMascot, ROTEIRO §5).
// PT/EN copy lives in data-i18n; the choice is stored under `braingym.lang`,
// shared with legal.js. Reduced motion gets still scenes in their final state.
// On localhost, ?scene=<name>&p=<0..1> or ?at=<px> jumps to a point (for
// headless captures), ?lang=pt|en forces a language, ?stub=1 forces the stub.

(() => {
  const doc = document, root = doc.documentElement;
  const $ = (s, c = doc) => c.querySelector(s);
  const $$ = (s, c = doc) => [...c.querySelectorAll(s)];
  const LOCAL = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  const Q = new URLSearchParams(location.search);
  const DEBUG = LOCAL && (Q.has('at') || Q.has('scene'));
  let RM = root.classList.contains('rm');
  const KEY = 'braingym.lang';
  const STORE = 'https://apps.apple.com/app/id6834921239';

  // ------------------------------------------------------------------ copy

  const EN = {
    'open.skip': 'Skip the intro',
    'nav.how': 'How it works', 'nav.features': 'Features', 'nav.pro': 'PRO', 'nav.download': 'Get the app',
    'menu.open': 'Menu', 'menu.close': 'Close',
    'hero.title1': 'Every day', 'hero.title2': 'counts.',
    'hero.lead': 'Study, check in with a photo and watch your streak grow. With friends alongside, it gets a lot harder to stop.',
    'hero.cta': 'Get it free', 'hero.how': 'See how it works',
    'how.overline': 'How it works', 'how.title': 'One day at a time.',
    'day.t1': '07:40', 'day.t2': '08:05', 'day.t3': '23:59',
    'how.s1.title': 'Study',
    'how.s1.body': 'Run the timer or log it afterwards. Any subject counts: exams, college, languages, coding.',
    'how.s2.title': 'Check in with a photo',
    'how.s2.body': 'A photo of your desk, taken on the spot, proves the studying happened. No tapping a box and moving on.',
    'how.s3.title': 'Keep the streak',
    'how.s3.body': 'One check-in a day adds to your streak. Days turn at midnight in your time zone, and we remind you if today is still open.',
    'stage.subject': 'Math · focus', 'stage.days': 'day streak',
    'night.clock': '00:00', 'night.line': 'Tomorrow is a fresh page.',
    'f1.overline': 'Streak', 'f1.title': "Don't break the chain.",
    'f1.body': 'When today is still open, the app shows how long you have until midnight. One photo and the day is safe.',
    'f2.overline': 'Challenges', 'f2.title': 'Challenge your crew.',
    'f2.body': 'Start a challenge, invite your crew with a WhatsApp link and set up study meetups, online or in person. A ranking and a weekly goal keep everyone on pace.',
    'f3.overline': 'Feed', 'f3.title': 'Nobody studies alone.',
    'f3.body': 'Follow the people who keep you going and see your study crew first. React to check-ins, or hold ⚡︎ to answer with a selfie.',
    'f4.overline': 'Progress', 'f4.title': 'Your progress, day by day.',
    'f4.body': "A map of your year of studying, records, level and achievements. All on your profile, so you can see how far you've come.",
    'pill.ends': 'Ends in 1h30min', 'f2.sticker': '2nd place · 14 check-ins', 'f3.sticker': '+1 from Ana', 'f4.sticker': 'Record: 31 days',
    'pro.chip': 'BrainGym PRO',
    'pro.title': "A bad day <em>doesn't erase</em> your streak.",
    'pro.body': 'PRO protects your streak once a week and unlocks everything for people who take studying seriously.',
    'pro.stamp': 'Protected',
    'pro.l1': 'Streak protection, once a week', 'pro.l2': 'Unlimited subjects and challenges', 'pro.l3': 'Challenges with up to 50 people',
    'pro.l4': 'Advanced stats and your full photo history', 'pro.l5': 'Global ranking and a PRO badge on your profile',
    'pro.fine': 'The app is free. PRO is optional, comes with a free trial and can be cancelled anytime.',
    'cta.title1': '<span class="w">Start</span> <span class="w r">today.</span>',
    'cta.title2': 'Tomorrow already counts.',
    'cta.body': 'BrainGym is on the App Store. Free to download on iPhone.',
    'cta.button': 'Get it free on iPhone', 'cta.sub': 'On the App Store',
    'motion.still': 'Rather keep it still? See the static version', 'motion.anim': 'Want the motion? See the animated version',
    'footer.privacy': 'Privacy', 'footer.terms': 'Terms of Use', 'footer.contact': 'Contact', 'footer.made': 'Made in Brazil',
  };
  const PT = {};
  $$('[data-i18n]').forEach((el) => { if (!(el.dataset.i18n in PT)) PT[el.dataset.i18n] = el.textContent; });
  $$('[data-i18n-html]').forEach((el) => { PT[el.dataset.i18nHtml] = el.innerHTML; });
  const META = {
    pt: { title: 'BrainGym · Cada dia conta.', store: 'Baixar o BrainGym na App Store', sections: 'Seções', lang: 'Idioma' },
    en: { title: 'BrainGym · Every day counts.', store: 'Get BrainGym on the App Store', sections: 'Sections', lang: 'Language' },
  };
  let lang = 'pt';

  function applyLang(next) {
    lang = next === 'en' ? 'en' : 'pt';
    const dict = lang === 'en' ? EN : PT, meta = META[lang];
    $$('[data-i18n]').forEach((el) => { const t = dict[el.dataset.i18n]; if (t != null) el.textContent = t; });
    $$('[data-i18n-html]').forEach((el) => { const t = dict[el.dataset.i18nHtml]; if (t != null) el.innerHTML = t; });
    $$('[data-store]').forEach((el) => el.setAttribute('aria-label', meta.store));
    $$('.nav__links, .menu__links').forEach((el) => el.setAttribute('aria-label', meta.sections));
    $$('.lang').forEach((el) => el.setAttribute('aria-label', meta.lang));
    $$('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
    root.lang = lang === 'en' ? 'en' : 'pt-BR';
    doc.title = meta.title;
    try { localStorage.setItem(KEY, lang); } catch (_) {}
    $$('[data-week]').forEach(buildWeek);
    // App screens in the page's language (…-2d.webp / …-2d-en.webp). They
    // load lazily, so only the chosen set is ever fetched.
    $$('img[src^="/assets/app/"]').forEach((img) => {
      const src = img.getAttribute('src'), next = src.replace(/-2d(-en)?\.webp/, lang === 'en' ? '-2d-en.webp' : '-2d.webp');
      if (next !== src) img.setAttribute('src', next);
    });
  }

  const CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12.5l4 4 8-9" fill="none" stroke="#161A18" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function buildWeek(week) {
    const fmt = new Intl.DateTimeFormat(lang === 'en' ? 'en' : 'pt-BR', { weekday: 'narrow' });
    const today = new Date();
    let html = '';
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today); d.setDate(today.getDate() - i);
      html += `<span class="day"><span class="day__disc"><span class="day__fill">${CHECK}</span></span><small>${fmt.format(d).toUpperCase()}</small></span>`;
    }
    week.innerHTML = html;
  }

  // ------------------------------------------------------------- helpers

  const TL = {
    assemble: { duration: 11.5, labels: { start: 0, landed: 10, alive: 11.5 } },
    land: { duration: 3, labels: { crouch: 0, air: 0.4, land: 1.6, settle: 2.0, look: 2.4, end: 3 } },
    dive: { duration: 6, labels: { turn: 0, jump: 2.0, handoff: 6 } },
    open: { duration: 14, labels: { notice: 0, surprise: 1, clock: 1.2, swing: 3, opened: 5, laugh: 8.8, celebrate: 10, clear: 12.6, handoff: 14 } },
    close: { duration: 4, labels: { start: 0, clap: 2.2, end: 4 } },
    streak: { duration: 9, labels: { d1: 0.5, d2: 1.5, d3: 2.5, d4: 3.5, d5: 4.5, d6: 5.5, d7: 6.5, party: 7.2, end: 9 } },
    relief: { duration: 6, labels: { risk: 0, notice: 0.6, stamp: 1.0, relief: 1.6, settled: 4.4, end: 6 } },
  };
  const FEET = { x: 0.509, y: 0.978, aspect: 440 / 450 };
  // Anton metrics (em): ascent, descent, cap height. Re-measured at boot.
  const MET = { a: 1.18, d: 0.33, cap: 0.859 };

  let scroller = window, probe;
  const svh = () => (probe && probe.offsetHeight) || innerHeight;
  const getY = () => (scroller === window ? scrollY : scroller.scrollTop);
  const setY = (y) => (scroller === window ? scrollTo(0, y) : (scroller.scrollTop = y));
  const SCRUB = DEBUG ? true : 0.8;
  let cache = new Map();
  const memo = (k, fn) => () => { if (!cache.has(k)) cache.set(k, fn()); return cache.get(k); };

  // Position of `el` inside `ref` from layout offsets (transforms ignored).
  function offsetRect(el, ref) {
    let x = 0, y = 0, n = el;
    while (n && n !== ref) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
    if (n !== ref) {
      const a = el.getBoundingClientRect(), b = ref.getBoundingClientRect();
      return { x: a.left - b.left, y: a.top - b.top, w: el.offsetWidth, h: el.offsetHeight };
    }
    return { x, y, w: el.offsetWidth, h: el.offsetHeight };
  }
  // The visual lines of a title, as boxes in `ref`: from the split chars when
  // split, otherwise from the text's client rects.
  function lineBoxes(el, ref) {
    const chars = $$('.ch', el);
    const out = [];
    const add = (l, t, r, b) => {
      const row = out.find((o) => Math.abs(o.top - t) < 4);
      if (row) { row.left = Math.min(row.left, l); row.right = Math.max(row.right, r); row.bottom = Math.max(row.bottom, b); }
      else out.push({ left: l, top: t, right: r, bottom: b });
    };
    if (chars.length) {
      chars.forEach((c) => { const o = offsetRect(c, ref); if (o.w) add(o.x, o.y, o.x + o.w, o.y + o.h); });
    } else {
      const rg = doc.createRange(); rg.selectNodeContents(el);
      const base = ref.getBoundingClientRect();
      [...rg.getClientRects()].forEach((r) => { if (r.width) add(r.left - base.left, r.top - base.top, r.right - base.left, r.bottom - base.top); });
    }
    return out.sort((a, b) => a.top - b.top);
  }
  // Where a mascot box sits on a title line: the feet on the cap line, over
  // the part of the line not covered by the line above, about 1.15 × the cap
  // height tall. Returns the transform for the box (origin at the feet).
  function seatOn(lineEl, aboveEl, ref, box, maxRight) {
    const L = lineBoxes(lineEl, ref).pop();
    const cs = getComputedStyle(lineEl), F = parseFloat(cs.fontSize);
    const lh = parseFloat(cs.lineHeight) || F * 0.9;
    const capTop = L.top + (lh - (MET.a + MET.d) * F) / 2 + (MET.a - MET.cap) * F;
    let lo = L.left, hi = Math.min(L.right, maxRight);
    if (aboveEl) { const A = lineBoxes(aboveEl, ref).pop(); if (A && A.right > lo) lo = Math.max(lo, A.right + F * 0.05); }
    const fitH = Math.max(0, hi - lo) / 0.9 / FEET.aspect;
    const h = Math.max(F * 0.55, Math.min(1.15 * MET.cap * F, fitH));
    const bw = box.offsetWidth, bh = box.offsetHeight;
    const ox = box.offsetLeft + bw * FEET.x, oy = box.offsetTop + bh * FEET.y;
    return { x: (lo + hi) / 2 - ox, y: capTop - oy, s: h / bh };
  }
  const insetFrom = (stage, box, r) => {
    const L = box.offsetLeft + r.x, T = box.offsetTop + r.y;
    return `inset(${T}px ${stage.clientWidth - L - r.width}px ${stage.clientHeight - T - r.height}px ${L}px round ${r.radius}px)`;
  };
  // A couple of pixels past the edges, so the last subpixel of a growing
  // shape never leaves a hairline of the colour underneath.
  const FULL = 'inset(-2px -2px -2px -2px round 0px)';

  // Odometer: a 0–9 column per digit, rolled with yPercent.
  function odoBuild(el, text) {
    el.textContent = ''; el._cols = [];
    for (const ch of text) {
      const s = doc.createElement('span');
      if (/\d/.test(ch)) {
        s.className = 'odo__d';
        const c = doc.createElement('span'); c.className = 'odo__c';
        c.innerHTML = '<span>0</span><span>1</span><span>2</span><span>3</span><span>4</span><span>5</span><span>6</span><span>7</span><span>8</span><span>9</span>';
        s.appendChild(c); el._cols.push(c);
      } else { s.className = 'odo__s'; s.textContent = ch; }
      el.appendChild(s);
    }
    odoSet(el, text);
  }
  const digits = (t) => t.replace(/\D/g, '').split('').map(Number);
  const odoSet = (el, text) => digits(text).forEach((d, i) => gsap.set(el._cols[i], { yPercent: -10 * d }));
  function odoTo(tl, el, from, to, at, dur = 1.2, stagger = 0.12) {
    const a = digits(from);
    digits(to).forEach((d, i) => {
      if (d !== a[i]) tl.fromTo(el._cols[i], { yPercent: -10 * a[i] }, { yPercent: -10 * d, duration: dur, ease: 'power3.inOut', immediateRender: false }, at + i * stagger);
    });
  }

  let splits = [];
  function split(el, how) {
    const type = how === 'chars' ? 'lines,chars' : how === 'words' ? 'lines,words' : 'lines';
    const s = SplitText.create(el, { type, mask: 'lines', linesClass: 'ln', wordsClass: 'wd', charsClass: 'ch', aria: 'auto' });
    splits.push(s);
    return s;
  }
  // Masked reveals inside scene timelines (u = 1% of the scene).
  const IN = (tl, t, at, dur = 4, stagger = 0.4) => tl.fromTo(t, { yPercent: 130 }, { yPercent: 0, duration: dur, stagger, ease: 'power4.out' }, at);
  const OUT = (tl, t, at, dur = 3, stagger = 0.2) => tl.fromTo(t, { yPercent: 0 }, { yPercent: -130, duration: dur, stagger, ease: 'power2.in', immediateRender: false }, at);

  // ------------------------------------------------------------ mascots

  const M = {};
  const OPTS = {
    open: { ground: 'black', state: 'scattered', pointer: true },
    day: { ground: 'green' },
    feat: { ground: 'white' },
    pro: { ground: 'black', mood: 'atRisk' },
    end: { ground: 'black', state: 'open' },
  };
  const FALLBACK = { open: 'neutro', day: 'comemorando', feat: 'neutro', pro: 'neutro', end: 'acenando' };
  function flatRect(box, part) {
    const s = box.clientWidth / 440, r = part === 'page' ? [100, 114, 192, 282, 30] : [96, 110, 200, 290, 34];
    return { x: (r[0] + 20) * s, y: (r[1] - 20) * s, width: r[2] * s, height: r[3] * s, radius: r[4] * s };
  }
  // Stands in when mascot.js is missing: the brand SVG, and timelines with
  // the contract's lengths so every scene keeps its timing.
  function nullMascot(box, id) {
    box.innerHTML = `<img src="/assets/brand/mascot/${FALLBACK[id]}.svg" alt="" width="440" height="450">`;
    const none = () => gsap.timeline();
    return {
      fallback: true,
      build(name, { into, at = 0, span } = {}) {
        const tl = gsap.timeline({ paused: !into }); tl.set({}, {}, TL[name].duration);
        if (into) { if (span) tl.timeScale(TL[name].duration / span); into.add(tl, at); }
        return tl;
      },
      to: (tl) => tl, seek() {}, progressOf: (n, l) => TL[n].labels[l] / TL[n].duration,
      rect: (p) => flatRect(box, p), rectAt: (n, l, p) => flatRect(box, p),
      pose: none, setMood: none, blink: none, wink: none, lookAt: none, wave: none, hop: none, celebrate: none,
      followPointer() {}, pause() {}, resume() {}, destroy() {},
    };
  }
  function createMascots() {
    const B = window.BGMascot;
    if (B && B.TIMELINES) Object.assign(TL, B.TIMELINES);
    if (B) { FEET.x = B.CENTER_X || FEET.x; FEET.y = B.FEET_Y || FEET.y; }
    Object.keys(OPTS).forEach((id) => {
      const box = $(`[data-mascot="${id}"]`);
      let m = null;
      if (B) { try { m = B.create(box, { id, ...OPTS[id], reducedMotion: RM }); } catch (e) { report(e); } }
      M[id] = m || nullMascot(box, id);
      M[id].box = box;
    });
  }
  // Idle on only while a scene is on screen (at most two at a time).
  function live(m, on) {
    if (!m) return;
    try { on ? m.resume() : m.pause(); } catch (_) {}
    m.box.classList.toggle('is-live', on);
  }
  const safe = (fn) => { try { return fn(); } catch (e) { report(e); } };

  // -------------------------------------------------------------- scenes

  const S = {}; // scene triggers by name, for ?scene= and language swaps

  // 1 · Opening ------------------------------------------------------------
  // The page opens already built: the title, the lead, the buttons and the
  // mascot sitting on "CONTA.". Scrolling takes it apart: the copy goes up
  // and out, the mascot hops to the middle and dives at the camera.
  function sceneOpen(wide) {
    const sec = $('[data-scene="open"]'), stage = $('.s-open__stage', sec), m = M.open, box = m.box;
    const l1 = $('.l1', sec), l2 = $('.l2', sec), lead = $('.s-open__lead', sec);
    const acts = $$('.actions > .mask > *', sec);
    const grow = $('[data-grow="green"]', sec);
    safe(() => m.seek('assemble', 'alive'));
    const s1 = split(l1, 'chars'), s2 = split(l2, 'chars'), sl = split(lead, 'lines');
    gsap.set(box, { transformOrigin: '50.9% 97.8%' });

    const lastL1 = () => $$('.ln', l1).pop() || l1;
    const seat = memo('openSeat', () => seatOn(l2, wide ? l1 : lastL1(), stage, box, stage.clientWidth - 8));
    const peak = () => Math.min(0, seat().y) - svh() * 0.14;

    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: sec, start: 'top top', end: () => '+=' + svh() * (wide ? 1.7 : 1.4),
        pin: stage, scrub: SCRUB, anticipatePin: 1, invalidateOnRefresh: true,
        onToggle: (st) => live(m, st.isActive),
      },
    });
    S.open = tl.scrollTrigger;

    // 0–6: a moment as it is, then everything goes up and out.
    OUT(tl, [...s1.chars, ...s2.chars], 6, 4, 0.06);
    OUT(tl, sl.lines, 6, 3, 0.3);
    tl.fromTo(acts, { yPercent: 0 }, { yPercent: -150, duration: 3, stagger: 0.3, ease: 'power2.in', immediateRender: false }, 7);
    m.build('land', { into: tl, at: 6, span: 8 });
    const air = 6 + 8 * m.progressOf('land', 'air'), lnd = 6 + 8 * m.progressOf('land', 'land'), h = (lnd - air) / 2;
    // From the seat (rendered at once, so the first frame is the built page).
    tl.fromTo(box, { x: () => seat().x, scale: () => seat().s }, { x: 0, scale: 1, duration: lnd - air, ease: 'power1.inOut' }, air)
      .fromTo(box, { y: () => seat().y }, { y: peak, duration: h, ease: 'power2.out' }, air)
      .fromTo(box, { y: peak }, { y: 0, duration: h, ease: 'power2.in', immediateRender: false }, air + h);

    // 14–42: dive at the camera; the cover grows into the green.
    m.build('dive', { into: tl, at: 14, span: 14, params: { scale: wide ? 2.4 : 2.0 } });
    tl.fromTo(grow,
      { visibility: 'visible', clipPath: () => insetFrom(stage, box, m.rectAt('dive', 'handoff', 'cover')) },
      { visibility: 'visible', clipPath: FULL, duration: 14, ease: 'bg.inOut', immediateRender: false }, 26);
    tl.set(box, { autoAlpha: 0 }, 26.01);
    // Scene 2 waits underneath; let it show once the green is whole.
    tl.set(stage, { autoAlpha: 0 }, 40);
  }

  // 2 · One day at a time -----------------------------------------------------
  function sceneDay(wide) {
    const sec = $('[data-scene="day"]'), stage = $('.s-day__stage', sec), m = M.day, box = m.box;
    const head = $('[data-day-head]', sec), label = $('.s-day__label .mask > span', sec), title = $('.s-day__title', sec);
    const time = $('[data-odo-time]', sec), steps = $$('[data-step]', sec), card = $('[data-card]', sec);
    const cardLabel = $('[data-card-label]', card), timer = $('[data-timer]', card);
    const ring = $('[data-ring]', card), track = $('[data-ring-track]', card), desk = $('[data-desk]', card);
    const photo = $('[data-photo]', card), check = $('[data-check]', card), flash = $('[data-flash]', card);
    const count = $('[data-odo-count]', card), days = $('.card__days .mask > span', card);
    const discs = $$('.day', card), fills = $$('.day__fill', card);
    const clockA = $('[data-clock-a]', sec), clockB = $('[data-clock-b]', sec), line = $('.s-day__line', sec), grow = $('[data-grow="white"]', sec);

    safe(() => m.seek('open', 'notice'));
    odoBuild(time, '07:40'); odoBuild(count, '0');
    gsap.set(clockB, { yPercent: 110 });
    timer.textContent = '25:00';
    const sT = split(title, 'words');
    const sS = steps.map((li) => [...split($('h3', li), 'lines').lines, ...split($('.t-body', li), 'lines').lines]);
    const sN = split(line, 'words');
    gsap.set(box, { transformOrigin: '50.9% 97.8%' });

    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: sec, start: 'top top', end: () => '+=' + svh() * (wide ? 8.6 : 7.2),
        pin: stage, scrub: SCRUB, anticipatePin: 1, invalidateOnRefresh: true,
        onToggle: (st) => { live(m, st.isActive); if (st.isActive) warmShots(); },
      },
    });
    S.day = tl.scrollTrigger;
    tl.addLabel('content', 15); // the title, the card and 07:40 Estude are in: where "Como funciona" lands

    // 0–11: title, then it becomes the header; the card rises, the mascot drops in.
    IN(tl, label, 0, 3, 0);
    IN(tl, sT.words, 0.5, 5, 0.25);
    OUT(tl, label, 6, 2, 0);
    const hs = wide ? 0.4 : 0.42;
    tl.to(head, { y: () => (wide ? 100 : 86) - head.offsetTop - title.offsetTop * hs, scale: hs, duration: 5, ease: 'bg.out' }, 6);
    tl.fromTo(card, { y: () => svh() * 1.1, rotation: 4 }, { y: 0, rotation: 0, duration: 5, ease: 'bg.out' }, 6);
    const foot = memo('dayFoot', () => {
      // The same size beside the card as before the night mascot shrank.
      const W = stage.clientWidth, H = svh();
      const s = (wide ? 0.42 : 0.38) * (wide ? Math.min(H * 0.58, W * 0.46, 520) : Math.min(H * 0.44, W * 0.82)) / box.offsetHeight;
      const fx = card.offsetLeft + (wide ? card.offsetWidth * 0.02 : card.offsetWidth * 0.04), fy = card.offsetTop + card.offsetHeight + 4;
      return { x: fx - (box.offsetLeft + box.offsetWidth * FEET.x), y: fy - (box.offsetTop + box.offsetHeight * FEET.y), s };
    });
    m.build('land', { into: tl, at: 6, span: 5 });
    const air = 6 + 5 * m.progressOf('land', 'air'), lnd = 6 + 5 * m.progressOf('land', 'land');
    tl.fromTo(box, { x: () => foot().x, scale: () => foot().s, y: () => foot().y - svh() }, { x: () => foot().x, scale: () => foot().s, y: () => foot().y - svh(), duration: 0.01 }, 0)
      .fromTo(box, { y: () => foot().y - svh() }, { y: () => foot().y, duration: lnd - air, ease: 'power2.in', immediateRender: false }, air);

    // 11–30: 07:40, study. The ring fills while 25:00 runs out.
    IN(tl, time, 11, 3, 0);
    IN(tl, sS[0], 11.5, 3, 0.4);
    IN(tl, [cardLabel, timer], 11, 2.5, 0.5);
    tl.fromTo(ring, { strokeDashoffset: 741.4 }, { strokeDashoffset: 0, duration: 14 }, 14);
    let last = '';
    tl.fromTo({ v: 0 }, { v: 0 }, {
      v: 1, duration: 14,
      onUpdate() {
        const left = Math.round(1500 * (1 - this.targets()[0].v));
        const t = `${String(Math.floor(left / 60)).padStart(2, '0')}:${String(left % 60).padStart(2, '0')}`;
        if (t !== last) { timer.textContent = t; last = t; }
      },
    }, 14);
    m.to(tl, 12, { mood: 'focus' }, { duration: 1 });
    m.to(tl, 28, { mood: 'celebrate', armL: 225, armR: 100 }, { duration: 1 });
    m.to(tl, 29.5, { mood: 'neutral' }, { duration: 0.5 });

    // 30–48: 08:05, the photo. The ring turns into the photo's frame.
    OUT(tl, sS[0], 30, 2, 0.15);
    odoTo(tl, time, '07:40', '08:05', 30, 2.4, 0.2);
    IN(tl, sS[1], 32, 3, 0.4);
    OUT(tl, [cardLabel, timer], 29, 2, 0.3);
    tl.to(track, { autoAlpha: 0, duration: 0.6 }, 29.4)
      .set(ring, { strokeDasharray: 'none' }, 29.95)
      .to(ring, { morphSVG: 'M97 108 H283 A22 22 0 0 1 305 130 V370 A22 22 0 0 1 283 392 H97 A22 22 0 0 1 75 370 V130 A22 22 0 0 1 97 108 Z', duration: 4, ease: 'bg.inOut' }, 30)
      .set(photo, { autoAlpha: 1 }, 34)
      .fromTo(photo, { yPercent: -170, rotation: -14 }, { yPercent: 0, rotation: -4, duration: 6, ease: 'bg.out', immediateRender: false }, 34)
      .call(() => {
        if (tl.scrollTrigger && tl.scrollTrigger.direction > 0) {
          gsap.fromTo(flash, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.07, yoyo: true, repeat: 1, ease: 'power1.out', overwrite: true });
          safe(() => m.hop({ height: 16 }));
        }
      }, null, 41)
      .fromTo(check, { scale: 0 }, { scale: 1, duration: 2, ease: 'back.out(3)', immediateRender: false }, 43);
    m.to(tl, 40.5, { mood: 'wow', armR: 62 }, { duration: 0.6 });
    m.to(tl, 44, { mood: 'neutral', armR: 62 }, { duration: 0.6 });

    // 48–66: 23:59, the streak. The week fills, one hop a day.
    OUT(tl, sS[1], 48, 2, 0.15);
    odoTo(tl, time, '08:05', '23:59', 48, 2.4, 0.2);
    IN(tl, sS[2], 50, 3, 0.4);
    tl.to(desk, { xPercent: -120, rotation: -10, duration: 3, ease: 'power2.in' }, 48);
    IN(tl, count, 50, 3, 0);
    IN(tl, days, 50.6, 2.4, 0);
    tl.fromTo(discs, { scale: 0 }, { scale: 1, duration: 1.6, stagger: 0.2, ease: 'back.out(2.2)' }, 50.8);
    m.build('streak', { into: tl, at: 53, span: 13 });
    const col = count._cols[0];
    fills.forEach((f, i) => {
      const at = 53 + 13 * m.progressOf('streak', 'd' + (i + 1)) - 0.3;
      tl.fromTo(f, { scale: 0 }, { scale: 1, duration: 1, ease: 'back.out(2.2)', immediateRender: false }, at);
      tl.fromTo(col, { yPercent: -10 * i }, { yPercent: -10 * (i + 1), duration: 0.8, ease: 'power3.inOut', immediateRender: false }, at);
    });

    // 66–72: the day ends. The card falls away, the mascot walks to the
    // middle and the giant 23:59 rises behind it.
    OUT(tl, sS[2], 66, 2, 0.15);
    OUT(tl, time, 66, 2, 0);
    tl.to(card, { y: () => stage.clientHeight - card.offsetTop + 80, rotation: 8, duration: 4, ease: 'power2.in' }, 66)
      .to(box, { x: 0, y: 0, scale: 1, duration: 6, ease: 'bg.out' }, 66);
    IN(tl, clockA, 67, 4, 0);

    // 72–94: the book opens. On its cue the whole time turns over, 23:59 up
    // and out and 00:00 in from below, so it never reads as loose digits.
    m.build('open', { into: tl, at: 72, span: 22 });
    const at = (l) => 72 + 22 * m.progressOf('open', l);
    tl.fromTo(clockA, { yPercent: 0 }, { yPercent: -110, duration: 1.4, ease: 'power3.inOut', immediateRender: false }, at('clock'))
      .fromTo(clockB, { yPercent: 110 }, { yPercent: 0, duration: 1.4, ease: 'power3.inOut', immediateRender: false }, at('clock'));
    IN(tl, sN.words, at('laugh'), 2.4, 0.3);

    // 94–100: the white page grows into the next scene.
    tl.fromTo(grow,
      { visibility: 'visible', clipPath: () => insetFrom(stage, box, m.rectAt('open', 'handoff', 'page')) },
      { visibility: 'visible', clipPath: FULL, duration: 6, ease: 'bg.inOut', immediateRender: false }, 94);
    tl.set(box, { autoAlpha: 0 }, 94.01);
    OUT(tl, sN.words, 98, 2, 0.1);
  }

  // Screens load once the day scene starts, decoded before the phone shows.
  let warmed = false;
  function warmShots() {
    if (warmed) return; warmed = true;
    $$('.s-feat img[loading="lazy"]').forEach((img) => { img.loading = 'eager'; if (img.decode) img.decode().catch(() => {}); });
  }

  // 3 · Features ---------------------------------------------------------------
  function sceneFeat(wide) {
    const sec = $('[data-scene="feat"]'), chapters = $$('[data-chapter]', sec), last = chapters[3];
    const grow = $('[data-grow="black"]', sec), m = M.feat, box = m.box;
    const layer = $('.s-feat__layer', sec), rig = $('[data-rig]', sec), phone = $('[data-phone]', sec), shadow = $('[data-phone-shadow]', sec);
    const screens = $$('[data-screen]', sec), stickers = $$('[data-sticker]', sec);
    const T = chapters.map((ch) => ({
      label: $('.t-label .mask > span', ch),
      lines: [...split($('.t-display', ch), 'lines').lines, ...split($('.t-body', ch), 'lines').lines],
      shot: $('.chapter__shot', ch), phone: $('.phone', ch), sticker: $('.chapter__shot .sticker', ch),
    }));

    const chapterTl = [];
    // Chapter 4 holds while the phone goes dark and its frame becomes the black.
    const xt = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: last, start: 'top top', end: () => '+=' + svh() * (wide ? 1.2 : 1), pin: true, scrub: SCRUB, anticipatePin: 1, invalidateOnRefresh: true,
        // Hand chapter 4 over to the exit: finish its entrance and stop any
        // live tweens on what the exit animates.
        onEnter: () => {
          if (chapterTl[3]) chapterTl[3].progress(1);
          [...stickers, ...screens].forEach((el) => gsap.getTweensOf(el).forEach((t) => t.progress(1)));
        },
      },
    });
    S.featExit = xt.scrollTrigger;
    S.feat = ScrollTrigger.create({ trigger: sec, start: 'top top', endTrigger: last, end: 'top top' });

    if (wide) {
      gsap.fromTo(phone, { rotation: -2 }, { rotation: 2, ease: 'none', scrollTrigger: { trigger: sec, start: 'top bottom', endTrigger: last, end: 'top top', scrub: SCRUB } });
      gsap.set(screens, { y: 0, yPercent: 100, zIndex: 0 }); gsap.set(screens[0], { yPercent: 0, zIndex: 1 });
      gsap.set(stickers, { autoAlpha: 0 });
      gsap.set(box, { x: 0, rotation: 0 });
    } else {
      gsap.set(box, { x: 0, rotation: 0 });
    }

    // Chapters: on wide screens each one comes in (and swaps the phone's
    // screen) when its middle crosses 60% of the screen; on phones, where a
    // chapter is taller than the screen, as soon as its top is well in view.
    let cur = -1;
    // Live tweens are tracked and replaced by hand: `overwrite` would also
    // kill the exit timeline's tweens on the same elements.
    const live1 = new Map();
    const once = (el, tw) => { const old = live1.get(el); if (old) old.kill(); live1.set(el, tw); return tw; };
    const showSticker = (el) => el && once(el, gsap.fromTo(el, { autoAlpha: 0, scale: 0.6, rotation: -8, y: 0 }, { autoAlpha: 1, scale: 1, rotation: 0, duration: 0.5, ease: 'back.out(2.2)' }));
    const hideSticker = (el) => el && once(el, gsap.to(el, { autoAlpha: 0, scale: 0.8, y: -20, duration: 0.25, ease: 'power2.in' }));
    const peek = (on) => {
      once(box, gsap.to(box, on ? { x: () => box.offsetWidth * 0.6, rotation: 8, duration: 0.55, ease: 'back.out(2)' } : { x: 0, rotation: 0, duration: 0.35, ease: 'power2.in' }));
      safe(() => { if (on) { m.pose({ mood: 'love' }); m.hop({ height: 18 }); } else m.pose({ mood: 'neutral' }); });
    };
    // The new screen scrolls up into the phone over the old one, which
    // drifts up a quarter and is parked below again.
    function swapScreen(i, prev, dir) {
      screens.forEach((el) => { const old = live1.get(el); if (old) old.kill(); live1.delete(el); });
      screens.forEach((el, k) => { if (k !== i && k !== prev) gsap.set(el, { yPercent: 100, zIndex: 0 }); });
      if (prev < 0 || prev === i) { gsap.set(screens[i], { yPercent: 0, zIndex: 2 }); return; }
      if (dir > 0) {
        gsap.set(screens[prev], { zIndex: 1 });
        once(screens[i], gsap.fromTo(screens[i], { yPercent: 100, zIndex: 2 }, { yPercent: 0, duration: 0.7, ease: 'power3.inOut' }));
        once(screens[prev], gsap.fromTo(screens[prev], { yPercent: 0 }, { yPercent: -25, duration: 0.7, ease: 'power3.inOut', onComplete: () => gsap.set(screens[prev], { yPercent: 100, zIndex: 0 }) }));
      } else {
        gsap.set(screens[prev], { zIndex: 2 });
        once(screens[i], gsap.fromTo(screens[i], { yPercent: -25, zIndex: 1 }, { yPercent: 0, duration: 0.7, ease: 'power3.inOut' }));
        once(screens[prev], gsap.fromTo(screens[prev], { yPercent: 0 }, { yPercent: 100, duration: 0.7, ease: 'power3.inOut', onComplete: () => gsap.set(screens[prev], { zIndex: 0 }) }));
      }
    }
    let shown = 0;
    function activate(i, dir) {
      if (i === cur) return;
      const prev = cur; cur = i;
      if (wide) {
        const next = Math.max(0, i);
        if (next !== shown) { swapScreen(next, shown, dir); shown = next; }
        if (prev >= 0) hideSticker(stickers[prev]);
        if (i >= 0) showSticker(stickers[i]);
      }
      if ((prev === 2) !== (i === 2)) peek(i === 2);
    }
    chapters.forEach((ch, i) => {
      const x = T[i];
      const t = gsap.timeline({ paused: true });
      t.fromTo(x.label, { yPercent: 130 }, { yPercent: 0, duration: 0.5, ease: 'power4.out' }, 0)
        .fromTo(x.lines, { yPercent: 130 }, { yPercent: 0, duration: 0.85, stagger: 0.08, ease: 'power4.out' }, 0.05);
      if (!wide) {
        t.fromTo(x.phone, { y: 80 }, { y: 0, duration: 0.9, ease: 'power4.out' }, 0)
          .fromTo(x.sticker, { autoAlpha: 0, scale: 0.6, rotation: -8 }, { autoAlpha: 1, scale: 1, rotation: 0, duration: 0.5, ease: 'back.out(2.2)' }, 0.35);
      }
      chapterTl.push(t);
      ScrollTrigger.create({
        trigger: ch, start: wide ? 'center 60%' : 'top 72%', fastScrollEnd: true,
        onEnter: () => { t.play(); activate(i, 1); },
        onLeaveBack: () => { t.reverse(); activate(i - 1, -1); },
      });
    });
    ScrollTrigger.create({ trigger: sec, start: 'top bottom', end: 'bottom top', onToggle: (st) => { live(m, st.isActive); if (st.isActive) warmShots(); } });

    // The exit.
    // Hand chapter 4 over to the exit: finish its entrance and stop any
    // live tweens on what the exit animates.
    const L = T[3], z = 0.01;
    OUT(xt, L.lines, z, 8, 0.5);
    OUT(xt, L.label, z, 4, 0);
    if (wide) {
      const final = memo('rigFinal', () => {
        const w = rig.offsetWidth, h = rig.offsetHeight, x = layer.clientWidth / 2 - w / 2, y = rig.offsetTop;
        return { x, y, w, h, dx: x - rig.offsetLeft, r: w * 0.16 };
      });
      xt.fromTo(stickers[3], { autoAlpha: 1, scale: 1, y: 0 }, { autoAlpha: 0, scale: 0.8, y: -20, duration: 4, immediateRender: false }, z)
        .fromTo(rig, { x: 0, rotation: 0 }, { x: () => final().dx, rotation: -2, duration: 20, ease: 'bg.inOut', immediateRender: false }, z)
        .fromTo(shadow, { x: 12, y: 12 }, { x: 0, y: 0, duration: 20, ease: 'bg.inOut', immediateRender: false }, z)
        .fromTo(screens[3], { yPercent: 0 }, { yPercent: 100, duration: 12, ease: 'power2.in', immediateRender: false }, 20)
        .fromTo(grow, {
          visibility: 'visible',
          clipPath: () => { const f = final(), W = last.clientWidth, H = last.clientHeight; return `inset(${f.y}px ${W - f.x - f.w}px ${H - f.y - f.h}px ${f.x}px round ${f.r}px)`; },
        }, { visibility: 'visible', clipPath: FULL, duration: 68, ease: 'bg.inOut', immediateRender: false }, 32)
        .set(rig, { autoAlpha: 0 }, 32.01);
    } else {
      const shot = L.shot, cut = L.phone, scr = $('[data-cut-screen]', last);
      const vis = memo('cutVis', () => {
        const o = offsetRect(cut, last), h = o.h * 0.62, H = last.clientHeight;
        const dy = H / 2 - (o.y + h / 2);
        return { x: o.x, y: o.y + dy, w: o.w, h, dy, r: o.w * 0.16 };
      });
      xt.fromTo(L.sticker, { autoAlpha: 1, scale: 1 }, { autoAlpha: 0, scale: 0.8, duration: 4, immediateRender: false }, z)
        .fromTo(shot, { y: 0 }, { y: () => vis().dy, duration: 20, ease: 'bg.inOut', immediateRender: false }, z)
        .fromTo(scr, { yPercent: 0 }, { yPercent: 100, duration: 12, ease: 'power2.in', immediateRender: false }, 20)
        .fromTo(grow, {
          visibility: 'visible',
          clipPath: () => { const v = vis(), W = last.clientWidth, H = last.clientHeight; return `inset(${v.y}px ${W - v.x - v.w}px ${H - v.y - v.h}px ${v.x}px round ${v.r}px ${v.r}px 0px 0px)`; },
        }, { visibility: 'visible', clipPath: 'inset(0px 0px 0px 0px round 0px 0px 0px 0px)', duration: 68, ease: 'bg.inOut', immediateRender: false }, 32)
        .set(shot, { autoAlpha: 0 }, 32.01);
    }
    // PRO waits underneath; let it show once the black is whole.
    xt.set(sec, { autoAlpha: 0 }, 100);
  }

  // 4 · PRO ------------------------------------------------------------------------
  function scenePro(wide) {
    const sec = $('[data-scene="pro"]'), stage = $('.s-pro__stage', sec), top = $('.s-pro__top', sec), m = M.pro, box = m.box;
    const chip = $('[data-chip]', sec), title = $('#pro-title'), links = $$('.chain li', sec);
    const seal = $('[data-seal]', sec), stamp = $('[data-stamp] .mask > span', sec);
    const lead = $('.s-pro__lead', sec), items = $$('.s-pro__list li', sec), fine = $('.s-pro__fine', sec);
    safe(() => m.seek('relief', 'risk'));
    const sT = split(title, 'words');
    const sL = split(lead, 'lines').lines, sI = items.map((li) => split($('.t-body', li), 'lines').lines), sF = split(fine, 'lines').lines;
    const ticks = items.map((li) => $('.tick', li));

    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: sec, start: 'top top', end: () => '+=' + svh() * (wide ? 1.8 : 1.6),
        pin: wide ? stage : top, scrub: SCRUB, anticipatePin: 1, invalidateOnRefresh: true,
        onToggle: (st) => live(m, st.isActive || (!wide && st.progress === 1)),
      },
    });
    S.pro = tl.scrollTrigger;
    tl.addLabel('content', 26); // title, chain, mascot and lead are in: where "PRO" lands
    tl.fromTo(chip, { scale: 0, rotation: -10 }, { scale: 1, rotation: 0, duration: 5, ease: 'back.out(2.2)' }, 0);
    IN(tl, sT.words, 1, 6, 0.4);
    tl.fromTo($$('svg', $('[data-chain]', sec)).filter((s) => !s.closest('[data-seal]')), { scale: 0 }, { scale: 1, duration: 3, stagger: 1, ease: 'back.out(2.2)' }, 8)
      .fromTo(links.slice(1), { '--k': 0 }, { '--k': 1, duration: 2, stagger: 1 }, 9)
      .fromTo(box, { yPercent: 105 }, { yPercent: 0, duration: 10, ease: 'bg.out' }, 9);
    m.to(tl, 22, { look: { x: -0.6, y: 0.7 } }, { duration: 2 });
    m.build('relief', { into: tl, at: 35, span: 20, params: { stampAt: { nx: -0.6, ny: 0.7 } } });
    const st = 35 + 20 * m.progressOf('relief', 'stamp');
    tl.fromTo(seal, { autoAlpha: 0, scale: 2, rotation: -25 }, { autoAlpha: 1, scale: 1, rotation: 0, duration: 2.4, ease: 'back.out(2.4)' }, st);
    IN(tl, stamp, st + 1, 2, 0);

    if (wide) {
      IN(tl, sL, 20, 5, 0.8);
      items.forEach((li, i) => {
        const at = 55 + i * 6;
        tl.fromTo(li, { '--k': 0 }, { '--k': 1, duration: 3, ease: 'power2.out' }, at);
        IN(tl, sI[i], at + 0.6, 4, 0.5);
        tl.fromTo(ticks[i], { scale: 0 }, { scale: 1, duration: 2, ease: 'back.out(3)' }, at + 1);
      });
      IN(tl, sF, 86, 5, 0.6);
    } else {
      // On phones the copy comes after the pinned block, revealed as it arrives.
      const reveal = (trigger, build) => {
        const t = gsap.timeline({ paused: true }); build(t);
        ScrollTrigger.create({ trigger, start: 'top 85%', fastScrollEnd: true, onEnter: () => t.play(), onLeaveBack: () => t.reverse() });
      };
      reveal(lead, (t) => t.fromTo(sL, { yPercent: 130 }, { yPercent: 0, duration: 0.8, stagger: 0.08, ease: 'power4.out' }));
      items.forEach((li, i) => reveal(li, (t) => t.fromTo(li, { '--k': 0 }, { '--k': 1, duration: 0.5, ease: 'power2.out' })
        .fromTo(sI[i], { yPercent: 130 }, { yPercent: 0, duration: 0.7, stagger: 0.08, ease: 'power4.out' }, 0.1)
        .fromTo(ticks[i], { scale: 0 }, { scale: 1, duration: 0.4, ease: 'back.out(3)' }, 0.15)));
      reveal(fine, (t) => t.fromTo(sF, { yPercent: 130 }, { yPercent: 0, duration: 0.7, stagger: 0.08, ease: 'power4.out' }));
    }
  }

  // 5 · Start today ---------------------------------------------------------------
  function sceneEnd(wide) {
    const sec = $('[data-scene="end"]'), inner = $('.s-end__inner', sec), m = M.end, box = m.box;
    const words = $$('.l1 .w', sec), l2 = $('.l2', sec), body = $('.s-end__foot .t-body', sec);
    const btn = $('[data-end-button]', sec), sub = $('.s-end__sub', sec), motion = $('[data-motion-toggle]', sec);
    safe(() => m.seek('close', 'start'));
    const sW = words.map((w) => split(w, 'chars')), s2 = split(l2, 'words'), sB = split(body, 'lines');
    gsap.set(box, { transformOrigin: '50.9% 97.8%' });

    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: sec, start: 'top 80%', end: 'top 10%', scrub: SCRUB, invalidateOnRefresh: true },
    });
    S.end = tl.scrollTrigger;
    ScrollTrigger.create({ trigger: sec, start: 'top bottom', end: 'bottom top', onToggle: (st) => live(m, st.isActive) });

    m.build('close', { into: tl, at: 0, span: 35 });
    IN(tl, sW[0].chars, 20, 10, 0.9);
    IN(tl, sW[1].chars, 26, 10, 0.9);
    const seat = memo('endSeat', () => seatOn(words[1], words[0], inner, box, inner.clientWidth - 8));
    m.build('land', { into: tl, at: 38, span: 14 });
    const air = 38 + 14 * m.progressOf('land', 'air'), lnd = 38 + 14 * m.progressOf('land', 'land'), h = (lnd - air) / 2;
    tl.to(box, { x: () => seat().x, scale: () => seat().s, duration: lnd - air, ease: 'power1.inOut' }, air)
      .to(box, { y: () => Math.min(0, seat().y) - svh() * 0.1, duration: h, ease: 'power2.out' }, air)
      .to(box, { y: () => seat().y, duration: h, ease: 'power2.in' }, air + h);
    IN(tl, s2.words, 50, 10, 1.2);
    IN(tl, sB.lines, 70, 10, 1.5);
    tl.fromTo([btn, sub, motion], { yPercent: 130 }, { yPercent: 0, duration: 10, stagger: 4, ease: 'power4.out' }, 76);

    ScrollTrigger.create({
      trigger: sec, start: 'top 20%', once: true,
      onEnter: () => safe(() => { m.wave({ times: 3 }); m.followPointer(true); }),
    });
  }

  // Reduced motion: still scenes in their final state ------------------------------
  function buildStatic(wide) {
    const open = $('.s-open__stage'), title = $('.s-open__title');
    safe(() => M.open.seek('assemble', 'alive'));
    const sO = seatOn($('.l2', title), wide ? $('.l1', title) : $('.l1', title), open, M.open.box, open.clientWidth - 8);
    gsap.set(M.open.box, { transformOrigin: '50.9% 97.8%', x: sO.x, y: sO.y, scale: sO.s });

    // Three cards, one per step, each in its finished state.
    const steps = $$('[data-step]'), card = $('[data-card]');
    steps.forEach((li, i) => {
      let c = $('.card', li);
      if (!c) { c = card.cloneNode(true); li.appendChild(c); }
      const hideIf = (sel, on) => $$(sel, c).forEach((e) => { e.style.display = on ? 'none' : ''; });
      hideIf('.card__label, .card__timer', i !== 0);
      hideIf('.card__track, .card__ring', i !== 0);
      hideIf('.card__photo, .card__check', i !== 1);
      hideIf('.card__streak', i !== 2);
      if (i === 0) { $('[data-timer]', c).textContent = '00:00'; $('[data-ring]', c).style.strokeDashoffset = '0'; }
      if (i === 1) { $('[data-photo]', c).style.transform = 'rotate(-4deg)'; }
      if (i === 2) {
        odoBuild($('[data-odo-count]', c), '7');
        buildWeek($('[data-week]', c));
        const cheer = $('.s-day__cheer'); if (cheer && !c.contains(cheer)) c.appendChild(cheer);
      }
    });
    safe(() => M.day.seek('open', 'celebrate'));

    const slot = $('[data-feat-slot]'); if (slot && M.feat.box.parentElement !== slot) slot.appendChild(M.feat.box);
    safe(() => M.feat.setMood('love'));
    safe(() => M.pro.seek('relief', 'settled'));

    const inner = $('.s-end__inner'), words = $$('.l1 .w', inner);
    safe(() => M.end.seek('close', 'end'));
    const sE = seatOn(words[1], words[0], inner, M.end.box, inner.clientWidth - 8);
    gsap.set(M.end.box, { transformOrigin: '50.9% 97.8%', x: sE.x, y: sE.y, scale: sE.s });
  }

  // ------------------------------------------------------------------ build

  let mm = null;
  function placeFeatMascot(wide) {
    const box = M.feat.box, target = wide && !RM ? $('[data-rig]') : $('[data-feat-slot]');
    if (target && box.parentElement !== target) target.insertBefore(box, target.firstChild);
  }
  function navTrigger() {
    const nav = $('[data-nav]');
    ScrollTrigger.create({ start: 16, end: 'max', onToggle: (st) => nav.classList.toggle('is-scrolled', st.isActive) });
    nav.classList.toggle('is-scrolled', getY() > 16);
  }
  function build() {
    mm = gsap.matchMedia();
    mm.add({ wide: '(min-width: 960px)', narrow: '(max-width: 959px)' }, (ctx) => {
      const wide = ctx.conditions.wide;
      cache = new Map();
      placeFeatMascot(wide);
      navTrigger();
      if (RM) { safe(() => buildStatic(wide)); warmShots(); return () => {}; }
      [sceneOpen, sceneDay, sceneFeat, scenePro, sceneEnd].forEach((fn) => safe(() => fn(wide)));
      Object.keys(M).forEach((k) => live(M[k], k === 'open' && getY() < svh()));
      return () => { splits.forEach((s) => { try { s.revert(); } catch (_) {} }); splits = []; };
    });
  }

  // Tear down, (re)apply the copy, rebuild and return to the same moment of
  // the same scene. Used for the language swap and when the width changes
  // (lines are split on the real width, so they must be split again).
  function rebuild(next = lang) {
    const entry = Object.entries(S).find(([, st]) => st && st.isActive);
    const snap = entry ? { name: entry[0], p: entry[1].progress } : { y: getY() };
    if (mm) mm.revert();
    Object.keys(S).forEach((k) => delete S[k]);
    applyLang(next);
    build();
    ScrollTrigger.refresh();
    const st = snap.name && S[snap.name];
    setY(st ? st.start + snap.p * (st.end - st.start) : snap.y);
    ScrollTrigger.update();
  }
  function setLang(next) {
    if (next === lang) return;
    if (!window.gsap || RM) { applyLang(next); return; }
    requestAnimationFrame(() => rebuild(next));
  }
  let lastW = innerWidth, resizeT = 0;
  function onResize() {
    if (DEBUG || innerWidth === lastW) return;
    clearTimeout(resizeT);
    resizeT = setTimeout(() => { lastW = innerWidth; rebuild(); }, 250);
  }

  // --------------------------------------------------------------- anchors

  // A section's link lands where its content is on screen, not on the frame
  // where the scene starts (a plain colour, with the copy still to come).
  const sceneAt = (st, label) => {
    const a = st && st.animation;
    if (!a || !(label in a.labels)) return st ? st.start : null;
    return st.start + (st.end - st.start) * (a.labels[label] / a.duration());
  };
  const ANCHOR = {
    'como-funciona': () => sceneAt(S.day, 'content'),
    recursos: () => S.feat && S.feat.start,
    pro: () => sceneAt(S.pro, 'content'),
    // The end scene finished: the App Store button on screen if it fits,
    // but never with the title cut under the nav.
    baixar: () => {
      if (!S.end) return null;
      const y = getY(), top = $('.s-end__title').getBoundingClientRect().top + y;
      const cta = $('.s-end__cta'), bottom = cta ? cta.getBoundingClientRect().bottom + y : 0;
      const line = $('.nav__bar').getBoundingClientRect().bottom + 28;
      const want = Math.min(Math.max(S.end.end + svh() * 0.1, bottom + 40 - svh()), top - line);
      return Math.min(Math.max(want, S.end.end), ScrollTrigger.maxScroll(scroller));
    },
  };
  function goTo(id, push) {
    const fn = !RM && window.ScrollTrigger && ANCHOR[id];
    const y = fn && fn();
    if (y == null || !isFinite(y)) return false;
    setY(Math.round(y));
    ScrollTrigger.update();
    // Land on the finished frame instead of scrubbing through every scene
    // between here and there.
    ScrollTrigger.getAll().forEach((st) => { const t = st.getTween && st.getTween(); if (t) t.progress(1); });
    if (push) history.pushState(null, '', '#' + id);
    const h = $(`#${id} h2, #${id} h1`);
    if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
    return true;
  }
  function anchorsInit() {
    doc.addEventListener('click', (e) => {
      const a = e.target.closest && e.target.closest('a[href^="#"]');
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const id = a.getAttribute('href').slice(1);
      if (ANCHOR[id] && goTo(id, true)) e.preventDefault();
    });
    addEventListener('popstate', () => { const id = location.hash.slice(1); if (ANCHOR[id]) goTo(id, false); });
  }

  // Content scrolling up is cut a little under the nav, so nothing passes
  // behind it. A clip on the content only (never on the grounds or on the
  // shapes that grow between scenes), redrawn while the page moves.
  const UNDER_NAV = '.s-open__mascot, .s-open__copy, .s-day__head, .s-day__steps, .s-day__night, .chapter__text, .chapter__shot, .s-pro__head, .s-pro__visual, .s-pro__copy, .s-end__inner, .footer > *';
  function navClip() {
    const bar = $('.nav__bar'), els = $$(UNDER_NAV);
    if (!bar || !els.length) return;
    let until = 0;
    const run = () => {
      const line = bar.getBoundingClientRect().bottom + 12, H = innerHeight;
      els.forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.bottom > 0 && r.top < H) {
          // In the element's own units (the mascot box is scaled).
          const k = el.offsetHeight && r.height ? el.offsetHeight / r.height : 1;
          const v = `inset(${Math.round((line - r.top) * k)}px -100vw -100vh -100vw)`;
          if (el._clip !== v) { el.style.clipPath = v; el._clip = v; }
        } else if (el._clip) { el.style.clipPath = ''; el._clip = ''; }
      });
    };
    // Scrubbed scenes keep moving for a moment after the scroll stops.
    const kick = () => { until = performance.now() + 1600; };
    (scroller === window ? window : scroller).addEventListener('scroll', kick, { passive: true });
    addEventListener('resize', kick);
    if (window.gsap) gsap.ticker.add(() => { if (performance.now() < until) run(); });
    else (scroller === window ? window : scroller).addEventListener('scroll', () => requestAnimationFrame(run), { passive: true });
    kick(); run();
  }

  // ----------------------------------------------------------------- motion

  // The switch at the end: stores the choice and reloads into the other
  // version, landing back on the switch. The head script reads the choice
  // before first paint, so the still version never flashes the animated one.
  const MKEY = 'braingym.motion', JUMP = 'braingym.motionJump';
  function motionInit() {
    const btn = $('[data-motion-toggle]');
    if (!btn) return;
    btn.addEventListener('click', () => {
      try { localStorage.setItem(MKEY, RM ? 'on' : 'off'); sessionStorage.setItem(JUMP, '1'); } catch (_) {}
      location.replace(location.pathname + location.search);
    });
  }
  function motionArrive() {
    let jump = false;
    try { jump = !!sessionStorage.getItem(JUMP); sessionStorage.removeItem(JUMP); } catch (_) {}
    if (!jump) return false;
    // Back on the switch, with the end scene finished around it.
    const land = () => {
      const el = $('[data-motion-toggle]');
      let y = Math.max(0, el.getBoundingClientRect().top + getY() - innerHeight * 0.6);
      if (!RM && S.end) y = Math.min(Math.max(y, S.end.end), ScrollTrigger.maxScroll(scroller));
      setY(Math.round(y));
      if (!RM && window.ScrollTrigger) {
        ScrollTrigger.update();
        ScrollTrigger.getAll().forEach((st) => { const t = st.getTween && st.getTween(); if (t) t.progress(1); });
      }
    };
    requestAnimationFrame(land);
    return true;
  }

  // ------------------------------------------------------------------- menu

  function menuInit() {
    const menu = $('[data-menu]'), openBtn = $('[data-menu-open]'), closeBtn = $('[data-menu-close]'), bar = $('.nav__bar');
    if (!menu || !openBtn) return;
    let tl = null;
    const focusables = () => $$('a[href], button', menu);
    const onKey = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); close(); return; }
      if (e.key !== 'Tab') return;
      const f = focusables(), first = f[0], lastF = f[f.length - 1];
      if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); lastF.focus(); }
      else if (!e.shiftKey && doc.activeElement === lastF) { e.preventDefault(); first.focus(); }
    };
    function open() {
      menu.hidden = false; openBtn.setAttribute('aria-expanded', 'true');
      doc.addEventListener('keydown', onKey);
      if (window.gsap && !RM) {
        const r = bar.getBoundingClientRect(), W = innerWidth, H = innerHeight;
        tl = gsap.timeline()
          .fromTo(menu, { clipPath: `inset(${r.top}px ${W - r.right}px ${H - r.bottom}px ${r.left}px round 30px)` }, { visibility: 'visible', clipPath: FULL, duration: 0.45, ease: 'bg.inOut' })
          .fromTo($$('.menu__links .mask > span', menu), { yPercent: 110 }, { yPercent: 0, duration: 0.6, stagger: 0.05, ease: 'power4.out' }, 0.25)
          .fromTo($('[data-menu-foot]', menu), { yPercent: 40, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.2 }, 0.45);
      }
      closeBtn.focus();
    }
    function close(restore = true) {
      openBtn.setAttribute('aria-expanded', 'false');
      doc.removeEventListener('keydown', onKey);
      const done = () => { menu.hidden = true; gsap && gsap.set(menu, { clearProps: 'clipPath' }); };
      if (tl && !RM) tl.timeScale(1.8).reverse().eventCallback('onReverseComplete', done); else done();
      if (restore) openBtn.focus();
    }
    openBtn.addEventListener('click', open);
    closeBtn.addEventListener('click', () => close());
    $$('[data-menu-link]', menu).forEach((a) => a.addEventListener('click', () => close(false)));
  }

  // ------------------------------------------------------------------- boot

  function report(e) {
    if (!LOCAL) return;
    (window.__bgErrors = window.__bgErrors || []).push(String(e && e.stack || e));
  }
  function showErrors() {
    const errs = window.__bgErrors || [];
    root.dataset.errors = String(errs.length);
    if (!errs.length) return;
    const pre = doc.createElement('pre'); pre.className = 'dbg-err'; pre.textContent = errs.join('\n');
    doc.body.appendChild(pre);
  }
  function measureFont() {
    try {
      const c = doc.createElement('canvas').getContext('2d'); c.font = '100px Anton';
      const t = c.measureText('H');
      if (t.fontBoundingBoxAscent) { MET.a = t.fontBoundingBoxAscent / 100; MET.d = t.fontBoundingBoxDescent / 100; MET.cap = t.actualBoundingBoxAscent / 100; }
    } catch (_) {}
  }
  function boot() {
    let saved = LOCAL && Q.get('lang');
    if (!saved) { try { saved = localStorage.getItem(KEY); } catch (_) {} }
    if (!saved) saved = (navigator.language || '').toLowerCase().startsWith('pt') ? 'pt' : 'en';
    $$('[data-lang]').forEach((b) => b.addEventListener('click', () => setLang(b.dataset.lang)));
    const year = $('#year'); if (year) year.textContent = new Date().getFullYear();

    if (!window.gsap || !window.ScrollTrigger || !window.SplitText) {
      // No animation library: show the still version.
      RM = true; root.classList.add('rm');
      applyLang(saved); root.classList.add('ready'); menuInit(); anchorsInit(); navClip(); motionInit(); motionArrive();
      return;
    }
    gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase, MorphSVGPlugin);
    const ease = (n, d) => { if (!(CustomEase.get && CustomEase.get(n))) CustomEase.create(n, d); };
    ease('bg.out', 'M0,0 C0.16,1 0.3,1 1,1');
    ease('bg.inOut', 'M0,0 C0.7,0 0.3,1 1,1');
    ease('bg.flop', 'M0,0 C0.42,0 0.56,1.14 0.74,1.05 C0.86,0.99 0.93,1.01 1,1');
    ScrollTrigger.config({ ignoreMobileResize: true });

    if (DEBUG) {
      root.classList.add('dbg');
      const sc = doc.createElement('div'); sc.id = 'dbg-scroller';
      while (doc.body.firstChild) sc.appendChild(doc.body.firstChild);
      doc.body.appendChild(sc);
      scroller = sc;
      ScrollTrigger.defaults({ scroller: sc, pinType: 'fixed' });
    }
    probe = doc.createElement('div');
    probe.style.cssText = 'position:fixed;left:0;top:0;width:0;height:100vh;height:100svh;visibility:hidden;pointer-events:none';
    doc.body.appendChild(probe);
    ScrollTrigger.addEventListener('refreshInit', () => { cache = new Map(); });

    measureFont();
    safe(createMascots);
    applyLang(saved);
    build();
    menuInit();
    anchorsInit();
    const btn = $('[data-end-button]');
    if (btn && !RM) {
      btn.addEventListener('pointerenter', () => safe(() => { M.end.lookAt(btn); M.end.pose({ armL: 128, armR: 52 }, { duration: 0.25 }); }));
      btn.addEventListener('pointerleave', () => safe(() => M.end.pose({ armL: 225, armR: -45 })));
      btn.addEventListener('click', () => safe(() => M.end.celebrate({ hops: 1 })));
    }
    root.classList.add('ready');
    addEventListener('resize', onResize);
    ScrollTrigger.refresh();
    navClip();
    motionInit();
    // Arriving from the motion switch, or with #section in the address:
    // land on it.
    const hash = location.hash.slice(1);
    if (motionArrive()) { /* landed on the switch */ }
    else if (ANCHOR[hash] && !DEBUG) requestAnimationFrame(() => goTo(hash, false));
    // At the top, the mascot says hello from its seat.
    else if (!RM && getY() < 8) setTimeout(() => { if (getY() < 8) safe(() => M.open.wave({ times: 2 })); }, 700);
    if (DEBUG) {
      // Capture helpers live in dev/ (never published).
      window.__bg = { S, Q, $, $$, cache: () => cache, svh, setY, rebuild, setLang, scroller, onWidth: (w) => { lastW = w; } };
      const d = doc.createElement('script'); d.src = '/dev/debug.js'; doc.head.appendChild(d);
    }
    if (LOCAL) setTimeout(showErrors, 1500);
  }

  // Wait for the fonts (lines are split on real metrics), and on localhost
  // load the stub when the mascot module is missing.
  function start() {
    const go = () => { try { boot(); } catch (e) { report(e); root.classList.add('ready'); if (LOCAL) showErrors(); } };
    const withStub = () => {
      if (LOCAL && (!window.BGMascot || Q.has('stub'))) {
        const s = doc.createElement('script'); s.src = '/dev/mascot-stub.js'; s.onload = go; s.onerror = go;
        doc.head.appendChild(s);
      } else go();
    };
    const fonts = doc.fonts && doc.fonts.ready ? doc.fonts.ready : Promise.resolve();
    Promise.race([fonts, new Promise((r) => setTimeout(r, 2500))]).then(withStub);
  }
  start();
})();
