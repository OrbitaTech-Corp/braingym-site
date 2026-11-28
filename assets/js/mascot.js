/*!
 * BrainGym mascot rig · assets/js/mascot.js · v1.0.0
 * The 2D book mascot (docs/brand/marca-2d), articulated for GSAP.
 * Contract: ROTEIRO.md, section 5. Exposes only window.BGMascot.
 *
 * Deviations from the contract (signatures unchanged):
 *  1. Rig, not DOM tweens. Every tween drives a plain "rig record" (numbers),
 *     and one renderer per instance composes the pose and idle layers in
 *     math and writes a single transform matrix (and opacity/visibility) per
 *     node, once per frame, only when something changed. That keeps
 *     rect()/rectAt() exact and analytic (the same math draws and measures),
 *     makes rectAt() side-effect free (it runs on a cloned rig) and lets the
 *     ±1 look limit be exact. So there are no per-part data-layer="pose" /
 *     "idle" <g> wrappers in the DOM; those layers live in the rig.
 *     MorphSVG still tweens the mouth, eye-arc and ribbon paths directly.
 *  2. peek (open 7.4): pageFace slides from x -40 to x +30 (not +60). At +60
 *     the right eye falls outside the white page and gets clipped; at +30
 *     the leaf hides the left eye's inner half, which reads as peeking.
 *  3. dive: everything except the flat cover is gone by 5.05 u (not 5.2),
 *     because the scene hides the SVG at dive 5.14 u (86.01 u of the scene).
 *  4. Inside open/close the cover's inner side is a separate node drawn
 *     below the leaves (the cover's front, with the face, stays on top), so
 *     the leaves can land on top of the open cover. Same for the leaves:
 *     each leaf has a right-side and a left-side copy with mirrored z-order.
 *  5. rectAt('dive', …) uses the params of the last build('dive'), since
 *     rectAt() has no params argument. Call build() before rectAt().
 *  6. instance.el is the <svg> (used by the web for the handoff hide).
 */
(function () {
  'use strict';
  var G = window.gsap;
  if (!G) { if (window.console) console.warn('BGMascot: gsap is missing'); return; }
  var CE = window.CustomEase, MSP = window.MorphSVGPlugin;
  G.registerPlugin.apply(G, [CE, MSP].filter(Boolean));
  var CURVES = {
    'bg.out': 'M0,0 C0.16,1 0.3,1 1,1',
    'bg.inOut': 'M0,0 C0.7,0 0.3,1 1,1',
    'bg.flop': 'M0,0 C0.42,0 0.56,1.14 0.74,1.05 C0.86,0.99 0.93,1.01 1,1',
  };
  Object.keys(CURVES).forEach(function (k) {
    if (CE) { if (!CE.get(k)) CE.create(k, CURVES[k]); }
    else G.registerEase(k, G.parseEase(k === 'bg.out' ? 'expo.out' : k === 'bg.inOut' ? 'power3.inOut' : 'back.out(1.4)'));
  });

  // ------------------------------------------------------------ constants
  var NS = 'http://www.w3.org/2000/svg';
  var D2R = Math.PI / 180;
  var C = { // brand palette (LEIAME.md); the mascot keeps its own colours
    base: '#45D02E', luz: '#6EE03C', luz2: '#8EEA62', sombra: '#2FB03A', funda: '#1F8F3A', borda: '#2FA62A',
    pag: '#FFF7E8', pag2: '#EFE2C9', pag3: '#E2D2B4', tinta: '#17201B', white: '#FFFFFF', lingua: '#FF8D8D', fita: '#1C5240',
  };
  var MOODS = ['neutral', 'focus', 'celebrate', 'atRisk', 'love', 'wow', 'laugh', 'relieved', 'determined', 'curious'];
  var PARTS = ['root', 'legs', 'legL', 'legR', 'armL', 'armR', 'back', 'ribbon', 'cover', 'coverFront', 'coverInner', 'face',
    'browL', 'browR', 'eyeL', 'eyeR', 'mouth', 'leaf1', 'leaf2', 'leaf3', 'leaf4', 'page', 'pageFace', 'fx'];
  var TIMELINES = {
    assemble: { duration: 11.5, labels: { start: 0, back: 0, cover: 0.6, ribbon: 1.2, legs: 1.8, armL: 2.4, armR: 3.0, browL: 3.6, browR: 4.2, eyeL: 4.8, eyeR: 5.4, mouth: 6.0, landed: 10, wake: 10, alive: 11.5 } },
    land: { duration: 3, labels: { crouch: 0, air: 0.4, land: 1.6, settle: 2.0, look: 2.4, end: 3 } },
    dive: { duration: 6, labels: { turn: 0, crouch: 1.0, jump: 2.0, eyesShut: 3.2, clear: 4.0, handoff: 6 } },
    open: { duration: 14, labels: { notice: 0, surprise: 1, clock: 1.2, grip: 2, swing: 3, release: 3.6, opened: 5, riffle: 5.6, flip1: 5.6, flip2: 6.0, flip3: 6.4, lastLeaf: 7.0, peek: 7.4, look: 8.2, laugh: 8.8, celebrate: 10, wink: 12, clear: 12.6, handoff: 14 } },
    close: { duration: 4, labels: { start: 0, grab: 0.4, swing: 0.8, clap: 2.2, smile: 2.8, end: 4 } },
    streak: { duration: 9, labels: { d1: 0.5, d2: 1.5, d3: 2.5, d4: 3.5, d5: 4.5, d6: 5.5, d7: 6.5, party: 7.2, end: 9 } },
    relief: { duration: 6, labels: { risk: 0, notice: 0.6, stamp: 1.0, relief: 1.6, wipe: 2.6, settled: 4.4, end: 6 } },
  };
  var START = { assemble: 'scattered', land: 'assembled', dive: 'assembled', open: 'assembled', close: 'open', streak: 'assembled', relief: 'atRisk' };

  // ------------------------------------------------------------ shapes
  var MOUTH = {
    smirk: { f: 'fill', d: 'M168 280 Q200 292 232 276 Q238 276 237 282 Q233 314 200 316 Q168 314 165 285 Q165 279 168 280 Z', t: [201, 318, 24, 14] },
    grin: { f: 'fill', d: 'M164 278 Q200 292 236 278 Q236 318 200 322 Q164 318 164 278 Z', t: [201, 318, 24, 14] },
    laugh: { f: 'fill', d: 'M158 272 Q200 290 242 272 Q240 330 200 334 Q160 330 158 272 Z', t: [201, 330, 28, 16] },
    o: { f: 'fill', d: 'M200 282 C214 282 218 296 218 304 C218 314 210 320 200 320 C190 320 182 314 182 304 C182 296 186 282 200 282 Z', t: [201, 318, 24, 14] },
    flat: { f: 'line', d: 'M178 292 L224 290' },
    wavy: { f: 'line', d: 'M174 298 Q187 286 200 298 Q213 310 226 298' },
    smileClosed: { f: 'line', d: 'M174 288 Q200 308 226 288' },
  };
  // Eye shapes, relative to the eye centre (cx, 236).
  var EYE = {
    oval: { f: 'ell', rx: 22, ry: 28, cy: 236, h1x: 7, h1y: -10, h1sx: 1, h1sy: 1, h2x: -8, h2y: 9, h2s: 1 },
    round: { f: 'ell', rx: 25, ry: 25, cy: 234, h1x: 8, h1y: -12, h1sx: 1.07, h1sy: 1, h2x: -7, h2y: 8, h2s: 1 },
    worried: { f: 'ell', rx: 18, ry: 23, cy: 240, h1x: 5, h1y: -6, h1sx: 0.73, h1sy: 0.75, h2x: -6, h2y: 12, h2s: 0 },
    happy: { f: 'arc', d: 'M-20 8 Q0 -22 20 8' },
    closed: { f: 'arc', d: 'M-20 2 Q0 12 20 2' },
    focus: { f: 'foc' },
    heart: { f: 'hrt' },
  };
  var FOCUS_EYE = 'M-22 -2 C-22 30 22 30 22 -2 Z M-25 -6.5 H25 A4.5 4.5 0 0 1 25 2.5 H-25 A4.5 4.5 0 0 1 -25 -6.5 Z';
  var HEART = 'M0 17 C-8 11 -24 1 -24 -9 C-24 -17 -18 -22 -11 -22 C-5 -22 -1 -18 0 -14 C1 -18 5 -22 11 -22 C18 -22 24 -17 24 -9 C24 1 8 11 0 17 Z';
  var BROW = 'M0 -5 L36 -6.5 A6.5 6.5 0 0 1 36 6.5 L0 5 A5 5 0 0 1 0 -5 Z'; // tapered brush, thin end at 0
  var RIB_UP = 'M306 126 V58 L316 66 L326 58 V126 Z';
  var RIB_DROOP = 'M306 126 C306 98 318 90 333 92 C346 94 352 104 352 118 L352 176 L344 168 L336 176 L336 120 C336 112 332 108 326 109 C324 110 326 116 326 126 Z';
  var LINES = 'M134 166h120a4 4 0 0 1 0 8h-120a4 4 0 0 1 0-8z M134 204h132a4 4 0 0 1 0 8h-132a4 4 0 0 1 0-8z M134 242h104a4 4 0 0 1 0 8h-104a4 4 0 0 1 0-8z M134 280h80a4 4 0 0 1 0 8h-80a4 4 0 0 1 0-8z';
  var BR = { // brows (x0, y0) → (x1, y1), L | R
    neutral: [142, 196, 178, 199, 258, 180, 222, 189], focus: [142, 198, 178, 208, 258, 198, 222, 208],
    happy: [142, 194, 178, 190, 258, 190, 222, 186], atRisk: [142, 206, 178, 192, 258, 206, 222, 192],
    wow: [142, 178, 178, 174, 258, 178, 222, 174], relieved: [142, 200, 178, 198, 258, 200, 222, 198],
    curious: [142, 186, 178, 196, 258, 176, 222, 184],
  };
  // a: arms L/R · body · rib(bon) · fx · beh(aviour) weights for the idle loop
  var MOOD = {
    neutral: { b: BR.neutral, e: 'oval', m: 'smirk', a: [225, -45] },
    focus: { b: BR.focus, e: 'focus', m: 'flat', a: [240, -60], fx: 'focusMarks', sway: 1 },
    celebrate: { b: BR.happy, e: 'happy', m: 'grin', a: [128, 52], body: { y: -30 }, fx: 'sparks' },
    atRisk: { b: BR.atRisk, e: 'worried', m: 'wavy', a: [245, -65], body: { rotate: 16 }, rib: 'droop', fx: 'sweat', tremble: 1 },
    love: { b: BR.happy, e: 'heart', m: 'grin', a: [205, -25] },
    wow: { b: BR.wow, e: 'round', m: 'o', a: [200, -20] },
    laugh: { b: BR.happy, e: 'happy', m: 'laugh', a: [215, -35], shake: 1 },
    relieved: { b: BR.relieved, e: 'closed', m: 'smileClosed', a: [225, -45] },
    determined: { b: BR.focus, e: 'oval', m: 'smirk', a: [255, -75] },
    curious: { b: BR.curious, e: 'oval', m: 'smirk', a: [225, -45] },
    // internal steps used by the streak timeline
    _proud: { b: BR.happy, e: 'oval', m: 'grin', a: [225, -45] },
    _cheer: { b: BR.happy, e: 'happy', m: 'grin', a: [210, -30] },
  };
  // where each part waits in the 'scattered' state (SVG units / degrees)
  var SCATTER = {
    back: { x: 124, y: -44, r: 14 }, cover: { x: -112, y: 30, r: -12 }, ribbon: { x: 44, y: -150, r: 28 },
    legs: { x: 0, y: 92, r: 0 }, armL: { x: -84, y: 34, r: -40 }, armR: { x: 84, y: 34, r: 40 },
    browL: { x: -46, y: -112, r: -30 }, browR: { x: 46, y: -112, r: 30 },
  };
  var DRIFT = { back: [3.4, 0.2], cover: [3.9, 1.3], ribbon: [3.1, 2.1], legs: [4.2, 0.7], armL: [3.6, 2.9], armR: [4.4, 1.7], browL: [3.0, 0.4], browR: [3.8, 2.4] };

  // ------------------------------------------------------------ rig records
  function defaults() {
    return {
      root: { x: 0, y: 0, r: 0, sx: 1, sy: 1 },
      idle: { x: 0, y: 0, r: 0, sx: 1, sy: 1, pr: 0 },
      gest: { y: 0, sx: 1, sy: 1, r: 0 },
      shift: { x: 0 }, zoom: { s: 1 },
      legs: { x: 0, y: 0, r: 0, o: 1, dw: 0 }, legL: { y: 0, r: 0 }, legR: { y: 0, r: 0 },
      armL: { a: 225, len: 92, s: 1, ax: 108, x: 0, y: 0, r: 0, o: 1, front: 0, dw: 0 },
      armR: { a: -45, len: 92, s: 1, ax: 330, x: 0, y: 0, r: 0, o: 1, front: 0, dw: 0 },
      back: { x: 0, y: 0, r: 0, sx: 1, sy: 1, o: 1, dw: 0 },
      ribbon: { x: 0, y: 0, r: 0, len: 1, o: 1, dw: 0 },
      cover: { x: 0, y: 0, r: 0, sx: 1, sy: 1, o: 1, a: 0, dw: 0 },
      shade: { o: 1 },
      face: { x: 0, y: 0, s: 1, clip: 1 },
      browL: { x: 0, y: 0, r: 0, s: 1, o: 1, dw: 0, x0: 142, y0: 196, x1: 178, y1: 199 },
      browR: { x: 0, y: 0, r: 0, s: 1, o: 1, dw: 0, x0: 258, y0: 180, x1: 222, y1: 189 },
      eyeL: { x: 0, y: 0, s: 1, o: 1 }, eyeR: { x: 0, y: 0, s: 1, o: 1 }, mouth: { x: 0, y: 0, s: 1, o: 1 },
      eyes: { open: 1, l: 1, r: 1, lx: 0, ly: 0, ib: 1, iwl: 1, iwr: 1, ilx: 0, ily: 0 },
      es: { rx: 22, ry: 28, cy: 236, h1x: 7, h1y: -10, h1sx: 1, h1sy: 1, h2x: -8, h2y: 9, h2s: 1 },
      ew: { ell: 1, arc: 0, foc: 0, hrt: 0 }, mw: { fill: 1, line: 0 },
      tongue: { x: 201, y: 318, rx: 24, ry: 14 },
      page: { o: 0 }, pf: { x: 0, y: 0, s: 1, o: 0, mouth: 1, eyes: 1, brows: 1 },
      leaf1: { a: 0, o: 0 }, leaf2: { a: 0, o: 0 }, leaf3: { a: 0, o: 0 }, leaf4: { a: 0, o: 0 },
      fx: { sparks: 0, burst: 0, focus: 0, sweat: 0 },
      fxi: { on: 0, fp: 0, sp: 0 },
      beh: { tremble: 0, sway: 0, shake: 0 },
      scatter: { k: 0, t: 0 }, idleW: { k: 1 },
    };
  }
  // Live records: accessors flag the instance dirty so the ticker redraws once.
  function liveRig(inst) {
    var D = defaults(), R = {};
    Object.keys(D).forEach(function (n) {
      var store = D[n], o = {};
      Object.keys(store).forEach(function (k) {
        Object.defineProperty(o, k, {
          enumerable: true,
          get: function () { return store[k]; },
          set: function (v) { if (store[k] !== v) { store[k] = v; inst.dirty = true; } },
        });
      });
      R[n] = o;
    });
    return R;
  }
  function cloneRig(R) { var S = {}; Object.keys(R).forEach(function (n) { S[n] = Object.assign({}, R[n]); }); return S; }
  function resetRig(R) { var D = defaults(); Object.keys(D).forEach(function (n) { Object.assign(R[n], D[n]); }); }

  // ------------------------------------------------------------ 2D affine math
  function mul(A, B) {
    return [A[0] * B[0] + A[2] * B[1], A[1] * B[0] + A[3] * B[1], A[0] * B[2] + A[2] * B[3], A[1] * B[2] + A[3] * B[3],
      A[0] * B[4] + A[2] * B[5] + A[4], A[1] * B[4] + A[3] * B[5] + A[5]];
  }
  // T(x+ox, y+oy) · Rotate(r) · SkewY(ky) · Scale(sx, sy) · T(-ox, -oy)
  function trs(x, y, r, ky, sx, sy, ox, oy) {
    var c = Math.cos(r * D2R), s = Math.sin(r * D2R), t = ky ? Math.tan(ky * D2R) : 0;
    var a = (c - s * t) * sx, b = (s + c * t) * sx, cc = -s * sy, d = c * sy;
    return [a, b, cc, d, x + ox - (a * ox + cc * oy), y + oy - (b * ox + d * oy)];
  }
  function inv(M) {
    var det = M[0] * M[3] - M[1] * M[2] || 1e-9;
    return [M[3] / det, -M[1] / det, -M[2] / det, M[0] / det, (M[2] * M[5] - M[3] * M[4]) / det, (M[1] * M[4] - M[0] * M[5]) / det];
  }
  function apply(M, x, y) { return [M[0] * x + M[2] * y + M[4], M[1] * x + M[3] * y + M[5]]; }
  var I6 = [1, 0, 0, 1, 0, 0];
  // fake-3D page turn on the spine (x 96): scaleX = cos, the free edge lifts toward the reader
  function hinge(a, peak) {
    var c = Math.cos(a * D2R), s = Math.sin(a * D2R);
    return trs(0, 0, 0, -peak * s * (c >= 0 ? 1 : -1), c, 1 + 0.03 * s, 96, 255);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function normL(a) { return ((a - 20) % 360 + 360) % 360 + 20; }   // left arm lives in [20, 380)
  function normR(a) { return ((a + 200) % 360 + 360) % 360 - 200; } // right arm lives in [-200, 160)

  // ------------------------------------------------------------ SVG build
  function mk(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function buildFace(p, ids, F) {
    // F collects nodes; ids: { mouth } clip id
    F.browL = mk('path', { d: BROW, fill: C.tinta }, p);
    F.browR = mk('path', { d: BROW, fill: C.tinta }, p);
    ['L', 'R'].forEach(function (s) {
      var g = mk('g', {}, p), e = {};
      e.g = g;
      e.ell = mk('g', {}, g);
      e.ball = mk('ellipse', { cx: 0, cy: 0, rx: 22, ry: 28, fill: C.tinta }, e.ell);
      e.h1 = mk('ellipse', { cx: 0, cy: 0, rx: 7.5, ry: 8, fill: C.white }, e.ell);
      e.h2 = mk('circle', { cx: 0, cy: 0, r: 3, fill: C.white }, e.ell);
      e.arc = mk('path', { d: EYE.happy.d, fill: 'none', stroke: C.tinta, 'stroke-width': 10.5, 'stroke-linecap': 'round', visibility: 'hidden' }, g);
      e.foc = mk('path', { d: FOCUS_EYE, fill: C.tinta, visibility: 'hidden' }, g);
      e.hrt = mk('path', { d: HEART, fill: C.lingua, visibility: 'hidden' }, g);
      F['eye' + s] = e;
    });
    var m = {};
    m.g = mk('g', {}, p);
    m.fill = mk('g', {}, m.g);
    m.fillPath = mk('path', { d: MOUTH.smirk.d, fill: C.tinta }, m.fill);
    var tg = mk('g', { 'clip-path': 'url(#' + ids.mouth + ')' }, m.fill);
    m.tongue = mk('ellipse', { cx: 201, cy: 318, rx: 24, ry: 14, fill: C.lingua }, tg);
    m.line = mk('path', { d: MOUTH.flat.d, fill: 'none', stroke: C.tinta, 'stroke-width': 10, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', visibility: 'hidden' }, m.g);
    F.mouth = m;
    return F;
  }
  function buildSVG(inst) {
    var id = 'bgm-' + inst.id, N = {};
    var svg = mk('svg', { viewBox: '-20 20 440 450', width: '100%', height: '100%', preserveAspectRatio: 'xMidYMid meet', overflow: 'visible', focusable: 'false' });
    svg.style.overflow = 'visible'; svg.style.display = 'block';
    if (inst.opts.label) { svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', inst.opts.label); }
    else svg.setAttribute('aria-hidden', 'true');
    var defs = mk('defs', {}, svg);
    var clip = function (name, child) { var c = mk('clipPath', { id: id + '-' + name, clipPathUnits: 'userSpaceOnUse' }, defs); return mk(child[0], child[1], c); };
    clip('cover', ['rect', { x: 96, y: 110, width: 200, height: 290, rx: 34 }]);
    N.faceClip = clip('face', ['rect', { x: 96, y: 110, width: 200, height: 290, rx: 34 }]);
    clip('pages', ['rect', { x: 96, y: 120, width: 236, height: 270, rx: 30 }]);
    clip('page', ['rect', { x: 100, y: 114, width: 192, height: 282, rx: 30 }]);
    N.mClip = clip('mouth', ['path', { d: MOUTH.smirk.d }]);
    N.pmClip = clip('pfmouth', ['path', { d: MOUTH.smirk.d }]);

    N.root = mk('g', { 'data-part': 'root' }, svg);
    N.shift = mk('g', {}, N.root);
    N.zoom = mk('g', {}, N.shift);
    var Z = N.zoom;
    N.legs = mk('g', { 'data-part': 'legs', fill: C.sombra }, Z);
    [['legL', 150], ['legR', 228]].forEach(function (l) {
      var g = N[l[0]] = mk('g', { 'data-part': l[0] }, N.legs);
      mk('rect', { x: l[1], y: 380, width: 30, height: 62, rx: 15 }, g);
      mk('ellipse', { cx: l[1] + 15, cy: 446, rx: 30, ry: 14 }, g);
    });
    var arm = function (name, parent) {
      var g = mk('g', { 'data-part': name, fill: C.sombra }, parent), a = { g: g };
      mk('circle', { cx: 0, cy: 0, r: 17 }, g);
      a.seg = mk('rect', { x: 0, y: -17, width: 92, height: 34 }, g);
      a.hand = mk('circle', { cx: 0, cy: 0, r: 24 }, g);
      return a;
    };
    N.armL = arm('armL', Z);
    N.armR = arm('armR', Z);
    N.back = mk('g', { 'data-part': 'back' }, Z);
    mk('rect', { x: 96, y: 110, width: 244, height: 290, rx: 36, fill: C.funda }, N.back);
    var pg = mk('g', { 'clip-path': 'url(#' + id + '-pages)' }, N.back);
    mk('rect', { x: 292, y: 100, width: 40, height: 300, fill: C.pag }, pg);
    mk('path', { d: 'M302 100h2v300h-2z M311 100h2v300h-2z M319 100h2v300h-2z M326 100h2v300h-2z', fill: C.pag3 }, pg);
    mk('rect', { x: 292, y: 100, width: 9, height: 300, fill: C.pag2 }, pg);
    N.ribbon = mk('path', { 'data-part': 'ribbon', d: RIB_UP, fill: C.fita }, Z);
    N.page = mk('g', { 'data-part': 'page', visibility: 'hidden' }, Z);
    mk('rect', { x: 100, y: 114, width: 192, height: 282, rx: 30, fill: C.white }, N.page);
    var pfc = mk('g', { 'clip-path': 'url(#' + id + '-page)' }, N.page);
    N.pf = mk('g', { 'data-part': 'pageFace', visibility: 'hidden' }, pfc);
    N.PF = buildFace(N.pf, { mouth: id + '-pfmouth' }, {});
    N.coverInner = mk('rect', { 'data-part': 'coverInner', x: 96, y: 110, width: 200, height: 290, rx: 34, fill: C.funda, visibility: 'hidden' }, Z);
    var leaf = function (k, parent) {
      var r = mk('rect', { 'data-part': 'leaf' + k, x: 100, y: 116, width: 192, height: 278, rx: 28, fill: C.pag, visibility: 'hidden' }, parent);
      var l = k < 4 ? mk('path', { d: LINES, fill: C.pag3, visibility: 'hidden' }, parent) : null;
      return [r, l];
    };
    var lr = mk('g', {}, Z), ll = mk('g', {}, Z);
    N.leafR = {}; N.leafL = {};
    [4, 3, 2, 1].forEach(function (k) { N.leafR[k] = leaf(k, lr); });   // right stack: leaf1 on top
    [1, 2, 3, 4].forEach(function (k) { N.leafL[k] = leaf(k, ll); });   // left stack: leaf4 on top
    N.cover = mk('g', { 'data-part': 'cover' }, Z);
    N.hinge = mk('g', {}, N.cover);
    var cf = mk('g', { 'data-part': 'coverFront', 'clip-path': 'url(#' + id + '-cover)' }, N.hinge);
    mk('rect', { x: 96, y: 110, width: 200, height: 290, fill: C.base }, cf);
    N.shade = mk('g', {}, cf);
    mk('path', { d: 'M96 110 H296 V132 C240 136 160 140 96 150 Z', fill: C.luz }, N.shade);
    mk('rect', { x: 114, y: 122, width: 62, height: 9, rx: 4.5, fill: C.luz2, transform: 'rotate(-5 145 126)' }, N.shade);
    mk('path', { d: 'M96 400 V376 C160 368 240 368 296 372 V400 Z', fill: C.sombra }, N.shade);
    mk('rect', { x: 286, y: 110, width: 10, height: 290, fill: C.borda }, N.shade);
    var fc = mk('g', { 'clip-path': 'url(#' + id + '-face)' }, N.hinge);
    N.face = mk('g', { 'data-part': 'face' }, fc);
    N.F = buildFace(N.face, { mouth: id + '-mouth' }, {});
    N.armRF = arm('armRFront', Z);
    N.armRF.g.setAttribute('visibility', 'hidden');
    var fx = inst.opts.ground === 'black' ? C.white : '#161A18';
    N.fx = mk('g', { 'data-part': 'fx' }, N.root);
    N.sparks = mk('path', { d: 'M40 93 L12 60 M394 85 L422 52 M422 176 L459 168 M3 176 L-34 168', stroke: fx, 'stroke-width': 12, 'stroke-linecap': 'round', fill: 'none', visibility: 'hidden' }, N.fx);
    N.marks = [[375, 77, 7], [398, 52, 11], [421, 27, 15]].map(function (c) { return mk('circle', { cx: 0, cy: 0, r: c[2], fill: fx, visibility: 'hidden', 'data-at': c[0] + ',' + c[1] }, N.fx); });
    N.sweat = mk('path', { d: 'M0 0 C0 0 15 19 15 28 C15 36 8 41 0 41 C-8 41 -15 36 -15 28 C-15 19 0 0 0 0 Z', fill: fx, visibility: 'hidden' }, N.fx);
    // morph groups (MorphSVG targets)
    N.arcs = [N.F.eyeL.arc, N.F.eyeR.arc, N.PF.eyeL.arc, N.PF.eyeR.arc];
    N.fills = [N.F.mouth.fillPath, N.mClip, N.PF.mouth.fillPath, N.pmClip];
    N.lines = [N.F.mouth.line, N.PF.mouth.line];
    return { svg: svg, N: N };
  }

  // ------------------------------------------------------------ render
  function fmt(M) {
    return 'matrix(' + (+M[0].toFixed(4)) + ' ' + (+M[1].toFixed(4)) + ' ' + (+M[2].toFixed(4)) + ' ' + (+M[3].toFixed(4)) + ' ' + (+M[4].toFixed(2)) + ' ' + (+M[5].toFixed(2)) + ')';
  }
  function put(e, M) { var s = fmt(M); if (e._t !== s) { e._t = s; e.setAttribute('transform', s); } }
  function vis(e, o) {
    // visible = inherit (so a hidden parent still hides its children)
    var v = o > 0.002 ? 'v' : 'h', op = o >= 0.998 ? '1' : (+o.toFixed(3)) + '';
    if (e._v !== v) { e._v = v; if (v === 'h') e.setAttribute('visibility', 'hidden'); else e.removeAttribute('visibility'); }
    if (v === 'v' && e._o !== op) { e._o = op; e.setAttribute('opacity', op); }
  }
  function popM(w, ox, oy) { var k = 0.6 + 0.4 * w; return trs(0, 0, 0, 0, k, k, ox, oy); }
  function popO(w) { return clamp(w * 3, 0, 1); }

  function rootM(R, withIdle) {
    var r = R.root, M = trs(r.x, r.y, r.r, 0, r.sx, r.sy, 204, 446);
    if (!withIdle) return M;
    var i = R.idle, g = R.gest, w = R.idleW.k;
    return mul(M, trs(i.x * w, i.y * w + g.y, (i.r + i.pr) * w + g.r, 0, (1 + (i.sx - 1) * w) * g.sx, (1 + (i.sy - 1) * w) * g.sy, 204, 446));
  }
  function chainM(R, withIdle) { return mul(mul(rootM(R, withIdle), [1, 0, 0, 1, R.shift.x, 0]), trs(0, 0, 0, 0, R.zoom.s, R.zoom.s, 196, 255)); }
  function drift(R, n) {
    var p = R[n], k = R.scatter.k * (p.dw || 0);
    if (!k) return [0, 0];
    var d = DRIFT[n], t = R.scatter.t;
    return [k * 6 * Math.sin(2 * Math.PI * t / d[0] + d[1]), k * 3 * Math.sin(2 * Math.PI * t / (d[0] * 1.3) + d[1] * 1.7)];
  }
  function coverM(R) { var c = R.cover, d = drift(R, 'cover'); return trs(c.x, c.y + d[0], c.r + d[1], 0, c.sx, c.sy, 196, 255); }
  function armM(R, n) {
    var a = R[n], d = drift(R, n);
    return trs(a.ax + a.x, 262 + a.y + d[0], -a.a + a.r + d[1], 0, a.s, a.s, 0, 0);
  }
  function browM(R, n, pre) {
    var b = R[n], d = drift(R, n), ly = clamp(R.eyes.ly + R.eyes.ily, -1, 1) * 7 * 0.4;
    var dx = b.x1 - b.x0, dy = b.y1 - b.y0, L = Math.hypot(dx, dy);
    var base = trs(b.x0, b.y0 + ly, Math.atan2(dy, dx) / D2R, 0, L / 36, 1, 0, 0);
    var off = trs(b.x, b.y + d[0], b.r + d[1], 0, b.s, b.s, (b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2);
    return mul(pre, mul(off, base));
  }
  function drawFace(R, F, pre, pf) {
    var E = R.eyes, es = R.es, ew = R.ew, mw = R.mw;
    var lx = clamp(E.lx + E.ilx, -1, 1), ly = clamp(E.ly + E.ily, -1, 1);
    var cb = pf ? trs(0, 0, 0, 0, pf.brows, pf.brows, 200, 250) : I6;
    var ce = pf ? trs(0, 0, 0, 0, pf.eyes, pf.eyes, 200, 250) : I6;
    var cm = pf ? trs(0, 0, 0, 0, pf.mouth, pf.mouth, 200, 250) : I6;
    put(F.browL, browM(R, 'browL', mul(pre, cb))); vis(F.browL, R.browL.o);
    put(F.browR, browM(R, 'browR', mul(pre, cb))); vis(F.browR, R.browR.o);
    [['L', 161, R.eyeL, E.l * E.iwl], ['R', 238, R.eyeR, E.r * E.iwr]].forEach(function (q) {
      var e = F['eye' + q[0]], p = q[2], open = Math.max(0.02, E.open * q[3] * E.ib);
      var M = mul(mul(pre, ce), mul(trs(p.x, p.y, 0, 0, p.s, p.s, q[1], 236), trs(q[1] + lx * 9, 236 + ly * 7, 0, 0, 1, open, 0, 0)));
      put(e.g, M); vis(e.g, p.o * (p.s > 0.001 ? 1 : 0));
      put(e.ell, popM(ew.ell, 0, 0)); vis(e.ell, popO(ew.ell));
      put(e.ball, trs(0, es.cy - 236, 0, 0, es.rx / 22, es.ry / 28, 0, 0));
      put(e.h1, trs(es.h1x, es.h1y, 0, 0, es.h1sx, es.h1sy, 0, 0));
      put(e.h2, trs(es.h2x, es.h2y, 0, 0, es.h2s, es.h2s, 0, 0)); vis(e.h2, es.h2s > 0.01 ? 1 : 0);
      put(e.arc, popM(ew.arc, 0, 0)); vis(e.arc, popO(ew.arc));
      put(e.foc, popM(ew.foc, 0, 0)); vis(e.foc, popO(ew.foc));
      put(e.hrt, trs(0, 0, 0, 0, 0.6 + 0.4 * ew.hrt, 0.6 + 0.4 * ew.hrt, 0, 0)); vis(e.hrt, popO(ew.hrt));
    });
    var m = R.mouth, mo = F.mouth, t = R.tongue;
    put(mo.g, mul(mul(pre, cm), trs(m.x, m.y, 0, 0, m.s, m.s, 201, 296))); vis(mo.g, m.o * (m.s > 0.001 ? 1 : 0));
    put(mo.fill, popM(mw.fill, 201, 296)); vis(mo.fill, popO(mw.fill));
    put(mo.tongue, mul(trs(t.x, t.y, 0, 0, t.rx / 24, t.ry / 14, 0, 0), [1, 0, 0, 1, -201, -318]));
    put(mo.line, popM(mw.line, 201, 296)); vis(mo.line, popO(mw.line));
  }
  function render(inst) {
    var R = inst.R, N = inst.N;
    inst.dirty = false;
    put(N.root, rootM(R, true));
    put(N.shift, [1, 0, 0, 1, R.shift.x, 0]);
    put(N.zoom, trs(0, 0, 0, 0, R.zoom.s, R.zoom.s, 196, 255));
    var d = drift(R, 'legs');
    put(N.legs, trs(R.legs.x, R.legs.y + d[0], R.legs.r + d[1], 0, 1, 1, 204, 380)); vis(N.legs, R.legs.o);
    put(N.legL, trs(0, R.legL.y, R.legL.r, 0, 1, 1, 165, 384));
    put(N.legR, trs(0, R.legR.y, R.legR.r, 0, 1, 1, 243, 384));
    [['armL', N.armL], ['armR', N.armR], ['armR', N.armRF]].forEach(function (q, i) {
      var a = R[q[0]], n = q[1], front = i === 2;
      put(n.g, armM(R, q[0]));
      put(n.seg, [a.len / 92, 0, 0, 1, 0, 0]);
      put(n.hand, [1, 0, 0, 1, a.len, 0]);
      var on = q[0] === 'armR' ? (front ? a.front >= 0.5 : a.front < 0.5) : true;
      vis(n.g, on && a.s > 0.001 ? a.o : 0);
    });
    d = drift(R, 'back');
    put(N.back, trs(R.back.x, R.back.y + d[0], R.back.r + d[1], 0, R.back.sx, R.back.sy, 218, 255)); vis(N.back, R.back.o);
    d = drift(R, 'ribbon');
    put(N.ribbon, trs(R.ribbon.x, R.ribbon.y + d[0], R.ribbon.r + d[1], 0, 1, Math.max(0.001, R.ribbon.len), 316, 126)); vis(N.ribbon, R.ribbon.o);
    vis(N.page, R.page.o);
    var pf = R.pf;
    put(N.pf, trs(pf.x, pf.y, 0, 0, pf.s, pf.s, 200, 250)); vis(N.pf, pf.o);
    if (pf.o > 0.002) drawFace(R, N.PF, I6, pf);
    var Mc = coverM(R), a = R.cover.a, H = hinge(a, 8);
    put(N.coverInner, mul(Mc, H)); vis(N.coverInner, a > 90 ? R.cover.o : 0);
    put(N.cover, Mc);
    put(N.hinge, H); vis(N.hinge, a <= 90 ? R.cover.o : 0);
    vis(N.shade, R.shade.o);
    for (var k = 1; k <= 4; k++) {
      var L = R['leaf' + k], LH = hinge(L.a, 6), right = L.a < 90;
      [N.leafR[k], N.leafL[k]].forEach(function (pair, side) {
        var on = (side === 0 ? right : !right) ? L.o : 0;
        pair.forEach(function (n) { if (n) { put(n, LH); vis(n, on); } });
      });
    }
    put(N.faceClip, trs(0, 0, 0, 0, R.face.clip, R.face.clip, 196, 255));
    put(N.face, trs(R.face.x, R.face.y, 0, 0, R.face.s, R.face.s, 200, 250));
    if (a <= 90) drawFace(R, N.F, inv(Mc), null);
    // fx
    var fx = R.fx, fi = R.fxi, so = clamp(fx.sparks + fx.burst, 0, 1), sk = 1 + 0.22 * fx.burst;
    put(N.sparks, trs(0, 0, 0, 0, sk, sk, 212, 120)); vis(N.sparks, so);
    N.marks.forEach(function (c, i) {
      var at = c.getAttribute('data-at').split(','), s = 1;
      if (fi.on) { var f = ((fi.fp - i * 0.2) % 1 + 1) % 1; s = clamp(Math.sin(Math.PI * f) * 1.25, 0.15, 1); }
      put(c, trs(+at[0], +at[1], 0, 0, s, s, 0, 0)); vis(c, fx.focus);
    });
    var sp = fi.on ? fi.sp : 0, ss = sp > 0.78 ? 1 - (sp - 0.78) / 0.22 : 1;
    put(N.sweat, trs(77, 151 + 75 * (sp * sp * (3 - 2 * sp)), 0, 0, ss, ss, 0, 20)); vis(N.sweat, fx.sweat);
  }

  // ------------------------------------------------------------ measurement
  var BOX = { cover: [96, 110, 200, 290, 34], page: [100, 114, 192, 282, 30], back: [96, 110, 244, 290, 36], face: [132, 166, 136, 172, 0] };
  function boxThrough(M, b) {
    var pts = [apply(M, b[0], b[1]), apply(M, b[0] + b[2], b[1]), apply(M, b[0], b[1] + b[3]), apply(M, b[0] + b[2], b[1] + b[3])];
    var xs = pts.map(function (p) { return p[0]; }), ys = pts.map(function (p) { return p[1]; });
    var x0 = Math.min.apply(0, xs), y0 = Math.min.apply(0, ys);
    return { x: x0, y: y0, width: Math.max.apply(0, xs) - x0, height: Math.max.apply(0, ys) - y0, radius: b[4] * Math.sqrt(Math.abs(M[0] * M[3] - M[1] * M[2])) };
  }
  function measure(R, part) {
    var base = chainM(R, false), Mc = mul(base, mul(coverM(R), hinge(R.cover.a, 8)));
    if (part === 'page') return boxThrough(base, BOX.page);
    if (part === 'face') return boxThrough(mul(Mc, trs(R.face.x, R.face.y, 0, 0, R.face.s, R.face.s, 200, 250)), BOX.face);
    var c = boxThrough(Mc, BOX.cover);
    if (part !== 'body') return c;
    var bk = boxThrough(mul(base, trs(R.back.x, R.back.y, R.back.r, 0, R.back.sx, R.back.sy, 218, 255)), BOX.back);
    var x = Math.min(c.x, bk.x), y = Math.min(c.y, bk.y);
    return { x: x, y: y, width: Math.max(c.x + c.width, bk.x + bk.width) - x, height: Math.max(c.y + c.height, bk.y + bk.height) - y, radius: c.radius };
  }

  // ------------------------------------------------------------ pose → tweens
  function newCtx(mood) { var m = MOOD[mood] || MOOD.neutral; return { mood: mood, eye: m.e, mouth: m.m, rib: m.rib === 'droop' ? 'droop' : 1, marks: [] }; }
  function copyCtx(c) { return { mood: c.mood, eye: c.eye, mouth: c.mouth, rib: c.rib, marks: [] }; }

  // Adds the tweens that bring rig R to `spec` into `tl` at `at` over `dur`.
  // Internal: armL/armR/body/ribbon/fx === false means "leave it alone".
  function poseInto(inst, tl, R, spec, at, dur, ease, ctx, ow) {
    var real = R === inst.R && !!MSP, pop = Math.min(0.12, Math.max(dur, 0.05) * 0.4), out = pop / 2;
    var tw = function (target, props, d, e, t) {
      var v = { duration: d == null ? dur : d, ease: e || ease };
      if (ow) v.overwrite = 'auto';
      tl.to(target, Object.assign(v, props), t == null ? at : t);
    };
    var setAt = function (target, props, t) { tl.set(target, Object.assign({ immediateRender: false }, props), t == null ? at : t); };
    var m = spec.mood && MOOD[spec.mood];
    if (m) {
      var b = m.b;
      tw(R.browL, { x0: b[0], y0: b[1], x1: b[2], y1: b[3] });
      tw(R.browR, { x0: b[4], y0: b[5], x1: b[6], y1: b[7] });
      var E = EYE[m.e], PE = EYE[ctx.eye] || EYE.oval;
      if (E.f === 'ell') tw(R.es, { rx: E.rx, ry: E.ry, cy: E.cy, h1x: E.h1x, h1y: E.h1y, h1sx: E.h1sx, h1sy: E.h1sy, h2x: E.h2x, h2y: E.h2y, h2s: E.h2s });
      if (E.f === 'arc' && real) tl.to(inst.N.arcs, { morphSVG: E.d, duration: PE.f === 'arc' ? dur : 0, ease: ease }, at);
      if (E.f !== PE.f) {
        var o1 = {}, o0 = {}; o1[E.f] = 1; o0[PE.f] = 0;
        tw(R.ew, o1, pop, 'back.out(3)'); tw(R.ew, o0, out, 'none');
      }
      var MO = MOUTH[m.m], PM = MOUTH[ctx.mouth] || MOUTH.smirk;
      if (real) tl.to(MO.f === 'fill' ? inst.N.fills : inst.N.lines, { morphSVG: MO.d, duration: PM.f === MO.f ? dur : 0, ease: ease }, at);
      if (MO.f === 'fill') tw(R.tongue, { x: MO.t[0], y: MO.t[1], rx: MO.t[2], ry: MO.t[3] });
      if (MO.f !== PM.f) {
        var q1 = {}, q0 = {}; q1[MO.f] = 1; q0[PM.f] = 0;
        tw(R.mw, q1, pop, 'back.out(3)'); tw(R.mw, q0, out, 'none');
      }
      if (!('armL' in spec)) spec = Object.assign({ armL: m.a[0] }, spec);
      if (!('armR' in spec)) spec = Object.assign({ armR: m.a[1] }, spec);
      if (!('body' in spec)) spec = Object.assign({ body: m.body || {} }, spec);
      if (!('ribbon' in spec)) spec = Object.assign({ ribbon: m.rib || 1 }, spec);
      if (!('fx' in spec)) spec = Object.assign({ fx: m.fx || null }, spec);
      if (!('tremble' in spec)) spec = Object.assign({ tremble: m.tremble || 0 }, spec);
      if (!('eyes' in spec)) spec = Object.assign({ eyes: 1 }, spec);
      tw(R.beh, { sway: m.sway || 0, shake: m.shake || 0 });
      ctx.eye = m.e; ctx.mouth = m.m; ctx.mood = spec.mood;
      ctx.marks.push([at, spec.mood, m.e, m.m]);
    }
    if (typeof spec.eyes === 'number') tw(R.eyes, { open: spec.eyes });
    if (spec.look) tw(R.eyes, { lx: clamp(spec.look.x, -1, 1), ly: clamp(spec.look.y, -1, 1) });
    ['armL', 'armR'].forEach(function (n) {
      var v = spec[n];
      if (v === false || v == null) return;
      var o = typeof v === 'number' ? { angle: v } : v, nm = n === 'armL' ? normL : normR;
      tw(R[n], { a: nm(o.angle), len: o.length == null ? 92 : o.length, s: 1 });
      if (n === 'armR') setAt(R.armR, { front: o.front ? 1 : 0 }, o.front ? at : at + dur * 0.5);
    });
    if (spec.body) {
      var B = spec.body;
      tw(R.root, { x: B.x || 0, y: B.y || 0, r: B.rotate || 0, sx: B.scaleX == null ? 1 : B.scaleX, sy: B.scaleY == null ? 1 : B.scaleY });
    }
    if (spec.ribbon != null && spec.ribbon !== false) {
      var droop = spec.ribbon === 'droop';
      tw(R.ribbon, { len: droop ? 1 : clamp(+spec.ribbon, 0, 1.3) });
      if (real && droop !== (ctx.rib === 'droop')) tl.to(inst.N.ribbon, { morphSVG: droop ? RIB_DROOP : RIB_UP, duration: dur, ease: droop ? 'bg.flop' : 'back.out(2)' }, at);
      ctx.rib = droop ? 'droop' : 1;
    }
    if (typeof spec.tremble === 'number') tw(R.beh, { tremble: clamp(spec.tremble, 0, 1) });
    if (typeof spec.cover === 'number') tw(R.cover, { a: clamp(spec.cover, 0, 180) });
    if (spec.fx !== undefined && spec.fx !== false) {
      tw(R.fx, { sparks: spec.fx === 'sparks' ? 1 : 0, focus: spec.fx === 'focusMarks' ? 1 : 0, sweat: spec.fx === 'sweat' ? 1 : 0 });
    }
  }

  // ------------------------------------------------------------ timeline DSL
  // Short ease names for the timeline code below (keeps mascot.js inside its size budget).
  // No ease given = 'power2.out'.
  var EZ = { i2: 'power2.in', io2: 'power2.inOut', si: 'sine.inOut', n: 'none', b2: 'back.out(2)', b22: 'back.out(2.2)', b3: 'back.out(3)', o3: 'power3.out',
    io1: 'power1.inOut', b24: 'back.out(2.4)', b25: 'back.out(2.5)', io3: 'power3.inOut', b16: 'back.out(1.6)', bi2: 'back.in(2)' };
  function ez(e) { return EZ[e] || e || 'power2.out'; }
  function dsl(inst, tl, R, ctx) {
    var A = {
      tl: tl, R: R, real: R === inst.R && !!MSP,
      to: function (t, target, props, d, e) { tl.to(target, Object.assign({ duration: d, ease: ez(e) }, props), t); return A; },
      set: function (t, target, props) { tl.set(target, Object.assign({ immediateRender: false }, props), t); return A; },
      pose: function (t, spec, d, e) { poseInto(inst, tl, R, spec, t, d == null ? 0.3 : d, e || 'bg.out', ctx); return A; },
      face: function (t, mood, d) { return A.pose(t, { mood: mood, armL: false, armR: false, body: false, ribbon: false, fx: false, tremble: false }, d); },
      look: function (t, x, y, d, e) { return A.to(t, R.eyes, { lx: x, ly: y }, d == null ? 0.2 : d, e); },
      blink: function (t, d) { d = d || 0.16; A.to(t, R.eyes, { open: 0.1 }, d * 0.45, 'power2.in'); return A.to(t + d * 0.45, R.eyes, { open: 1 }, d * 0.55, 'power2.out'); },
      arms: function (t, l, r, d, e) { A.to(t, R.armL, { a: l }, d, e); return A.to(t, R.armR, { a: r }, d, e); },
      squash: function (t, sy, sx, d, e) { return A.to(t, R.root, { sy: sy, sx: sx }, d, e); },
      // crouch → takeoff (stretch) → apex → fall → squash → recover. Returns landing time.
      hop: function (t, h, o) {
        o = o || {};
        var cr = o.crouch == null ? 0.16 : o.crouch, up = o.up || 0.26 + h / 220, dn = o.down || 0.2 + h / 300, rec = o.rec || 0.3;
        if (cr) A.to(t - cr, R.root, { sy: o.deep || 0.9, sx: 2 - (o.deep || 0.9) * 0.94 }, cr, 'power2.out');
        A.to(t, R.root, { y: -h }, up, 'power2.out');
        A.to(t, R.root, { sy: 1.07, sx: 0.95 }, up * 0.45, 'power3.out');
        A.to(t + up * 0.45, R.root, { sy: 1, sx: 1 }, up * 0.55, 'sine.inOut');
        A.to(t + up, R.root, { y: 0 }, dn, 'power2.in');
        A.to(t + up + dn * 0.6, R.root, { sy: 1.04, sx: 0.97 }, dn * 0.4, 'sine.in');
        var land = t + up + dn;
        A.to(land, R.root, { sy: 0.9, sx: 1.08 }, 0.08, 'power2.out');
        A.to(land + 0.08, R.root, { sy: 1, sx: 1 }, rec, 'back.out(2.2)');
        if (o.sparks) { A.to(t + up - 0.12, R.fx, { burst: 1 }, 0.1, 'power2.out'); A.to(t + up + 0.1, R.fx, { burst: 0 }, 0.25, 'power2.in'); }
        return land;
      },
      morph: function (t, targets, d, dur, e) { if (A.real) tl.to(targets, { morphSVG: d, duration: dur, ease: e || 'bg.out' }, t); return A; },
    };
    return A;
  }
  var EASE_IN2 = G.parseEase('power2.in');

  var BUILD = {
    assemble: function (A, R) {
      var order = [['back', 0], ['cover', 0.6], ['ribbon', 1.2], ['legs', 1.8], ['armL', 2.4], ['armR', 3.0], ['browL', 3.6], ['browR', 4.2]];
      order.forEach(function (q) {
        var n = q[0], t = q[1], s = SCATTER[n], r = R[n], lift = n.indexOf('brow') === 0 ? 26 : 44;
        // anticipation: lean further out before the swoop
        A.to(t, r, { x: s.x * 1.1, y: s.y * 1.1 - 8, r: s.r * 1.3 }, 0.3);
        // the swoop: x and y on different curves, y over a mid-air lift, so the path arcs
        A.to(t + 0.3, r, { x: 0 }, 1.5, 'io3');
        A.to(t + 0.3, r, { y: Math.min(s.y * 0.45, 0) - lift }, 0.7);
        A.to(t + 1.0, r, { y: 0 }, 0.8, 'i2');
        A.to(t + 0.3, r, { r: -s.r * 0.18 }, 1.5, 'io2');
        A.to(t + 1.8, r, { r: 0 }, 0.5, 'b3');
        A.to(t + 0.3, r, { dw: 0 }, 1.2, 'power1.out');
        if ('sx' in r) { A.to(t + 1.8, r, { sx: 1.07, sy: 0.93 }, 0.08); A.to(t + 1.88, r, { sx: 1, sy: 1 }, 0.35, 'b3'); }
      });
      // the face clip opens wide for the flying brows, then closes on the cover
      A.to(6.2, R.face, { clip: 1 }, 0.6, 'io2');
      A.to(4.8, R.eyeL, { s: 1 }, 0.6, 'b3');
      A.to(5.4, R.eyeR, { s: 1 }, 0.6, 'b3');
      A.to(6.0, R.mouth, { s: 1, y: 0 }, 0.7, 'back.out(2.6)');
      A.to(6.0, R.scatter, { k: 0 }, 2.0, 'io1');
      // complete: inhale up, then drop and land
      A.to(8.0, R.root, { y: -42, sy: 1.04, sx: 0.97 }, 0.9);
      A.to(8.9, R.root, { y: 0 }, 1.1, 'i2');
      A.to(9.5, R.root, { sy: 1.05, sx: 0.96 }, 0.5, 'sine.in');
      A.to(9.0, R.armL, { a: 200 }, 0.8, 'si');
      A.to(9.0, R.armR, { a: -20 }, 0.8, 'si');
      A.to(9.0, R.eyes, { ly: -0.5 }, 0.6);
      A.squash(10, 0.86, 1.12, 0.14);
      A.to(10.14, R.root, { sy: 1, sx: 1 }, 0.6, 'b24');
      A.to(10, R.armL, { a: 225 }, 0.5, 'b25');
      A.to(10, R.armR, { a: -45 }, 0.5, 'b25');
      A.to(10, R.legL, { r: 6 }, 0.12).to(10.12, R.legL, { r: 0 }, 0.4, 'b3');
      A.to(10, R.legR, { r: -6 }, 0.12).to(10.12, R.legR, { r: 0 }, 0.4, 'b3');
      // wake: blink, look for the reader, find them, raise the right brow
      A.look(10.05, 0, 0.1, 0.2);
      A.blink(10.3);
      A.look(10.5, -0.7, 0.05, 0.18);
      A.look(10.8, 0.7, 0.05, 0.22);
      A.look(11.1, 0, 0, 0.15);
      A.to(11.15, R.browR, { x0: 258, y0: 174, x1: 222, y1: 183 }, 0.25, 'b3');
    },
    land: function (A, R, P) {
      A.squash(0, 0.9, 1.08, 0.4);
      A.arms(0, 238, -58, 0.4);
      A.to(0, R.eyes, { open: 0.85 }, 0.3);
      A.to(0.4, R.root, { sy: 1.08, sx: 0.94 }, 0.16, 'o3');
      A.to(0.56, R.root, { sy: 1.02, sx: 0.99 }, 0.84, 'si');
      A.arms(0.4, 160, 20, 0.3, 'b2');
      A.to(0.7, R.armL, { a: 150 }, 0.35, 'si').to(1.05, R.armL, { a: 166 }, 0.4, 'si');
      A.to(0.7, R.armR, { a: 30 }, 0.35, 'si').to(1.05, R.armR, { a: 14 }, 0.4, 'si');
      A.to(0.4, R.eyes, { open: 1.08, ly: -0.3 }, 0.25);
      A.to(0.4, R.legL, { r: 10, y: -8 }, 0.3).to(0.4, R.legR, { r: -10, y: -8 }, 0.3);
      A.to(1.3, R.legL, { r: 0, y: 0 }, 0.3, 'i2').to(1.3, R.legR, { r: 0, y: 0 }, 0.3, 'i2');
      A.to(1.3, R.eyes, { ly: 0.25, open: 1 }, 0.3, 'i2');
      A.squash(1.6, 0.88, 1.12, 0.12);
      A.arms(1.6, 240, -60, 0.25);
      A.to(2.0, R.root, { sy: 1, sx: 1 }, 0.5, 'b22');
      A.arms(2.0, 225, -45, 0.55, 'b22');
      if (!P || P.lookDown !== false) { A.look(2.4, 0, 0.8, 0.22); A.look(2.78, 0, 0, 0.2, 'io2'); }
      else A.look(2.4, 0, 0, 0.2);
    },
    dive: function (A, R, P) {
      var S = (P && P.scale) || 2.4;
      A.face(0, 'wow', 0.3);
      A.arms(0, 200, -20, 0.35, 'b24');
      A.to(0, R.root, { y: -8, sy: 1.04, sx: 0.97 }, 0.16);
      A.to(0.16, R.root, { y: 0, sy: 1, sx: 1 }, 0.4, 'b2');
      A.look(0, 0, 0, 0.2);
      // crouch (anticipation)
      A.squash(1.0, 0.9, 1.07, 0.5, 'io2');
      A.arms(1.0, 250, -70, 0.5, 'io2');
      A.to(1.0, R.browL, { y0: 186, y1: 184 }, 0.4).to(1.0, R.browR, { y0: 186, y1: 184 }, 0.4);
      A.to(0.6, R.idleW, { k: 0 }, 1.4, 'io1');
      // jump at the camera
      A.to(2.0, R.root, { sy: 1.1, sx: 0.93 }, 0.18, 'o3');
      A.to(2.18, R.root, { sy: 1, sx: 1 }, 0.9);
      A.to(2.0, R.zoom, { s: S }, 1.2, 'io3');
      A.arms(2.0, 170, 10, 0.35, 'b2');
      A.to(2.0, R.legs, { y: 260 }, 1.0, 'i2');
      A.to(2.0, R.legL, { r: 22 }, 0.6).to(2.0, R.legR, { r: -22 }, 0.6);
      // eyes squeezed shut, grinning
      A.face(3.2, '_cheer', 0.2);
      A.to(3.2, R.eyes, { open: 0.72 }, 0.2);
      A.to(3.2, R.browL, { y0: 200, y1: 196 }, 0.2).to(3.2, R.browR, { y0: 200, y1: 196 }, 0.2);
      // the face spreads off the cover; everything else leaves
      A.to(4.0, R.browL, { x: -200 }, 0.9, 'i2').to(4.0, R.eyeL, { x: -200 }, 0.9, 'i2');
      A.to(4.0, R.browR, { x: 200 }, 0.9, 'i2').to(4.0, R.eyeR, { x: 200 }, 0.9, 'i2');
      A.to(4.05, R.mouth, { y: 200 }, 0.9, 'i2');
      A.to(4.0, R.armL, { x: -520, y: -40, r: -60 }, 1.0, 'i2').to(4.0, R.armR, { x: 520, y: -40, r: 60 }, 1.0, 'i2');
      A.to(4.0, R.back, { sx: 0.82, x: -22 }, 0.6, 'i2').to(4.0, R.ribbon, { y: 90 }, 0.6, 'i2');
      A.to(4.0, R.shade, { o: 0 }, 1.0, 'io1');
      A.set(5.05, R.back, { o: 0 }).set(5.05, R.ribbon, { o: 0 }).set(5.05, R.legs, { o: 0 });
      A.set(5.05, R.armL, { o: 0 }).set(5.05, R.armR, { o: 0 });
      A.set(5.05, R.eyeL, { o: 0 }).set(5.05, R.eyeR, { o: 0 }).set(5.05, R.browL, { o: 0 }).set(5.05, R.browR, { o: 0 }).set(5.05, R.mouth, { o: 0 });
    },
    open: function (A, R) {
      var leaves = [R.leaf1, R.leaf2, R.leaf3, R.leaf4];
      leaves.forEach(function (l) { A.set(0, l, { o: 1, a: 0 }); });
      A.set(0, R.page, { o: 1 }).set(0, R.pf, { o: 0, x: 0, mouth: 1, eyes: 1, brows: 1 });
      // notice: the eyes come back from the clock to the reader
      A.set(0, R.eyes, { lx: 0.6, ly: -0.2 });
      A.look(0.1, 0, 0, 0.45, 'io2');
      A.blink(0.78);
      A.to(0.25, R.browR, { x0: 258, y0: 176, x1: 222, y1: 184 }, 0.35, 'b2');
      A.to(0, R.root, { r: -3, sy: 1.02 }, 0.8);
      // surprise: midnight. Pops, hops, ribbon springs
      A.face(1.0, 'wow', 0.18);
      A.arms(1.0, 200, -20, 0.25, 'b24');
      A.to(1.0, R.root, { r: 0 }, 0.3);
      A.to(1.0, R.root, { y: -24 }, 0.35).to(1.0, R.root, { sy: 1.08, sx: 0.95 }, 0.15, 'o3');
      A.to(1.15, R.root, { sy: 1, sx: 1 }, 0.2, 'si');
      A.to(1.35, R.root, { y: 0 }, 0.27, 'i2');
      A.squash(1.62, 0.92, 1.08, 0.1);
      A.to(1.72, R.root, { sy: 1, sx: 1 }, 0.28, 'b22');
      A.to(1.0, R.ribbon, { len: 1.3 }, 0.3).to(1.3, R.ribbon, { len: 1 }, 0.5, 'b3');
      // grip: determined, right hand on the cover's free edge
      A.face(2.0, 'determined', 0.3);
      A.look(2.1, 0.7, 0.5, 0.2).look(2.6, 0, 0, 0.2);
      A.set(2.0, R.armR, { front: 1 });
      A.to(2.0, R.armR, { a: -131.8, len: 52 }, 0.5, 'b16');
      A.to(2.0, R.armL, { a: 255 }, 0.4);
      A.to(2.2, R.root, { sy: 0.96, sx: 1.03, r: 4 }, 0.7, 'io2');
      // swing: the cover opens on the spine
      A.to(3.0, R.eyes, { open: 0.3 }, 0.15);
      A.to(3.0, R.armL, { s: 0 }, 0.2, 'i2');
      A.to(3.0, R.root, { sy: 1, sx: 1, r: 0 }, 0.5, 'b2');
      A.to(3.0, R.cover, { a: 90 }, 1.0, 'i2');
      A.to(4.0, R.cover, { a: 180 }, 1.0, 'bg.flop');
      A.to(3.0, R.shift, { x: 86 }, 2.0, 'bg.inOut');
      A.to(3.0, R.legs, { x: -90 }, 2.0, 'bg.inOut');
      A.to(3.25, R.legL, { y: -10, r: 6 }, 0.3).to(3.55, R.legL, { y: 0, r: 0 }, 0.3, 'i2');
      A.to(3.75, R.legR, { y: -10, r: -6 }, 0.3).to(4.05, R.legR, { y: 0, r: 0 }, 0.3, 'i2');
      // the right hand rides the free edge until 35°, then lets go
      for (var t = 3.1; t < 3.65; t += 0.1) {
        var H = hinge(90 * EASE_IN2(t - 3), 8), p = apply(H, 296, 300), dx = p[0] - 330, dy = p[1] - 262;
        A.to(t - 0.1, R.armR, { a: normR(Math.atan2(-dy, dx) / D2R), len: Math.hypot(dx, dy) - 2 }, 0.1, 'n');
      }
      A.to(3.6, R.armR, { a: -20, len: 92 }, 0.25, 'o3');
      A.set(3.72, R.armR, { front: 0 });
      A.to(3.85, R.armR, { a: -45 }, 0.35, 'b25');
      A.set(4.1, R.eyes, { open: 1 });
      // opened: ta-da
      A.to(5.0, R.armR, { a: -20 }, 0.3, 'b2');
      A.to(5.0, R.root, { sy: 1.015 }, 0.3, 'sine.out').to(5.3, R.root, { sy: 1 }, 0.3, 'si');
      // riffle
      A.to(5.6, R.leaf1, { a: 180 }, 0.5, 'io1');
      A.to(6.0, R.leaf2, { a: 180 }, 0.45, 'io1');
      A.to(6.4, R.leaf3, { a: 180 }, 0.4, 'io1');
      A.to(7.0, R.leaf4, { a: 60 }, 0.4);
      // peek from behind the last leaf
      A.face(7.35, 'curious', 0.2);
      A.set(7.4, R.pf, { o: 1, x: -40 });
      A.set(7.4, R.eyes, { lx: -0.8, ly: 0 });
      A.to(7.4, R.pf, { x: 30 }, 0.35, 'bg.out');
      [62, 58, 62, 58, 60].forEach(function (v, i) { A.to(7.6 + i * 0.1, R.leaf4, { a: v }, 0.1, 'si'); });
      // look: finds the reader
      A.look(8.2, 0, 0, 0.2);
      A.blink(8.5);
      // laugh: the last leaf turns, the face slides to the middle of the page
      A.to(8.8, R.leaf4, { a: 180 }, 0.6, 'bg.flop');
      A.to(8.8, R.pf, { x: 0 }, 0.5, 'bg.out');
      A.face(8.9, 'laugh', 0.25);
      A.set(8.8, R.armL, { ax: -92, a: 215 });
      A.to(9.2, R.armL, { s: 1 }, 0.3, 'b22');
      A.to(9.2, R.armR, { a: -35 }, 0.3, 'b2');
      [2.5, -2.5, 2.5, -2.5, 2.5, 0].forEach(function (v, i) { A.to(9.4 + i * 0.075, R.root, { r: v, y: i % 2 ? 0 : -4 }, 0.075, 'si'); });
      // celebrate: two hops, sparks at the top of each
      A.face(10.0, 'celebrate', 0.2);
      A.arms(10.0, 128, 52, 0.3, 'b22');
      A.hop(10.25, 36, { crouch: 0.12, up: 0.32, down: 0.26, rec: 0.3, sparks: true });
      A.hop(11.3, 36, { crouch: 0.12, up: 0.32, down: 0.26, rec: 0.3, sparks: true });
      // wink: "your turn"
      A.face(12.0, 'neutral', 0.3);
      A.arms(12.0, 225, -45, 0.4, 'io2');
      A.to(12.22, R.eyes, { r: 0.1 }, 0.1, 'i2').to(12.32, R.eyes, { r: 1 }, 0.16);
      // clear: the face leaves the page
      A.to(12.6, R.pf, { mouth: 0 }, 0.4, 'bi2');
      A.to(12.65, R.pf, { eyes: 0 }, 0.4, 'bi2');
      A.to(12.7, R.pf, { brows: 0 }, 0.4, 'bi2');
      A.set(13.2, R.pf, { o: 0 });
      A.to(12.6, R.idleW, { k: 0 }, 0.6, 'io1');
    },
    close: function (A, R) {
      var leaves = [R.leaf1, R.leaf2, R.leaf3, R.leaf4];
      A.look(0, 0, 0, 0.3);
      A.to(0, R.idleW, { k: 1 }, 0.3, 'n');
      A.to(0.4, R.armL, { a: 160 }, 0.3, 'back.out(1.8)');
      A.to(0.4, R.root, { r: -3, sy: 0.98 }, 0.4);
      A.face(0.8, 'laugh', 0.2);
      [R.cover].concat(leaves).forEach(function (r, i) {
        A.to(0.8 + i * 0.015, r, { a: 90 }, 0.7, 'i2');
        A.to(1.5 + i * 0.015, r, { a: 0 }, 0.7, 'bg.flop');
      });
      A.to(0.8, R.shift, { x: 0 }, 1.4, 'bg.inOut').to(0.8, R.legs, { x: 0 }, 1.4, 'bg.inOut');
      A.to(0.8, R.root, { r: 0, sy: 1 }, 0.5, 'io2');
      A.to(1.0, R.armL, { s: 0 }, 0.15, 'i2');
      A.set(1.2, R.armL, { ax: 108, a: 225 });
      A.set(2.2, R.pf, { o: 0 }).set(2.2, R.page, { o: 0 });
      leaves.forEach(function (l) { A.set(2.25, l, { o: 0 }); });
      // plá
      A.squash(2.2, 0.86, 1.14, 0.12);
      A.to(2.32, R.root, { sy: 1, sx: 1 }, 0.48, 'b22');
      A.to(2.2, R.fx, { burst: 1 }, 0.08).to(2.42, R.fx, { burst: 0 }, 0.3, 'i2');
      A.to(2.3, R.armL, { s: 1 }, 0.35, 'b2');
      A.face(2.8, 'neutral', 0.25);
      A.blink(3.25);
    },
    streak: function (A, R) {
      A.face(0, 'neutral', 0.2);
      A.arms(0, 225, -45, 0.3);
      for (var i = 0; i < 7; i++) {
        var t = 0.5 + i, h = 8 + 4 * i;
        A.hop(t, h, { crouch: 0.1, up: 0.22 + h / 320, down: 0.18 + h / 420, rec: 0.18 });
        A.to(t, R.armL, { a: 222 - 9 * i }, 0.2, 'b2').to(t, R.armR, { a: -42 + 9 * i }, 0.2, 'b2');
        A.to(t + 0.45, R.armL, { a: 228 - 5 * i }, 0.3).to(t + 0.45, R.armR, { a: -48 + 5 * i }, 0.3);
      }
      A.face(2.35, '_proud', 0.25);
      A.face(4.35, '_cheer', 0.25);
      // party
      A.face(7.05, 'celebrate', 0.2);
      A.arms(7.05, 128, 52, 0.3, 'b22');
      A.to(7.05, R.fx, { sparks: 1 }, 0.15);
      A.hop(7.2, 40, { crouch: 0.22, deep: 0.86, up: 0.42, down: 0.32, rec: 0.35, sparks: true });
      A.to(8.3, R.fx, { sparks: 0 }, 0.2, 'i2');
      A.face(8.3, 'neutral', 0.3);
      A.arms(8.3, 225, -45, 0.5, 'b16');
      A.blink(8.75);
    },
    relief: function (A, R, P) {
      var s = (P && P.stampAt) || { nx: -0.6, ny: 0.7 };
      A.look(0.6, s.nx, s.ny, 0.25);
      A.to(0.6, R.browL, { y0: 210 }, 0.3).to(0.6, R.browR, { y0: 210 }, 0.3);
      // stamp: startle
      A.to(1.0, R.eyes, { open: 0.2 }, 0.08, 'i2').to(1.08, R.eyes, { open: 1 }, 0.12);
      A.face(1.12, 'wow', 0.18);
      A.to(1.0, R.root, { y: -12 }, 0.12).to(1.12, R.root, { y: 0 }, 0.2, 'i2');
      A.arms(1.0, 205, -25, 0.2, 'b2');
      // relief: melts, straightens on a spring, the ribbon comes back up
      A.pose(1.6, { mood: 'relieved', armL: 236, armR: -56, body: false }, 0.5);
      A.look(1.6, 0, 0, 0.3);
      A.to(1.6, R.root, { r: 0 }, 0.8, 'b22');
      A.to(1.6, R.root, { sy: 0.9, sx: 1.06 }, 0.25).to(1.85, R.root, { sy: 1, sx: 1 }, 0.6, 'b2');
      // wipe the forehead, twice
      A.set(2.6, R.armR, { front: 1 });
      // hand to the left of the forehead, drag it across the brows, flick it out
      [2.6, 3.35].forEach(function (t, i) {
        A.to(t, R.armR, { a: 148, len: 146 }, i ? 0.2 : 0.25, i ? 'io2' : 'power2.out');
        A.to(t + 0.25, R.armR, { a: 106, len: 96 }, 0.3, 'io1');
        A.to(t + 0.55, R.armR, { a: 60, len: 92 }, 0.2);
      });
      A.to(4.1, R.armR, { a: -45 }, 0.3, 'back.out(1.5)');
      A.set(4.22, R.armR, { front: 0 });
      A.to(2.6, R.browL, { y0: 192, y1: 194 }, 0.3).to(2.6, R.browR, { y0: 192, y1: 194 }, 0.3);
      A.to(2.6, R.armL, { a: 225 }, 0.4, 'io2');
      // settled
      A.face(4.4, 'neutral', 0.3);
      A.blink(5.0);
    },
  };

  // ------------------------------------------------------------ shared pointer
  var PTR = { on: false, set: new Set(), handler: null };
  function pointerHub(inst, on) {
    if (on) PTR.set.add(inst); else PTR.set.delete(inst);
    if (PTR.set.size && !PTR.on) {
      PTR.handler = function (e) { PTR.set.forEach(function (m) { m._pointer(e.clientX, e.clientY); }); };
      window.addEventListener('pointermove', PTR.handler, { passive: true });
      PTR.on = true;
    } else if (!PTR.set.size && PTR.on) {
      window.removeEventListener('pointermove', PTR.handler); PTR.on = false;
    }
  }
  var LIVE = new Set();
  var resizeBound = false;
  function remeasureAll() { LIVE.forEach(function (m) { m._measureCenter(); }); }
  function bindResize() {
    if (resizeBound) return; resizeBound = true;
    window.addEventListener('resize', remeasureAll, { passive: true });
    if (window.ScrollTrigger) window.ScrollTrigger.addEventListener('refresh', remeasureAll);
  }
  var USED = new Set();

  // ------------------------------------------------------------ instance
  function Mascot(container, opts) {
    opts = Object.assign({ state: 'assembled', mood: 'neutral', idle: true, pointer: false, label: null }, opts || {});
    if (opts.reducedMotion == null) opts.reducedMotion = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    if (!container) throw new Error('BGMascot.create: container is required');
    var id = String(opts.id || '').toLowerCase().replace(/[^a-z]/g, '') || 'm';
    while (USED.has(id)) id += 'x';
    USED.add(id);
    this.id = id; this.opts = opts; this.container = container; this.rm = !!opts.reducedMotion;
    this.paused = false; this.dirty = true; this.R = liveRig(this);
    var b = buildSVG(this);
    this.el = b.svg; this.N = b.N;
    container.appendChild(this.el);
    this.ctx = newCtx('neutral');
    this._tlCtx = new WeakMap(); this._params = {}; this._rcache = {};
    this._center = null; this._nextBlink = 0; this._last = 0;
    this._applyState(this.R, opts.state || 'assembled', true);
    if (opts.mood && opts.mood !== 'neutral' && opts.state !== 'open') this._instantMood(opts.mood);
    render(this);
    var self = this;
    this._tick = function (time) { self._onTick(time); };
    G.ticker.add(this._tick);
    LIVE.add(this); bindResize();
    if (opts.pointer) this.followPointer(true);
  }
  var P = Mascot.prototype;

  P._instantMood = function (mood) {
    var tl = G.timeline({ paused: true });
    poseInto(this, tl, this.R, { mood: mood }, 0, 0.001, 'none', this.ctx);
    tl.progress(1); tl.kill();
  };
  // Put a rig (live or shadow) into a canonical state, instantly.
  P._applyState = function (R, state, dom, only) {
    resetRig(R);
    var real = R === this.R;
    if (real && dom !== false) {
      this.N.arcs.forEach(function (e) { e.setAttribute('d', EYE.happy.d); });
      this.N.fills.forEach(function (e) { e.setAttribute('d', MOUTH.smirk.d); });
      this.N.lines.forEach(function (e) { e.setAttribute('d', MOUTH.flat.d); });
      this.N.ribbon.setAttribute('d', RIB_UP);
    }
    if (real) this.ctx = newCtx('neutral');
    if (state === 'scattered') {
      Object.keys(SCATTER).forEach(function (n) { var s = SCATTER[n]; Object.assign(R[n], { x: s.x, y: s.y, r: s.r, dw: 1 }); });
      R.eyeL.s = 0; R.eyeR.s = 0; R.mouth.s = 0; R.mouth.y = 20;
      R.face.clip = 3.2; R.scatter.k = 1; R.root.y = -24;
    } else if (state === 'atRisk') {
      var tl = G.timeline({ paused: true }), ctx = real ? this.ctx : newCtx('neutral');
      poseInto(this, tl, R, { mood: 'atRisk' }, 0, 0.001, 'none', ctx);
      tl.progress(1); tl.kill();
      if (real) this.N.ribbon.setAttribute('d', RIB_DROOP);
    } else if (state === 'open') {
      this._run(R, 'open', TIMELINES.open.labels.clear / TIMELINES.open.duration, null, only);
    }
  };
  // Build `name` on rig R from its canonical start and leave R at progress p.
  P._run = function (R, name, p, params, only) {
    var ctx = newCtx(START[name] === 'atRisk' ? 'atRisk' : 'neutral');
    var tl = this._make(name, R, ctx, params || this._params[name], true, only);
    tl.progress(clamp(p, 0, 1));
    tl.kill();
    return ctx;
  };
  // `only` (a Set of records) keeps just the tweens that move them: rectAt() builds
  // on a cloned rig and only needs the parts that place the measured box.
  P._make = function (name, R, ctx, params, paused, only) {
    var spec = TIMELINES[name];
    if (!spec) throw new Error('BGMascot: unknown timeline "' + name + '"');
    var tl = G.timeline({ paused: paused, defaults: { ease: 'none' } });
    var tgt = !only ? tl : {
      to: function (t, v, p) { if (only.has(t)) tl.to(t, v, p); return this; },
      set: function (t, v, p) { if (only.has(t)) tl.set(t, v, p); return this; },
    };
    BUILD[name](dsl(this, tgt, R, ctx), R, params || {});
    Object.keys(spec.labels).forEach(function (l) { tl.addLabel(l, spec.labels[l]); });
    tl.set({}, {}, spec.duration);
    return tl;
  };
  function toProgress(name, lp) {
    var s = TIMELINES[name];
    if (typeof lp === 'string') { if (!(lp in s.labels)) throw new Error('BGMascot: no label "' + lp + '" in ' + name); return s.labels[lp] / s.duration; }
    return clamp(+lp || 0, 0, 1);
  }

  // ---- timelines (scroll)
  P.build = function (name, o) {
    o = o || {};
    if (o.params) this._params[name] = o.params;
    var ctx = newCtx(START[name] === 'atRisk' ? 'atRisk' : 'neutral');
    var tl = this._make(name, this.R, ctx, o.params || this._params[name], !o.into);
    if (o.into) {
      if (o.span) tl.timeScale(TIMELINES[name].duration / o.span);
      o.into.add(tl, o.at || 0);
      this._tlCtx.set(o.into, copyCtx(ctx));
    }
    return tl;
  };
  P.to = function (tl, at, spec, o) {
    o = o || {};
    var ctx = this._tlCtx.get(tl) || copyCtx(this.ctx);
    var sub = G.timeline({ defaults: { ease: 'none' } });
    poseInto(this, sub, this.R, spec || {}, 0, o.duration == null ? 1 : o.duration, o.ease || 'bg.out', ctx);
    tl.add(sub, at);
    this._tlCtx.set(tl, ctx);
    return tl;
  };
  P.seek = function (name, lp) {
    if (!TIMELINES[name]) throw new Error('BGMascot: unknown timeline "' + name + '"');
    var p = toProgress(name, lp);
    this._applyState(this.R, START[name]);
    var ctx = this._run(this.R, name, p);
    var T = p * TIMELINES[name].duration, last = null;
    ctx.marks.forEach(function (m) { if (m[0] <= T) last = m; });
    var base = newCtx(START[name] === 'atRisk' ? 'atRisk' : 'neutral');
    this.ctx = last ? { mood: last[1], eye: last[2], mouth: last[3], rib: base.rib, marks: [] } : base;
    render(this);
  };
  P.progressOf = function (name, label) { return toProgress(name, label); };
  P._toPx = function (r) {
    var cw = this.container.clientWidth, ch = this.container.clientHeight, k = Math.min(cw / 440, ch / 450) || 0;
    var ox = (cw - 440 * k) / 2, oy = (ch - 450 * k) / 2;
    return { x: ox + (r.x + 20) * k, y: oy + (r.y - 20) * k, width: r.width * k, height: r.height * k, radius: r.radius * k };
  };
  P.rect = function (part) { return this._toPx(measure(this.R, part || 'cover')); };
  P.rectAt = function (name, lp, part) {
    part = part || 'cover';
    var p = toProgress(name, lp), key = name + '|' + p + '|' + part + '|' + JSON.stringify(this._params[name] || {});
    var r = this._rcache[key];
    if (!r) {
      var S = cloneRig(this.R), only = new Set([S.root, S.shift, S.zoom, S.cover, S.back, S.face]);
      this._applyState(S, START[name], false, only);
      this._run(S, name, p, null, only);
      r = this._rcache[key] = measure(S, part);
    }
    return this._toPx(r);
  };

  // ---- real-time
  P._rt = function (build) {
    var tl = G.timeline({ defaults: { ease: 'none' } });
    build(tl);
    if (this.rm) tl.progress(1);
    return tl;
  };
  P.pose = function (spec, o) {
    o = o || {};
    var self = this;
    return this._rt(function (tl) { poseInto(self, tl, self.R, spec || {}, 0, o.duration == null ? 0.35 : o.duration, o.ease || 'bg.out', self.ctx, true); });
  };
  P.setMood = function (name, o) { o = o || {}; return this.pose({ mood: name }, { duration: o.duration == null ? 0.3 : o.duration }); };
  P.blink = function (o) {
    var d = (o && o.duration) || 0.16, E = this.R.eyes;
    if (this.rm) return G.to({}, { duration: 0 });
    return G.to(E, { keyframes: [{ ib: 0.1, duration: d * 0.45, ease: 'power2.in' }, { ib: 1, duration: d * 0.55, ease: 'power2.out' }] });
  };
  P.wink = function (side) {
    var k = side === 'L' ? 'iwl' : 'iwr', v1 = {}, v0 = {};
    v1[k] = 0.1; v0[k] = 1;
    if (this.rm) return G.to({}, { duration: 0 });
    return G.to(this.R.eyes, { keyframes: [Object.assign({ duration: 0.08, ease: 'power2.in' }, v1), Object.assign({ duration: 0.06 }, v1), Object.assign({ duration: 0.08, ease: 'power2.out' }, v0)] });
  };
  P._norm = function (x, y) {
    var c = this._center || this._measureCenter();
    return [clamp((x - c.x) / (c.w * 1.1), -1, 1), clamp((y - c.y) / (c.h * 1.1), -1, 1)];
  };
  P._measureCenter = function () {
    var r = this.el.getBoundingClientRect();
    this._center = { x: r.left + r.width / 2, y: r.top + r.height * 0.5, w: Math.max(r.width, 1), h: Math.max(r.height, 1) };
    return this._center;
  };
  P.lookAt = function (target, o) {
    var d = (o && o.duration) || 0.4, n = [0, 0];
    if (target === 'reader' || target == null) n = [0, 0];
    else if (target instanceof Element) { var r = target.getBoundingClientRect(); this._measureCenter(); n = this._norm(r.left + r.width / 2, r.top + r.height / 2); }
    else if ('nx' in target) n = [clamp(target.nx, -1, 1), clamp(target.ny, -1, 1)];
    else if ('x' in target) { this._measureCenter(); n = this._norm(target.x, target.y); }
    var v = { ilx: n[0], ily: n[1], duration: this.rm ? 0 : d, ease: 'power3.out', overwrite: 'auto' };
    G.to(this.R.idle, { pr: this.rm ? 0 : n[0] * 2, duration: v.duration, ease: 'power3.out', overwrite: 'auto' });
    return G.to(this.R.eyes, v);
  };
  P.followPointer = function (on) {
    var hover = !window.matchMedia || matchMedia('(hover: hover)').matches;
    if (on && (this.rm || !hover)) return;
    if (on && !this._qx) {
      this._qx = G.quickTo(this.R.eyes, 'ilx', { duration: 0.4, ease: 'power3' });
      this._qy = G.quickTo(this.R.eyes, 'ily', { duration: 0.4, ease: 'power3' });
      this._qr = G.quickTo(this.R.idle, 'pr', { duration: 0.6, ease: 'power3' });
      this._measureCenter();
    }
    this._follow = !!on;
    pointerHub(this, !!on);
    if (!on && this._qx) { this._qx(0); this._qy(0); this._qr(0); }
  };
  P._pointer = function (x, y) {
    if (this.paused || !this._follow) return;
    var n = this._norm(x, y), E = this.R.eyes;
    // keep pose look + pointer look within ±1
    this._qx(clamp(n[0], -1 - E.lx, 1 - E.lx)); this._qy(clamp(n[1], -1 - E.ly, 1 - E.ly)); this._qr(n[0] * 2);
  };
  P.wave = function (o) {
    o = o || {};
    var side = o.side === 'L' ? 'L' : 'R', times = o.times == null ? 3 : o.times, r = this.R['arm' + side], g = this.R.gest;
    if (this.rm) return G.timeline();
    // R swings 62°↔95° in front of the book's edge (behind it, 95° hides the hand);
    // L has no front layer, so it waves on the outside, 140°↔112°.
    var hi = side === 'R' ? 95 : 112, lo = side === 'R' ? 62 : 140, prev = r.a, prevLen = r.len, prevFront = r.front || 0;
    var tl = G.timeline();
    if (side === 'R') tl.set(r, { front: 1 }, 0);
    tl.to(r, { a: hi, len: 92, duration: 0.24, ease: 'back.out(2)', overwrite: 'auto' }, 0);
    for (var i = 0; i < times * 2; i++) {
      tl.to(r, { a: i % 2 ? hi : lo, duration: 0.18, ease: 'sine.inOut' });
      tl.to(g, { r: (i % 2 ? -1 : 1) * 1.6, duration: 0.18, ease: 'sine.inOut' }, '<');
    }
    tl.to(g, { r: 0, duration: 0.3, ease: 'power2.out' }, '>');
    tl.to(r, { a: prev, len: prevLen, duration: 0.32, ease: 'power2.inOut' }, '<');
    if (side === 'R') tl.set(r, { front: prevFront }, '-=0.12');
    return tl;
  };
  P.hop = function (o) {
    o = o || {};
    var h = o.height == null ? 40 : o.height, n = o.times || 1, g = this.R.gest, tl = G.timeline();
    if (this.rm) return tl;
    for (var i = 0; i < n; i++) {
      tl.to(g, { sy: 0.9, sx: 1.06, duration: 0.1, ease: 'power2.out' })
        .to(g, { y: -h, duration: 0.2 + h / 300, ease: 'power2.out' }, '>')
        .to(g, { sy: 1.07, sx: 0.95, duration: 0.08, ease: 'power3.out' }, '<')
        .to(g, { sy: 1, sx: 1, duration: 0.12 }, '<0.08')
        .to(g, { y: 0, duration: 0.16 + h / 400, ease: 'power2.in' }, '<0.04')
        .to(g, { sy: 0.9, sx: 1.08, duration: 0.07, ease: 'power2.out' })
        .to(g, { sy: 1, sx: 1, duration: 0.26, ease: 'back.out(2.2)' });
    }
    return tl;
  };
  P.celebrate = function (o) {
    o = o || {};
    var hops = o.hops == null ? 2 : o.hops, prev = this.ctx.mood, self = this, fx = this.R.fx;
    var tl = this.pose({ mood: 'celebrate', body: false, fx: false }, { duration: 0.25 });
    if (this.rm) { if (!o.stay) this.pose({ mood: prev }); return tl; }
    tl.to(fx, { sparks: 1, duration: 0.12, overwrite: 'auto' }, 0);
    var h = this.hop({ height: 36, times: hops });
    tl.add(h, 0.05);
    for (var i = 0; i < hops; i++) {
      var apex = 0.05 + i * h.duration() / hops + 0.3;
      tl.to(fx, { burst: 1, duration: 0.1, ease: 'power2.out' }, apex - 0.08).to(fx, { burst: 0, duration: 0.25, ease: 'power2.in' }, apex + 0.12);
    }
    if (!o.stay) tl.add(function () { self.pose({ mood: prev }); self.pose({ fx: null }); }, '+=0.25');
    return tl;
  };
  P.pause = function () { this.paused = true; };
  P.resume = function () { this.paused = false; };
  P.destroy = function () {
    var R = this.R;
    G.ticker.remove(this._tick);
    Object.keys(R).forEach(function (n) { G.killTweensOf(R[n]); });
    pointerHub(this, false);
    LIVE.delete(this); USED.delete(this.id);
    if (this.el.parentNode) this.el.parentNode.removeChild(this.el);
  };

  // ---- idle loop: one ticker per instance, logic capped at 30 fps
  P._onTick = function (time) {
    if (!this.paused && !this.rm && this.opts.idle !== false && time - this._last >= 1 / 30) {
      this._last = time;
      var R = this.R, w = 1 - R.scatter.k, b = Math.sin(2 * Math.PI * time / 3.2), beh = R.beh;
      R.idle.sy = 1 + 0.018 * b * w;
      R.idle.sx = 1 - 0.006 * b * w;
      var tr = beh.tremble;
      R.idle.x = tr ? tr * 1.6 * (Math.sin(time * 47) + Math.sin(time * 31.7)) * 0.5 : 0;
      R.idle.r = 2.2 * Math.sin(2 * Math.PI * time / 2.8) * beh.sway + 1.1 * Math.sin(2 * Math.PI * time / 0.42) * beh.shake + (tr ? tr * 0.7 * Math.sin(time * 41) : 0);
      R.idle.y = beh.shake ? -2 * Math.abs(Math.sin(2 * Math.PI * time / 0.42)) * beh.shake : 0;
      R.fxi.on = 1; R.fxi.fp = (time % 1.8) / 1.8; R.fxi.sp = (time % 2.2) / 2.2;
      if (R.scatter.k) R.scatter.t = time;
      if (!this._nextBlink) this._nextBlink = time + 1.2 + Math.random() * 2;
      if (time >= this._nextBlink && R.scatter.k < 0.5) {
        this._nextBlink = time + 2.8 + Math.random() * 2.4 * (beh.sway ? 1.6 : 1);
        this.blink();
      }
    }
    if (this.dirty) render(this);
  };

  // ------------------------------------------------------------ export
  function deepFreeze(o) { Object.keys(o).forEach(function (k) { if (o[k] && typeof o[k] === 'object') deepFreeze(o[k]); }); return Object.freeze(o); }
  window.BGMascot = Object.freeze({
    version: '1.0.0',
    VIEWBOX: Object.freeze({ x: -20, y: 20, width: 440, height: 450 }),
    ASPECT: 440 / 450,
    FEET_Y: 0.978,
    CENTER_X: 0.509,
    MOODS: Object.freeze(MOODS.slice()),
    PARTS: Object.freeze(PARTS.slice()),
    TIMELINES: deepFreeze(JSON.parse(JSON.stringify(TIMELINES))),
    create: function (container, options) { return new Mascot(container, options); },
    progressOf: function (name, label) { return toProgress(name, label); },
  });
}());
