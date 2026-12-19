'use strict';
module.exports = {
  window: { width: 1500, height: 900, x: null, y: null },
  mode: 'normal',
  hud: 'focus',
  hudOn: false,
  hudPos: null,
  background: 'eclipse',
  customBackgrounds: [],
  pinnedApps: [],
  customApps: [],
  widgets: { clock: true, calendar: true, system: true, audio: true, notes: true, timer: true },
  notes: '',
  sleep: { auto: true, after: 30, dim: true, animation: true },
  settings: {
    openAtLogin: false,
    startMinimized: false,
    closeToTray: true,
    alwaysOnTop: false,
    globalShortcut: true,
    clock24: true,
    showSeconds: false,
    animations: true,
    bgDim: 0.25,
    autoAudio: false,
    searchScope: 'home'
  }
};
