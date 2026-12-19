'use strict';
(() => {
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const P = { // ícones (traço)
  home: 'M3 11l9-8 9 8M5 10v10h14V10M10 20v-6h4v6', hud: 'M4 7V4h3M20 7V4h-3M4 17v3h3M20 17v3h-3M12 8a4 4 0 100 8 4 4 0 000-8z', image: 'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15 9h.01',
  grid: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z', folder: 'M3 6h6l2 2h10v11H3z', widgets: 'M4 4h7v7H4zM13 4h7v4h-7zM13 10h7v10h-7zM4 13h7v7H4z',
  moon: 'M20 14.5A8 8 0 019.5 4 8 8 0 1020 14.5z', settings: 'M12 9a3 3 0 100 6 3 3 0 000-6zM19 12l2-1.5-2-3.5-2.4.8-1.6-1L14.5 4h-4l-.5 2.8-1.6 1L6 7l-2 3.5L6 12l-.1 1 .1 1-2 1.5L6 19l2.4-.8 1.6 1 .5 2.8h4l.5-2.8 1.6-1 2.4.8 2-3.5-2-1.5z',
  info: 'M12 3a9 9 0 100 18 9 9 0 000-18zM12 11v6M12 7.5h.01', power: 'M12 3v9M6.3 6.3a8 8 0 1011.4 0', search: 'M11 4a7 7 0 100 14 7 7 0 000-14zM21 21l-5-5',
  wifi: 'M2 9a15 15 0 0120 0M5 12.5a10 10 0 0114 0M8.5 16a5 5 0 017 0M12 19.5h.01', volume: 'M4 9v6h4l5 4V5L8 9zM16.5 8.5a5 5 0 010 7M19 6a9 9 0 010 12', cpu: 'M7 7h10v10H7zM10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4',
  user: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c0-4.4 3.6-7 8-7s8 2.6 8 7', x: 'M6 6l12 12M18 6L6 18', minus: 'M5 12h14', plus: 'M12 5v14M5 12h14', arrow: 'M5 12h14M13 6l6 6-6 6',
  tray: 'M4 14l2-8h12l2 8M4 14v5h16v-5M4 14h5l1 2h4l1-2h5', full: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5', file: 'M6 3h8l5 5v13H6zM14 3v5h5', clock: 'M12 4a8 8 0 100 16 8 8 0 000-16zM12 8v4l3 2',
  calendar: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4', pulse: 'M3 12h4l3-8 4 16 3-8h4', notes: 'M5 4h14v16H5zM8 9h8M8 13h8M8 17h5', timer: 'M12 5a8 8 0 100 16 8 8 0 000-16zM12 9v4l2 2M9 2h6',
  normal: 'M4 16l5-5 4 4 7-8M4 20h16', focus: 'M12 4a8 8 0 100 16 8 8 0 000-16zM12 9a3 3 0 100 6 3 3 0 000-6z', gaming: 'M6 9h12a3 3 0 013 3v3a3 3 0 01-5.2 2l-1.3-1.5h-7L6.2 17A3 3 0 011 15v-3a3 3 0 013-3zM8 11v3M6.5 12.5h3M16 12h.01M18 14h.01',
  creative: 'M12 3a9 9 0 100 18c1.5 0 2-1 2-2s-1-1.5-1-2.5 1-1.5 2-1.5h2a3 3 0 003-3 9 9 0 00-8-9zM8 11h.01M12 8h.01M16 11h.01', sleep: 'M20 14.5A8 8 0 019.5 4 8 8 0 1020 14.5z',
  audio: 'M4 12v0M8 8v8M12 4v16M16 9v6M20 12v0', open: 'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6', pin: 'M12 17v5M9 3h6l-1 6 3 3H7l3-3z'
};
const icon = n => `<svg viewBox="0 0 24 24"><path d="${P[n] || P.file}"/></svg>`;
const fillIcons = (r = document) => $$('[data-i]', r).forEach(e => { if (!e.firstChild) e.innerHTML = icon(e.dataset.i); });

const SECTIONS = [
  { id: 'home', name: 'Início', i: 'home', tab: 1 }, { id: 'hud', name: 'HUD', i: 'hud', tab: 1 }, { id: 'backgrounds', name: 'Fundos', i: 'image', tab: 1 },
  { id: 'apps', name: 'Aplicações', i: 'grid', tab: 1 }, { id: 'files', name: 'Ficheiros', i: 'folder', tab: 1 }, { id: 'widgets', name: 'Widgets', i: 'widgets', tab: 1 },
  { id: 'modes', name: 'Modos', i: 'normal' }, { id: 'audio', name: 'Áudio', i: 'audio' }, { id: 'sleep', name: 'Sono', i: 'moon', tab: 1 },
  { id: 'settings', name: 'Definições', i: 'settings', tab: 1 }, { id: 'about', name: 'Sobre o NOIR', i: 'info' }
];
const MODES = [
  { id: 'normal', name: 'Normal', d: 'Tudo ao teu alcance.', fps: 24, anim: true, speed: 1 },
  { id: 'focus', name: 'Foco', d: 'Menos distrações.', fps: 15, anim: true, speed: 0.5 },
  { id: 'gaming', name: 'Jogos', d: 'Desempenho primeiro.', fps: 0, anim: false, speed: 0 },
  { id: 'creative', name: 'Criativo', d: 'Liberta a criatividade.', fps: 30, anim: true, speed: 2 },
  { id: 'sleep', name: 'Sono', d: 'Um estado tranquilo.', fps: 8, anim: true, speed: 0.4 }
];
const HUDS = [
  { id: 'focus', name: 'Foco', d: 'Relógio grande e discreto.' }, { id: 'orbit', name: 'Órbita', d: 'Anel que reage ao áudio.' }, { id: 'console', name: 'Consola', d: 'Estado do sistema em texto.' },
  { id: 'command', name: 'Comando', d: 'Mosaico com CPU, memória e tempo ligado.' }, { id: 'glass', name: 'Vidro', d: 'Cartão translúcido com espetro de áudio.' }, { id: 'studio', name: 'Estúdio', d: 'Espetro de áudio em largura total.' }
];
const WIDGETS = [
  { id: 'clock', name: 'Relógio', i: 'clock' }, { id: 'calendar', name: 'Calendário', i: 'calendar' }, { id: 'system', name: 'Sistema', i: 'pulse' },
  { id: 'audio', name: 'Áudio', i: 'audio' }, { id: 'notes', name: 'Notas', i: 'notes' }, { id: 'timer', name: 'Temporizador', i: 'timer' }
];

let S = null, section = 'home', stats = null, appsCache = null, lastSearch = { q: '', scope: null, res: null };
const cleanups = [];

/* ---------- utilitários ---------- */
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => (t.hidden = true), 2600); }
const save = (k, v) => { const parts = k.split('.'); let o = S; for (let i = 0; i < parts.length - 1; i++) o = o[parts[i]]; o[parts[parts.length - 1]] = v; return noir.store.set(k, v); };
const fmtSize = n => n < 1024 ? n + ' B' : n < 1048576 ? (n / 1024).toFixed(0) + ' KB' : n < 1073741824 ? (n / 1048576).toFixed(1) + ' MB' : (n / 1073741824).toFixed(2) + ' GB';
const fmtDate = ms => ms ? new Date(ms).toLocaleDateString('pt-PT', { day: '2-digit', month: 'short', year: 'numeric' }) : '';
const fmtUp = s => `${Math.floor(s / 86400)}d ${Math.floor(s % 86400 / 3600)}h ${Math.floor(s % 3600 / 60)}min`;
const sw = (on, id) => `<button class="sw ${on ? 'on' : ''}" data-sw="${id}" role="switch" aria-checked="${!!on}"></button>`;
const modeOf = id => MODES.find(m => m.id === id) || MODES[0];
function fileIcon(f) { if (f.isDir) return 'folder'; if (/\.(png|jpe?g|gif|webp|bmp|svg)$/i.test(f.name)) return 'image'; if (/\.(mp3|wav|flac|ogg|m4a)$/i.test(f.name)) return 'audio'; return 'file'; }

/* ---------- relógio ---------- */
function timeStr(d = new Date(), secs = S.settings.showSeconds) { return d.toLocaleTimeString(S.settings.clock24 ? 'pt-PT' : 'en-US', { hour: '2-digit', minute: '2-digit', second: secs ? '2-digit' : undefined, hour12: !S.settings.clock24 }); }
function tickClock() {
  const d = new Date();
  $('#clock-t').textContent = timeStr(d, false);
  $('#clock-d').textContent = d.toLocaleDateString('pt-PT', { weekday: 'short', day: 'numeric', month: 'short' });
  if (!$('#sleep').hidden) { $('#sleep-t').textContent = timeStr(d, false); $('#sleep-d').textContent = d.toLocaleDateString('pt-PT', { weekday: 'long', day: 'numeric', month: 'long' }); }
  $$('[data-live="time"]').forEach(e => (e.textContent = timeStr(d)));
}

/* ---------- navegação ---------- */
function buildNav() {
  $('#side-main').innerHTML = SECTIONS.filter(s => s.id !== 'about').map(s => `<button class="nav" data-go="${s.id}"><span>${icon(s.i)}</span><em>${s.name}</em></button>`).join('');
  $('#tabs-list').innerHTML = SECTIONS.filter(s => s.tab).map(s => `<button class="tab" data-go="${s.id}"><span>${icon(s.i)}</span><em>${s.name}</em></button>`).join('');
}
function go(id) {
  if (!SECTIONS.some(s => s.id === id)) id = 'home';
  cleanups.splice(0).forEach(f => { try { f(); } catch (_) { /* limpeza */ } });
  section = id;
  $$('[data-go]').forEach(b => b.classList.toggle('on', b.dataset.go === id));
  const v = $('#view'); v.classList.remove('swap'); void v.offsetWidth; v.classList.add('swap'); v.scrollTop = 0;
  (VIEWS[id] || VIEWS.home)(v);
  fillIcons(v);
}

/* ---------- modos ---------- */
function renderModesPanel() {
  const cur = S.mode;
  $('#modes').innerHTML = `<div class="h3">Modos</div>` + MODES.map(m => `<button class="mode ${m.id === cur ? 'on' : ''}" data-mode="${m.id}"><span class="mi">${icon(m.id)}</span><div><b>${m.name}</b><small>${m.d}</small></div><span class="radio"></span></button>`).join('') +
    `<div class="sep"></div><div class="h3">Definições de sono</div>
     <div class="row">Suspensão automática ${sw(S.sleep.auto, 'sleep.auto')}</div>
     <div class="row">Após <select data-sel="sleep.after" data-num="1">${[1, 5, 10, 15, 30, 60].map(n => `<option value="${n}" ${S.sleep.after === n ? 'selected' : ''}>${n} min</option>`).join('')}</select></div>
     <div class="row">Escurecer o ecrã ${sw(S.sleep.dim, 'sleep.dim')}</div>
     <div class="row">Mostrar animação ${sw(S.sleep.animation, 'sleep.animation')}</div>
     <button class="btn wide" data-act="sleep" style="margin-top:12px"><span style="font-size:16px;display:inline-flex">${icon('moon')}</span>Entrar em sono</button>`;
}
function applyMode(id, persist = true) {
  const m = modeOf(id); S.mode = m.id;
  document.body.classList.toggle('focus', m.id === 'focus'); document.body.classList.toggle('gaming', m.id === 'gaming');
  applyVisual();
  if (persist) noir.store.set('mode', m.id);
  renderModesPanel(); fillIcons($('#modes'));
  if (section === 'home' || section === 'modes') go(section);
  if (m.id === 'gaming' && audio.on) stopAudio();
}
function applyVisual() {
  const m = modeOf(S.mode), animOk = S.settings.animations && m.anim;
  document.body.classList.toggle('noanim', !S.settings.animations || m.id === 'gaming');
  NoirBG.config({ anim: animOk, fps: m.fps || 1, speed: m.speed });
  $('#dim').style.opacity = S.settings.bgDim;
}
function applyBackground() {
  const c = S.customBackgrounds.find(b => b.id === S.background);
  NoirBG.set(c ? { id: c.id, url: c.url } : S.background);
}

/* ---------- áudio WASAPI (loopback do sistema) ---------- */
const audio = { on: false, ctx: null, an: null, data: null, stream: null, level: 0, raf: 0 };
async function startAudio() {
  if (audio.on) return true;
  try {
    const stream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true });
    stream.getVideoTracks().forEach(t => t.stop());
    if (!stream.getAudioTracks().length) throw new Error('Sem pista de áudio (o loopback só está disponível no Windows).');
    audio.stream = stream; audio.ctx = new AudioContext();
    const src = audio.ctx.createMediaStreamSource(new MediaStream(stream.getAudioTracks()));
    audio.an = audio.ctx.createAnalyser(); audio.an.fftSize = 256; audio.an.smoothingTimeConstant = 0.78;
    src.connect(audio.an); audio.data = new Uint8Array(audio.an.frequencyBinCount);
    audio.on = true; audioUI(); pumpAudio(); toast('Captura de áudio do sistema ativa');
    return true;
  } catch (e) { audio.on = false; audioUI(); toast('Áudio: ' + (e.message || 'não foi possível iniciar')); return false; }
}
function stopAudio() {
  audio.on = false; cancelAnimationFrame(audio.raf);
  if (audio.stream) audio.stream.getTracks().forEach(t => t.stop());
  if (audio.ctx) audio.ctx.close().catch(() => {});
  audio.stream = audio.ctx = audio.an = null; audio.level = 0; audioUI(); paintWave(0);
}
function pumpAudio() {
  if (!audio.on) return;
  audio.an.getByteFrequencyData(audio.data);
  let sum = 0; for (const v of audio.data) sum += v; audio.level = sum / audio.data.length / 255;
  paintWave(audio.level);
  $$('canvas.viz').forEach(drawViz);
  audio.raf = requestAnimationFrame(() => setTimeout(pumpAudio, 33));
}
function paintWave(l) { $$('#wave i').forEach((e, i) => (e.style.height = (4 + Math.min(1, l * (2.2 + i * .4)) * 10) + 'px')); }
function drawViz(c) {
  const w = c.width = c.clientWidth * 2, h = c.height = c.clientHeight * 2, g = c.getContext('2d'), n = 48, bw = w / n;
  g.clearRect(0, 0, w, h); g.fillStyle = '#fff';
  for (let i = 0; i < n; i++) { const v = audio.on ? audio.data[Math.floor(i * audio.data.length * 0.75 / n)] / 255 : 0.02; const bh = Math.max(3, v * h); g.globalAlpha = 0.35 + v * 0.65; g.fillRect(i * bw + 2, h - bh, bw - 4, bh); }
  g.globalAlpha = 1;
}
function audioUI() { const b = $('#aud-btn'); b.classList.toggle('live', audio.on); b.classList.toggle('off', !audio.on); b.title = audio.on ? 'Áudio ativo — clica para parar' : 'Captura de áudio do sistema (desligada)'; $$('[data-audio-state]').forEach(e => (e.textContent = audio.on ? 'Ativa' : 'Desligada')); $$('[data-audio-btn]').forEach(e => (e.textContent = audio.on ? 'Parar captura' : 'Iniciar captura')); }
const toggleAudio = () => (audio.on ? (stopAudio(), Promise.resolve()) : startAudio());

/* ---------- sono ---------- */
const sleepSt = { on: false, raf: 0, stars: [] };
function enterSleep() {
  if (sleepSt.on) return; sleepSt.on = true;
  const el = $('#sleep'); el.hidden = false; el.classList.toggle('dim', S.sleep.dim); noir.win.fullscreen(true); tickClock();
  const c = $('#sleep-c'), g = c.getContext('2d'); c.width = innerWidth; c.height = innerHeight;
  sleepSt.stars = Array.from({ length: 180 }, () => ({ x: Math.random() * c.width, y: Math.random() * c.height, z: Math.random() * 0.9 + 0.1, p: Math.random() * 6 }));
  const draw = t => {
    if (!sleepSt.on) return;
    g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height);
    for (const s of sleepSt.stars) {
      if (S.sleep.animation) { s.y -= s.z * 0.15; if (s.y < 0) s.y = c.height; }
      const a = (0.25 + 0.5 * Math.sin(t / 900 + s.p) ** 2) * (S.sleep.dim ? 0.6 : 1); g.fillStyle = `rgba(255,255,255,${a * s.z + 0.1})`; g.fillRect(s.x, s.y, s.z * 2, s.z * 2);
    }
    sleepSt.raf = setTimeout(() => requestAnimationFrame(draw), S.sleep.animation ? 40 : 1000);
  };
  requestAnimationFrame(draw);
  setTimeout(() => { sleepSt.armed = true; }, 800);
}
function wake() {
  if (!sleepSt.on || !sleepSt.armed) return; sleepSt.on = sleepSt.armed = false;
  clearTimeout(sleepSt.raf); $('#sleep').hidden = true; noir.win.fullscreen(false);
}
['mousemove', 'mousedown', 'keydown', 'wheel', 'touchstart'].forEach(ev => addEventListener(ev, () => wake(), { passive: true }));
async function idleCheck() {
  if (!S.sleep.auto || sleepSt.on) return;
  const idle = await noir.idle();
  if (idle >= S.sleep.after * 60) enterSleep();
}

/* ---------- janela modal ---------- */
function modal(html) { $('#modal-card').innerHTML = html; $('#modal').hidden = false; fillIcons($('#modal')); }
const closeModal = () => ($('#modal').hidden = true);
function powerMenu() {
  modal(`<h2>Energia</h2><p>Escolhe o que fazer com o computador. Encerrar e reiniciar demoram 15 segundos e podes cancelar.</p><div class="btns">
    <button class="btn" data-pw="lock">Bloquear sessão</button><button class="btn" data-pw="restart">Reiniciar</button><button class="btn danger" data-pw="shutdown">Encerrar o computador</button>
    <button class="btn" data-pw="quit">Sair do NOIR</button><button class="btn" data-pw="cancel">Cancelar encerramento pendente</button><button class="btn" data-pw="close">Fechar</button></div>`);
}

/* ---------- vistas ---------- */
const hudSvg = id => {
  const s = 'viewBox="0 0 160 90"', L = (d) => `<path d="${d}" stroke-width="1" stroke="#ddd"/>`;
  const t = {
    focus: `<text x="80" y="52" fill="#eee" font-size="26" text-anchor="middle" font-weight="200" stroke="none">14:37</text>`,
    orbit: `<circle cx="80" cy="45" r="28" stroke="#888" stroke-width=".8"/><circle cx="80" cy="45" r="20" stroke="#ddd" stroke-width=".8" stroke-dasharray="3 3"/><text x="80" y="49" fill="#eee" font-size="11" text-anchor="middle" stroke="none">14:37</text>`,
    console: [0, 1, 2, 3, 4].map(i => L(`M16 ${22 + i * 11}h${40 + (i * 23) % 70}`)).join(''),
    command: [[14, 14], [84, 14], [14, 48], [84, 48]].map(p => `<rect x="${p[0]}" y="${p[1]}" width="62" height="28" rx="4" stroke="#bbb" stroke-width=".8"/>`).join(''),
    glass: `<rect x="22" y="18" width="116" height="54" rx="8" stroke="#ccc" stroke-width=".8" fill="rgba(255,255,255,.07)"/>` + [0, 1, 2, 3, 4, 5, 6, 7].map(i => L(`M${40 + i * 10} 66v-${4 + (i * 7) % 14}`)).join(''),
    studio: [...Array(24)].map((_, i) => L(`M${12 + i * 6} 70v-${6 + (i * 11) % 40}`)).join('')
  }[id];
  return `<svg ${s} fill="none">${t}</svg>`;
};
const VIEWS = {};

VIEWS.home = v => {
  const m = modeOf(S.mode), pinned = pinnedApps();
  v.innerHTML = `
  <div class="hero"><div class="l"><h1>NOIR</h1><p>Uma experiência de ambiente de trabalho premium.</p><p>Minimalista. Elegante. Poderoso.</p></div>
    <div class="cur"><div class="t"><span style="font-size:14px;display:inline-flex">${icon('moon')}</span>Modo atual</div><div class="m"><span class="mi">${icon(m.id)}</span>${m.name}</div><p>${m.d}</p><button class="btn sm" data-go="modes">Mudar modo</button></div></div>
  <div class="block"><div class="bh"><span class="bi">${icon('hud')}</span><div><h2>HUD</h2><small>Escolhe o estilo de interface e abre-o sobre o ambiente de trabalho.</small></div><button class="btn sm" data-go="hud">Ver tudo</button></div>
    <div class="strip">${HUDS.map((h, i) => `<button class="thumb ${S.hud === h.id ? 'on' : ''}" data-hud="${h.id}"><span class="im">${hudSvg(h.id)}</span>${String(i + 1).padStart(2, '0')}. ${h.name}</button>`).join('')}</div></div>
  <div class="block"><div class="bh"><span class="bi">${icon('image')}</span><div><h2>Fundos</h2><small>Personaliza o fundo do ambiente de trabalho.</small></div><button class="btn sm" data-go="backgrounds">Ver tudo</button></div>
    <div class="strip b">${NoirBG.list.map(b => `<button class="thumb ${S.background === b.id ? 'on' : ''}" data-bg="${b.id}"><span class="im"><img src="${NoirBG.thumb(b.id)}" alt="${b.name}"></span></button>`).join('')}<button class="thumb add" data-act="addbg" title="Adicionar imagem"><span class="im">${icon('plus')}</span></button></div></div>
  <div class="trio hide-focus">
    <div class="block"><div class="bh"><span class="bi">${icon('grid')}</span><div><h2>Aplicações</h2><small>As tuas aplicações, bem organizadas.</small></div></div>
      <div class="icons">${pinned.slice(0, 4).map(a => `<button class="chip" data-launch="${esc(a.path)}" title="${esc(a.name)}"><img data-ico="${esc(a.path)}" alt=""></button>`).join('')}${pinned.length ? '' : '<small class="grey">Sem aplicações fixadas.</small>'}<button class="chip" data-go="apps" title="Fixar aplicações">${icon('plus')}</button><button class="btn sm" data-go="apps" style="margin-left:auto">Gerir</button></div></div>
    <div class="block"><div class="bh"><span class="bi">${icon('widgets')}</span><div><h2>Widgets</h2><small>Adiciona widgets úteis.</small></div></div>
      <div class="icons">${WIDGETS.slice(0, 4).map(w => `<button class="chip ${S.widgets[w.id] ? 'on' : ''}" data-wtoggle="${w.id}" title="${w.name}">${icon(w.i)}</button>`).join('')}<button class="btn sm" data-go="widgets" style="margin-left:auto">Personalizar</button></div></div>
    <div class="block"><div class="bh"><span class="bi">${icon('moon')}</span><div><h2>Sono</h2><small>Entra num modo de sono elegante.</small></div></div>
      <div class="icons"><span style="font-size:32px;display:inline-flex;color:#888">${icon('moon')}</span><button class="btn sm" data-act="sleep" style="margin-left:auto">Ir dormir</button></div></div>
  </div>`;
  loadIcons(v);
  if (!pinned.length) $$('.chip', v).slice(0, 0);
};

VIEWS.hud = v => {
  v.innerHTML = `<div class="pg">HUD</div><div class="pgs">Um painel flutuante, sempre visível, com dados reais: hora, CPU, memória e áudio. Arrasta-o para onde quiseres.</div>
  <div class="bar2"><button class="btn solid" data-act="hudtoggle" id="hud-btn"></button><span class="pill" id="hud-state"></span></div>
  <div class="hudbig">${HUDS.map((h, i) => `<button class="thumb ${S.hud === h.id ? 'on' : ''}" data-hud="${h.id}"><span class="im">${hudSvg(h.id)}</span><b style="font-weight:400">${String(i + 1).padStart(2, '0')}. ${h.name}</b><small class="grey">${h.d}</small></button>`).join('')}</div>`;
  hudUI();
};
function hudUI() { const b = $('#hud-btn'); if (!b) return; b.textContent = S.hudOn ? 'Fechar HUD' : 'Abrir HUD'; $('#hud-state').textContent = S.hudOn ? 'HUD aberto' : 'HUD fechado'; }

VIEWS.backgrounds = v => {
  const all = [...NoirBG.list.map(b => ({ ...b, src: NoirBG.thumb(b.id) })), ...S.customBackgrounds.map(b => ({ id: b.id, name: b.name, src: b.url, custom: b }))];
  v.innerHTML = `<div class="pg">Fundos</div><div class="pgs">Escolhe um fundo gerado pelo NOIR ou adiciona as tuas imagens (PNG, JPG, WebP).</div>
  <div class="hudbig" style="grid-template-columns:repeat(4,1fr)">${all.map(b => `<div class="thumb ${S.background === b.id ? 'on' : ''}" data-bg="${b.id}" role="button" tabindex="0"><span class="im"><img src="${esc(b.src)}" alt="">${b.custom ? `<span class="x" data-rmbg="${b.id}" title="Remover">${icon('x')}</span>` : ''}</span>${esc(b.name)}</div>`).join('')}
  <button class="thumb add" data-act="addbg"><span class="im" style="aspect-ratio:16/9">${icon('plus')}</span>Adicionar imagem</button></div>
  <div class="sec">Escurecimento do fundo</div><div class="row"><span>Intensidade</span><input type="range" min="0" max="0.7" step="0.05" value="${S.settings.bgDim}" data-range="settings.bgDim"></div>`;
};

VIEWS.apps = async v => {
  v.innerHTML = `<div class="pg">Aplicações</div><div class="pgs">As aplicações instaladas no Windows. Fixa as favoritas para as ver no Início.</div>
  <div class="bar2"><input class="inp" id="app-q" placeholder="Filtrar aplicações…" autocomplete="off"><button class="btn" data-act="addapp">Adicionar aplicação</button></div><div id="app-list" class="list"><div class="empty">A procurar aplicações…</div></div>`;
  if (!appsCache) appsCache = await noir.apps.list();
  const draw = () => {
    const q = $('#app-q') ? $('#app-q').value.toLowerCase() : ''; const all = allApps().filter(a => a.name.toLowerCase().includes(q)); const L = $('#app-list'); if (!L) return;
    L.innerHTML = all.length ? all.map(a => { const pin = S.pinnedApps.some(p => p.path === a.path); return `<div class="item"><span class="fi"><img data-ico="${esc(a.path)}" alt=""></span><div class="tx"><b>${esc(a.name)}</b><small>${esc(a.path)}</small></div><div class="acts"><button class="btn sm" data-pin="${esc(a.path)}">${pin ? 'Desafixar' : 'Fixar'}</button><button class="btn sm solid" data-launch="${esc(a.path)}">Abrir</button></div></div>`; }).join('')
      : `<div class="empty">${noirInfo.isWin ? 'Nenhuma aplicação encontrada.' : 'A lista automática de aplicações só existe no Windows. Podes adicionar aplicações manualmente.'}</div>`;
    loadIcons(L);
  };
  $('#app-q')?.addEventListener('input', draw); draw();
};
const allApps = () => { const m = new Map(); (appsCache || []).forEach(a => m.set(a.path, a)); S.customApps.forEach(a => m.set(a.path, a)); return [...m.values()].sort((a, b) => a.name.localeCompare(b.name, 'pt')); };
const pinnedApps = () => S.pinnedApps;
async function loadIcons(root) { for (const img of $$('img[data-ico]', root)) { const u = await noir.apps.icon(img.dataset.ico); if (u) img.src = u; else img.replaceWith(Object.assign(document.createElement('span'), { innerHTML: icon('grid') })); } }

VIEWS.files = async v => {
  const sc = S.settings.searchScope;
  v.innerHTML = `<div class="pg">Ficheiros</div><div class="pgs">Pesquisa por nome nas tuas pastas. Escreve várias palavras para afinar.</div>
  <div class="bar2"><input class="inp" id="f-q" placeholder="Nome do ficheiro ou pasta…" value="${esc(lastSearch.q)}" autocomplete="off" spellcheck="false">
    <select id="f-scope">${[['home', 'Pasta pessoal'], ['documents', 'Documentos'], ['desktop', 'Ambiente de trabalho'], ['downloads', 'Transferências'], ['pictures', 'Imagens'], ['videos', 'Vídeos'], ['music', 'Música']].map(([k, n]) => `<option value="${k}" ${sc === k ? 'selected' : ''}>${n}</option>`).join('')}</select>
    <button class="btn solid" id="f-go">Pesquisar</button></div><div id="f-out" class="list"></div>`;
  const out = $('#f-out');
  const show = (title, res, note) => { out.innerHTML = `<div class="sec" style="margin-top:4px">${title}${note ? ' — ' + note : ''}</div>` + (res.length ? res.map(f => `<div class="item"><span class="fi">${icon(fileIcon(f))}</span><div class="tx"><b>${esc(f.name)}</b><small>${esc(f.dir)}</small></div><span class="meta">${f.isDir ? 'Pasta' : fmtSize(f.size)} · ${fmtDate(f.mtime)}</span><div class="acts"><button class="btn sm" data-reveal="${esc(f.path)}">Mostrar</button><button class="btn sm solid" data-open="${esc(f.path)}">Abrir</button></div></div>`).join('') : '<div class="empty">Sem resultados. Tenta outras palavras ou outra pasta.</div>'); };
  const run = async () => {
    const q = $('#f-q').value.trim(), scope = $('#f-scope').value; save('settings.searchScope', scope);
    if (!q) return showRecent();
    lastSearch = { q, scope }; out.innerHTML = '<div class="empty">A pesquisar…</div>';
    const r = await noir.files.search(q, scope); if (section !== 'files') return;
    show(`${r.results.length} resultado${r.results.length === 1 ? '' : 's'}`, r.results, r.truncated ? 'pesquisa limitada, afina os termos' : '');
  };
  const showRecent = async () => { out.innerHTML = '<div class="empty">A carregar ficheiros recentes…</div>'; const r = await noir.files.recent(); if (section === 'files' && !$('#f-q').value.trim()) show('Alterados recentemente', r); };
  $('#f-go').onclick = run; $('#f-q').onkeydown = e => { if (e.key === 'Enter') run(); }; $('#f-scope').onchange = () => { if ($('#f-q').value.trim()) run(); };
  if (lastSearch.q) run(); else showRecent();
  $('#f-q').focus();
};

VIEWS.widgets = v => {
  const on = id => S.widgets[id];
  v.innerHTML = `<div class="pg">Widgets</div><div class="pgs">Liga ou desliga cada widget. O estado fica guardado.</div>
  <div class="bar2" style="flex-wrap:wrap">${WIDGETS.map(w => `<button class="btn sm ${on(w.id) ? 'solid' : ''}" data-wtoggle="${w.id}"><span style="display:inline-flex;font-size:15px">${icon(w.i)}</span>${w.name}</button>`).join('')}</div>
  <div class="grid" id="wgrid">
  ${on('clock') ? `<div class="card"><h3>${icon('clock')} Relógio</h3><div class="big" data-live="time"></div><small class="grey">${Intl.DateTimeFormat().resolvedOptions().timeZone}</small></div>` : ''}
  ${on('calendar') ? `<div class="card" id="w-cal"></div>` : ''}
  ${on('system') ? `<div class="card"><h3>${icon('pulse')} Sistema</h3><div>Processador <span id="w-cpu" class="grey"></span></div><div class="bar"><i id="w-cpu-b"></i></div><div>Memória <span id="w-mem" class="grey"></span></div><div class="bar"><i id="w-mem-b"></i></div><small class="grey" id="w-up"></small></div>` : ''}
  ${on('audio') ? `<div class="card"><h3>${icon('audio')} Áudio do sistema <span class="pill" data-audio-state></span></h3><canvas class="viz"></canvas><button class="btn sm" data-act="audio" data-audio-btn></button></div>` : ''}
  ${on('notes') ? `<div class="card"><h3>${icon('notes')} Notas</h3><textarea class="notes" id="w-notes" placeholder="Escreve aqui. Fica guardado automaticamente.">${esc(S.notes)}</textarea></div>` : ''}
  ${on('timer') ? `<div class="card"><h3>${icon('timer')} Temporizador de foco</h3><div class="big" id="t-disp">25:00</div><div style="display:flex;gap:8px"><button class="btn sm solid" id="t-go">Iniciar</button><button class="btn sm" id="t-rs">Repor</button><select id="t-min">${[5, 10, 15, 25, 45, 60].map(n => `<option ${n === 25 ? 'selected' : ''} value="${n}">${n} min</option>`).join('')}</select></div></div>` : ''}
  </div>${Object.values(S.widgets).some(Boolean) ? '' : '<div class="empty">Todos os widgets estão desligados. Liga um acima.</div>'}`;
  drawCal(); audioUI(); statsUI(); timerInit();
  $('#w-notes')?.addEventListener('input', e => { S.notes = e.target.value; clearTimeout(VIEWS.widgets.t); VIEWS.widgets.t = setTimeout(() => noir.store.set('notes', S.notes), 400); });
};
let calOff = 0;
function drawCal() {
  const c = $('#w-cal'); if (!c) return; const now = new Date(), d = new Date(now.getFullYear(), now.getMonth() + calOff, 1), start = (d.getDay() + 6) % 7, days = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  c.innerHTML = `<h3>${icon('calendar')} ${d.toLocaleDateString('pt-PT', { month: 'long', year: 'numeric' })}<span style="margin-left:auto;display:flex;gap:4px"><button class="btn sm" data-cal="-1" style="padding:0 10px">‹</button><button class="btn sm" data-cal="1" style="padding:0 10px">›</button></span></h3><div class="cal">${'SDTQQSS'.split('').map((_, i) => `<b>${['S', 'T', 'Q', 'Q', 'S', 'S', 'D'][i]}</b>`).join('')}${Array(start).fill('<span></span>').join('')}${Array.from({ length: days }, (_, i) => `<span class="${calOff === 0 && i + 1 === now.getDate() ? 't' : ''}">${i + 1}</span>`).join('')}</div>`;
}
const timer = { left: 1500, run: false, id: 0 };
function timerInit() {
  const disp = $('#t-disp'); if (!disp) return; const show = () => (disp.textContent = `${String(Math.floor(timer.left / 60)).padStart(2, '0')}:${String(timer.left % 60).padStart(2, '0')}`);
  show(); $('#t-go').textContent = timer.run ? 'Pausar' : 'Iniciar';
  const tick = () => { if (timer.left > 0) { timer.left--; show(); } else { clearInterval(timer.id); timer.run = false; const b = $('#t-go'); if (b) b.textContent = 'Iniciar'; toast('Temporizador concluído'); } };
  if (timer.run) { clearInterval(timer.id); timer.id = setInterval(() => { tick(); if (!$('#t-disp')) return; }, 1000); }
  $('#t-go').onclick = () => { timer.run = !timer.run; clearInterval(timer.id); if (timer.run) timer.id = setInterval(tick, 1000); $('#t-go').textContent = timer.run ? 'Pausar' : 'Iniciar'; };
  $('#t-rs').onclick = () => { clearInterval(timer.id); timer.run = false; timer.left = +$('#t-min').value * 60; show(); $('#t-go').textContent = 'Iniciar'; };
  $('#t-min').onchange = () => $('#t-rs').click();
}
function statsUI() {
  if (!stats) return; const used = stats.memTotal - stats.memFree, pct = Math.round(used / stats.memTotal * 100), set = (id, t) => { const e = $(id); if (e) e.textContent = t; }, bar = (id, p) => { const e = $(id); if (e) e.style.width = p + '%'; };
  set('#w-cpu', stats.cpu + '%'); bar('#w-cpu-b', stats.cpu); set('#w-mem', `${fmtSize(used)} de ${fmtSize(stats.memTotal)} (${pct}%)`); bar('#w-mem-b', pct); set('#w-up', 'Ligado há ' + fmtUp(stats.uptime));
  $('#cpu-btn').title = `Processador: ${stats.cpu}% · Memória: ${pct}%`;
}

VIEWS.modes = v => {
  v.innerHTML = `<div class="pg">Modos</div><div class="pgs">Cada modo muda o comportamento real da aplicação.</div><div class="list">${MODES.map(m => `<button class="item mode ${m.id === S.mode ? 'on' : ''}" data-mode="${m.id}" style="width:100%"><span class="mi" style="width:40px;height:40px;border-radius:10px;background:var(--raise);display:grid;place-items:center;font-size:22px">${icon(m.id)}</span><div class="tx"><b>${m.name}</b><small>${{
    normal: 'Animações completas. Todas as secções visíveis.', focus: 'Esconde cartões secundários do Início e abranda o fundo para não distrair.', gaming: 'Desliga animações e áudio e baixa a prioridade do NOIR para libertar CPU.',
    creative: 'Fundo com animação mais viva.', sleep: 'Poupança máxima: animação lenta e prioridade baixa. Usa "Entrar em sono" para o ecrã de descanso.' }[m.id]}</small></div><span class="radio"></span></button>`).join('')}</div>`;
};

VIEWS.audio = v => {
  v.innerHTML = `<div class="pg">Áudio</div><div class="pgs">Capta o som que está a sair do computador (WASAPI loopback do Windows). Nada é gravado nem enviado: só é analisado para animar o NOIR e o HUD.</div>
  <div class="block"><div class="bh"><span class="bi">${icon('audio')}</span><div><h2>Estado</h2><small data-audio-state></small></div><button class="btn solid" data-act="audio" data-audio-btn></button></div><canvas class="viz" style="height:140px"></canvas></div>
  <div class="row">Iniciar a captura ao abrir o NOIR ${sw(S.settings.autoAudio, 'settings.autoAudio')}</div>`;
  audioUI();
};

VIEWS.sleep = v => {
  v.innerHTML = `<div class="pg">Sono</div><div class="pgs">Um ecrã de descanso com relógio e estrelas. Acorda com qualquer movimento do rato ou tecla.</div>
  <div class="block"><div class="row">Suspensão automática<small>Entra em sono quando o computador está inativo.</small>${sw(S.sleep.auto, 'sleep.auto')}</div>
  <div class="row">Inatividade antes de dormir<select data-sel="sleep.after" data-num="1">${[1, 5, 10, 15, 30, 60].map(n => `<option value="${n}" ${S.sleep.after === n ? 'selected' : ''}>${n} min</option>`).join('')}</select></div>
  <div class="row">Escurecer o ecrã ${sw(S.sleep.dim, 'sleep.dim')}</div><div class="row">Mostrar animação ${sw(S.sleep.animation, 'sleep.animation')}</div></div>
  <button class="btn solid" data-act="sleep">Entrar em sono agora</button>`;
};

VIEWS.settings = v => {
  const s = S.settings, r = (t, d, k) => `<div class="row"><div>${t}${d ? `<small>${d}</small>` : ''}</div>${sw(s[k], 'settings.' + k)}</div>`;
  v.innerHTML = `<div class="pg">Definições</div><div class="pgs">Tudo é guardado automaticamente.</div>
  <div class="sec">Windows</div><div class="block">${r('Iniciar com o Windows', 'O NOIR abre quando entras na sessão.', 'openAtLogin')}${r('Arrancar minimizado na bandeja', 'Só quando inicia com o Windows.', 'startMinimized')}${r('Fechar para a bandeja', 'O botão de fechar esconde o NOIR em vez de o terminar.', 'closeToTray')}${r('Sempre por cima', 'Mantém a janela à frente das outras.', 'alwaysOnTop')}${r('Atalho global Ctrl+Alt+N', 'Mostra ou esconde o NOIR a partir de qualquer lado.', 'globalShortcut')}</div>
  <div class="sec">Aparência</div><div class="block">${r('Animações', 'Desligar poupa CPU.', 'animations')}<div class="row">Escurecimento do fundo<input type="range" min="0" max="0.7" step="0.05" value="${s.bgDim}" data-range="settings.bgDim"></div></div>
  <div class="sec">Relógio</div><div class="block">${r('Formato de 24 horas', '', 'clock24')}${r('Mostrar segundos', '', 'showSeconds')}</div>
  <div class="sec">Áudio</div><div class="block">${r('Iniciar captura de áudio ao abrir', '', 'autoAudio')}</div>
  <div class="sec">Dados</div><div class="block" style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn" data-act="opendata">Abrir pasta de dados</button><button class="btn" data-act="export">Exportar preferências</button><button class="btn danger" data-act="reset">Repor tudo</button></div>`;
};

VIEWS.about = async v => {
  const i = await noir.info();
  v.innerHTML = `<div class="hero" style="min-height:160px"><div class="l"><h1 style="font-size:48px">NOIR</h1><p>Uma experiência de ambiente de trabalho premium.</p></div></div>
  <div class="kv"><span>Versão</span><span>${i.version}</span><span>Electron</span><span>${i.electron}</span><span>Chromium</span><span>${i.chrome}</span><span>Node.js</span><span>${i.node}</span><span>Sistema</span><span>${esc(i.platform)} (${i.arch})</span><span>Dados</span><span style="user-select:text">${esc(i.data)}</span></div>
  <div class="sec">Atalhos</div><div class="kv"><span>Ctrl+Alt+N</span><span>Mostrar ou esconder o NOIR</span><span>Esc</span><span>Fechar janelas</span></div>`;
};
let noirInfo = { isWin: false };

/* ---------- eventos ---------- */
document.addEventListener('click', async e => {
  const t = e.target.closest('button,[data-bg],[data-go]'); if (!t) { if (e.target.id === 'modal') closeModal(); return; }
  const d = t.dataset;
  if (d.go) return go(d.go);
  if (d.mode) return applyMode(d.mode);
  if (d.hud) { S.hud = d.hud; await noir.store.set('hud', d.hud); if (section === 'hud' || section === 'home') go(section); if (!S.hudOn) toast(`HUD "${HUDS.find(h => h.id === d.hud).name}" selecionado`); return; }
  if (d.rmbg !== undefined || e.target.closest('[data-rmbg]')) { const id = e.target.closest('[data-rmbg]').dataset.rmbg, b = S.customBackgrounds.find(x => x.id === id); if (b) { await noir.bg.remove(b.file); S.customBackgrounds = S.customBackgrounds.filter(x => x.id !== id); await noir.store.set('customBackgrounds', S.customBackgrounds); if (S.background === id) { S.background = 'eclipse'; await noir.store.set('background', 'eclipse'); applyBackground(); } go(section); } return; }
  if (d.bg) { S.background = d.bg; await noir.store.set('background', d.bg); applyBackground(); return go(section); }
  if (d.wtoggle) { S.widgets[d.wtoggle] = !S.widgets[d.wtoggle]; await noir.store.set('widgets', S.widgets); return go(section); }
  if (d.sw) { const k = d.sw, cur = k.split('.').reduce((o, p) => o[p], S); await save(k, !cur); if (k === 'settings.animations') applyVisual(); if (k === 'settings.autoAudio' && !cur) startAudio(); renderModesPanel(); fillIcons($('#modes')); return go(section); }
  if (d.launch) { const r = await noir.apps.launch(d.launch); if (r) toast('Não foi possível abrir: ' + r); return; }
  if (d.pin) { const a = allApps().find(x => x.path === d.pin), i = S.pinnedApps.findIndex(x => x.path === d.pin); if (i >= 0) S.pinnedApps.splice(i, 1); else if (a) S.pinnedApps.push({ name: a.name, path: a.path }); await noir.store.set('pinnedApps', S.pinnedApps); return go(section); }
  if (d.open) { const r = await noir.files.open(d.open); if (r) toast('Não foi possível abrir: ' + r); return; }
  if (d.reveal) return noir.files.reveal(d.reveal);
  if (d.cal) { calOff += +d.cal; return drawCal(); }
  if (d.pw) { closeModal(); if (d.pw === 'close') return; if (d.pw === 'quit') return noir.win.quit(); const r = await noir.power(d.pw); toast(r.ok ? { shutdown: 'O computador vai encerrar em 15 segundos', restart: 'O computador vai reiniciar em 15 segundos', cancel: 'Encerramento cancelado', lock: 'Sessão bloqueada' }[d.pw] : r.error); return; }
  const a = d.act; if (!a) return;
  if (a === 'sleep') enterSleep();
  else if (a === 'audio') toggleAudio();
  else if (a === 'hudtoggle') { S.hudOn ? await noir.hud.close() : await noir.hud.open(); }
  else if (a === 'addbg') { const b = await noir.bg.pick(); if (b) { S.customBackgrounds.push(b); S.background = b.id; await noir.store.set('customBackgrounds', S.customBackgrounds); await noir.store.set('background', b.id); applyBackground(); go(section); } }
  else if (a === 'addapp') { const x = await noir.apps.add(); if (x) { if (!S.customApps.some(c => c.path === x.path)) S.customApps.push(x); await noir.store.set('customApps', S.customApps); go('apps'); } }
  else if (a === 'opendata') noir.openData();
  else if (a === 'export') { if (await noir.exportPrefs()) toast('Preferências exportadas'); }
  else if (a === 'reset') { modal(`<h2>Repor tudo?</h2><p>Todas as preferências, fixações e notas voltam ao estado inicial. Os fundos que adicionaste deixam de aparecer.</p><div class="btns"><button class="btn danger" data-act="reset-ok">Repor</button><button class="btn" data-pw="close">Cancelar</button></div>`); }
  else if (a === 'reset-ok') { closeModal(); S = await noir.store.reset(); location.reload(); }
});
document.addEventListener('change', async e => {
  const t = e.target;
  if (t.dataset.sel) { const v = t.dataset.num ? +t.value : t.value; await save(t.dataset.sel, v); renderModesPanel(); fillIcons($('#modes')); }
});
document.addEventListener('input', e => { const t = e.target; if (t.dataset.range) { const v = +t.value; save(t.dataset.range, v); applyVisual(); } });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
$('#gsearch-in').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.value.trim()) { lastSearch = { q: e.target.value.trim(), scope: S.settings.searchScope }; e.target.value = ''; e.target.blur(); go('files'); } });
$('#w-min').onclick = () => noir.win.minimize(); $('#w-close').onclick = () => noir.win.close();
$('#c-hide').onclick = () => noir.win.hide(); $('#c-power').onclick = powerMenu; $('#btn-power').onclick = powerMenu; $('#avatar').onclick = () => go('settings'); $('#cpu-btn').onclick = () => go('widgets'); $('#aud-btn').onclick = toggleAudio;
$('#c-full').onclick = () => { fs = !fs; noir.win.fullscreen(fs); }; let fs = false;
addEventListener('online', netUI); addEventListener('offline', netUI);
function netUI() { $('#net-ic').classList.toggle('off', !navigator.onLine); $('#net-ic').title = navigator.onLine ? 'Ligado à Internet' : 'Sem ligação à Internet'; }

noir.on('nav', go); noir.on('mode', id => applyMode(id, false)); noir.on('sleep:enter', enterSleep);
noir.on('hud:state', on => { S.hudOn = on; hudUI(); });

/* ---------- arranque ---------- */
(async function init() {
  S = await noir.store.get(); noirInfo = await noir.info(); $('#ver-n').textContent = 'v' + noirInfo.version;
  fillIcons(); buildNav(); NoirBG.start($('#bg')); applyBackground(); applyMode(S.mode, false); netUI(); audioUI(); tickClock();
  stats = await noir.stats(); setInterval(tickClock, 1000);
  setInterval(async () => { stats = await noir.stats(); statsUI(); }, 2000);
  setInterval(idleCheck, 15000);
  go('home');
  if (S.settings.autoAudio && S.mode !== 'gaming') startAudio();
})();
})();
