'use strict';
(() => {
  const root = document.getElementById('h');
  let style = new URLSearchParams(location.search).get('style') || 'focus';
  let S = null, stats = null, ctxA = null, an = null, data = null, stream = null, canvas = null, raf = 0;
  const NEED_AUDIO = ['orbit', 'glass', 'studio'];
  const bars = (p, n = 10) => '█'.repeat(Math.round(p / 100 * n)) + '░'.repeat(n - Math.round(p / 100 * n));
  const fmtUp = s => `${Math.floor(s / 86400)}d ${Math.floor(s % 86400 / 3600)}h ${Math.floor(s % 3600 / 60)}m`;
  const time = (secs) => new Date().toLocaleTimeString(S && !S.settings.clock24 ? 'en-US' : 'pt-PT', { hour: '2-digit', minute: '2-digit', second: secs ? '2-digit' : undefined, hour12: !(S && S.settings.clock24) });
  const date = () => new Date().toLocaleDateString('pt-PT', { weekday: 'long', day: 'numeric', month: 'long' });

  const TPL = {
    focus: () => `<div class="t" id="t"></div><div class="d" id="d"></div>`,
    orbit: () => `<canvas id="cv"></canvas><div class="t" id="t"></div><div class="d" id="d"></div>`,
    console: () => `<div class="p">noir@<span id="host"></span>:~$ estado</div><div><b>hora</b><span id="t"></span></div><div><b>data</b><span id="d"></span></div><div><b>cpu</b><span id="cpu"></span></div><div><b>memória</b><span id="mem"></span></div><div><b>ligado</b><span id="up"></span></div><div><b>áudio</b><span id="au"></span></div>`,
    command: () => `<div><small>Hora</small><strong id="t"></strong></div><div><small>Processador</small><strong id="cpu"></strong></div><div><small>Memória</small><strong id="mem"></strong></div><div><small>Ligado há</small><strong id="up" style="font-size:22px"></strong></div>`,
    glass: () => `<div class="t" id="t"></div><div class="d" id="d"></div><canvas id="cv"></canvas>`,
    studio: () => `<div class="l"><div class="t" id="t"></div><div class="d" id="d"></div></div><canvas id="cv"></canvas>`
  };

  function render() {
    root.className = style;
    root.innerHTML = TPL[style]() + '<button id="x" title="Fechar HUD">✕</button>';
    document.getElementById('x').onclick = () => window.noir.hud.close();
    canvas = document.getElementById('cv');
    NEED_AUDIO.includes(style) ? startAudio() : stopAudio();
    tick();
  }
  const $ = id => document.getElementById(id), set = (id, v) => { const e = $(id); if (e) e.textContent = v; };
  function tick() {
    set('t', time(style === 'console' || style === 'command' ? true : false)); set('d', date());
    if (stats) {
      const used = stats.memTotal - stats.memFree, pct = Math.round(used / stats.memTotal * 100);
      set('host', stats.host);
      if (style === 'console') { set('cpu', `${bars(stats.cpu)} ${stats.cpu}%`); set('mem', `${bars(pct)} ${pct}%`); set('au', an ? 'ativo' : 'desligado'); } else { set('cpu', stats.cpu + '%'); set('mem', pct + '%'); }
      set('up', fmtUp(stats.uptime));
    }
  }
  async function startAudio() {
    if (an) return;
    try {
      const st = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true });
      st.getVideoTracks().forEach(t => t.stop());
      if (!st.getAudioTracks().length) throw new Error('sem áudio');
      stream = st; ctxA = new AudioContext();
      const src = ctxA.createMediaStreamSource(new MediaStream(st.getAudioTracks()));
      an = ctxA.createAnalyser(); an.fftSize = 256; an.smoothingTimeConstant = 0.8; src.connect(an); data = new Uint8Array(an.frequencyBinCount);
    } catch (_) { an = null; }
    draw();
  }
  function stopAudio() { cancelAnimationFrame(raf); if (stream) stream.getTracks().forEach(t => t.stop()); if (ctxA) ctxA.close().catch(() => {}); stream = ctxA = an = null; }
  function draw() {
    cancelAnimationFrame(raf);
    const c = canvas; if (!c || !NEED_AUDIO.includes(style)) return;
    const w = c.width = c.clientWidth * 2, h = c.height = c.clientHeight * 2, g = c.getContext('2d');
    if (an) an.getByteFrequencyData(data);
    const v = i => (an ? data[Math.floor(i * 0.7 * data.length / 64)] / 255 : 0.03 + 0.02 * Math.sin(Date.now() / 600 + i));
    g.clearRect(0, 0, w, h); g.fillStyle = g.strokeStyle = '#fff';
    if (style === 'orbit') {
      const n = 64, cx = w / 2, cy = h / 2, r0 = Math.min(w, h) * 0.36; g.lineWidth = 3; g.lineCap = 'round';
      for (let i = 0; i < n; i++) { const a = i / n * 6.283 - 1.57, l = 6 + v(i) * Math.min(w, h) * 0.12; g.globalAlpha = 0.3 + v(i) * 0.7; g.beginPath(); g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); g.lineTo(cx + Math.cos(a) * (r0 + l), cy + Math.sin(a) * (r0 + l)); g.stroke(); }
    } else {
      const n = style === 'studio' ? 48 : 28, bw = w / n;
      for (let i = 0; i < n; i++) { const x = v(i), bh = Math.max(4, x * h); g.globalAlpha = 0.3 + x * 0.7; g.fillRect(i * bw + 2, h - bh, bw - 4, bh); }
    }
    g.globalAlpha = 1;
    raf = requestAnimationFrame(() => setTimeout(draw, 40));
  }

  window.noir.on('hud:style', s => { style = s; render(); });
  (async () => { S = await window.noir.store.get(); stats = await window.noir.stats(); render(); setInterval(async () => { stats = await window.noir.stats(); tick(); }, 1000); })();
})();
