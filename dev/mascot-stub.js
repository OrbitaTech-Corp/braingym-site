// TEMPORARY stand-in for assets/js/mascot.js, for local testing only.
// Implements the window.BGMascot contract (ROTEIRO.md section 5) with a
// crude drawing: a dark back, a green cover with two eyes, two legs and a
// white page. Timelines carry the contract's exact durations and labels and
// move just enough (cover flight, dive scale, cover swing, page) for the
// colour hand-offs to be checked against rect()/rectAt(). Never shipped:
// dev/ is listed in .vercelignore.
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const VB = { x: -20, y: 20, width: 440, height: 450 };
  const TIMELINES = Object.freeze({
    assemble: { duration: 11.5, labels: { start: 0, back: 0, cover: 0.6, ribbon: 1.2, legs: 1.8, armL: 2.4, armR: 3.0, browL: 3.6, browR: 4.2, eyeL: 4.8, eyeR: 5.4, mouth: 6.0, landed: 10, wake: 10, alive: 11.5 } },
    land: { duration: 3, labels: { crouch: 0, air: 0.4, land: 1.6, settle: 2.0, look: 2.4, end: 3 } },
    dive: { duration: 6, labels: { turn: 0, crouch: 1.0, jump: 2.0, eyesShut: 3.2, clear: 4.0, handoff: 6 } },
    open: { duration: 14, labels: { notice: 0, surprise: 1, clock: 1.2, grip: 2, swing: 3, release: 3.6, opened: 5, riffle: 5.6, flip1: 5.6, flip2: 6.0, flip3: 6.4, lastLeaf: 7.0, peek: 7.4, look: 8.2, laugh: 8.8, celebrate: 10, wink: 12, clear: 12.6, handoff: 14 } },
    close: { duration: 4, labels: { start: 0, grab: 0.4, swing: 0.8, clap: 2.2, smile: 2.8, end: 4 } },
    streak: { duration: 9, labels: { d1: 0.5, d2: 1.5, d3: 2.5, d4: 3.5, d5: 4.5, d6: 5.5, d7: 6.5, party: 7.2, end: 9 } },
    relief: { duration: 6, labels: { risk: 0, notice: 0.6, stamp: 1.0, relief: 1.6, wipe: 2.6, settled: 4.4, end: 6 } },
  });
  const el = (tag, attrs, parent) => {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  };

  function create(container, opts = {}) {
    const id = opts.id || 'x';
    const svg = el('svg', { viewBox: '-20 20 440 450', width: '100%', height: '100%', preserveAspectRatio: 'xMidYMid meet', overflow: 'visible', 'aria-hidden': 'true' });
    const root = el('g', {}, svg);
    const legs = el('g', { fill: '#2FB03A' }, root);
    el('rect', { x: 150, y: 380, width: 30, height: 80, rx: 15 }, legs);
    el('rect', { x: 228, y: 380, width: 30, height: 80, rx: 15 }, legs);
    const back = el('rect', { x: 96, y: 110, width: 244, height: 290, rx: 36, fill: '#1F8F3A' }, root);
    const page = el('rect', { x: 100, y: 114, width: 192, height: 282, rx: 30, fill: '#FFFFFF' }, root);
    const cover = el('g', {}, root);
    el('rect', { x: 96, y: 110, width: 200, height: 290, rx: 34, fill: '#45D02E' }, cover);
    const face = el('g', { fill: '#17201B' }, cover);
    el('ellipse', { cx: 161, cy: 236, rx: 22, ry: 28 }, face);
    el('ellipse', { cx: 238, cy: 236, rx: 22, ry: 28 }, face);
    el('text', { x: 196, y: 330, 'text-anchor': 'middle', 'font-size': 28, 'font-family': 'monospace', fill: '#17201B' }, cover).textContent = 'STUB';
    container.appendChild(svg);

    const g = window.gsap;
    const S = (target, vars) => g.set(target, vars);
    // Resting states for each kind of start.
    const rest = () => {
      S(root, { svgOrigin: '204 446', x: 0, y: 0, scale: 1, rotation: 0 });
      S(cover, { svgOrigin: '96 255', scaleX: 1, x: 0, y: 0, rotation: 0, autoAlpha: 1 });
      S([back, legs, face], { autoAlpha: 1, x: 0, y: 0, rotation: 0, scale: 1 });
      S(page, { autoAlpha: 0 });
    };
    const openState = () => { rest(); S(root, { x: 86 }); S(legs, { x: -90 }); S(cover, { scaleX: -1 }); S(page, { autoAlpha: 1 }); S(face, { autoAlpha: 0 }); };
    const scattered = () => { rest(); S(cover, { x: -110, y: 30, rotation: -12 }); S(back, { x: 120, y: -40 }); S(legs, { y: 90 }); S(face, { scale: 0, svgOrigin: '200 250' }); };
    if (opts.state === 'open') openState(); else if (opts.state === 'scattered') scattered(); else rest();

    let diveScale = 2.4;
    const blank = (name) => {
      const def = TIMELINES[name];
      const tl = g.timeline({ paused: true, defaults: { ease: 'none' } });
      Object.entries(def.labels).forEach(([k, v]) => tl.addLabel(k, v));
      tl.set({}, {}, def.duration);
      return tl;
    };
    const motions = {
      assemble(tl) {
        tl.fromTo(back, { x: 120, y: -40 }, { x: 0, y: 0, duration: 1.5, ease: 'power2.out' }, 0)
          .fromTo(cover, { x: -110, y: 30, rotation: -12 }, { x: 0, y: 0, rotation: 0, duration: 1.5, ease: 'power2.out' }, 0.6)
          .fromTo(legs, { y: 90 }, { y: 0, duration: 1.2, ease: 'power2.out' }, 1.8)
          .fromTo(face, { scale: 0, svgOrigin: '200 250' }, { scale: 1, duration: 1, ease: 'back.out(2)' }, 4.8);
      },
      land(tl) {
        tl.to(root, { scaleY: 0.9, duration: 0.4 }, 0).to(root, { scaleY: 1.08, duration: 0.4 }, 0.4)
          .to(root, { scaleY: 0.88, duration: 0.3 }, 1.6).to(root, { scaleY: 1, duration: 0.6, ease: 'back.out(2.2)' }, 2.0);
      },
      dive(tl, p) {
        const s = (p && p.scale) || 2.4;
        diveScale = s;
        tl.to(root, { svgOrigin: '196 255', scale: s, duration: 1.2, ease: 'power2.in' }, 2.0)
          .to([face, back, legs], { autoAlpha: 0, duration: 1.2 }, 4.0);
      },
      open(tl) {
        tl.to(root, { x: 86, duration: 2, ease: 'power2.inOut' }, 3)
          .to(legs, { x: -90, duration: 2, ease: 'power2.inOut' }, 3)
          .to(cover, { scaleX: -1, duration: 2, ease: 'power2.inOut' }, 3)
          .to(face, { autoAlpha: 0, duration: 0.2 }, 4)
          .to(page, { autoAlpha: 1, duration: 0.1 }, 3);
      },
      close(tl) {
        tl.to(root, { x: 0, duration: 1.4, ease: 'power2.inOut' }, 0.8)
          .to(legs, { x: 0, duration: 1.4, ease: 'power2.inOut' }, 0.8)
          .to(cover, { scaleX: 1, duration: 1.4, ease: 'power2.inOut' }, 0.8)
          .to(face, { autoAlpha: 1, duration: 0.2 }, 1.6)
          .to(page, { autoAlpha: 0, duration: 0.1 }, 2.2);
      },
      streak(tl) {
        for (let i = 0; i < 7; i++) tl.to(root, { y: -(8 + 4 * i), duration: 0.25, yoyo: true, repeat: 1, ease: 'power2.out' }, 0.5 + i);
        tl.to(root, { y: -40, duration: 0.4, yoyo: true, repeat: 1, ease: 'power2.out' }, 7.2);
      },
      relief(tl) {
        tl.fromTo(root, { rotation: 16 }, { rotation: 0, duration: 1, ease: 'back.out(2.2)' }, 1.6);
      },
    };

    const api = {
      el: svg,
      build(name, { into, at = 0, span, params } = {}) {
        const tl = blank(name);
        if (motions[name]) motions[name](tl, params);
        if (into) {
          if (span) tl.timeScale(TIMELINES[name].duration / span);
          tl.paused(false);
          into.add(tl, at);
        }
        return tl;
      },
      to(tl, at, spec, { duration = 1 } = {}) {
        if (spec && spec.body) tl.to(root, { ...spec.body, duration }, at);
        else tl.to({}, { duration }, at);
        return tl;
      },
      seek(name, lp) {
        if (name === 'open' || name === 'close') {
          const t = typeof lp === 'string' ? TIMELINES[name].labels[lp] : lp * TIMELINES[name].duration;
          const opened = name === 'open' ? t >= 4 : t < 1.5;
          if (opened) openState(); else rest();
        } else rest();
      },
      progressOf(name, label) { return TIMELINES[name].labels[label] / TIMELINES[name].duration; },
      rect(part) { return api.rectAt(null, null, part); },
      rectAt(name, lp, part) {
        const s = container.clientWidth / VB.width;
        let r;
        if (part === 'page') r = name === 'open' || name === 'close' ? { x: 186, y: 114, w: 192, h: 282, r: 30 } : { x: 100, y: 114, w: 192, h: 282, r: 30 };
        else r = { x: 96, y: 110, w: 200, h: 290, r: 34 };
        if (name === 'dive') {
          const k = diveScale;
          const cx = 196, cy = 255;
          r = { x: cx + (r.x - cx) * k, y: cy + (r.y - cy) * k, w: r.w * k, h: r.h * k, r: r.r * k };
        }
        return { x: (r.x - VB.x) * s, y: (r.y - VB.y) * s, width: r.w * s, height: r.h * s, radius: r.r * s };
      },
      pose() { return g.timeline(); },
      setMood() { return g.timeline(); },
      blink() { return g.to({}, { duration: 0.16 }); },
      wink() { return g.to({}, { duration: 0.22 }); },
      lookAt() { return g.to({}, { duration: 0.4 }); },
      followPointer() {},
      wave() { return g.timeline(); },
      hop({ height = 40 } = {}) { return g.timeline().to(root, { y: -height, duration: 0.18, yoyo: true, repeat: 1, ease: 'power2.out' }); },
      celebrate() { return api.hop({ height: 30 }); },
      pause() {},
      resume() {},
      destroy() { svg.remove(); },
    };
    return api;
  }

  window.BGMascot = {
    version: '0.0.0-stub',
    VIEWBOX: VB,
    ASPECT: 440 / 450,
    FEET_Y: 0.978,
    CENTER_X: 0.509,
    MOODS: ['neutral', 'focus', 'celebrate', 'atRisk', 'love', 'wow', 'laugh', 'relieved', 'determined', 'curious'],
    PARTS: ['root', 'legs', 'legL', 'legR', 'armL', 'armR', 'back', 'ribbon', 'cover', 'coverFront', 'coverInner', 'face', 'browL', 'browR', 'eyeL', 'eyeR', 'mouth', 'leaf1', 'leaf2', 'leaf3', 'leaf4', 'page', 'pageFace', 'fx'],
    TIMELINES,
    create,
    __stub: true,
  };
})();
