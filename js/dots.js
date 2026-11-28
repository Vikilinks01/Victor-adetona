/* ==========================================================================
   DotField — the Figma dot grid (#1A1A1A dots on a ~19 × 18px lattice)
   rebuilt as an interactive Three.js point field:
   - dots brighten, grow and get pushed away around the cursor
   - a soft ambient wave drifts through the grid
   - clicking sends a ripple ring across the field
   - the grid scrolls with the page at a slower rate (parallax)
   - an intro "reveal" grows the field outward from a point
   ========================================================================== */
(function () {
  const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

  const vertexShader = /* glsl */`
    attribute vec2 aGrid;
    attribute float aSeed;
    uniform vec2  uRes;
    uniform vec2  uMouse;
    uniform float uHover;
    uniform float uTime;
    uniform float uScroll;
    uniform float uSpacingY;
    uniform float uSpan;
    uniform float uSize;
    uniform float uRadius;
    uniform float uPR;
    uniform vec3  uRipple;     // x, y, start time
    uniform vec2  uRevealOrigin;
    uniform float uReveal;     // 0..1
    varying float vBright;
    varying float vAlpha;

    void main() {
      vec2 p = aGrid;
      p.y = mod(p.y - uScroll, uSpan) - uSpacingY * 2.0;

      // cursor influence
      vec2 d = p - uMouse;
      float dist = length(d);
      float infl = (1.0 - smoothstep(0.0, uRadius, dist)) * uHover;
      p += (d / max(dist, 0.001)) * infl * uRadius * 0.12;

      // click ripple
      float rt = uTime - uRipple.z;
      float ring = 0.0;
      if (rt > 0.0 && rt < 2.2) {
        float rd = length(p - uRipple.xy);
        float front = rt * 900.0;
        ring = exp(-pow((rd - front) / 70.0, 2.0)) * (1.0 - rt / 2.2);
        p += normalize(p - uRipple.xy + 0.001) * ring * 10.0;
      }

      // ambient wave
      float wave = sin(p.x * 0.0085 + uTime * 0.7 + aSeed * 0.6) * cos(p.y * 0.0072 - uTime * 0.5);
      wave = wave * 0.5 + 0.5;

      // intro reveal from origin
      float maxD = length(uRes) * 1.05;
      float rd2 = length(p - uRevealOrigin);
      float reveal = 1.0 - smoothstep(uReveal * maxD - 140.0, uReveal * maxD, rd2);

      vBright = clamp(infl * 1.05 + ring * 0.9 + wave * 0.16, 0.0, 1.0);
      vAlpha = reveal;

      gl_PointSize = uSize * uPR * (1.0 + infl * 0.85 + ring * 0.6) * (0.35 + 0.65 * reveal);
      vec2 clip = (p / uRes) * 2.0 - 1.0;
      gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
    }
  `;

  const fragmentShader = /* glsl */`
    precision highp float;
    uniform vec3 uBase;
    uniform vec3 uHot;
    uniform float uOpacity;
    varying float vBright;
    varying float vAlpha;
    void main() {
      vec2 c = gl_PointCoord - 0.5;
      float r = length(c);
      float edge = smoothstep(0.5, 0.44, r);   // crisp 2px dots (a soft edge washed them out)
      vec3 col = mix(uBase, uHot, vBright);
      gl_FragColor = vec4(col, edge * vAlpha * uOpacity);
      if (gl_FragColor.a < 0.01) discard;
    }
  `;

  class DotField {
    constructor(container) {
      this.container = container;
      this.mouse = { x: -9999, y: -9999, tx: -9999, ty: -9999 };
      this.still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      this.hover = 0; this.hoverTarget = 0;
      this.opacity = 1; this.opacityTarget = 1;
      this.running = false;
      this.ready = this._load();
    }

    async _load() {
      const THREE = await import(THREE_URL);
      this.THREE = THREE;
      const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, powerPreference: 'high-performance' });
      renderer.setClearColor(0x000000, 0);
      this.renderer = renderer;
      this.container.appendChild(renderer.domElement);
      this.scene = new THREE.Scene();
      this.camera = new THREE.Camera();
      this.clock = new THREE.Clock();

      this.uniforms = {
        uRes: { value: new THREE.Vector2(1, 1) },
        uMouse: { value: new THREE.Vector2(-9999, -9999) },
        uHover: { value: 0 },
        uTime: { value: 0 },
        uScroll: { value: 0 },
        uSpacingY: { value: 18 },
        uSpan: { value: 1000 },
        uSize: { value: 5.6 },
        uRadius: { value: 170 },
        uPR: { value: 1 },
        uRipple: { value: new THREE.Vector3(0, 0, -100) },
        uRevealOrigin: { value: new THREE.Vector2(0, 0) },
        uReveal: { value: 0 },
        uBase: { value: new THREE.Color('#1a1a1a') },
        uHot: { value: new THREE.Color('#9a9a9a') },
        uOpacity: { value: 1 }
      };
      this.material = new THREE.ShaderMaterial({
        uniforms: this.uniforms,
        vertexShader, fragmentShader,
        transparent: true, depthTest: false, depthWrite: false
      });

      this._resize = this._resize.bind(this);
      this._tick = this._tick.bind(this);
      window.addEventListener('resize', this._resize);
      window.addEventListener('pointermove', (e) => {
        this.mouse.tx = e.clientX; this.mouse.ty = e.clientY;
        if (this.mouse.x < -999) { this.mouse.x = e.clientX; this.mouse.y = e.clientY; }
        this.hoverTarget = e.pointerType === 'touch' ? 0.6 : 1;
      }, { passive: true });
      document.addEventListener('pointerleave', () => { this.hoverTarget = 0; });
      window.addEventListener('pointerdown', (e) => {
        if (e.target.closest('a, button, input, textarea')) return;
        this.uniforms.uRipple.value.set(e.clientX, e.clientY, this.uniforms.uTime.value);
      }, { passive: true });
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) this.stop(); else this.start();
      });

      // dot colours follow the light / dark theme (CSS vars --dot-base / --dot-hot)
      this._applyColors = () => {
        const cs = getComputedStyle(document.documentElement);
        const base = cs.getPropertyValue('--dot-base').trim(), hot = cs.getPropertyValue('--dot-hot').trim();
        if (base) this.uniforms.uBase.value.set(base);
        if (hot) this.uniforms.uHot.value.set(hot);
        // overall strength of the grid (light mode keeps it very faint: --dot-alpha ≈ 0.07)
        const a = parseFloat(cs.getPropertyValue('--dot-alpha'));
        this.alphaScale = isNaN(a) ? 1 : a;
      };
      this._applyColors();
      document.addEventListener('themechange', () => { this._applyColors(); if (this.still) this.start(); });
      if (this.still) window.addEventListener('resize', () => this.start());

      this._resize();
      this.container.classList.add('is-ready');
      this.start();
      return this;
    }

    _resize() {
      const THREE = this.THREE;
      const w = window.innerWidth, h = window.innerHeight;
      const pr = Math.min(window.devicePixelRatio || 1, 2);
      this.renderer.setPixelRatio(pr);
      this.renderer.setSize(w, h, false);

      // Grid size matched to thecreativemena.com: 2px dots on a fixed 26px square lattice
      // (same on every screen size). The animation (cursor push, ripple, parallax) is unchanged.
      const unit = w < 768 ? Math.max(0.42, w / 402 * 0.48) : Math.min(w, 1728) / 1728;
      const sx = 26, sy = 26;
      const cols = Math.ceil(w / sx) + 2, rows = Math.ceil(h / sy) + 5;
      const count = cols * rows;
      const grid = new Float32Array(count * 2), seed = new Float32Array(count), pos = new Float32Array(count * 3);
      let i = 0;
      const ox = ((w - (cols - 1) * sx) / 2);
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          grid[i * 2] = ox + c * sx;
          grid[i * 2 + 1] = r * sy;
          seed[i] = Math.random();
          i++;
        }
      }
      if (this.points) { this.scene.remove(this.points); this.points.geometry.dispose(); }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      geo.setAttribute('aGrid', new THREE.BufferAttribute(grid, 2));
      geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
      this.points = new THREE.Points(geo, this.material);
      this.points.frustumCulled = false;
      this.scene.add(this.points);

      this.spanY = rows * sy;
      const u = this.uniforms;
      u.uRes.value.set(w, h);
      u.uPR.value = pr;
      u.uSpacingY.value = sy;
      u.uSpan.value = rows * sy;
      // 2px dots (sprite box 2.15px with a crisp edge)
      u.uSize.value = 2.15;
      u.uRadius.value = Math.max(110, 190 * unit);
      if (this.revealOriginSet !== true) u.uRevealOrigin.value.set(w / 2, h / 2);
    }

    _tick() {
      if (!this.running) return;
      const u = this.uniforms;
      u.uTime.value = this.clock.getElapsedTime();
      const m = this.mouse;
      m.x += (m.tx - m.x) * 0.12; m.y += (m.ty - m.y) * 0.12;
      u.uMouse.value.set(m.x, m.y);
      this.hover += (this.hoverTarget - this.hover) * 0.06;
      u.uHover.value = this.hover;
      this.opacity += (this.opacityTarget - this.opacity) * 0.08;
      u.uOpacity.value = this.opacity * (this.alphaScale == null ? 1 : this.alphaScale);
      u.uScroll.value = (window.scrollY || 0) * 0.35;
      if (this.opacity > 0.005) this.renderer.render(this.scene, this.camera);
      else this.renderer.clear();
      // reduced motion: keep the grid as a still pattern (redrawn only on resize / theme change)
      if (this.still) { u.uReveal.value = 1; u.uHover.value = 0; this.renderer.render(this.scene, this.camera); this.running = false; return; }
      this.raf = requestAnimationFrame(this._tick);
    }

    start() { if (this.running || !this.renderer) return; this.running = true; this.raf = requestAnimationFrame(this._tick); }
    stop() { this.running = false; cancelAnimationFrame(this.raf); }
    setOpacity(v) { this.opacityTarget = v; }
    setRevealOrigin(x, y) { this.revealOriginSet = true; if (this.uniforms) this.uniforms.uRevealOrigin.value.set(x, y); }
    get reveal() { return this.uniforms ? this.uniforms.uReveal.value : 0; }
    set reveal(v) { if (this.uniforms) this.uniforms.uReveal.value = v; }
  }

  window.DotField = DotField;
})();
