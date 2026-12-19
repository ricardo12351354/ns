'use strict';
const { app, BrowserWindow, ipcMain } = require('electron');
const fs = require('fs');
app.setPath('userData', '/tmp/noir-e2e-' + Date.now());
const errors = [], log = [];
app.on('browser-window-created', (e, w) => {
  w.webContents.on('console-message', (ev, level, msg, line, src) => { if (level >= 2) errors.push(`[${w.getTitle()}] ${msg} (${String(src).split('/').pop()}:${line})`); });
  w.webContents.on('render-process-gone', (ev, d) => errors.push('render gone ' + d.reason));
});
require('../main.js');
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function run() {
  await sleep(2500);
  const w = BrowserWindow.getAllWindows().find(x => x.getTitle() === 'NOIR');
  if (!w) { console.log('SEM JANELA'); return finish(1); }
  const js = c => w.webContents.executeJavaScript(c);
  w.show(); w.setSize(1500, 900); await sleep(500);
  const snap = async n => { const img = await w.webContents.capturePage(); fs.writeFileSync(`/tmp/shot-${n}.png`, img.toPNG()); };
  const sections = ['home', 'hud', 'backgrounds', 'apps', 'files', 'widgets', 'modes', 'audio', 'sleep', 'settings', 'about'];
  for (const s of sections) {
    await js(`document.querySelector('#side [data-go="${s}"]').click()`); await sleep(700);
    const info = await js(`({len: document.querySelector('#view').innerText.length, on: document.querySelector('#side .nav.on')?.dataset.go, title: document.querySelector('.pg')?.textContent || document.querySelector('.hero h1')?.textContent})`);
    log.push(`${s}: conteúdo=${info.len} activo=${info.on} título=${info.title}`);
    if (['home', 'files', 'widgets', 'settings', 'backgrounds', 'hud'].includes(s)) await snap(s);
  }
  // interações
  await js(`document.querySelector('#side [data-go="home"]').click()`); await sleep(300);
  await js(`document.querySelector('#modes [data-mode="gaming"]').click()`); await sleep(400);
  log.push('modo gaming → body.classe=' + await js('document.body.className'));
  await js(`document.querySelector('#modes [data-mode="focus"]').click()`); await sleep(400);
  log.push('modo focus → body.classe=' + await js('document.body.className') + ' cartõesVisíveis=' + await js(`getComputedStyle(document.querySelector('.trio')).display`));
  await js(`document.querySelector('#modes [data-mode="normal"]').click()`); await sleep(300);
  await js(`document.querySelector('[data-bg="nebula"]').click()`); await sleep(600); await snap('bg-nebula');
  await js(`document.querySelector('[data-bg="mountains"]').click()`); await sleep(600);
  await js(`document.querySelector('#side [data-go="settings"]').click()`); await sleep(300);
  await js(`document.querySelector('[data-sw="settings.alwaysOnTop"]').click()`); await sleep(500);
  log.push('alwaysOnTop → ' + w.isAlwaysOnTop());
  await js(`document.querySelector('[data-sw="settings.clock24"]').click()`); await sleep(300);
  await js(`document.querySelector('#side [data-go="hud"]').click()`); await sleep(300);
  for (const h of ['orbit', 'console', 'command', 'glass', 'studio', 'focus']) {
    await js(`document.querySelector('.hudbig [data-hud="${h}"]').click()`); await sleep(250);
    await js(`document.querySelector('#hud-btn').textContent.startsWith('Abrir') && document.querySelector('#hud-btn').click()`); await sleep(1500);
    const hud = BrowserWindow.getAllWindows().find(x => x.getTitle() === 'NOIR HUD');
    if (hud) { log.push(`HUD ${h}: ok ${hud.getSize().join('x')} texto="${(await hud.webContents.executeJavaScript('document.getElementById("h").innerText')).replace(/\n/g, ' | ').slice(0, 80)}"`); if (h !== 'focus') { const i = await hud.webContents.capturePage(); fs.writeFileSync(`/tmp/shot-hud-${h}.png`, i.toPNG()); } } else log.push('HUD ' + h + ': SEM JANELA');
  }
  await js(`document.querySelector('#hud-btn').click()`); await sleep(500);
  log.push('HUD fechado → janelas=' + BrowserWindow.getAllWindows().length);
  // pesquisa real
  const r = await js(`noir.files.search('package', 'home')`); log.push('pesquisa "package" em home: ' + r.results.length + ' resultados, 1º=' + (r.results[0] && r.results[0].name));
  await js(`document.querySelector('#gsearch-in').value='package'; document.querySelector('#gsearch-in').dispatchEvent(new KeyboardEvent('keydown',{key:'Enter'}))`); await sleep(2500);
  log.push('pesquisa global → secção=' + await js(`document.querySelector('#side .nav.on').dataset.go`) + ' itens=' + await js(`document.querySelectorAll('#f-out .item').length`));
  await snap('files-search');
  // sono
  await js(`document.querySelector('#side [data-go="sleep"]').click()`); await sleep(200);
  await js(`document.querySelector('[data-act="sleep"]').click()`); await sleep(1200);
  log.push('sono visível=' + await js(`!document.getElementById('sleep').hidden`)); await snap('sleep');
  await js(`document.dispatchEvent(new MouseEvent('mousemove'))`); await js(`window.dispatchEvent(new MouseEvent('mousemove'))`); await sleep(300);
  log.push('sono após mover rato=' + await js(`!document.getElementById('sleep').hidden`));
  // áudio (esperado falhar em Linux, sem crash)
  await js(`document.getElementById('aud-btn').click()`); await sleep(1500);
  log.push('áudio toast="' + await js(`document.getElementById('toast').textContent`) + '"');
  // persistência
  const st = await js(`noir.store.get()`); log.push(`persistido: mode=${st.mode} bg=${st.background} hud=${st.hud} clock24=${st.settings.clock24} alwaysOnTop=${st.settings.alwaysOnTop}`);
  finish(0);
}
function finish(c) { console.log('\n=== LOG ===\n' + log.join('\n')); console.log('\n=== ERROS DE CONSOLA (' + errors.length + ') ===\n' + errors.join('\n')); setTimeout(() => process.exit(c), 300); }
app.whenReady().then(() => run().catch(e => { console.log('EXC', e); finish(1); }));
