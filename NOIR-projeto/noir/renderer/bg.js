'use strict';
/* Fundos gerados em código (sem imagens externas) + fundos personalizados. */
(function () {
  const LIST = [
    { id: 'eclipse', name: 'Eclipse' }, { id: 'nebula', name: 'Nebulosa' }, { id: 'dune', name: 'Duna' },
    { id: 'mountains', name: 'Montanhas' }, { id: 'monolith', name: 'Monólito' }, { id: 'smoke', name: 'Fumo' }
  ];

  function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

  function stars(ctx, w, h, r, n, list) {
    for (let i = 0; i < n; i++) {
      const x = r() * w, y = r() * h, s = r() < 0.06 ? 1.6 : 0.7 + r() * 0.5, a = 0.25 + r() * 0.7;
      ctx.fillStyle = `rgba(255,255,255,${a})`; ctx.fillRect(x, y, s, s);
      if (list && r() < 0.35) list.push({ x, y, s, a, p: r() * 6.28 });
    }
  }
  function rimPlanet(ctx, cx, cy, rad, k) {
    const g = ctx.createRadialGradient(cx, cy, rad * 0.99, cx, cy, rad * (1 + 0.1 * k));
    g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(0.1, 'rgba(255,255,255,.28)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, rad * (1 + 0.1 * k), 0, 6.283); ctx.fill();
    ctx.fillStyle = '#010101'; ctx.beginPath(); ctx.arc(cx, cy, rad * 0.992, 0, 6.283); ctx.fill();
  }
  function ridge(r, w, base, amp, rough) {
    const pts = [[0, base + (r() - 0.5) * amp], [w, base + (r() - 0.5) * amp]];
    let d = amp;
    for (let i = 0; i < 7; i++) {
      for (let j = pts.length - 1; j > 0; j--) { pts.splice(j, 0, [(pts[j - 1][0] + pts[j][0]) / 2, (pts[j - 1][1] + pts[j][1]) / 2 + (r() - 0.5) * d]); }
      d *= rough;
    }
    return pts;
  }

  const DRAW = {
    eclipse(ctx, w, h, r, st) {
      ctx.fillStyle = '#000'; ctx.fillRect(0, 0, w, h); stars(ctx, w, h, r, 260, st);
      const cx = w * 0.42, rad = Math.max(w, h) * 1.05, cy = h + rad * 0.62;
      ctx.save(); ctx.filter = 'blur(1.2px)'; rimPlanet(ctx, cx, cy, rad, 1); ctx.restore();
      const g = ctx.createRadialGradient(w * 0.62, h * 0.9, 0, w * 0.62, h * 0.9, w * 0.35); g.addColorStop(0, 'rgba(255,255,255,.25)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g; ctx.fillRect(0, h * 0.5, w, h * 0.5);
    },
    nebula(ctx, w, h, r, st) {
      ctx.fillStyle = '#000'; ctx.fillRect(0, 0, w, h);
      const cx = w * 0.5, cy = h * 0.52;
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 38; i++) {
        const a = r() * 6.28, d = r() * Math.min(w, h) * 0.38, x = cx + Math.cos(a) * d * 1.6, y = cy + Math.sin(a) * d, rr = 40 + r() * 190;
        const g = ctx.createRadialGradient(x, y, 0, x, y, rr); g.addColorStop(0, `rgba(190,190,190,${0.05 + r() * 0.08})`); g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g; ctx.fillRect(x - rr, y - rr, rr * 2, rr * 2);
      }
      for (let i = 0; i < 700; i++) { const a = r() * 6.28, d = Math.pow(r(), 1.8) * w * 0.45; ctx.fillStyle = `rgba(255,255,255,${0.15 + r() * 0.6})`; ctx.fillRect(cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.6, 1, 1); }
      const core = ctx.createRadialGradient(cx, cy, 0, cx, cy, 70); core.addColorStop(0, 'rgba(255,255,255,1)'); core.addColorStop(0.2, 'rgba(255,255,255,.35)'); core.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = core; ctx.fillRect(cx - 80, cy - 80, 160, 160);
      ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1;
      for (const [dx, dy, l] of [[1, 0, 220], [-1, 0, 220], [0, 1, 120], [0, -1, 120]]) { ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + dx * l, cy + dy * l); ctx.stroke(); }
      ctx.globalCompositeOperation = 'source-over'; stars(ctx, w, h, r, 200, st);
    },
    dune(ctx, w, h, r, st) {
      const sky = ctx.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#000'); sky.addColorStop(1, '#1b1b1b'); ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h); stars(ctx, w, h * 0.5, r, 80, st);
      [[0.52, 0.5], [0.66, 0.75], [0.82, 1]].forEach(([y0, lit], i) => {
        const base = h * y0, amp = h * 0.16;
        ctx.beginPath(); ctx.moveTo(0, h);
        for (let x = 0; x <= w; x += 8) ctx.lineTo(x, base + Math.sin(x / w * 3.2 + i * 1.7) * amp * 0.6 + Math.sin(x / w * 7.1 + i) * amp * 0.18);
        ctx.lineTo(w, h); ctx.closePath();
        const g = ctx.createLinearGradient(0, base - amp, 0, base + h * 0.3); g.addColorStop(0, `rgba(${230 * lit | 0},${230 * lit | 0},${230 * lit | 0},1)`); g.addColorStop(0.18, `rgba(${70 * lit | 0},${70 * lit | 0},${70 * lit | 0},1)`); g.addColorStop(1, '#030303');
        ctx.fillStyle = g; ctx.fill();
      });
    },
    mountains(ctx, w, h, r, st) {
      const sky = ctx.createLinearGradient(0, 0, 0, h * 0.7); sky.addColorStop(0, '#0d0d0d'); sky.addColorStop(1, '#6b6b6b'); ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
      [[0.58, 0.55, 150], [0.68, 0.5, 90], [0.8, 0.5, 60]].forEach(([y0, rough, shade], i) => {
        const pts = ridge(r, w, h * y0, h * (0.32 - i * 0.07), rough);
        ctx.beginPath(); ctx.moveTo(0, h); pts.forEach(p => ctx.lineTo(p[0], p[1])); ctx.lineTo(w, h); ctx.closePath();
        const g = ctx.createLinearGradient(0, h * (y0 - 0.2), 0, h); g.addColorStop(0, `rgb(${shade},${shade},${shade})`); g.addColorStop(1, '#030303'); ctx.fillStyle = g; ctx.fill();
        const f = ctx.createLinearGradient(0, h * y0, 0, h * (y0 + 0.2)); f.addColorStop(0, 'rgba(160,160,160,.18)'); f.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = f; ctx.fillRect(0, h * y0, w, h * 0.2);
      });
    },
    monolith(ctx, w, h, r, st) {
      ctx.fillStyle = '#050505'; ctx.fillRect(0, 0, w, h);
      const cx = w * 0.5, top = h * 0.12, bw = w * 0.07, bot = h * 0.8;
      const glow = ctx.createRadialGradient(cx, h * 0.5, 0, cx, h * 0.5, h * 0.7); glow.addColorStop(0, 'rgba(255,255,255,.4)'); glow.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = glow; ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 46; i++) { const bx = r() * w, bwid = 10 + r() * 40, bh = h * (0.12 + r() * 0.35); ctx.fillStyle = `rgb(${10 + r() * 22 | 0},${10 + r() * 22 | 0},${10 + r() * 22 | 0})`; ctx.fillRect(bx, bot - bh, bwid, bh + h); }
      ctx.fillStyle = '#000'; ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(cx - bw, top, bw * 2, bot - top + 40, bw); ctx.fill(); ctx.stroke();
      const fog = ctx.createLinearGradient(0, h * 0.7, 0, h); fog.addColorStop(0, 'rgba(120,120,120,0)'); fog.addColorStop(1, 'rgba(0,0,0,.95)'); ctx.fillStyle = fog; ctx.fillRect(0, h * 0.7, w, h * 0.3); stars(ctx, w, h * 0.3, r, 50, st);
    },
    smoke(ctx, w, h, r, st) {
      ctx.fillStyle = '#000'; ctx.fillRect(0, 0, w, h); ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 170; i++) {
        const x = w * (0.35 + (r() + r() + r() - 1.5) * 0.5 + 0.15), y = h * (0.5 + (r() + r() - 1) * 0.6), rr = 60 + r() * 260;
        const g = ctx.createRadialGradient(x, y, 0, x, y, rr); g.addColorStop(0, `rgba(210,210,210,${0.008 + r() * 0.02})`); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(x - rr, y - rr, rr * 2, rr * 2);
      }
      ctx.globalCompositeOperation = 'source-over';
    }
  };

  function seedOf(id) { let s = 7; for (const ch of id) s = (s * 31 + ch.charCodeAt(0)) | 0; return s; }
  function renderBase(id, w, h) { const c = mk(w, h), ctx = c.getContext('2d'), st = []; (DRAW[id] || DRAW.eclipse)(ctx, w, h, rng(seedOf(id)), st); return { canvas: c, stars: st }; }

  const thumbCache = {};
  function thumb(id) { if (!thumbCache[id]) thumbCache[id] = renderBase(id, 320, 180).canvas.toDataURL('image/jpeg', 0.85); return thumbCache[id]; }

  /* --- fundo animado do ecrã --- */
  let cvs, ctx, base = null, starsList = [], current = 'eclipse', image = null, anim = true, fps = 24, speed = 1, raf = 0, last = 0, tmr = 0;

  function build() {
    const w = cvs.width = Math.max(300, innerWidth), h = cvs.height = Math.max(200, innerHeight);
    starsList = [];
    if (image) { base = mk(w, h); const c = base.getContext('2d'); c.fillStyle = '#000'; c.fillRect(0, 0, w, h); const s = Math.max(w / image.width, h / image.height); c.drawImage(image, (w - image.width * s) / 2, (h - image.height * s) / 2, image.width * s, image.height * s); }
    else { const b = renderBase(current, w, h); base = b.canvas; starsList = b.stars; }
    frame(performance.now(), true);
    loop();
  }
  function frame(t, force) {
    if (!ctx || !base) return;
    ctx.drawImage(base, 0, 0);
    if (!starsList.length) return;
    const k = t / 1000 * speed;
    for (const s of starsList) { const a = 0.5 + 0.5 * Math.sin(k * 1.2 + s.p); ctx.fillStyle = `rgba(0,0,0,${0.55 * (1 - a)})`; ctx.fillRect(s.x - 0.5, s.y - 0.5, s.s + 1, s.s + 1); ctx.fillStyle = `rgba(255,255,255,${s.a * (0.3 + 0.7 * a)})`; ctx.fillRect(s.x, s.y, s.s, s.s); }
  }
  function loop() {
    cancelAnimationFrame(raf);
    if (!anim || !starsList.length || document.hidden) return;
    raf = requestAnimationFrame(t => { if (t - last >= 1000 / fps) { last = t; frame(t); } loop(); });
  }
  document.addEventListener('visibilitychange', loop);

  window.NoirBG = {
    list: LIST, thumb,
    start(canvas) { cvs = canvas; ctx = cvs.getContext('2d'); addEventListener('resize', () => { clearTimeout(tmr); tmr = setTimeout(build, 200); }); build(); },
    set(bg) {
      if (bg && bg.url) { const im = new Image(); im.onload = () => { image = im; current = bg.id; build(); }; im.onerror = () => { image = null; current = 'eclipse'; build(); }; im.src = bg.url; }
      else { image = null; current = bg || 'eclipse'; build(); }
    },
    config(o) { if ('anim' in o) anim = o.anim; if ('fps' in o) fps = o.fps; if ('speed' in o) speed = o.speed; loop(); }
  };
})();
