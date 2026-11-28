/* ==========================================================================
   Testimonials — one quote at a time.
   - the quote words slide up out of / into a mask (crisp, no fades or blur)
   - the four people below are tabs; a hairline above the active one fills up
     while it is shown, then the next one plays (auto-advance)
   - arrows, click, arrow keys, and swipe on touch
   - auto-advance pauses on hover / keyboard focus / off-screen / hidden tab,
     and is off for reduced motion
   ========================================================================== */
(function () {
  const root = document.querySelector('[data-testi]');
  if (!root || !window.APP) return;
  const { gsap, $, $$ } = APP;
  const HOLD = 7;            // seconds each testimonial stays up

  const slides = $$('.testi__slide', root);
  const tabs = $$('.testi__person', root);
  const now = $('[data-testi-now]', root);
  const stage = $('[data-testi-stage]', root);
  const n = slides.length;
  if (!n) return;

  const pad = (i) => String(i + 1).padStart(2, '0');
  let idx = 0, busy = false, bar = null, visible = false, hovered = false, focused = false, started = false;

  // words of every quote, each inside its own mask
  const words = slides.map((s) => {
    const q = $('.testi__quote', s);
    if (APP.reduceMotion || !window.SplitText) return [];
    return SplitText.create(q, { type: 'words', mask: 'words', wordsClass: 'testi__w' }).words;
  });

  gsap.set(slides, { autoAlpha: 0 });
  gsap.set(slides[0], { autoAlpha: 1 });
  words.forEach((w) => w.length && gsap.set(w, { yPercent: 110 }));

  function setTabs(i) {
    tabs.forEach((t, k) => {
      const on = k === i;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      slides[k].classList.toggle('is-active', on);
    });
    if (now) {
      if (APP.reduceMotion) now.textContent = pad(i);
      else gsap.timeline()
        .to(now, { yPercent: -100, autoAlpha: 0, duration: 0.25, ease: 'power2.in' })
        .add(() => { now.textContent = pad(i); })
        .fromTo(now, { yPercent: 100, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.5, ease: 'expo.out' });
    }
  }

  /* ----- the progress hairline on the active person ----- */
  function runBar() {
    if (bar) bar.kill();
    $$('.testi__bar i', root).forEach((el) => gsap.set(el, { scaleX: 0 }));
    if (APP.reduceMotion) return;
    const fill = $('.testi__bar i', tabs[idx]);
    bar = gsap.fromTo(fill, { scaleX: 0 }, { scaleX: 1, duration: HOLD, ease: 'none', onComplete: () => go(idx + 1) });
    syncPlay();
  }
  function syncPlay() {
    if (!bar) return;
    const play = started && visible && !hovered && !focused && !document.hidden;
    if (play) bar.play(); else bar.pause();
  }

  /* ----- show quote i ----- */
  function go(i, dir) {
    i = (i + n) % n;
    if (i === idx || busy) return;
    const from = idx;
    dir = dir || (i > from ? 1 : -1);
    idx = i;
    setTabs(i);
    if (APP.reduceMotion || !words[i].length) {
      gsap.set(slides, { autoAlpha: 0 });
      gsap.set(slides[i], { autoAlpha: 1 });
      runBar();
      return;
    }
    busy = true;
    const out = words[from], inn = words[i];
    gsap.timeline({ onComplete: () => { busy = false; } })
      .to(out, { yPercent: -110 * dir, duration: 0.45, ease: 'power3.in', stagger: 0.006 })
      .set(slides[from], { autoAlpha: 0 })
      .set(slides[i], { autoAlpha: 1 }, '<')
      .fromTo(inn, { yPercent: 110 * dir }, { yPercent: 0, duration: 0.95, ease: 'expo.out', stagger: 0.012 }, '-=0.12');
    runBar();
  }

  /* ----- controls ----- */
  const prev = $('[data-testi-prev]', root), next = $('[data-testi-next]', root);
  if (prev) prev.addEventListener('click', () => go(idx - 1, -1));
  if (next) next.addEventListener('click', () => go(idx + 1, 1));
  tabs.forEach((t, k) => {
    t.addEventListener('click', () => go(k));
    t.addEventListener('keydown', (e) => {
      let k2 = null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') k2 = idx + 1;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') k2 = idx - 1;
      if (e.key === 'Home') k2 = 0;
      if (e.key === 'End') k2 = n - 1;
      if (k2 === null) return;
      e.preventDefault();
      const target = (k2 + n) % n;
      go(target, k2 > idx ? 1 : -1);
      tabs[target].focus();
    });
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
      if (words[0].length) gsap.to(words[0], { yPercent: 0, duration: 1.1, ease: 'expo.out', stagger: 0.014 });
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
