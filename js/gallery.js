/* ==========================================================================
   Playground — two ways to browse the same pieces:
   - Grid: the "Bento Gallery" rows from Figma (1:127634). flex-grow = aspect
     ratio, so every image in a row shares one height and keeps its Figma size.
   - Reel: a 3D cover-flow. Drag / swipe, scroll, or use the arrow keys; the
     front piece opens up to its real shape, videos play when they reach the
     front, and the page glows with the colours of the piece in front.
   Clicking a piece zooms it out of its tile into the viewer (no flip);
   next / previous slide sideways; closing zooms it back into place.
   ========================================================================== */
(function () {
  const G = 'assets/gallery/';
  const V = '?v=2'; // cache-busting version — bump when replacing images
  // [file, w, h, alt, video?]
  const ROWS = [
    [['g01-alat.jpg', 504, 630, 'ALAT awareness campaign'], ['g02-trips-workers.jpg', 504, 630, 'Trips — Workers Day'], ['g03-revival-spa.jpg', 504, 630, 'Revival Spa ad']],
    [['g04-logo-animation.gif', 582, 582, 'Designed by Jey logo animation'], ['g05-trips-august.jpg', 465, 582, 'Trips — August'], ['g06-babes-induction.jpg', 465, 582, 'Induction poster']],
    [['g07-switch-august.jpg', 541, 676, 'Switch — August awareness'], ['g08-front.jpg', 478, 676, 'Front cover'], ['g09-tshirt-revival.jpg', 493, 676, 'Revival Spa T-shirt']],
    [['g10-eid.jpg', 540, 540, 'Eid al-Adha post'], ['g11-parallex-oct.jpg', 432, 540, 'Parallex — October'], ['g12-lockup.jpg', 540, 540, 'Logo lockup showcase']],
    [['g13-buque-device.jpg', 831, 499, 'Buque device mockup'], ['g14-artboard12.jpg', 705, 499, 'Brand artwork']],
    [['g15-trips-september.jpg', 524, 655, 'Trips — September'], ['g16-independence.jpg', 524, 655, 'Happy Independence Day Nigeria'], ['g17-advertorial.jpg', 463, 655, 'Advertorial']],
    [['g18-lane-streams.jpg', 541, 541, 'Different lane streams'], ['g19-jersey7.jpg', 430, 541, 'Jersey design'], ['g20-bambiala.jpg', 541, 541, 'Bambiala']],
    [['g21-genpact.jpg', 540, 540, 'Genpact AI Scout'], ['g22-logo.jpg', 540, 540, 'Logo'], ['g23-one-bank.jpg', 432, 540, 'One Bank']],
    [['g24-you-are-more.jpg', 465, 581, 'You are more initiative'], ['g25-picture-iv.jpg', 466, 581, 'Picture and IV'], ['g26-artboard13.jpg', 581, 581, 'Icon set']],
    [['g27-mpesa.jpg', 432, 540, 'M-PESA 500 Nafuu'], ['g28-parallex-july.jpg', 540, 540, 'Parallex — July'], ['g29-edenn.jpg', 540, 540, 'We are Edenn', 'g29-edenn.mp4']],
    [['g30-fodcon.jpg', 412, 412, 'Fodcon logo'], ['g31-wrapping-box.jpg', 550, 412, 'Wrapping box packaging'], ['g32-label-tag.jpg', 550, 412, 'Label tag']],
    [['g33-frame-intimacy.jpg', 791, 559, 'Intimacy typography'], ['g34-tfli-box.jpg', 745, 559, 'TFLI box design']],
    [['g35-brand-pages-a.jpg', 767, 454, 'Brand pages', 'g35-brand-pages-a.mp4'], ['g36-brand-pages-b.jpg', 767, 454, 'Brand pages', 'g36-brand-pages-b.mp4']],
    [['g37-blueinc.jpg', 249, 988, 'Blueinc email'], ['g38-switch-awareness.jpg', 791, 988, 'Switch awareness'], ['g39-duduzili.jpg', 473, 988, 'Duduzili ad']],
    [['g40-propel.jpg', 488, 569, 'Propel email flyer'], ['g41-back-to-school.jpg', 455, 569, 'Back to school'], ['g42-democracy.jpg', 569, 569, 'Democracy Day — Trips']],
    [['g43-trips-offer.jpg', 603, 603, 'Trips offer'], ['g44-trips-web.jpg', 483, 603, 'Trips web'], ['g45-kal.jpg', 426, 603, 'KAL is coming']],
    [['g46-letterhead.jpg', 542, 398, 'Letterhead and envelope'], ['g47-tritorc.jpg', 994, 398, 'Tritorc social media ad']],
    [['g48-fidelity.jpg', 524, 655, 'Fidelity GTM design'], ['g49-logo-light.jpg', 525, 655, 'Logo — light'], ['g50-book-cover4.jpg', 463, 655, 'Book cover']],
    [['g51-jersey6.jpg', 503, 632, 'Jersey design'], ['g52-aero.jpg', 506, 632, 'Aero discount'], ['g53-tfli-iwd.jpg', 503, 632, 'TFLI International Women\'s Day']],
    [['g54-buque-site.jpg', 768, 576, 'Buque site mockup'], ['g55-door-handle.jpg', 768, 576, 'Door handle hanger']],
    [['g56-christmas.jpg', 506, 632, 'Season\'s greetings'], ['g57-book-cover8.jpg', 501, 632, 'Book cover'], ['g58-trips-november.jpg', 506, 632, 'Trips — November']],
    [['g59-poster2.jpg', 460, 658, 'Poster'], ['g60-sop-intimacy.jpg', 526, 658, 'Intimacy'], ['g61-august-meeting.jpg', 526, 658, 'August meeting']]
  ];

  const root = document.querySelector('[data-gallery]');
  const flat = [];
  root.innerHTML = ROWS.map((row) => `
    <div class="gallery__row" data-gallery-row>
      ${row.map(([file, w, h, alt, video]) => {
        const i = flat.push({ src: G + file + V, video: video ? G + video + V : null, w, h, alt }) - 1;
        const media = video
          ? `<video src="${G + video + V}" poster="${G + file + V}" muted loop playsinline preload="metadata" aria-label="${alt}"></video>`
          : `<img src="${G + file + V}" alt="${alt}" loading="lazy" decoding="async">`;
        return `<button class="gallery__item${video ? ' gallery__item--video' : ''}" type="button" data-index="${i}" style="--r:${(w / h).toFixed(4)};--ar:${w} / ${h}" aria-label="Open: ${alt}">${media}</button>`;
      }).join('')}
    </div>`).join('');
  document.querySelectorAll('[data-pg-total], [data-reel-total]').forEach((el) => { el.textContent = flat.length; });

  // grid videos: muted, looping while on screen, with a slim timeline
  root.querySelectorAll('.gallery__item--video video').forEach((v) => {
    APP.ambientVideo(v);
    APP.mountVideo(v, { interactive: false });
  });

  const pad = (i) => String(i + 1).padStart(2, '0');
  let lightbox = null;   // { openAt(i, tileEl) }
  let reel = null;       // { show(), hide(), goTo(i, instant), cardFor(i) }

  /* ======================================================================
     Lightbox: zoom out of the tile, slide between pieces, zoom back in
     ====================================================================== */
  function setupLightbox() {
    const { gsap } = APP;
    const box = document.querySelector('[data-lightbox]');
    const card = box.querySelector('.lightbox__card');
    const front = box.querySelector('.lightbox__face--front');
    const img = box.querySelector('.lightbox__img');
    const vid = box.querySelector('.lightbox__video');
    const count = box.querySelector('.lightbox__count');
    const backdrop = box.querySelector('.lightbox__backdrop');
    const chrome = box.querySelectorAll('.lightbox__btn, .lightbox__count');
    let idx = 0, open = false, busy = false, player = null, tile = null;
    const dialog = APP.modal(box);
    const quick = APP.reduceMotion;

    const fit = (w, h) => {
      const maxW = Math.min(window.innerWidth * 0.88, 1400), maxH = window.innerHeight * 0.84;
      const s = Math.min(maxW / w, maxH / h);
      return { w: Math.round(w * s), h: Math.round(h * s) };
    };
    const load = (i) => {
      idx = (i + flat.length) % flat.length;
      const it = flat[idx];
      const size = fit(it.w, it.h);
      if (player) { player.destroy(); player = null; }
      vid.pause();
      if (it.video) {
        img.hidden = true;
        vid.hidden = false;
        vid.poster = it.src;
        if (vid.getAttribute('src') !== it.video) vid.src = it.video;
        vid.style.width = size.w + 'px'; vid.style.height = size.h + 'px';
        vid.muted = false;          // opened on click → plays with sound
        vid.currentTime = 0;
        const p = vid.play(); if (p && p.catch) p.catch(() => { vid.muted = true; vid.play().catch(() => {}); });
        player = APP.mountVideo(vid, { interactive: true, host: front });
      } else {
        vid.hidden = true;
        vid.removeAttribute('src'); vid.load();
        img.hidden = false;
        img.src = it.src; img.alt = it.alt;
        img.style.width = size.w + 'px'; img.style.height = size.h + 'px';
      }
      count.textContent = `${pad(idx)} / ${flat.length}`;
      return size;
    };
    // where a piece lives on the page right now (grid tile, or reel card)
    const tileFor = (i) => (reel && reel.active ? reel.cardFor(i) : root.querySelector(`.gallery__item[data-index="${i}"]`));

    const openAt = (i, t) => {
      if (busy) return;
      busy = true; open = true; tile = t;
      APP.stopScroll();
      dialog.open(box.querySelector('.lightbox__close'));
      gsap.set(box, { visibility: 'visible' });
      const size = load(i);
      const from = t.getBoundingClientRect();
      gsap.to(backdrop, { opacity: 1, duration: quick ? 0 : 0.5 });
      gsap.fromTo(chrome, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4, delay: quick ? 0 : 0.55 });
      // zoom straight out of the tile into the middle of the screen
      gsap.fromTo(card,
        { x: from.left + from.width / 2 - window.innerWidth / 2, y: from.top + from.height / 2 - window.innerHeight / 2,
          scale: from.width / size.w, autoAlpha: 1 },
        { x: 0, y: 0, scale: 1, duration: quick ? 0 : 0.8, ease: 'expo.inOut', onComplete: () => { busy = false; } });
    };

    const step = (dir) => {
      if (busy) return;
      busy = true;
      if (quick) { load(idx + dir); busy = false; if (reel && reel.active) reel.goTo(idx, true); return; }
      gsap.timeline({ onComplete: () => { busy = false; } })
        .to(card, { x: -70 * dir, autoAlpha: 0, duration: 0.26, ease: 'power2.in' })
        .add(() => { load(idx + dir); if (reel && reel.active) reel.goTo(idx, true); })
        .fromTo(card, { x: 70 * dir, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.6, ease: 'expo.out' });
    };

    const close = () => {
      if (!open) return;               // works even mid-animation
      gsap.killTweensOf(card);
      busy = true; open = false;
      tile = tileFor(idx) || tile;     // return to the piece now showing
      dialog.close(tile);
      vid.pause();
      gsap.to(chrome, { autoAlpha: 0, duration: 0.2 });
      gsap.to(backdrop, { opacity: 0, duration: quick ? 0 : 0.55, delay: quick ? 0 : 0.2 });
      const r = tile && document.body.contains(tile) ? tile.getBoundingClientRect() : null;
      const cw = card.offsetWidth || 1;
      const done = () => {
        gsap.set(box, { visibility: 'hidden' });
        gsap.set(card, { autoAlpha: 0, x: 0 });
        if (player) { player.destroy(); player = null; }
        vid.removeAttribute('src'); vid.load();
        if (!(reel && reel.active)) APP.startScroll();
        busy = false;
      };
      gsap.to(card, {
        x: r ? r.left + r.width / 2 - window.innerWidth / 2 : 0,
        y: r ? r.top + r.height / 2 - window.innerHeight / 2 : 0,
        scale: r ? r.width / cw : 0.6,
        autoAlpha: r ? 1 : 0,
        duration: quick ? 0 : 0.7, ease: 'expo.inOut',
        onComplete: done
      });
    };

    root.addEventListener('click', (e) => {
      const t = e.target.closest('.gallery__item');
      if (t) openAt(+t.dataset.index, t);
    });
    box.querySelector('.lightbox__close').addEventListener('click', close);
    backdrop.addEventListener('click', close);
    box.querySelector('.lightbox__prev').addEventListener('click', () => step(-1));
    box.querySelector('.lightbox__next').addEventListener('click', () => step(1));
    document.addEventListener('keydown', (e) => {
      if (!open) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
    });
    return { openAt, get open() { return open; } };
  }

  /* ======================================================================
     Reel: 3D cover-flow
     ====================================================================== */
  function setupReel() {
    const { gsap } = APP;
    const sec = document.querySelector('[data-reel]');
    const stage = sec.querySelector('[data-reel-stage]');
    const titleEl = sec.querySelector('[data-reel-title]');
    const nowEl = sec.querySelector('[data-reel-now]');
    const fillEl = sec.querySelector('[data-reel-fill]');
    const n = flat.length;
    const quick = APP.reduceMotion;

    // ambient glow: two blurred copies of the front piece that cross-fade
    const glow = document.createElement('div');
    glow.className = 'reel__glow';
    glow.setAttribute('aria-hidden', 'true');
    glow.innerHTML = '<img alt=""><img alt="">';
    sec.prepend(glow);
    const glows = glow.querySelectorAll('img');
    let glowFront = 0;

    stage.innerHTML = flat.map((it, i) => `
      <button class="reel__card" type="button" data-index="${i}" aria-label="${pad(i)}: ${it.alt}" tabindex="-1">
        ${it.video
          ? `<video data-src="${it.video}" poster="${it.src}" muted loop playsinline preload="none"></video>`
          : `<img data-src="${it.src}" alt="" decoding="async" draggable="false">`}
        <span class="reel__shade" aria-hidden="true"></span>
      </button>`).join('');
    const cards = Array.from(stage.children);
    const media = cards.map((c) => c.firstElementChild);

    const S = { pos: 0 };
    let cur = -1, L = null, tween = null, active = false;

    function layout() {
      const vw = stage.clientWidth || window.innerWidth;
      const vh = stage.clientHeight || window.innerHeight * 0.6;
      const mobile = window.innerWidth < 768;
      // phones: narrower cards so the neighbours peek in on both sides
      const cardW = mobile ? Math.min(vw * 0.6, vh * 0.7 * 0.78) : Math.min(vh * 0.86, 640) * 0.78;
      const H = cardW / 0.78;
      const maxW = vw * (mobile ? 0.74 : 0.6);
      const trueW = [], trueH = [];
      flat.forEach((it) => {
        const r = it.w / it.h;
        let w = H * r, h = H;
        if (w > maxW) { w = maxW; h = w / r; }
        trueW.push(w); trueH.push(h);
      });
      L = { H, cardW, trueW, trueH, gap: mobile ? 14 : 28, step: cardW * (mobile ? 0.42 : 0.5),
            rot: mobile ? 32 : 40, depth: mobile ? 90 : 140 };
    }

    const lerp = (a, b, t) => a + (b - a) * t;
    function render() {
      if (!L) layout();
      const p = S.pos;
      const f = Math.max(0, Math.min(n - 1, Math.floor(p))), c = Math.min(n - 1, f + 1), t = p - f;
      const wC = lerp(L.trueW[f], L.trueW[c], t);
      const base = wC / 2 + L.gap + L.cardW / 2;
      for (let i = 0; i < n; i++) {
        const d = i - p, ad = Math.abs(d), el = cards[i];
        if (ad > 6.5) { if (el._on) { el.style.visibility = 'hidden'; el._on = false; } continue; }
        if (!el._on) { el.style.visibility = 'visible'; el._on = true; }
        const m = media[i];
        if (m.dataset.src) { m.src = m.dataset.src; delete m.dataset.src; }   // load only when near
        const focus = Math.max(0, 1 - ad);
        const w = lerp(L.cardW, L.trueW[i], focus), h = lerp(L.H, L.trueH[i], focus);
        const x = ad <= 1 ? d * base : Math.sign(d) * (base + (ad - 1) * L.step);
        const rot = -Math.max(-1, Math.min(1, d)) * L.rot;
        const z = -Math.min(ad, 3) * L.depth;
        el.style.width = w.toFixed(1) + 'px';
        el.style.height = h.toFixed(1) + 'px';
        el.style.transform = `translate(-50%, -50%) translate3d(${x.toFixed(1)}px, 0, ${z.toFixed(1)}px) rotateY(${rot.toFixed(2)}deg)`;
        el.style.zIndex = String(1000 - Math.round(ad * 10));
        el.style.setProperty('--shade', (Math.min(ad, 3.5) / 3.5 * 0.7).toFixed(3));
        el.style.opacity = ad > 5 ? String(Math.max(0, 6.5 - ad) / 1.5) : '1';
      }
      fillEl.style.transform = `scaleX(${n > 1 ? (p / (n - 1)).toFixed(4) : 1})`;
      const r = Math.round(p);
      if (r !== cur) setCurrent(r);
    }

    function setCurrent(i) {
      const prev = cur;
      cur = i;
      cards.forEach((c, k) => { c.tabIndex = k === i ? 0 : -1; c.classList.toggle('is-front', k === i); });
      nowEl.textContent = pad(i);
      // title rolls up
      if (quick || prev < 0) titleEl.textContent = flat[i].alt;
      else gsap.timeline()
        .to(titleEl, { yPercent: -110, duration: 0.18, ease: 'power2.in' })
        .add(() => { titleEl.textContent = flat[i].alt; })
        .fromTo(titleEl, { yPercent: 110 }, { yPercent: 0, duration: 0.45, ease: 'expo.out' });
      // glow follows the front piece
      const next = glows[1 - glowFront];
      next.src = flat[i].src;
      gsap.to(next, { opacity: 1, duration: quick ? 0 : 0.8 });
      gsap.to(glows[glowFront], { opacity: 0, duration: quick ? 0 : 0.8 });
      glowFront = 1 - glowFront;
      // only the front video plays
      media.forEach((m, k) => {
        if (m.tagName !== 'VIDEO') return;
        if (k === i && active) { const pr = m.play(); if (pr && pr.catch) pr.catch(() => {}); }
        else m.pause();
      });
    }

    let target = 0;   // where the reel is heading (so quick key presses / scrolls add up)
    function goTo(i, instant) {
      i = Math.max(0, Math.min(n - 1, i));
      target = i;
      if (tween) tween.kill();
      if (instant || quick) { S.pos = i; render(); return; }
      tween = gsap.to(S, { pos: i, duration: 0.85, ease: 'expo.out', onUpdate: render });
    }

    /* ----- drag / swipe ----- */
    let drag = null, moved = false;
    const unit = () => (L ? L.step * 1.6 : 200);
    stage.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      if (tween) tween.kill();
      target = Math.round(S.pos);
      drag = { x: e.clientX, p: S.pos, samples: [{ x: e.clientX, t: performance.now() }] };
      moved = false;
      stage.classList.add('is-dragging');
    });
    window.addEventListener('pointermove', (e) => {
      if (!drag) return;
      const dx = e.clientX - drag.x;
      if (Math.abs(dx) > 6) moved = true;
      let p = drag.p - dx / unit();
      if (p < 0) p = p * 0.35; else if (p > n - 1) p = n - 1 + (p - (n - 1)) * 0.35;   // rubber band
      S.pos = p;
      const now = performance.now();
      drag.samples.push({ x: e.clientX, t: now });
      while (drag.samples.length > 2 && now - drag.samples[0].t > 100) drag.samples.shift();
      render();
    });
    const endDrag = () => {
      if (!drag) return;
      // release speed over the last ~100ms (steady on any device), then a capped fling
      const s = drag.samples, a = s[0], b = s[s.length - 1];
      const vx = (b.x - a.x) / Math.max(16, b.t - a.t);              // px per ms
      const fling = Math.max(-4, Math.min(4, -vx * 180 / unit()));   // items
      drag = null;
      stage.classList.remove('is-dragging');
      goTo(Math.round(S.pos + fling));
    };
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);

    // click: front piece opens, a side piece comes to the front
    stage.addEventListener('click', (e) => {
      const c = e.target.closest('.reel__card');
      if (!c || moved) return;
      const i = +c.dataset.index;
      if (i === cur && lightbox) lightbox.openAt(i, c);
      else goTo(i);
    });

    /* ----- wheel / trackpad ----- */
    let acc = 0, accT = 0;
    sec.addEventListener('wheel', (e) => {
      if (!active) return;
      e.preventDefault();
      const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      const now = performance.now();
      if (now - accT > 220) acc = 0;
      accT = now;
      acc += d;
      if (Math.abs(acc) >= 55) { goTo(target + Math.sign(acc)); acc = 0; }
    }, { passive: false });

    /* ----- keys ----- */
    document.addEventListener('keydown', (e) => {
      if (!active || (lightbox && lightbox.open)) return;
      if (e.target.closest && e.target.closest('input, textarea')) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); goTo(target + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(target - 1); }
      if (e.key === 'Home') { e.preventDefault(); goTo(0); }
      if (e.key === 'End') { e.preventDefault(); goTo(n - 1); }
    });

    let rt;
    window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (active) { layout(); render(); } }, 120); });

    return {
      get active() { return active; },
      cardFor: (i) => cards[i],
      goTo,
      show() {
        active = true;
        sec.hidden = false;
        layout();
        S.pos = Math.max(0, cur);
        target = Math.round(S.pos);
        cur = -1;
        render();
        if (quick) return;
        // entrance: the cards rise in from the centre outwards
        const near = cards.filter((c, i) => Math.abs(i - S.pos) < 6.5);
        gsap.fromTo(near.map((c) => c.firstElementChild), { yPercent: 40, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 1, ease: 'expo.out', stagger: { each: 0.05, from: 'center' }, clearProps: 'transform,opacity' });
        gsap.fromTo(sec.querySelectorAll('.reel__info, .reel__bar, .reel__hint'), { autoAlpha: 0, y: 20 },
          { autoAlpha: 1, y: 0, duration: 0.8, ease: 'expo.out', delay: 0.25, stagger: 0.06 });
      },
      hide() {
        active = false;
        media.forEach((m) => { if (m.tagName === 'VIDEO') m.pause(); });
        sec.hidden = true;
      }
    };
  }

  /* ======================================================================
     Grid / Reel switch
     ====================================================================== */
  function setupSwitch() {
    const { gsap } = APP;
    const sw = document.querySelector('.pg-switch');
    if (!sw) return;
    const pill = sw.querySelector('.pg-switch__pill');
    const btns = Array.from(sw.querySelectorAll('.pg-switch__btn'));
    let view = 'grid', busy = false;

    const placePill = (b, instant) => {
      const x = b.offsetLeft, w = b.offsetWidth;
      if (instant || APP.reduceMotion) gsap.set(pill, { x, width: w });
      else gsap.to(pill, { x, width: w, duration: 0.55, ease: 'expo.out' });
    };
    const toTop = () => { if (APP.lenis) APP.lenis.scrollTo(0, { immediate: true, force: true }); window.scrollTo(0, 0); };

    function setView(v, instant) {
      if (v === view || busy) return;
      busy = true;
      const prev = view;
      view = v;
      btns.forEach((b) => { const on = b.dataset.view === v; b.classList.toggle('is-active', on); b.setAttribute('aria-pressed', String(on)); if (on) placePill(b, instant); });
      try { localStorage.setItem('va-pg-view', v); } catch (e) {}
      const outEl = prev === 'reel' ? document.querySelector('[data-reel]') : root;
      const swap = () => {
        if (v === 'reel') {
          root.hidden = true;
          document.body.classList.add('is-reel');
          document.documentElement.classList.add('is-locked');   // the reel fills the screen; no page scroll
          toTop();
          APP.stopScroll();
          reel.show();
        } else {
          reel.hide();
          document.body.classList.remove('is-reel');
          document.documentElement.classList.remove('is-locked');
          root.hidden = false;
          APP.startScroll();
          toTop();
          if (window.ScrollTrigger) ScrollTrigger.refresh();
          if (!instant && !APP.reduceMotion) {
            const items = Array.from(root.querySelectorAll('.gallery__item')).filter((el) => el.getBoundingClientRect().top < window.innerHeight);
            gsap.fromTo(items, { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, duration: 0.9, ease: 'expo.out', stagger: 0.05, clearProps: 'transform' });
          }
        }
        gsap.set(outEl, { clearProps: 'opacity,visibility,transform' });
        busy = false;
      };
      if (instant || APP.reduceMotion) swap();
      else gsap.to(outEl, { autoAlpha: 0, y: 24, duration: 0.3, ease: 'power2.in', onComplete: swap });
    }

    btns.forEach((b) => b.addEventListener('click', () => setView(b.dataset.view)));
    placePill(btns[0], true);
    window.addEventListener('resize', () => placePill(btns.find((b) => b.dataset.view === view), true));
    if (document.fonts) document.fonts.ready.then(() => placePill(btns.find((b) => b.dataset.view === view), true));

    // come back to the view used last time
    let saved = null;
    try { saved = localStorage.getItem('va-pg-view'); } catch (e) {}
    if (saved === 'reel') setView('reel', true);
  }

  /* ---------- Scroll entrance for the grid (tiles keep their exact Figma size) ---------- */
  function setupMotion() {
    const { gsap } = APP;
    if (APP.reduceMotion) return;
    const items = Array.from(document.querySelectorAll('.gallery__item'));
    gsap.set(items, { autoAlpha: 0, y: 90, scale: 0.94 });
    ScrollTrigger.batch(items, {
      start: 'top 95%', once: true, interval: 0.08,
      onEnter: (els) => gsap.to(els, { autoAlpha: 1, y: 0, scale: 1, duration: 1.3, ease: 'expo.out', stagger: 0.09, clearProps: 'transform' })
    });
  }

  APP.init({ onEnter() {
    lightbox = setupLightbox();
    reel = setupReel();
    setupMotion();
    setupSwitch();
  } });
})();
