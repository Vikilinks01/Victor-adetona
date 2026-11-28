/* ==========================================================================
   Home — loader, hero intro, hero interactions, marquee, dot field
   ========================================================================== */
(function () {
  const { gsap, $, $$ } = APP;
  const EXPO = 'expo.out';

  const loader = $('.loader');
  const stage = $('.hero__stage');
  const portrait = $('[data-hero-portrait]');
  const tubeCard = $('.hero__card--tube');
  const blue = $('.hero__blob-blue');
  const pink = $('.hero__blob-pink');
  const badge = $('.hero__badge');
  const sparkle = $('.hero__sparkle');
  const intro = $('.hero__intro');
  const marquee = $('[data-marquee]');
  const nav = $('[data-nav]');
  const wordEls = {
    hi: $('.hero__word--hi'),
    victor: $('.hero__word--victor'),
    adetona: $('.hero__word--adetona')
  };

  /* ---------- Three.js dot field ---------- */
  let field = null;
  try { if (window.DotField) field = new DotField($('.dot-field')); } catch (e) { console.warn('Dot field disabled:', e); }
  const fieldReady = field ? field.ready.catch((e) => { console.warn('Dot field disabled:', e); field = null; }) : Promise.resolve();

  /* ---------- Hero split ---------- */
  const lineSplits = $$('.hero__line').map((el) => SplitText.create(el, { type: 'chars', charsClass: 'char' }));
  const chars = lineSplits.map((s) => s.chars);

  function setHeroInitial() {
    if (APP.reduceMotion) return;
    gsap.set(chars.flat(), { yPercent: 118 });
    gsap.set(tubeCard, { scale: 0, rotation: -10, transformOrigin: '50% 50%' });
    gsap.set(portrait, { autoAlpha: 0 });
    gsap.set([blue, pink], { scale: 0, rotation: -40, transformOrigin: '50% 50%' });
    gsap.set(badge, { scale: 0, rotation: -120, transformOrigin: '45% 60%' });
    gsap.set(sparkle, { scale: 0, rotation: -180 });
    gsap.set(intro, { autoAlpha: 0, y: 40 });
    gsap.set(marquee, { autoAlpha: 0 });
    gsap.set(nav, { yPercent: -170 });
  }

  function playHeroIntro(fromLoader) {
    if (APP.reduceMotion) return gsap.timeline();
    const tl = gsap.timeline({ defaults: { ease: EXPO } });
    tl.to(chars[0], { yPercent: 0, duration: 1.3, stagger: 0.04 }, 0)
      .to(chars[1], { yPercent: 0, duration: 1.3, stagger: 0.04 }, 0.12)
      .to(chars[2], { yPercent: 0, duration: 1.3, stagger: 0.04 }, 0.24)
      .to(tubeCard, { scale: 1, rotation: 0, duration: 1.4, ease: 'elastic.out(1, 0.7)' }, 0.35)
      .to([blue, pink], { scale: 1, rotation: 0, duration: 1.5, ease: 'elastic.out(1, 0.55)', stagger: 0.15 }, 0.45)
      .to(badge, { scale: 1, rotation: 0, duration: 1.6, ease: 'elastic.out(1, 0.5)' }, 0.55)
      .to(sparkle, { scale: 1, rotation: 0, duration: 1.2, ease: 'back.out(3)' }, 0.75)
      .to(intro, { autoAlpha: 1, y: 0, duration: 1.2 }, 0.7)
      .to(marquee, { autoAlpha: 1, duration: 1.2 }, 0.9)
      .to(nav, { yPercent: 0, duration: 1.2 }, 0.5);
    if (!fromLoader) {
      tl.fromTo(portrait, { autoAlpha: 0, scale: 0.4, rotation: 8 }, { autoAlpha: 1, scale: 1, rotation: 0, duration: 1.4, ease: 'elastic.out(1, 0.7)' }, 0.3);
    }
    tl.add(startIdle, 1.4);
    return tl;
  }

  /* ---------- Idle motion: floating shapes, spinning sparkle ---------- */
  function startIdle() {
    if (APP.reduceMotion) return;
    gsap.to(blue, { yPercent: -12, rotation: -8, duration: 2.8, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    gsap.to(pink, { yPercent: 10, rotation: 10, duration: 3.3, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 0.4 });
    gsap.to(badge, { rotation: 8, duration: 3.6, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    gsap.to(sparkle, { rotation: 360, duration: 9, ease: 'none', repeat: -1 });
    gsap.to(sparkle.firstElementChild, { scale: 1.35, duration: 1.1, ease: 'sine.inOut', yoyo: true, repeat: -1 });
  }

  /* ---------- Portrait card: click to switch between the loader illustrations ---------- */
  function setupPortraitSwitch() {
    const frames = $$('.pframe', portrait);
    if (frames.length < 2) return;
    let idx = 0, z = 2, busy = false;
    gsap.set(frames, { opacity: 1, clipPath: 'inset(100% 0% 0% 0%)' });
    gsap.set(frames[0], { clipPath: 'inset(0% 0% 0% 0%)', zIndex: z });
    const next = () => {
      if (busy) return;
      busy = true;
      idx = (idx + 1) % frames.length;
      const f = frames[idx];
      gsap.set(f, { zIndex: ++z });
      if (APP.reduceMotion) { gsap.set(f, { clipPath: 'inset(0% 0% 0% 0%)' }); busy = false; return; }
      gsap.timeline({ onComplete: () => { busy = false; } })
        .fromTo(f, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.7, ease: 'expo.inOut' })
        .fromTo($('img', f), { scale: 1.25 }, { scale: 1, duration: 1, ease: EXPO }, 0);
    };
    portrait.addEventListener('click', next);
    portrait.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); next(); } });
  }

  /* ---------- Picture hover (only when the cursor is directly on a picture) ----------
     Moving around the hero does nothing. Hovering a picture brings it forward, zooms it
     and lets it drift slightly toward the cursor; leaving sends it back behind the clip art. */
  function setupPointer() {
    if (!APP.finePointer || APP.reduceMotion) return;
    [tubeCard, portrait].forEach((card, i) => {
      const xTo = gsap.quickTo(card, 'x', { duration: 0.6, ease: 'power3' });
      const yTo = gsap.quickTo(card, 'y', { duration: 0.6, ease: 'power3' });
      let backBehind = null;
      card.addEventListener('pointerenter', () => {
        if (backBehind) { backBehind.kill(); backBehind = null; }
        gsap.set(card, { zIndex: 5 });
        gsap.to(card, { scale: 1.12, rotation: i ? -3 : 3, duration: 0.8, ease: 'elastic.out(1, 0.6)', overwrite: 'auto' });
      });
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        xTo(((e.clientX - r.left) / r.width - 0.5) * 14);
        yTo(((e.clientY - r.top) / r.height - 0.5) * 10);
      });
      card.addEventListener('pointerleave', () => {
        xTo(0); yTo(0);
        gsap.to(card, { scale: 1, rotation: 0, duration: 0.9, ease: 'elastic.out(1, 0.6)', overwrite: 'auto' });
        // back to its place in the layering (behind the badge, sparkle and shapes)
        backBehind = gsap.delayedCall(0.25, () => { gsap.set(card, { clearProps: 'zIndex' }); backBehind = null; });
      });
    });
  }

  /* ---------- Scroll: hero words drift apart ---------- */
  function setupHeroScroll() {
    if (APP.reduceMotion) return;
    const tl = gsap.timeline({
      scrollTrigger: { trigger: '[data-hero]', start: 'top top', end: 'bottom top', scrub: 0.8 }
    });
    // the words stay put; only the pictures drift and the stage fades as you leave
    tl.to(tubeCard, { yPercent: -60, rotation: 10, ease: 'none' }, 0)
      .to(portrait, { yPercent: -40, rotation: -8, ease: 'none' }, 0)
      .to(stage, { autoAlpha: 0.15, ease: 'none' }, 0);
  }

  /* ---------- Dot field visibility by section ---------- */
  function setupFieldSections() {
    fieldReady.then(() => {
      if (!field) return;
      ScrollTrigger.create({
        trigger: '#about', start: 'top 75%',
        onEnter: () => field.setOpacity(0),
        onLeaveBack: () => field.setOpacity(1)
      });
    });
  }

  /* ---------- Loader ---------- */
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  const showLoader = !!loader && !APP.reduceMotion &&
    !((window.SITE && window.SITE.loaderOncePerSession) && sessionStorage.getItem('va-loader-seen'));

  function runLoader() {
    document.body.classList.add('is-loading');
    APP.stopScroll();
    window.scrollTo(0, 0);
    const card = $('.loader__card', loader);
    const frames = $$('.pframe', loader);
    const pct = $('.loader__pct', loader);
    const prog = $('.loader__counter .progress', loader);
    const counter = $('.loader__counter', loader);
    const caption = $('.loader__caption span', loader);

    gsap.set(frames, { opacity: 1, clipPath: 'inset(100% 0% 0% 0%)' });
    gsap.set(frames[0], { clipPath: 'inset(0% 0% 0% 0%)' });
    gsap.from(card, { scale: 0.6, autoAlpha: 0, duration: 1.1, ease: EXPO });
    gsap.from(counter, { scale: 0.7, autoAlpha: 0, duration: 1.1, ease: EXPO, delay: 0.15 });
    gsap.from(caption, { yPercent: 110, duration: 1, ease: EXPO, delay: 0.25 });

    fieldReady.then(() => { if (field) gsap.fromTo(field, { reveal: 0 }, { reveal: 1, duration: 2.2, ease: 'power2.out' }); });

    // preload what the first screen needs (skip the heavy GIF)
    const urls = $$('main img, .loader img')
      .map((i) => i.currentSrc || i.src)
      .filter((s, i, a) => s && !/\.gif$/i.test(s) && a.indexOf(s) === i);
    let loaded = 0; const total = urls.length + 1;
    urls.forEach((u) => { const im = new Image(); im.onload = im.onerror = () => loaded++; im.src = u; });
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => loaded++);
    const safety = setTimeout(() => { loaded = total; }, 8000);

    let shown = 0, frameIdx = 0, z = 2;
    const MIN = 2700, t0 = performance.now();
    const swap = (i) => {
      if (i === frameIdx) return;
      frameIdx = i; z++;
      gsap.set(frames[i], { zIndex: z });
      gsap.fromTo(frames[i], { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.7, ease: 'expo.inOut' });
      gsap.fromTo($('img', frames[i]), { scale: 1.25 }, { scale: 1, duration: 1, ease: EXPO });
      gsap.fromTo(card, { scale: 0.96 }, { scale: 1, duration: 0.6, ease: 'back.out(3)' });
    };

    return new Promise((resolve) => {
      const tick = () => {
        const timeP = Math.min(1, (performance.now() - t0) / MIN);
        const target = Math.min(loaded / total, timeP) * 100;
        shown += (target - shown) * 0.09;
        if (target >= 100 && shown > 99.4) shown = 100;
        pct.textContent = Math.round(shown) + '%';
        prog.style.strokeDashoffset = String(1 - shown / 100);
        swap(Math.min(4, Math.floor(shown / 20)));
        if (shown >= 100) {
          gsap.ticker.remove(tick);
          clearTimeout(safety);
          finishLoader(card, frames, counter, caption, z).then(resolve);
        }
      };
      gsap.ticker.add(tick);
    });
  }

  function finishLoader(card, frames, counter, caption, z) {
    return new Promise((resolve) => {
      // wipe back to the photo — the same image that lives in the hero card
      gsap.set(frames[0], { zIndex: z + 1 });
      const r = portrait.getBoundingClientRect();
      const radius = getComputedStyle(portrait).borderRadius;
      gsap.set(card, { minWidth: 0, minHeight: 0 });
      const tl = gsap.timeline({
        onComplete: () => {
          gsap.set(portrait, { autoAlpha: 1 });
          loader.remove();
          sessionStorage.setItem('va-loader-seen', '1');
          resolve();
        }
      });
      tl.fromTo(frames[0], { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.7, ease: 'expo.inOut' })
        .to(counter, { scale: 0.6, autoAlpha: 0, duration: 0.7, ease: 'expo.in' }, 0.25)
        .to(caption, { yPercent: -110, duration: 0.6, ease: 'expo.in' }, 0.25)
        .to(card, {
          left: r.left + r.width / 2, top: r.top + r.height / 2,
          width: r.width, height: r.height, borderRadius: radius,
          duration: 1.25, ease: 'expo.inOut'
        }, 0.75)
        .add(() => {
          document.body.classList.remove('is-loading');
          playHeroIntro(true);
        }, 1.35)
        .to(loader, { backgroundColor: 'rgba(0,0,0,0)', duration: 0.6 }, 1.2);
    });
  }

  /* ---------- Boot ---------- */
  APP.init({
    customEntrance(done) {
      setHeroInitial();
      if (showLoader) {
        runLoader().then(() => { APP.startScroll(); done(); });
      } else {
        if (loader) loader.remove();
        document.body.classList.remove('is-loading');
        fieldReady.then(() => { if (field) gsap.fromTo(field, { reveal: 0 }, { reveal: 1, duration: 2, ease: 'power2.out' }); });
        APP.curtainIn().then(() => { playHeroIntro(false); done(); });
      }
    },
    onEnter() {
      setupPortraitSwitch();
      setupPointer();
      setupHeroScroll();
      setupFieldSections();
      APP.marquee(marquee);
    }
  });
})();
