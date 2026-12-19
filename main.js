'use strict';
const { app, BrowserWindow, Tray, Menu, ipcMain, shell, dialog, globalShortcut, nativeImage, session, desktopCapturer, powerMonitor } = require('electron');
const path = require('path');
const fs = require('fs');
const os = require('os');
const { pathToFileURL } = require('url');
const { execFile } = require('child_process');
const { Store } = require('./src/store');
const { searchFiles, recentFiles } = require('./src/search');
const { scanApps } = require('./src/apps');
const DEFAULTS = require('./src/defaults');

const isWin = process.platform === 'win32';
const ICON = path.join(__dirname, 'build', 'icon.png');
const MODES = { normal: 'Normal', focus: 'Foco', gaming: 'Jogos', creative: 'Criativo', sleep: 'Sono' };
const HUD_SIZES = { focus: [460, 210], orbit: [360, 360], console: [540, 280], command: [540, 320], glass: [440, 250], studio: [660, 220] };

let store, win = null, hudWin = null, tray = null, quitting = false;

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) { app.quit(); } else {
  app.on('second-instance', () => showWindow());
  app.whenReady().then(boot);
  app.on('before-quit', () => { quitting = true; if (store) store.flush(); });
  app.on('will-quit', () => globalShortcut.unregisterAll());
  app.on('window-all-closed', () => { if (!tray || quitting) app.quit(); });
}

function boot() {
  store = new Store(path.join(app.getPath('userData'), 'noir-preferences.json'), DEFAULTS);
  Menu.setApplicationMenu(null);
  setupAudioLoopback();
  registerIpc();
  createWindow();
  createTray();
  applySettings();
  startCpuSampler();
  if (store.get('hudOn')) openHud();
}

/* ---------- Janela principal ---------- */
function createWindow() {
  const b = store.get('window');
  const opts = { width: b.width, height: b.height, minWidth: 1000, minHeight: 660, frame: false, backgroundColor: '#050505', show: false, title: 'NOIR', icon: ICON,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true } };
  if (Number.isFinite(b.x) && Number.isFinite(b.y)) { opts.x = b.x; opts.y = b.y; }
  win = new BrowserWindow(opts);
  win.loadFile(path.join(__dirname, 'renderer', 'index.html'));
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.webContents.on('will-navigate', e => e.preventDefault());
  win.once('ready-to-show', () => {
    const hidden = process.argv.includes('--hidden') && store.get('settings.startMinimized');
    if (!hidden) win.show();
  });
  let t;
  const saveBounds = () => {
    clearTimeout(t);
    t = setTimeout(() => {
      if (!win || win.isDestroyed() || win.isMaximized() || win.isFullScreen() || win.isMinimized()) return;
      const r = win.getBounds();
      store.set('window', { width: r.width, height: r.height, x: r.x, y: r.y });
    }, 400);
  };
  win.on('resize', saveBounds);
  win.on('move', saveBounds);
  win.on('maximize', () => send('win:state', { maximized: true }));
  win.on('unmaximize', () => send('win:state', { maximized: false }));
  win.on('close', e => {
    if (!quitting && tray && store.get('settings.closeToTray')) { e.preventDefault(); win.hide(); }
  });
  win.on('closed', () => { win = null; });
}

function send(ch, ...args) { if (win && !win.isDestroyed()) win.webContents.send(ch, ...args); }

function showWindow() {
  if (!win) return createWindow();
  if (win.isMinimized()) win.restore();
  win.show(); win.focus();
}
function toggleWindow() { if (win && win.isVisible() && win.isFocused()) win.hide(); else showWindow(); }

/* ---------- Bandeja do sistema ---------- */
function createTray() {
  let img = nativeImage.createFromPath(ICON);
  if (!img.isEmpty()) img = img.resize({ width: 32, height: 32 });
  tray = new Tray(img);
  tray.setToolTip('NOIR');
  tray.on('click', toggleWindow);
  rebuildTray();
}

function rebuildTray() {
  if (!tray) return;
  const mode = store.get('mode');
  const hudOn = store.get('hudOn');
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: 'Abrir NOIR', click: showWindow },
    { type: 'separator' },
    { label: 'Modo', submenu: Object.entries(MODES).map(([id, label]) => ({ label, type: 'radio', checked: mode === id, click: () => setMode(id) })) },
    { label: hudOn ? 'Fechar HUD' : 'Abrir HUD', click: () => (hudOn ? closeHud() : openHud()) },
    { label: 'Entrar em modo Sono', click: () => { showWindow(); send('sleep:enter'); } },
    { type: 'separator' },
    { label: 'Definições', click: () => { showWindow(); send('nav', 'settings'); } },
    { label: 'Sair do NOIR', click: () => { quitting = true; app.quit(); } }
  ]));
}

function setMode(id) {
  if (!MODES[id]) return;
  store.set('mode', id);
  applySettings();
  rebuildTray();
  send('mode', id);
}

/* ---------- Definições aplicadas ao Windows ---------- */
function applySettings() {
  const s = store.get('settings');
  try { app.setLoginItemSettings({ openAtLogin: !!s.openAtLogin, args: ['--hidden'] }); } catch (e) { console.error('Arranque com o Windows:', e.message); }
  if (win) win.setAlwaysOnTop(!!s.alwaysOnTop);
  globalShortcut.unregisterAll();
  if (s.globalShortcut) {
    const ok = globalShortcut.register('CommandOrControl+Alt+N', toggleWindow);
    if (!ok) console.error('Não foi possível registar o atalho Ctrl+Alt+N (já está em uso).');
  }
  try {
    const m = store.get('mode');
    os.setPriority(0, (m === 'gaming' || m === 'sleep') ? os.constants.priority.PRIORITY_BELOW_NORMAL : os.constants.priority.PRIORITY_NORMAL);
  } catch (_) { /* sem permissões */ }
}

/* ---------- Áudio do sistema (WASAPI loopback) ---------- */
function setupAudioLoopback() {
  session.defaultSession.setDisplayMediaRequestHandler((request, callback) => {
    desktopCapturer.getSources({ types: ['screen'] }).then(sources => {
      if (!sources.length) return callback({});
      callback({ video: sources[0], audio: 'loopback' });
    }).catch(() => callback({}));
  });
  session.defaultSession.setPermissionRequestHandler((wc, permission, cb) => cb(['media', 'display-capture'].includes(permission)));
}

/* ---------- HUD ---------- */
function openHud() {
  const style = store.get('hud');
  const [w, h] = HUD_SIZES[style] || [460, 210];
  if (hudWin) { hudWin.setResizable(true); hudWin.setSize(w, h); hudWin.setResizable(false); hudWin.webContents.send('hud:style', style); return; }
  const pos = store.get('hudPos');
  const opts = { width: w, height: h, transparent: true, frame: false, alwaysOnTop: true, skipTaskbar: true, hasShadow: false, resizable: false, title: 'NOIR HUD', icon: ICON,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true } };
  if (pos && Number.isFinite(pos.x) && Number.isFinite(pos.y)) { opts.x = pos.x; opts.y = pos.y; }
  hudWin = new BrowserWindow(opts);
  hudWin.setAlwaysOnTop(true, 'floating');
  hudWin.loadFile(path.join(__dirname, 'renderer', 'hud.html'), { query: { style } });
  hudWin.on('moved', () => { const r = hudWin.getBounds(); store.set('hudPos', { x: r.x, y: r.y }); });
  hudWin.on('closed', () => { hudWin = null; store.set('hudOn', false); rebuildTray(); send('hud:state', false); });
  store.set('hudOn', true);
  rebuildTray();
  send('hud:state', true);
}
function closeHud() { if (hudWin) hudWin.close(); else { store.set('hudOn', false); rebuildTray(); send('hud:state', false); } }

/* ---------- Estatísticas ---------- */
let lastCpu = os.cpus(), cpuNow = 0, sampler = null;
function startCpuSampler() {
  sampler = setInterval(() => {
    const now = os.cpus(); let idle = 0, total = 0;
    now.forEach((c, i) => { const p = lastCpu[i] || c; for (const k in c.times) total += c.times[k] - p.times[k]; idle += c.times.idle - p.times.idle; });
    lastCpu = now; cpuNow = total ? Math.max(0, Math.min(100, Math.round(100 * (1 - idle / total)))) : 0;
  }, 1500);
}

/* ---------- IPC ---------- */
const iconCache = new Map();
function scopeRoots(scope) {
  const home = os.homedir();
  const g = n => { try { return app.getPath(n); } catch (_) { return null; } };
  const map = { home: [home], documents: [g('documents')], desktop: [g('desktop')], downloads: [g('downloads')], pictures: [g('pictures')], videos: [g('videos')], music: [g('music')] };
  return (map[scope] || map.home).filter(p => p && fs.existsSync(p));
}

function registerIpc() {
  ipcMain.handle('store:get', () => store.get());
  ipcMain.handle('store:set', (e, key, value) => {
    store.set(key, value);
    if (key === 'mode') { applySettings(); rebuildTray(); }
    else if (key.startsWith('settings.')) applySettings();
    else if (key === 'hud' && hudWin) openHud();
    return true;
  });
  ipcMain.handle('store:reset', () => { const d = store.reset(); applySettings(); rebuildTray(); return d; });

  ipcMain.on('win:minimize', e => BrowserWindow.fromWebContents(e.sender)?.minimize());
  ipcMain.on('win:maximize', e => { const w = BrowserWindow.fromWebContents(e.sender); if (w) (w.isMaximized() ? w.unmaximize() : w.maximize()); });
  ipcMain.on('win:close', e => BrowserWindow.fromWebContents(e.sender)?.close());
  ipcMain.on('win:hide', () => win && win.hide());
  ipcMain.on('win:fullscreen', (e, on) => win && win.setFullScreen(!!on));
  ipcMain.on('win:quit', () => { quitting = true; app.quit(); });

  ipcMain.handle('sys:stats', () => ({ cpu: cpuNow, memTotal: os.totalmem(), memFree: os.freemem(), uptime: os.uptime(), host: os.hostname(), user: os.userInfo().username, platform: process.platform }));
  ipcMain.handle('sys:idle', () => powerMonitor.getSystemIdleTime());
  ipcMain.handle('sys:info', () => ({ version: app.getVersion(), electron: process.versions.electron, chrome: process.versions.chrome, node: process.versions.node, platform: `${os.type()} ${os.release()}`, arch: os.arch(), data: app.getPath('userData'), isWin }));

  ipcMain.handle('files:search', async (e, query, scope) => {
    const roots = scopeRoots(scope);
    const r = await searchFiles(query, roots);
    return r;
  });
  ipcMain.handle('files:recent', async () => recentFiles(['documents', 'desktop', 'downloads'].flatMap(scopeRoots)));
  ipcMain.handle('files:open', async (e, p) => shell.openPath(p));
  ipcMain.handle('files:reveal', (e, p) => { shell.showItemInFolder(p); return true; });

  ipcMain.handle('apps:list', () => scanApps());
  ipcMain.handle('apps:icon', async (e, p) => {
    if (iconCache.has(p)) return iconCache.get(p);
    try { const img = await app.getFileIcon(p, { size: 'large' }); const url = img.toDataURL(); iconCache.set(p, url); return url; } catch (_) { return null; }
  });
  ipcMain.handle('apps:launch', async (e, p) => shell.openPath(p));
  ipcMain.handle('apps:add', async () => {
    const r = await dialog.showOpenDialog(win, { properties: ['openFile'], filters: [{ name: 'Aplicações e atalhos', extensions: ['exe', 'lnk', 'bat', 'cmd'] }] });
    if (r.canceled || !r.filePaths[0]) return null;
    const p = r.filePaths[0];
    return { name: path.basename(p).replace(/\.[^.]+$/, ''), path: p };
  });

  ipcMain.handle('bg:pick', async () => {
    const r = await dialog.showOpenDialog(win, { properties: ['openFile'], filters: [{ name: 'Imagens', extensions: ['png', 'jpg', 'jpeg', 'webp', 'bmp', 'gif'] }] });
    if (r.canceled || !r.filePaths[0]) return null;
    const dir = path.join(app.getPath('userData'), 'backgrounds');
    fs.mkdirSync(dir, { recursive: true });
    const dest = path.join(dir, `${Date.now()}-${path.basename(r.filePaths[0]).replace(/[^\w.\-]/g, '_')}`);
    fs.copyFileSync(r.filePaths[0], dest);
    return { id: 'custom-' + Date.now(), name: path.basename(r.filePaths[0]), url: pathToFileURL(dest).href, file: dest };
  });
  ipcMain.handle('bg:remove', (e, file) => { try { if (file && file.startsWith(path.join(app.getPath('userData'), 'backgrounds'))) fs.unlinkSync(file); } catch (_) { /* já removido */ } return true; });

  ipcMain.handle('power', (e, action) => {
    if (!isWin) return { ok: false, error: 'Esta ação só está disponível no Windows.' };
    const cmds = { shutdown: ['shutdown', ['/s', '/t', '15']], restart: ['shutdown', ['/r', '/t', '15']], lock: ['rundll32.exe', ['user32.dll,LockWorkStation']], cancel: ['shutdown', ['/a']] };
    const c = cmds[action];
    if (!c) return { ok: false, error: 'Ação desconhecida.' };
    return new Promise(res => execFile(c[0], c[1], err => res(err ? { ok: false, error: err.message } : { ok: true })));
  });

  ipcMain.handle('hud:open', () => { openHud(); return true; });
  ipcMain.handle('hud:close', () => { closeHud(); return true; });
  ipcMain.handle('app:openData', () => shell.openPath(app.getPath('userData')));
  ipcMain.handle('app:export', async () => {
    const r = await dialog.showSaveDialog(win, { defaultPath: 'noir-preferencias.json', filters: [{ name: 'JSON', extensions: ['json'] }] });
    if (r.canceled || !r.filePath) return false;
    fs.writeFileSync(r.filePath, JSON.stringify(store.get(), null, 2)); return true;
  });
}

module.exports = { MODES };
