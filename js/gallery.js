/* ==========================================================================
   Gallery — "Bento Gallery" rows from Figma (1:127634).
   Each row keeps the Figma proportions: flex-grow = aspect ratio, so every
   image in a row shares one height and keeps its exact Figma frame size.
   Clicking a tile spins it 360° into the lightbox (black card back).
   Video tiles play muted in the grid with a timeline; opened, they play with sound.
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

  // grid videos: muted, looping while on screen, with a slim timeline
  root.querySelectorAll('.gallery__item--video video').forEach((v) => {
    APP.ambientVideo(v);
    APP.mountVideo(v, { interactive: false });
  });

  /* ---------- Lightbox: 360° spin in, spin between items, spin out ---------- */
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
      count.textContent = `${String(idx + 1).padStart(2, '0')} / ${flat.length}`;
      return size;
    };

    const openAt = (i, t) => {
      if (busy) return;
      busy = true; open = true; tile = t;
      APP.stopScroll();
      dialog.open(box.querySelector('.lightbox__close'));
      gsap.set(box, { visibility: 'visible' });
      const size = load(i);
      const from = t.getBoundingClientRect();
      const toCx = window.innerWidth / 2, toCy = window.innerHeight / 2;
      gsap.to(backdrop, { opacity: 1, duration: 0.6 });
      gsap.fromTo(chrome, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5, delay: 0.9 });
      gsap.fromTo(card,
        { x: from.left + from.width / 2 - toCx, y: from.top + from.height / 2 - toCy, scale: from.width / size.w, rotationY: 0, autoAlpha: 1 },
        { x: 0, y: 0, scale: 1, rotationY: 360, duration: 1.25, ease: 'power3.inOut', onComplete: () => { gsap.set(card, { rotationY: 0 }); busy = false; } });
    };

    const step = (dir) => {
      if (busy) return;
      busy = true;
      gsap.timeline({ onComplete: () => { gsap.set(card, { rotationY: 0 }); busy = false; } })
        .to(card, { rotationY: 180 * dir, duration: 0.45, ease: 'power2.in' })
        .add(() => load(idx + dir))           // swap while the black back is facing you
        .to(card, { rotationY: 360 * dir, duration: 0.55, ease: 'power2.out' });
    };

    const close = () => {
      if (!open) return;               // works even mid-spin: interrupt the opening animation
      gsap.killTweensOf(card);
      busy = true; open = false;
      dialog.close(tile);
      vid.pause();
      gsap.to(chrome, { autoAlpha: 0, duration: 0.25 });
      gsap.to(backdrop, { opacity: 0, duration: 0.7, delay: 0.3 });
      const r = tile && document.body.contains(tile) ? tile.getBoundingClientRect() : null;
      const cw = card.offsetWidth || 1;
      gsap.to(card, {
        x: r ? r.left + r.width / 2 - window.innerWidth / 2 : 0,
        y: r ? r.top + r.height / 2 - window.innerHeight / 2 : 0,
        scale: r ? r.width / cw : 0.6,
        rotationY: -360,
        duration: 1.05, ease: 'power3.inOut',
        onComplete: () => {
          gsap.set(box, { visibility: 'hidden' });
          gsap.set(card, { autoAlpha: 0, rotationY: 0 });
          if (player) { player.destroy(); player = null; }
          vid.removeAttribute('src'); vid.load();
          APP.startScroll();
          busy = false;
        }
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
  }

  /* ---------- Scroll entrance (tiles keep their exact Figma size once in place) ---------- */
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

  APP.init({ onEnter() { setupLightbox(); setupMotion(); } });
})();
