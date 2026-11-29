/* ==========================================================================
   SFX — tiny synthesized sounds (Web Audio, no files to download)
   SFX.play('laser' | 'blaster' | 'bloop' | 'boing' | 'pop' | 'twinkle')
   Browsers only allow sound after the visitor has clicked / tapped / pressed a
   key on the page once, so hover sounds start working after that first click.
   ========================================================================== */
(function () {
  const AC = window.AudioContext || window.webkitAudioContext;
  let ctx = null, master = null, noiseBuf = null;
  const last = {};

  function init() {
    if (ctx || !AC) return ctx;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.32;
    // gentle limiter so overlapping sounds never clip
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14; comp.ratio.value = 6;
    master.connect(comp).connect(ctx.destination);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return ctx;
  }
  // Unlock on real gestures. iPhones only unlock audio from touchend/click and want a
  // sound started inside that gesture, so a silent blip is played the first time.
  let primed = false;
  const unlock = () => {
    init();
    if (!ctx) return;
    if (ctx.state !== 'running') ctx.resume();
    if (!primed) {
      primed = true;
      const s = ctx.createBufferSource();
      s.buffer = ctx.createBuffer(1, 1, ctx.sampleRate);
      s.connect(ctx.destination);
      s.start(0);
    }
  };
  ['pointerdown', 'touchstart', 'touchend', 'click', 'keydown'].forEach((t) => window.addEventListener(t, unlock, { passive: true, capture: true }));

  const env = (g, t, a, peak, dec) => {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + dec);
  };
  function tone({ type = 'sine', f0, f1, dur, peak = 0.6, attack = 0.004, at = 0, filter }) {
    const t = ctx.currentTime + at;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    env(g, t, attack, peak, dur);
    let node = o;
    if (filter) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = filter; node.connect(f); node = f; }
    node.connect(g).connect(master);
    o.start(t); o.stop(t + attack + dur + 0.05);
  }
  function noise({ dur, peak = 0.5, at = 0, type = 'bandpass', f0 = 2000, f1, q = 1 }) {
    const t = ctx.currentTime + at;
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuf;
    f.type = type; f.Q.value = q;
    f.frequency.setValueAtTime(f0, t);
    if (f1) f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    env(g, t, 0.002, peak, dur);
    s.connect(f).connect(g).connect(master);
    s.start(t); s.stop(t + dur + 0.05);
  }

  const sounds = {
    // portrait: retro laser "pew"
    laser() {
      tone({ type: 'square', f0: 1600, f1: 140, dur: 0.22, peak: 0.28, filter: 3200 });
      tone({ type: 'sine', f0: 2400, f1: 300, dur: 0.16, peak: 0.2 });
    },
    // paper-tube card: punchy blaster shot (crack + thump)
    blaster() {
      noise({ dur: 0.12, peak: 0.55, f0: 3200, f1: 600, q: 0.8 });
      tone({ type: 'triangle', f0: 220, f1: 48, dur: 0.24, peak: 0.6 });
      noise({ dur: 0.35, peak: 0.12, type: 'lowpass', f0: 900, f1: 120, at: 0.03 });
    },
    // blue shape + tube picture: rising bloop. Pitched up with a triangle layer so
    // small phone speakers (which can't play low sine tones) still sound it clearly.
    bloop() {
      tone({ type: 'triangle', f0: 560, f1: 1250, dur: 0.15, peak: 0.55, attack: 0.006 });
      tone({ type: 'sine', f0: 1120, f1: 2500, dur: 0.12, peak: 0.25, attack: 0.006 });
    },
    // pink shape: springy boing
    boing() {
      tone({ type: 'triangle', f0: 520, f1: 980, dur: 0.09, peak: 0.35 });
      tone({ type: 'sine', f0: 980, f1: 420, dur: 0.2, peak: 0.3, at: 0.07 });
    },
    // click on a shape: bright pop
    pop() {
      noise({ dur: 0.05, peak: 0.35, f0: 1800, q: 2 });
      tone({ type: 'sine', f0: 900, f1: 180, dur: 0.12, peak: 0.45 });
    },
    // click on a shape (second variety): little twinkle
    twinkle() {
      [1319, 1760, 2349].forEach((f, i) => tone({ type: 'sine', f0: f, dur: 0.18, peak: 0.22, at: i * 0.055 }));
    }
  };

  window.SFX = {
    play(name, minGap = 90) {
      if (!AC || !sounds[name]) return;
      if (!ctx) return;                                  // no click/tap/key yet → stay silent
      const n = performance.now();
      if (last[name] && n - last[name] < minGap) return; // don't machine-gun on jittery hovers
      last[name] = n;
      const fire = () => { try { sounds[name](); } catch (e) { /* audio is optional */ } };
      if (ctx.state === 'running') fire();
      else ctx.resume().then(fire).catch(() => {});
    }
  };
})();
