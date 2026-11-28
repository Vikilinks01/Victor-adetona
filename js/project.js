/* ==========================================================================
   Case-study page — renders window.PROJECTS[slug] into the template
   ========================================================================== */
(function () {
  const params = new URLSearchParams(location.search);
  const slug = params.get('p');
  const project = (window.PROJECTS || []).find((p) => p.slug === slug);
  if (!project) { location.replace('works.html'); return; }

  document.title = `${project.title} — Victor Adetona`;
  const desc = `${project.title} — ${project.meta[0][1]} case study by Victor Adetona, brand designer.`;
  document.querySelectorAll('meta[name="description"], meta[property="og:description"], meta[name="twitter:description"]').forEach((m) => m.setAttribute('content', desc));
  document.querySelectorAll('meta[property="og:title"], meta[name="twitter:title"]').forEach((m) => m.setAttribute('content', document.title));
  const main = document.querySelector('[data-case]');
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const arrow = '<svg viewBox="0 0 40 40" aria-hidden="true"><path fill="currentColor" d="M22.45 14.217a1.25 1.25 0 0 1 1.767-1.767l6.666 6.667a1.25 1.25 0 0 1 0 1.766l-6.666 6.667a1.25 1.25 0 1 1-1.767-1.767l4.533-4.533H10.833a1.25 1.25 0 1 1 0-2.5h16.15L22.45 14.217Z"/></svg>';
  const arrowLeft = arrow.replace('<svg ', '<svg style="transform:scaleX(-1)" ');

  // A panel is an image, or — when Figma animates it — a video that plays on display with a timeline
  const panel = (it, eager) => it.video ? `
    <figure class="case-panel case-panel--video" data-panel style="margin:0;aspect-ratio:${it.w} / ${it.h}">
      <div class="case-panel__inner" style="position:absolute;inset:0">
        <video src="${it.video}" poster="${it.src}" muted loop playsinline preload="metadata" aria-label="${esc(it.alt || '')}"></video>
      </div>
    </figure>` : `
    <figure class="case-panel" data-panel data-cursor="Zoom" role="button" tabindex="0" aria-label="Enlarge image: ${esc(it.alt || 'project image')}" style="margin:0;aspect-ratio:${it.w} / ${it.h}">
      <div class="case-panel__inner">
        <img src="${it.src}" width="${it.w}" height="${it.h}" alt="${esc(it.alt || '')}" ${eager ? '' : 'loading="lazy"'} decoding="async">
      </div>
    </figure>`;

  let html = `
    <section class="case-head wrap">
      <h1 class="page-title case-head__title" data-split>${esc(project.title)}</h1>
      <dl class="case-meta">
        ${project.meta.map(([k, v]) => `<div data-reveal><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}
      </dl>
    </section>
    <div class="case-body wrap">`;

  project.blocks.forEach((b, i) => {
    if (b.type === 'panel') html += `<div class="case-panels">${panel(b, i === 0)}</div>`;
    else if (b.type === 'pair') html += `<div class="case-panels case-pair" style="--cols:${b.items.map((it) => (it.w / it.h).toFixed(4) + 'fr').join(' ')}">${b.items.map((it) => panel(it)).join('')}</div>`;
    else if (b.type === 'gif') html += `
      <div class="case-panels"><figure class="case-panel case-panel--gif" data-panel style="margin:0">
        <img src="${b.src}" alt="${esc(b.alt || '')}">
      </figure></div>`;
    else if (b.type === 'text') html += `
      <section class="case-text${b.about ? ' case-text--about' : ''}">
        ${b.label ? `<h2 class="case-text__label" data-reveal>${esc(b.label)}</h2>` : '<div class="case-text__label" aria-hidden="true"></div>'}
        <div class="case-text__body">${b.body.map((p) => `<p data-lines>${p}</p>`).join('')}</div>
      </section>`;
  });

  html += `
      <nav class="case-nav" aria-label="More projects" data-case-nav>
        <a class="case-nav__prev" href="${project.prev.href}" data-reveal>
          <span class="case-nav__title">${arrowLeft}${esc(project.prev.title)}</span>
          <small>Previous Project</small>
        </a>
        <a class="case-nav__next" href="${project.next.href}" data-reveal>
          <span class="case-nav__title">${esc(project.next.title)}${arrow}</span>
          <small>Next Project</small>
        </a>
      </nav>
    </div>`;

  main.innerHTML = html;

  // animated panels: play muted while on screen, with play/pause, sound and a timeline
  main.querySelectorAll('.case-panel--video video').forEach((v) => {
    APP.ambientVideo(v);
    APP.mountVideo(v, { interactive: true });
  });

  /* ---------- Lightbox for panels ---------- */
  function setupZoom() {
    const { gsap } = APP;
    const imgs = Array.from(document.querySelectorAll('.case-panel:not(.case-panel--gif) img'));
    const box = document.querySelector('[data-lightbox]');
    if (!box || !imgs.length) return;
    const view = box.querySelector('.lightbox__img');
    const count = box.querySelector('.lightbox__count');
    let idx = 0, open = false;
    const dialog = APP.modal(box);
    const show = (i) => {
      idx = (i + imgs.length) % imgs.length;
      view.src = imgs[idx].currentSrc || imgs[idx].src;
      view.alt = imgs[idx].alt;
      count.textContent = `${String(idx + 1).padStart(2, '0')} / ${String(imgs.length).padStart(2, '0')}`;
      gsap.fromTo(view, { autoAlpha: 0, scale: 0.97 }, { autoAlpha: 1, scale: 1, duration: 0.6, ease: 'expo.out' });
    };
    const openAt = (i) => {
      open = true; APP.stopScroll();
      gsap.set(box, { visibility: 'visible' });
      gsap.to(box.querySelector('.lightbox__backdrop'), { opacity: 1, duration: 0.5 });
      gsap.fromTo(box.querySelectorAll('.lightbox__btn, .lightbox__count'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5, delay: 0.2 });
      show(i);
      dialog.open(box.querySelector('.lightbox__close'));
    };
    const close = () => {
      if (!open) return;
      open = false; APP.startScroll();
      dialog.close();
      gsap.to([view, ...box.querySelectorAll('.lightbox__btn, .lightbox__count')], { autoAlpha: 0, duration: 0.3 });
      gsap.to(box.querySelector('.lightbox__backdrop'), { opacity: 0, duration: 0.4, onComplete: () => gsap.set(box, { visibility: 'hidden' }) });
    };
    imgs.forEach((img, i) => {
      const fig = img.closest('.case-panel');
      fig.addEventListener('click', () => openAt(i));
      fig.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openAt(i); } });
    });
    box.querySelector('.lightbox__close').addEventListener('click', close);
    box.querySelector('.lightbox__backdrop').addEventListener('click', close);
    box.querySelector('.lightbox__prev').addEventListener('click', () => show(idx - 1));
    box.querySelector('.lightbox__next').addEventListener('click', () => show(idx + 1));
    document.addEventListener('keydown', (e) => {
      if (!open) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') show(idx + 1);
      if (e.key === 'ArrowLeft') show(idx - 1);
    });
  }

  APP.init({
    onEnter() {
      setupZoom();
      // line under the prev/next row draws in
      const nav = document.querySelector('[data-case-nav]');
      if (nav && !APP.reduceMotion) {
        nav.style.setProperty('--line-scale', 0);
        APP.gsap.to(nav, { '--line-scale': 1, duration: 1.4, ease: 'expo.inOut', scrollTrigger: { trigger: nav, start: 'top 92%', once: true } });
      }
    }
  });
})();
