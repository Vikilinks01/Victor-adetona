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
      sfx('boing');            // same sound as the pink shape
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

  /* ---------- Sounds + playful hero bits ----------
     portrait click → boing (like the pink shape), tube picture click → bloop (like the blue shape),
     blue shape → bloop on hover / pop on click, pink shape → boing on hover / twinkle on click.
     Hovering or tapping a shape gives it a quick zoom that springs back while it keeps floating. */
  function sfx(name) { if (window.SFX) window.SFX.play(name); }
  function setupHeroFun() {
    const img = $('[data-mocks]', tubeCard) || $('img', tubeCard);   // punch the whole frame (any mockup showing)
    tubeCard.addEventListener('click', () => {
      sfx('bloop');            // same sound as the blue shape
      if (APP.reduceMotion || !img) return;
      gsap.fromTo(img, { scale: 1.14 }, { scale: 1, duration: 0.7, ease: 'expo.out', overwrite: 'auto' });
    });
    const zoom = (el, s) => {
      if (APP.reduceMotion) return;
      if (el._zoom) el._zoom.kill();
      // scale only — the floating motion (yPercent / rotation) keeps running underneath
      el._zoom = gsap.timeline()
        .to(el, { scale: s, duration: 0.28, ease: 'back.out(3)' })
        .to(el, { scale: 1, duration: 1, ease: 'elastic.out(1, 0.4)' });
    };
    [[blue, 'bloop', 'pop'], [pink, 'boing', 'twinkle']].forEach(([el, hoverSound, clickSound]) => {
      if (!el) return;
      el.addEventListener('pointerenter', (e) => {
        if (e.pointerType !== 'mouse') return;   // touch: the tap below handles it
        sfx(hoverSound);
        zoom(el, 1.18);
      });
      el.addEventListener('click', () => { sfx(clickSound); zoom(el, 1.3); });
    });
  }

  /* ---------- First-line picture: mockups looping with match cuts ----------
     Each mockup's subject sits in the same spot of the frame at a similar size
     (--x / --y focal point + data-z zoom). On every cut the picture pushes in on
     its subject, cuts hard on the push, and the next one lands from the same push
     and settles — so the eye stays on one spot while the work changes.
     About 2s per mockup, looping forever. */
  function setupMatchCut() {
    const box = $('[data-mocks]', tubeCard);
    if (!box || APP.reduceMotion) return;
    const slides = $$('img', box);
    if (slides.length < 2) return;
    const base = slides.map((s) => parseFloat(s.dataset.z) || 1);
    const PUSH = 1.14;          // how far each shot pushes in on its subject at the cut
    const IN = 0.3, OUT = 0.55, HOLD = 1.1;   // ≈ 1.95s per mockup
    let i = 0, z = 1;
    slides.forEach((s, k) => gsap.set(s, { scale: base[k], autoAlpha: k ? 0 : 1, zIndex: k ? 0 : 1 }));
    const cut = () => {
      const a = slides[i], n = (i + 1) % slides.length, b = slides[n];
      if (!b.complete) { gsap.delayedCall(0.4, cut); return; }   // wait for a not-yet-loaded mockup
      const ai = i;
      gsap.timeline({ onComplete: () => { i = n; gsap.delayedCall(HOLD, cut); } })
        .to(a, { scale: base[ai] * PUSH, duration: IN, ease: 'power2.in' })
        .set(b, { scale: base[n] * PUSH, autoAlpha: 1, zIndex: ++z })      // the hard cut
        .set(a, { autoAlpha: 0, scale: base[ai] })
        .to(b, { scale: base[n], duration: OUT, ease: 'expo.out' });
    };
    gsap.delayedCall(HOLD + OUT, cut);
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
    // the words stay put; the pictures drift up (no tilt — they only tilt on hover)
    tl.to(tubeCard, { yPercent: -60, ease: 'none' }, 0)
      .to(portrait, { yPercent: -40, ease: 'none' }, 0)
      .to(stage, { autoAlpha: 0.15, ease: 'none' }, 0);
  }

  /* ---------- Dot field visibility by section ---------- */
  function setupFieldSections() {
    fieldReady.then(() => {
      if (!field) return;
      ScrollTrigger.create({
        trigger: '#services', start: 'top 75%',   // dots fade out for the text sections (How I Help onwards)
        onEnter: () => field.setOpacity(0),
        onLeaveBack: () => field.setOpacity(1)
      });
    });
  }

  /* ---------- Loader ---------- */
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  // Play the loader on the first visit of a session and on every reload.
  // (Moving between pages of the site uses the quick curtain instead.)
  const store = {
    get(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }
  };
  const navEntry = performance.getEntriesByType ? performance.getEntriesByType('navigation')[0] : null;
  const isReload = navEntry ? navEntry.type === 'reload' : (performance.navigation && performance.navigation.type === 1);
  const oncePerSession = !!(window.SITE && window.SITE.loaderOncePerSession);
  // Coming in for a section (e.g. "Contact me" → /#contact) skips the intro and goes straight there.
  const toSection = !!location.hash && location.hash.length > 1;
  const showLoader = !!loader && !APP.reduceMotion && !toSection && (!oncePerSession || isReload || !store.get('va-loader-seen'));

  const settle = (p, ms) => Promise.race([Promise.resolve(p).catch(() => {}), new Promise((r) => setTimeout(r, ms))]);
  const decoded = (img) => (img.decode ? img.decode() : Promise.resolve()).catch(() => {});

  // keep the page pinned at the very top while the loader runs (no wheel / touch scroll,
  // no restored scroll position), so the picture always lands on the hero card
  const toTop = () => {
    if (APP.lenis) APP.lenis.scrollTo(0, { immediate: true, force: true });
    window.scrollTo(0, 0);
  };
  function runLoader() {
    document.body.classList.add('is-loading');
    document.documentElement.classList.add('is-locked');
    APP.stopScroll();
    toTop();
    requestAnimationFrame(toTop);
    const card = $('.loader__card', loader);
    const frames = $$('.pframe', loader);
    const pct = $('.loader__pct', loader);
    const ring = $('.loader__counter .progress', loader);
    const counter = $('.loader__counter', loader);
    const captionBox = $('.loader__caption', loader);
    const caption = $('.loader__caption span', loader);

    // starting state (the CSS keeps all of this hidden until now, so nothing flashes)
    gsap.set(card, { xPercent: -50, yPercent: -50, x: 0, y: 0, transformOrigin: '50% 50%' });
    gsap.set(frames, { opacity: 1, clipPath: 'inset(100% 0% 0% 0%)' });
    gsap.set(frames[0], { clipPath: 'inset(0% 0% 0% 0%)' });
    gsap.set(caption, { yPercent: 115 });
    gsap.set(captionBox, { autoAlpha: 1 });

    // What has to be ready: every loader frame (decoded, so no frame pops in blank),
    // then the hero pictures + fonts + dot field before the counter may finish.
    const framesReady = settle(Promise.all($$('img', loader).map(decoded)), 2500);
    const heroImgs = $$('[data-hero] img:not([data-defer]), .site-nav img');   // mockups load in the background
    const pageReady = settle(Promise.all([
      ...heroImgs.map(decoded),
      document.fonts ? document.fonts.ready : null,
      fieldReady
    ]), 7000);

    return framesReady.then(() => new Promise((resolve) => {
      // 1) entrance
      gsap.timeline({ defaults: { ease: 'expo.out' } })
        .fromTo(card, { autoAlpha: 0, scale: 0.86, y: 18 }, { autoAlpha: 1, scale: 1, y: 0, duration: 1.2 }, 0)
        .fromTo($$('img', frames[0]), { scale: 1.12 }, { scale: 1, duration: 1.6, ease: 'power3.out' }, 0)
        .fromTo(counter, { autoAlpha: 0, scale: 0.85 }, { autoAlpha: 1, scale: 1, duration: 1.1 }, 0.12)
        .to(caption, { yPercent: 0, duration: 1.1 }, 0.2);
      fieldReady.then(() => { if (field) gsap.fromTo(field, { reveal: 0 }, { reveal: 1, duration: 2.4, ease: 'power2.out' }); });

      // 2) progress 0 → 100 % — one continuous eased count; the frames change every 20 %
      let frameIdx = 0, z = 2, ready = false;
      const swap = (i) => {
        frameIdx = i; z++;
        gsap.set(frames[i], { zIndex: z });
        gsap.fromTo(frames[i], { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.65, ease: 'power3.inOut' });
        gsap.fromTo($$('img', frames[i]), { scale: 1.14 }, { scale: 1, duration: 1, ease: 'power3.out' });
      };
      const state = { p: 0 };
      const count = gsap.to(state, {
        p: 100, duration: 3, ease: 'power1.inOut', delay: 0.35,   // gentle ease → frames change at an even pace
        onUpdate() {
          const v = state.p;
          pct.textContent = Math.round(v) + '%';
          ring.style.strokeDashoffset = String(1 - v / 100);
          const i = Math.min(4, Math.floor(v / 20));
          if (i > frameIdx) swap(i);
          // hold just before the end if the hero still isn't ready (rare: slow network)
          if (!ready && v >= 90) count.pause();
        },
        onComplete() { finishLoader(card, frames, counter, caption, z).then(resolve); }
      });
      pageReady.then(() => { ready = true; if (count.paused()) count.resume(); });
    }));
  }

  function finishLoader(card, frames, counter, caption, z) {
    return new Promise((resolve) => {
      // the page underneath is laid out and painted now, while only small things move;
      // every hero piece is still in its hidden starting state
      toTop();
      document.body.classList.remove('is-loading');
      gsap.set(frames[0], { zIndex: z + 1 });
      const tl = gsap.timeline({
        onComplete: () => {
          gsap.set(portrait, { autoAlpha: 1 });
          document.documentElement.classList.remove('is-locked');
          loader.remove();
          store.set('va-loader-seen', '1');
          resolve();
        }
      });
      // wipe back to the photo — the same picture that lives in the hero card
      tl.fromTo(frames[0], { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.75, ease: 'power3.inOut' })
        .fromTo($$('img', frames[0]), { scale: 1.14 }, { scale: 1, duration: 1, ease: 'power3.out' }, 0)
        .to(counter, { autoAlpha: 0, scale: 0.85, duration: 0.6, ease: 'power2.in' }, 0.15)
        .to(caption, { yPercent: -115, duration: 0.6, ease: 'power2.in' }, 0.15)
        // glide into the hero card. Same aspect ratio, so a transform (move + scale) is
        // enough — no width/height/left/top animation, which is what made it judder.
        .add(() => {
          toTop();
          const r = portrait.getBoundingClientRect();
          const c = card.getBoundingClientRect();
          gsap.to(card, {
            x: (r.left + r.width / 2) - (c.left + c.width / 2),
            y: (r.top + r.height / 2) - (c.top + c.height / 2),
            scale: r.width / c.width,
            duration: 1.2, ease: 'expo.inOut'
          });
        }, 0.45)
        .add(() => playHeroIntro(true), 1.0)
        .to({}, { duration: 0.01 }, 1.65);   // timeline ends when the card has landed
    });
  }

  /* ---------- Boot ---------- */
  APP.init({
    customEntrance(done) {
      setHeroInitial();
      // Scroll reveals (works, career, …) are switched on only once the hero intro has
      // mostly played, so nothing below the hero (e.g. Riskoff on phones) comes in first.
      if (showLoader) {
        runLoader().then(() => { APP.startScroll(); gsap.delayedCall(0.9, done); });
      } else {
        if (loader) loader.remove();
        document.body.classList.remove('is-loading');
        fieldReady.then(() => { if (field) gsap.fromTo(field, { reveal: 0 }, { reveal: 1, duration: 2, ease: 'power2.out' }); });
        // arriving for a section (e.g. "Contact me" → /#contact): go there right away
        APP.curtainIn().then(() => { playHeroIntro(false); gsap.delayedCall(location.hash ? 0.15 : 1.4, done); });
      }
    },
    onEnter() {
      setupPortraitSwitch();
      setupHeroFun();
      setupMatchCut();
      setupPointer();
      setupHeroScroll();
      setupFieldSections();
      APP.marquee(marquee, 38);   // px per second (was 55)
    }
  });
})();
