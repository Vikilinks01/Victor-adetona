/* ==========================================================================
   Shared site engine
   GSAP + ScrollTrigger + SplitText, Lenis smooth scroll,
   page transitions, cursor, magnetic links, nav, menu, scroll reveals.
   Page scripts call APP.init({ ... }) once their DOM is ready.
   ========================================================================== */
(function () {
  const { gsap } = window;
  gsap.registerPlugin(ScrollTrigger, SplitText);

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const EXPO = 'expo.out';
  // Figma motion curve: cubic-bezier(0.16, 1, 0.3, 1)
  const FIGMA_EASE = 'expo.out';

  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => Array.from(root.querySelectorAll(s));

  const APP = {
    gsap, reduceMotion, finePointer, $, $$,
    lenis: null,
    _enterCbs: [],
    onEnter(cb) { this._enterCbs.push(cb); },

    init(opts = {}) {
      this.opts = opts;
      this.setupLenis();
      this.setupTheme();
      this.setupSocials();
      this.setupActiveNav();
      this.setupNavScroll();
      this.setupMenu();
      this.setupCursor();
      this.setupMagnetic();
      this.setupLinks();
      this.setupSkipLink();
      this.setupResume();
      this.setupResults();
      this.prepareReveals();

      const enter = () => {
        this.scrollToHash();
        this.buildReveals();
        this._enterCbs.forEach((cb) => cb());
        if (opts.onEnter) opts.onEnter();
        ScrollTrigger.refresh();
        // after jumping straight to a section (e.g. /#contact), reveal what's already on screen now
        gsap.delayedCall(0.05, () => ScrollTrigger.update());
      };

      if (opts.customEntrance) {
        // Page handles its own entrance (home loader). It must call APP.enter().
        this._enter = enter;
        this.hideCurtain(true);
        opts.customEntrance(() => enter());
      } else {
        this.curtainIn().then(enter);
      }

      window.addEventListener('pageshow', (e) => {
        if (e.persisted) { this.hideCurtain(true); }
      });
    },

    /* ---------------- Lenis ---------------- */
    setupLenis() {
      if (reduceMotion || typeof Lenis === 'undefined') return;
      const lenis = new Lenis({
        duration: 1.15,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        wheelMultiplier: 1,
        touchMultiplier: 1.4
      });
      this.lenis = lenis;
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((t) => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    },
    stopScroll() { if (this.lenis) this.lenis.stop(); else document.documentElement.style.overflow = 'hidden'; },
    startScroll() { if (this.lenis) this.lenis.start(); else document.documentElement.style.overflow = ''; },
    scrollTo(target, o = {}) {
      if (this.lenis) this.lenis.scrollTo(target, { offset: -40, duration: 1.4, ...o });
      else {
        const el = typeof target === 'string' ? $(target) : target;
        if (el && el.scrollIntoView) el.scrollIntoView({ behavior: o.immediate ? 'auto' : 'smooth' });
      }
    },
    scrollToHash() {
      if (!location.hash) return;
      const el = document.getElementById(location.hash.slice(1));
      if (el) this.scrollTo(el, { immediate: true });
    },

    /* ---------------- Light / dark theme ---------------- */
    theme() { return document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark'; },
    applyTheme(theme) {
      const html = document.documentElement;
      if (theme === 'light') html.setAttribute('data-theme', 'light');
      else html.removeAttribute('data-theme');
      try { localStorage.setItem('va-theme', theme); } catch (e) {}
      let meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute('content', theme === 'light' ? '#f4f4f1' : '#000000');
      $$('[data-theme-toggle]').forEach((b) => {
        b.setAttribute('aria-pressed', String(theme === 'light'));
        b.setAttribute('aria-label', theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode');
      });
      document.dispatchEvent(new CustomEvent('themechange', { detail: { theme } }));
    },
    setupTheme() {
      this.applyTheme(this.theme());
      $$('[data-theme-toggle]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const next = this.theme() === 'light' ? 'dark' : 'light';
          // circular wipe from the button (browsers with View Transitions), plain switch otherwise
          if (!document.startViewTransition || reduceMotion) { this.applyTheme(next); return; }
          const r = btn.getBoundingClientRect();
          const x = r.left + r.width / 2, y = r.top + r.height / 2;
          const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
          const vt = document.startViewTransition(() => this.applyTheme(next));
          vt.ready.then(() => {
            document.documentElement.animate(
              { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
              { duration: 750, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', pseudoElement: '::view-transition-new(root)' }
            );
          }).catch(() => {});
        });
      });
    },

    /* ---------------- Footer socials from config ---------------- */
    setupSocials() {
      const cfg = (window.SITE && window.SITE.socials) || {};
      $$('[data-social]').forEach((a) => {
        const url = cfg[a.dataset.social];
        if (url) {
          a.href = url; a.target = '_blank'; a.rel = 'noopener';
          const label = a.getAttribute('aria-label') || a.textContent.trim();
          if (!/new tab/i.test(label)) a.setAttribute('aria-label', `${label} (opens in a new tab)`);
        }
      });
    },

    /* ---------------- Skip link: move focus into the content ---------------- */
    setupSkipLink() {
      const skip = $('.skip-link');
      if (!skip) return;
      skip.addEventListener('click', (e) => {
        const target = $('#main');
        if (!target) return;
        e.preventDefault();
        target.focus({ preventScroll: true });
        this.scrollTo(target, { offset: 0 });
      });
    },

    /* ---------------- Resume download: grey out until the PDF exists ---------------- */
    /* ---------------- Project results under the work cards (from SITE.results) ---------------- */
    setupResults() {
      const data = (window.SITE && window.SITE.results) || {};
      $$('[data-results]').forEach((ul) => {
        const rows = (data[ul.dataset.results] || []).filter((r) => r && r[0]).slice(0, 2);
        if (!rows.length) { ul.remove(); return; }
        ul.innerHTML = rows.map(([fig, label]) => {
          const f = document.createElement('b'); f.textContent = fig;
          const l = document.createElement('span'); l.textContent = label || '';
          return `<li>${f.outerHTML}${l.outerHTML}</li>`;
        }).join('');
        ul.hidden = false;
      });
    },

    setupResume() {
      $$('[data-resume]').forEach((a) => {
        if (location.protocol === 'file:') return;
        fetch(a.getAttribute('href'), { method: 'HEAD', cache: 'no-store' }).then((r) => {
          if (r.status !== 404) return;   // only grey out when the file is definitely missing
          a.setAttribute('aria-disabled', 'true');
          a.removeAttribute('href');
          a.removeAttribute('download');
          const label = $('[data-resume-label]', a);
          if (label) label.textContent = 'Coming soon';
          a.setAttribute('aria-label', 'Resume coming soon');
        }).catch(() => {});
      });
    },

    /* ---------------- Accessible pop-ups (menu, image viewers) ----------------
       Opening: background becomes inert (no tabbing / screen reader behind),
       focus moves inside, Tab stays inside. Closing: everything restored and
       focus returns to the control that opened it. */
    modal(el) {
      let lastFocus = null, onKey = null;
      const outside = () => $$('body > *').filter((n) => n !== el && !n.contains(el) && n.tagName !== 'SCRIPT');
      const focusables = () => $$('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"]), video[controls]', el)
        .filter((n) => n.offsetParent !== null || n === document.activeElement);
      return {
        open(initial) {
          lastFocus = document.activeElement;
          el.removeAttribute('aria-hidden');
          outside().forEach((n) => { n.inert = true; });
          onKey = (e) => {
            if (e.key !== 'Tab') return;
            const f = focusables(); if (!f.length) return;
            const first = f[0], last = f[f.length - 1];
            if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
            else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
          };
          document.addEventListener('keydown', onKey);
          // controls may still be fading in (hidden elements can't take focus) — retry briefly
          const target = initial || focusables()[0];
          const tryFocus = (n) => {
            if (!target || el.getAttribute('aria-hidden') === 'true') return;
            target.focus({ preventScroll: true });
            if (document.activeElement !== target && n > 0) setTimeout(() => tryFocus(n - 1), 150);
          };
          setTimeout(() => tryFocus(8), 50);
        },
        close(returnTo) {
          el.setAttribute('aria-hidden', 'true');
          outside().forEach((n) => { n.inert = false; });
          if (onKey) document.removeEventListener('keydown', onKey);
          const back = returnTo || lastFocus;
          if (back && document.body.contains(back)) back.focus({ preventScroll: true });
        }
      };
    },

    /* ---------------- Active nav ---------------- */
    setupActiveNav() {
      const page = document.body.dataset.page;
      const map = { works: 'works.html', project: 'works.html', archive: 'archive.html' };
      const href = map[page];
      if (!href) return;
      $$('.site-nav__links a').forEach((a) => {
        if (a.getAttribute('href') === href) { a.classList.add('is-active'); a.setAttribute('aria-current', 'page'); }
      });
    },

    /* ---------------- Nav hide / show on scroll ---------------- */
    setupNavScroll() {
      const nav = $('[data-nav]');
      if (!nav) return;
      let hidden = false;
      const mobileMQ = window.matchMedia('(max-width: 767px)');
      const hero = $('[data-hero]');
      // Mobile: past the hero the bar shrinks into a centred pill; back at the top it stretches out again
      const compactAt = () => hero ? Math.max(80, hero.offsetTop + hero.offsetHeight - 80) : 80;
      const updateCompact = (y) => {
        const compact = mobileMQ.matches && y > compactAt();
        nav.classList.toggle('is-compact', compact);
      };
      updateCompact(window.scrollY);
      mobileMQ.addEventListener('change', () => updateCompact(window.scrollY));
      ScrollTrigger.create({
        start: 0, end: 'max',
        onUpdate: (self) => {
          const y = self.scroll();
          updateCompact(y);
          if (mobileMQ.matches) {
            if (hidden) { hidden = false; gsap.to(nav, { yPercent: 0, duration: 0.5, overwrite: true }); }
            return;
          }
          const shouldHide = self.direction === 1 && y > 260;
          if (shouldHide !== hidden && !document.body.classList.contains('menu-open')) {
            hidden = shouldHide;
            gsap.to(nav, { yPercent: hidden ? -170 : 0, duration: hidden ? 0.6 : 0.8, ease: hidden ? 'power3.in' : EXPO, overwrite: true });
          }
        }
      });
    },

    /* ---------------- Mobile menu ---------------- */
    setupMenu() {
      const menu = $('[data-menu]'), openBtn = $('[data-menu-open]'), closeBtn = $('[data-menu-close]');
      if (!menu || !openBtn) return;
      const links = $$('.menu-overlay__links a span', menu);
      const lines = $$('.menu-overlay__links a', menu);
      const tl = gsap.timeline({ paused: true })
        .set(menu, { visibility: 'visible' })
        .fromTo(menu, { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.8, ease: 'expo.inOut' })
        .fromTo(lines, { borderBottomColor: 'rgba(106,106,106,0)' }, { borderBottomColor: 'rgba(106,106,106,1)', duration: 0.6, stagger: 0.08 }, 0.45)
        .fromTo(links, { yPercent: 115 }, { yPercent: 0, duration: 0.9, ease: EXPO, stagger: 0.08 }, 0.4);
      const dialog = this.modal(menu);
      menu.setAttribute('aria-hidden', 'true');
      const open = () => {
        document.body.classList.add('menu-open');
        openBtn.setAttribute('aria-expanded', 'true');
        this.stopScroll();
        tl.timeScale(1).play();
        dialog.open($('.menu-overlay__links a', menu));
      };
      const close = () => {
        if (!document.body.classList.contains('menu-open')) return;
        document.body.classList.remove('menu-open');
        openBtn.setAttribute('aria-expanded', 'false');
        this.startScroll();
        tl.timeScale(1.6).reverse();
        dialog.close(openBtn);
      };
      openBtn.addEventListener('click', open);
      closeBtn.addEventListener('click', close);
      document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.body.classList.contains('menu-open')) close(); });
      $$('a', menu).forEach((a) => a.addEventListener('click', () => { if (a.getAttribute('href').includes('#')) close(); }));
    },

    /* ---------------- Cursor ---------------- */
    setupCursor() {
      const cursor = $('.cursor');
      if (!cursor || !finePointer || reduceMotion || !(window.SITE && window.SITE.customCursor)) return;
      document.documentElement.classList.add('has-cursor');
      const ring = $('.cursor__ring', cursor), dot = $('.cursor__dot', cursor), label = $('.cursor__label', cursor);
      gsap.set([ring, dot, label], { x: -100, y: -100 });
      const rx = gsap.quickTo(ring, 'x', { duration: 0.55, ease: 'power3' });
      const ry = gsap.quickTo(ring, 'y', { duration: 0.55, ease: 'power3' });
      const lx = gsap.quickTo(label, 'x', { duration: 0.55, ease: 'power3' });
      const ly = gsap.quickTo(label, 'y', { duration: 0.55, ease: 'power3' });
      const dx = gsap.quickTo(dot, 'x', { duration: 0.12, ease: 'power3' });
      const dy = gsap.quickTo(dot, 'y', { duration: 0.12, ease: 'power3' });
      window.addEventListener('pointermove', (e) => {
        rx(e.clientX); ry(e.clientY); lx(e.clientX); ly(e.clientY); dx(e.clientX); dy(e.clientY);
      }, { passive: true });
      document.addEventListener('pointerleave', () => cursor.classList.add('is-hidden'));
      document.addEventListener('pointerenter', () => cursor.classList.remove('is-hidden'));
      document.addEventListener('pointerover', (e) => {
        const view = e.target.closest('[data-work-card], [data-cursor]');
        const link = e.target.closest('a, button, [data-magnetic]');
        cursor.classList.toggle('is-view', !!view);
        cursor.classList.toggle('is-link', !view && !!link);
        if (view) label.textContent = view.dataset.cursor || 'View';
      });
      window.addEventListener('pointerdown', () => gsap.to(ring, { scale: 0.8, duration: 0.2 }));
      window.addEventListener('pointerup', () => gsap.to(ring, { scale: 1, duration: 0.5, ease: 'elastic.out(1, 0.4)' }));
    },

    /* ---------------- Magnetic hover ---------------- */
    setupMagnetic() {
      if (!finePointer || reduceMotion || !(window.SITE && window.SITE.magneticLinks)) return;
      $$('[data-magnetic]').forEach((el) => {
        const xTo = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'power3' });
        const yTo = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'power3' });
        const strength = parseFloat(el.dataset.magnetic) || 0.35;
        el.addEventListener('pointermove', (e) => {
          const r = el.getBoundingClientRect();
          xTo((e.clientX - (r.left + r.width / 2)) * strength);
          yTo((e.clientY - (r.top + r.height / 2)) * strength);
        });
        el.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
      });
    },

    /* ---------------- Page transitions ---------------- */
    curtain() { return $('.page-curtain'); },
    hideCurtain(immediate) {
      const c = this.curtain();
      if (!c) return;
      gsap.set(c, { yPercent: -100 });
      if (immediate) gsap.set($('.page-curtain__bar'), { scaleX: 0 });
    },
    curtainIn() {
      const c = this.curtain();
      return new Promise((resolve) => {
        if (!c || reduceMotion) { this.hideCurtain(true); resolve(); return; }
        gsap.timeline({ onComplete: resolve })
          .set(c, { yPercent: 0 })
          .to(c, { yPercent: -100, duration: 1.1, ease: 'expo.inOut', delay: 0.1 })
          .add(() => resolve(), 0.55); // start page reveals while curtain is lifting
      });
    },
    curtainOut(href) {
      const c = this.curtain();
      if (!c || reduceMotion) { location.href = href; return; }
      const bar = $('.page-curtain__bar');
      gsap.timeline({ onComplete: () => { location.href = href; } })
        .set(c, { yPercent: 100 })
        .set(bar, { scaleX: 0 })
        .to(c, { yPercent: 0, duration: 0.85, ease: 'expo.inOut' })
        .to(bar, { scaleX: 1, duration: 0.5, ease: 'power2.inOut' }, '-=0.3');
    },
    setupLinks() {
      document.addEventListener('click', (e) => {
        const a = e.target.closest('a');
        if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        if (a.target === '_blank' || a.hasAttribute('download')) return;
        const raw = a.getAttribute('href') || '';
        if (!raw || raw.startsWith('mailto:') || raw.startsWith('tel:')) return;
        if (raw === '#') { e.preventDefault(); return; }
        let url;
        try { url = new URL(a.href, location.href); } catch (_) { return; }
        if (url.origin !== location.origin && location.protocol !== 'file:') return;
        if (url.protocol !== location.protocol) return;
        const samePage = url.pathname === location.pathname && url.search === location.search;
        if (samePage && url.hash) {
          e.preventDefault();
          const el = document.getElementById(url.hash.slice(1));
          if (el) this.scrollTo(el);
          history.replaceState(null, '', url.hash);
          return;
        }
        if (samePage && !url.hash) { e.preventDefault(); this.scrollTo(0); return; }
        e.preventDefault();
        this.curtainOut(url.href);
      });
    },

    /* ---------------- Scroll reveals ---------------- */
    prepareReveals() {
      if (reduceMotion) {
        gsap.set('[data-reveal], [data-split], [data-lines], [data-panel]', { autoAlpha: 1 });
        return;
      }
      // section titles / big headings: masked chars
      this.splits = $$('[data-split]').map((el) => {
        const split = SplitText.create(el, { type: 'lines,chars', mask: 'lines', linesClass: 'split-line' });
        gsap.set(split.chars, { yPercent: 115 });
        gsap.set(el, { autoAlpha: 1 });
        return { el, split };
      });
      gsap.set('[data-reveal]', { autoAlpha: 0, y: 40 });
      // work cards start hidden too (clipped image, hidden title). Otherwise the first
      // card — Riskoff on phones — shows fully before the page has made its entrance.
      $$('[data-work-card]').forEach((card) => {
        gsap.set($('.work-card__media', card), { clipPath: 'inset(100% 0% 0% 0%)' });
        gsap.set($$('.work-card__title, .work-card__desc, .work-card__results', card), { autoAlpha: 0, y: 30 });
      });
    },

    buildReveals() {
      if (reduceMotion) return;

      (this.splits || []).forEach(({ el, split }) => {
        gsap.to(split.chars, {
          yPercent: 0, duration: 1.2, ease: EXPO, stagger: 0.022,
          scrollTrigger: { trigger: el, start: 'top 90%', once: true }
        });
      });

      ScrollTrigger.batch('[data-reveal]', {
        start: 'top 92%', once: true,
        onEnter: (els) => gsap.to(els, { autoAlpha: 1, y: 0, duration: 1.1, ease: EXPO, stagger: 0.08 })
      });
      // Arriving already scrolled (e.g. "Contact me" → /#contact jumps straight to the footer):
      // the batch above never sees those blocks "enter", so reveal what's on screen right away.
      gsap.delayedCall(0.05, () => {
        const onScreen = $$('[data-reveal]').filter((el) =>
          getComputedStyle(el).opacity === '0' && el.getBoundingClientRect().top < window.innerHeight * 0.92);
        if (onScreen.length) gsap.to(onScreen, { autoAlpha: 1, y: 0, duration: 1.1, ease: EXPO, stagger: 0.08 });
      });

      // paragraph lines (case studies, works header)
      $$('[data-lines]').forEach((el) => {
        const split = SplitText.create(el, { type: 'lines', mask: 'lines', linesClass: 'split-line' });
        gsap.from(split.lines, {
          yPercent: 105, duration: 1.1, ease: EXPO, stagger: 0.06,
          scrollTrigger: { trigger: el, start: 'top 88%', once: true }
        });
        gsap.set(el, { autoAlpha: 1 });
      });

      // scroll-scrubbed word highlight
      $$('[data-scrub-words]').forEach((el) => {
        const split = SplitText.create(el, { type: 'words' });
        gsap.fromTo(split.words, { opacity: 0.12 }, {
          opacity: 1, ease: 'none', stagger: 0.05,
          scrollTrigger: { trigger: el, start: 'top 88%', end: 'bottom 55%', scrub: 0.6 }
        });
      });

      this.buildWorkCards();
      this.buildCareer();
      this.buildServices();
      this.buildFooter();
      this.buildPanels();
    },

    buildWorkCards() {
      $$('[data-work-card]').forEach((card) => {
        const media = $('.work-card__media', card);
        const inner = $('.work-card__inner', card);
        const imgs = $$('.work-card__inner img, .work-card__inner video, .work-card__peach', card);
        const title = $$('.work-card__title, .work-card__desc, .work-card__results', card);   // name, then description + results
        gsap.set(inner, { scale: 1.12 });
        const tl = gsap.timeline({ scrollTrigger: { trigger: card, start: 'top 88%', once: true } });
        tl.fromTo(media, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, ease: 'expo.inOut' })
          .fromTo(imgs, { scale: 1.35 }, { scale: 1, duration: 1.8, ease: EXPO }, 0.15)
          .fromTo(title, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 1, ease: EXPO, stagger: 0.08 }, 0.7);
        gsap.fromTo(inner, { yPercent: -5 }, {
          yPercent: 5, ease: 'none',
          scrollTrigger: { trigger: card, start: 'top bottom', end: 'bottom top', scrub: true }
        });
      });
    },

    /* "How I Help" rows: the top hairline draws across, then number / title / text slide up */
    buildServices() {
      const rows = $$('[data-service]');
      if (!rows.length) return;
      rows.forEach((row) => {
        row.style.setProperty('--line-scale', 0);
        gsap.set(row.querySelectorAll('.service__num, .service__title, .service__desc, .service__tags li'), { yPercent: 30, autoAlpha: 0 });
      });
      const show = (els) => els.forEach((row, i) => {
        gsap.to(row, { '--line-scale': 1, duration: 1.3, ease: 'expo.inOut', delay: i * 0.08 });
        gsap.to(row.querySelectorAll('.service__num, .service__title, .service__desc, .service__tags li'),
          { yPercent: 0, autoAlpha: 1, duration: 1, ease: EXPO, stagger: 0.05, delay: 0.15 + i * 0.08 });
      });
      ScrollTrigger.batch(rows, { start: 'top 90%', once: true, onEnter: show, onEnterBack: show });
    },

    buildCareer() {
      const items = $$('[data-career] .career__item');
      if (!items.length) return;
      items.forEach((it) => {
        it.style.setProperty('--line-scale', 0);
        gsap.set($('.career__row', it).children, { yPercent: 40, autoAlpha: 0 });
      });
      ScrollTrigger.batch(items, {
        start: 'top 90%', once: true,
        onEnter: (els) => {
          els.forEach((it, i) => {
            gsap.to(it, { '--line-scale': 1, duration: 1.4, ease: 'expo.inOut', delay: i * 0.1 });
            gsap.to($('.career__row', it).children, { yPercent: 0, autoAlpha: 1, duration: 1.1, ease: EXPO, stagger: 0.08, delay: 0.15 + i * 0.1 });
          });
        }
      });
    },

    buildFooter() {
      const box = $('[data-footer]');
      if (!box) return;
      const h = $$('.footer-box__line--top, .footer-box__line--mid, .footer-box__line--bottom', box);
      const v = $$('.footer-box__line--left, .footer-box__line--right, .footer-box__line--split', box);
      const email = $('[data-email]', box);
      APP.fitEmail();
      const cta = $('.footer-box__cta', box);
      const socials = $$('.footer-box__socials a', box);
      gsap.set(h, { scaleX: 0 }); gsap.set(v, { scaleY: 0 });
      gsap.set([cta, ...socials], { autoAlpha: 0 });
      gsap.set(email, { autoAlpha: 0, scale: 0.96, transformOrigin: '0% 50%' });
      // quick and clean: lines draw, then everything pops in place (no rising letters)
      gsap.timeline({ scrollTrigger: { trigger: box, start: 'top 90%', once: true } })
        .to(h, { scaleX: 1, duration: 0.7, ease: 'power3.inOut', stagger: 0.05 })
        .to(v, { scaleY: 1, duration: 0.6, ease: 'power3.inOut', stagger: 0.05 }, 0.1)
        .to(cta, { autoAlpha: 1, duration: 0.4, ease: 'power2.out' }, 0.3)
        .to(socials, { autoAlpha: 1, duration: 0.4, ease: 'power2.out', stagger: 0.04 }, 0.3)
        .to(email, { autoAlpha: 1, scale: 1, duration: 0.5, ease: 'back.out(1.6)' }, 0.35);
    },

    // Case-study panels: Figma motion — opacity 0→1, y 62→0, scale .96→1, cubic-bezier(.16,1,.3,1).
    // Entrance only: once in place the frame shows at its exact Figma size (no zoom / parallax crop).
    buildPanels() {
      $$('[data-panel]').forEach((panel) => {
        gsap.fromTo(panel, { autoAlpha: 0, y: 62, scale: 0.96 }, {
          autoAlpha: 1, y: 0, scale: 1, duration: 1.25, ease: FIGMA_EASE, clearProps: 'transform',
          scrollTrigger: { trigger: panel, start: 'top 92%', once: true }
        });
      });
    }
  };

  /* ------------------------------------------------------------------
     Video player with a timeline.
     APP.mountVideo(video, { interactive })
       interactive: false → a slim passive timeline (start · progress · end)
       interactive: true  → play/pause, scrubbable timeline, times, sound toggle
     Returns { destroy() }.
     ------------------------------------------------------------------ */
  const ICONS = {
    play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13a1 1 0 0 0 1.52.85l10.4-6.5a1 1 0 0 0 0-1.7L9.52 4.65A1 1 0 0 0 8 5.5Z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6.5" y="5" width="4" height="14" rx="1.2"/><rect x="13.5" y="5" width="4" height="14" rx="1.2"/></svg>',
    soundOn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4Z" fill="currentColor"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>',
    soundOff: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4Z" fill="currentColor"/><path d="M16 9.5l5 5M21 9.5l-5 5"/></svg>'
  };
  const fmt = (s) => {
    if (!isFinite(s) || s < 0) s = 0;
    const m = Math.floor(s / 60), r = Math.floor(s % 60);
    return `${m}:${String(r).padStart(2, '0')}`;
  };
  APP.mountVideo = function (video, opts = {}) {
    const interactive = !!opts.interactive;
    const host = opts.host || video.parentElement;
    const ui = document.createElement('div');
    ui.className = 'vplayer' + (interactive ? ' vplayer--full' : ' vplayer--mini');
    ui.innerHTML = `
      ${interactive ? `<button class="vplayer__btn vplayer__play" type="button" aria-label="Pause">${ICONS.pause}</button>` : ''}
      <span class="vplayer__time vplayer__cur">0:00</span>
      <div class="vplayer__track" ${interactive ? 'role="slider" tabindex="0" aria-label="Seek" aria-valuemin="0" aria-valuemax="100"' : 'aria-hidden="true"'}>
        <div class="vplayer__buffer"></div><div class="vplayer__fill"></div>${interactive ? '<div class="vplayer__knob"></div>' : ''}
      </div>
      <span class="vplayer__time vplayer__dur">0:00</span>
      ${interactive ? `<button class="vplayer__btn vplayer__mute" type="button" aria-label="Sound">${ICONS.soundOff}</button>` : ''}`;
    host.appendChild(ui);
    const cur = ui.querySelector('.vplayer__cur'), dur = ui.querySelector('.vplayer__dur');
    const track = ui.querySelector('.vplayer__track'), fill = ui.querySelector('.vplayer__fill');
    const knob = ui.querySelector('.vplayer__knob'), buffer = ui.querySelector('.vplayer__buffer');
    const playBtn = ui.querySelector('.vplayer__play'), muteBtn = ui.querySelector('.vplayer__mute');
    let raf = 0, alive = true, dragging = false;

    const render = () => {
      const d = video.duration || 0, t = video.currentTime || 0;
      const p = d ? Math.min(1, t / d) : 0;
      fill.style.transform = `scaleX(${p})`;
      if (knob) knob.style.left = (p * 100) + '%';
      cur.textContent = fmt(t);
      dur.textContent = fmt(d);
      if (video.buffered && video.buffered.length && d) buffer.style.transform = `scaleX(${video.buffered.end(video.buffered.length - 1) / d})`;
      if (interactive) {
        track.setAttribute('aria-valuenow', String(Math.round(p * 100)));
        track.setAttribute('aria-valuetext', `${fmt(t)} of ${fmt(d)}`);
      }
    };
    const loop = () => { if (!alive) return; render(); raf = requestAnimationFrame(loop); };
    loop();
    const syncButtons = () => {
      if (playBtn) { playBtn.innerHTML = video.paused ? ICONS.play : ICONS.pause; playBtn.setAttribute('aria-label', video.paused ? 'Play' : 'Pause'); }
      if (muteBtn) { muteBtn.innerHTML = video.muted ? ICONS.soundOff : ICONS.soundOn; muteBtn.setAttribute('aria-label', video.muted ? 'Turn sound on' : 'Mute'); }
    };
    video.addEventListener('play', syncButtons);
    video.addEventListener('pause', syncButtons);
    video.addEventListener('volumechange', syncButtons);
    video.addEventListener('loadedmetadata', render);
    // no video file (yet)? fall back to the poster and hide the timeline
    const onErr = () => { ui.style.display = 'none'; };
    video.addEventListener('error', onErr);
    if (video.error) onErr();
    syncButtons();

    if (interactive) {
      const stop = (e) => e.stopPropagation();
      ui.addEventListener('click', stop);
      ui.addEventListener('pointerdown', stop);
      playBtn.addEventListener('click', () => { video.paused ? video.play() : video.pause(); });
      muteBtn.addEventListener('click', () => { video.muted = !video.muted; if (!video.muted && video.paused) video.play(); });
      const seekTo = (clientX) => {
        const r = track.getBoundingClientRect();
        const p = Math.max(0, Math.min(1, (clientX - r.left) / r.width));
        if (video.duration) video.currentTime = p * video.duration;
        render();
      };
      track.addEventListener('pointerdown', (e) => { dragging = true; track.setPointerCapture(e.pointerId); seekTo(e.clientX); ui.classList.add('is-scrubbing'); });
      track.addEventListener('pointermove', (e) => { if (dragging) seekTo(e.clientX); });
      const end = () => { dragging = false; ui.classList.remove('is-scrubbing'); };
      track.addEventListener('pointerup', end);
      track.addEventListener('pointercancel', end);
      track.addEventListener('keydown', (e) => {
        if (!video.duration) return;
        if (e.key === 'ArrowRight') { video.currentTime = Math.min(video.duration, video.currentTime + 1); e.preventDefault(); }
        if (e.key === 'ArrowLeft') { video.currentTime = Math.max(0, video.currentTime - 1); e.preventDefault(); }
      });
    }

    return { ui, destroy() { alive = false; cancelAnimationFrame(raf); ui.remove(); } };
  };

  // Ambient videos: play muted while on screen, pause when scrolled away (saves battery)
  APP.ambientVideo = function (video) {
    video.muted = true; video.loop = true; video.playsInline = true;
    video.setAttribute('muted', ''); video.setAttribute('playsinline', '');
    // people who ask their system to reduce motion get a still frame (they can still press play)
    if (reduceMotion) { video.preload = 'metadata'; return null; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { const p = video.play(); if (p && p.catch) p.catch(() => {}); }
        else video.pause();
      });
    }, { threshold: 0.15 });
    io.observe(video);
    return io;
  };

  // Keep the big footer email inside its box (Schibsted Grotesk is wider than the Figma font)
  APP.fitEmail = function () {
    const email = $('[data-email]');
    if (!email) return;
    email.style.fontSize = '';
    const cs = getComputedStyle(email);
    const base = parseFloat(cs.fontSize);
    const range = document.createRange();
    range.selectNodeContents(email);
    const textW = range.getBoundingClientRect().width;
    const avail = email.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    if (textW > avail) email.style.fontSize = (base * avail / textW * 0.99) + 'px';
  };
  document.addEventListener('DOMContentLoaded', APP.fitEmail);
  let fitT; window.addEventListener('resize', () => { clearTimeout(fitT); fitT = setTimeout(APP.fitEmail, 150); });
  if (document.fonts) document.fonts.ready.then(APP.fitEmail);

  // Marquee helper (used by home)
  APP.marquee = function (root, baseSpeed = 55) {
    const track = $('.marquee__track', root);
    const group = $('.marquee__group', root);
    if (!track || !group) return;
    const fill = () => {
      $$('.marquee__group', track).slice(1).forEach((n) => n.remove());
      const need = Math.ceil((window.innerWidth * 2) / group.offsetWidth) + 1;
      for (let i = 0; i < need; i++) {
        const clone = group.cloneNode(true);
        clone.setAttribute('aria-hidden', 'true');
        $$('img', clone).forEach((img) => img.alt = '');
        track.appendChild(clone);
      }
    };
    fill();
    // pause control (WCAG 2.2.2): hovering pauses; a button (shown on keyboard focus) toggles it
    let paused = false, hoverPause = false;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'marquee__toggle';
    const syncBtn = () => {
      btn.textContent = paused ? 'Play logo animation' : 'Pause logo animation';
      btn.setAttribute('aria-pressed', String(paused));
    };
    syncBtn();
    btn.addEventListener('click', () => { paused = !paused; syncBtn(); });
    root.appendChild(btn);
    // Hover-pause is for a real mouse only. On phones a tap fires an emulated "mouseenter"
    // with no "mouseleave" afterwards, which used to freeze the logos for good.
    root.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') hoverPause = true; });
    root.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') hoverPause = false; });
    // touch: holding a finger on the logos pauses them (like hovering on desktop);
    // lifting the finger, moving it or scrolling lets them run again
    root.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') hoverPause = true; });
    const resume = (e) => { if (!e || e.pointerType !== 'mouse') hoverPause = false; };
    ['pointerup', 'pointercancel'].forEach((t) => window.addEventListener(t, resume, { passive: true }));
    window.addEventListener('touchmove', () => resume(), { passive: true });
    window.addEventListener('scroll', () => { if (!finePointer) resume(); }, { passive: true });
    // steady, endless loop — scrolling never speeds it up or reverses it
    let x = 0;
    gsap.ticker.add((time, dt) => {
      if (reduceMotion || paused || hoverPause) return;
      const w = group.offsetWidth;
      x -= baseSpeed * (Math.min(dt, 50) / 1000);
      if (x <= -w) x += w;
      track.style.transform = `translate3d(${x}px,0,0)`;
    });
    let rt; window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(fill, 200); });
  };

  window.APP = APP;
})();
