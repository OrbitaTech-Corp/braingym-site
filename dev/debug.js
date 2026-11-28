// Local capture helpers for script.js (dev only; dev/ is in .vercelignore).
// ?scene=<name>&p=<0..1> or ?at=<px> jumps to a point; ?probe=<selector>
// prints element boxes; ?menu=1 opens the menu; ?swap=en switches language
// after the jump. Scene names: open, day, feat, featExit, pro, end, footer.
(() => {
  const B = window.__bg;
  if (!B) return;
  const { S, Q, $, $$ } = B;
  const doc = document, root = doc.documentElement;

  // Finish live (non-scroll) tweens so a capture shows settled states, then
  // render the scroll timelines again, as the next scroll frame would.
  const settle = () => {
    gsap.globalTimeline.getChildren(false, true, true).forEach((a) => {
      if (!a.scrollTrigger && a.repeat() !== -1 && !a.paused() && a.totalProgress() < 1) a.totalProgress(1);
    });
    ScrollTrigger.getAll().forEach((st) => { const a = st.animation; if (a && st.vars.scrub) a.render(a.totalTime(), true, true); });
  };

  function jump() {
    let y = 0;
    if (Q.has('at')) y = parseFloat(Q.get('at')) || 0;
    else {
      const name = Q.get('scene'), p = Math.max(0, Math.min(1, parseFloat(Q.get('p') || '0')));
      const st = S[name];
      if (st) y = st.start + p * (st.end - st.start);
      else if (name === 'footer') y = ScrollTrigger.maxScroll(B.scroller);
    }
    B.setY(y);
    ScrollTrigger.update();
    const info = { y, svh: B.svh() };
    Object.keys(S).forEach((k) => { info[k] = [Math.round(S[k].start), Math.round(S[k].end), +S[k].progress.toFixed(3)]; });
    B.cache().forEach((v, k) => { info[k] = v; });
    const pq = Q.get('probe');
    if (pq) {
      info.probe = $$(pq).slice(0, 4).map((e) => { const r = e.getBoundingClientRect(); return [e.className, e.style.transform, Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; });
      const pre = $('.dbg-info') || doc.body.appendChild(Object.assign(doc.createElement('pre'), { className: 'dbg-err dbg-info' }));
      pre.textContent = JSON.stringify(info.probe);
    }
    root.dataset.info = JSON.stringify(info);
    setTimeout(settle, 120); setTimeout(settle, 700);
  }

  jump();
  // Plain `--screenshot` resizes the viewport right before it captures:
  // rebuild and jump again synchronously so the capture shows the point.
  addEventListener('resize', () => { B.onWidth(innerWidth); B.rebuild(); jump(); settle(); });
  if (Q.has('menu')) { const b = $('[data-menu-open]'); if (b) b.click(); }
  if (Q.get('swap')) setTimeout(() => B.setLang(Q.get('swap')), 300);
})();
