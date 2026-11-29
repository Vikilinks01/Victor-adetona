/* ==========================================================================
   Testimonials — one quote and its client at a time.
   - the quote words slide up out of / into a mask (crisp, no fades or blur)
   - the client (avatar, name, role · company) changes with each quote
   - one hairline fills while a testimonial is shown, then the next one plays
   - arrows, ← / → keys (when focus is in the section) and swipe on touch
   - auto-advance pauses on hover / keyboard focus / off-screen / hidden tab,
     and is off for reduced motion
   ========================================================================== */
(function () {
  const root = document.querySelector('[data-testi]');
  if (!root || !window.APP) return;
  const { gsap, $, $$ } = APP;
  const HOLD = 7;            // seconds each testimonial stays up

  const slides = $$('.testi__slide', root);
  const now = $('[data-testi-now]', root);
  const stage = $('[data-testi-stage]', root);
  const fill = $('.testi__progress i', root);
  const n = slides.length;
  if (!n) return;

  const pad = (i) => String(i + 1).padStart(2, '0');
  let idx = 0, busy = false, bar = null, visible = false, hovered = false, focused = false, started = false;
  const still = APP.reduceMotion || !window.SplitText;

  // per slide: quote words (each in its own mask) + the client parts
  const parts = slides.map((s) => ({
    words: still ? [] : SplitText.create($('.testi__quote', s), { type: 'words', mask: 'words', wordsClass: 'testi__w' }).words,
    avatar: $('.testi__avatar', s),
    lines: $$('.testi__name, .testi__role', s)
  }));

  gsap.set(slides, { autoAlpha: 0 });
  gsap.set(slides[0], { autoAlpha: 1 });
  if (!still) parts.forEach((p) => {
    gsap.set(p.words, { yPercent: 110 });
    gsap.set(p.lines, { yPercent: 110 });
    gsap.set(p.avatar, { scale: 0, rotation: -30 });
  });

  // animations for one slide's content
  const inTl = (p, dir = 1) => gsap.timeline()
    .fromTo(p.words, { yPercent: 110 * dir }, { yPercent: 0, duration: 0.95, ease: 'expo.out', stagger: 0.012 }, 0)
    .fromTo(p.avatar, { scale: 0, rotation: -30 }, { scale: 1, rotation: 0, duration: 0.9, ease: 'back.out(2.2)' }, 0.2)
    .fromTo(p.lines, { yPercent: 110 }, { yPercent: 0, duration: 0.8, ease: 'expo.out', stagger: 0.07 }, 0.28);
  const outTl = (p, dir = 1) => gsap.timeline()
    .to(p.words, { yPercent: -110 * dir, duration: 0.45, ease: 'power3.in', stagger: 0.006 }, 0)
    .to(p.lines, { yPercent: -110, duration: 0.35, ease: 'power3.in', stagger: 0.04 }, 0)
    .to(p.avatar, { scale: 0, rotation: 30, duration: 0.35, ease: 'power3.in' }, 0);

  function setCount(i) {
    slides.forEach((s, k) => s.classList.toggle('is-active', k === i));
    if (!now) return;
    if (still) { now.textContent = pad(i); return; }
    gsap.timeline()
      .to(now, { yPercent: -100, autoAlpha: 0, duration: 0.25, ease: 'power2.in' })
      .add(() => { now.textContent = pad(i); })
      .fromTo(now, { yPercent: 100, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.5, ease: 'expo.out' });
  }

  /* ----- the progress hairline ----- */
  function runBar() {
    if (bar) bar.kill();
    if (!fill) return;
    gsap.set(fill, { scaleX: 0 });
    if (APP.reduceMotion) return;
    bar = gsap.fromTo(fill, { scaleX: 0 }, { scaleX: 1, duration: HOLD, ease: 'none', onComplete: () => go(idx + 1, 1) });
    syncPlay();
  }
  function syncPlay() {
    if (!bar) return;
    const play = started && visible && !hovered && !focused && !document.hidden;
    if (play) bar.play(); else bar.pause();
  }

  /* ----- show testimonial i ----- */
  function go(i, dir) {
    i = (i + n) % n;
    if (i === idx || busy) return;
    const from = idx;
    dir = dir || (i > from ? 1 : -1);
    idx = i;
    setCount(i);
    if (still) {
      gsap.set(slides, { autoAlpha: 0 });
      gsap.set(slides[i], { autoAlpha: 1 });
      runBar();
      return;
    }
    busy = true;
    gsap.timeline({ onComplete: () => { busy = false; } })
      .add(outTl(parts[from], dir))
      .set(slides[from], { autoAlpha: 0 })
      .set(slides[i], { autoAlpha: 1 }, '<')
      .add(inTl(parts[i], dir), '-=0.12');
    runBar();
  }

  /* ----- controls ----- */
  const prev = $('[data-testi-prev]', root), next = $('[data-testi-next]', root);
  if (prev) prev.addEventListener('click', () => go(idx - 1, -1));
  if (next) next.addEventListener('click', () => go(idx + 1, 1));
  root.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(idx + 1, 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(idx - 1, -1); }
  });

  // swipe the quote on touch screens
  let sx = null, sy = 0;
  stage.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') { sx = e.clientX; sy = e.clientY; } });
  stage.addEventListener('pointerup', (e) => {
    if (sx === null) return;
    const dx = e.clientX - sx, dy = e.clientY - sy;
    sx = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) go(idx + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
  });
  stage.addEventListener('pointercancel', () => { sx = null; });

  // pause conditions
  root.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { hovered = true; syncPlay(); } });
  root.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') { hovered = false; syncPlay(); } });
  root.addEventListener('focusin', () => { focused = true; syncPlay(); });
  root.addEventListener('focusout', (e) => { if (!root.contains(e.relatedTarget)) { focused = false; syncPlay(); } });
  document.addEventListener('visibilitychange', syncPlay);

  /* ----- first reveal on scroll, then start auto-advance ----- */
  APP.onEnter(() => {
    const begin = () => {
      if (started) return;
      started = true;
      if (!still) inTl(parts[0], 1);
      runBar();
    };
    if (APP.reduceMotion || !window.ScrollTrigger) { visible = true; begin(); return; }
    ScrollTrigger.create({
      trigger: root, start: 'top 75%', end: 'bottom 15%',
      onEnter: begin,
      onEnterBack: begin,
      onToggle: (self) => { visible = self.isActive; syncPlay(); }
    });
  });
})();
