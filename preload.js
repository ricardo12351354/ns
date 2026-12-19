'use strict';
const { contextBridge, ipcRenderer } = require('electron');
const inv = (ch, ...a) => ipcRenderer.invoke(ch, ...a);
const CHANNELS = ['nav', 'mode', 'sleep:enter', 'hud:state', 'hud:style', 'win:state'];

contextBridge.exposeInMainWorld('noir', {
  store: { get: () => inv('store:get'), set: (k, v) => inv('store:set', k, v), reset: () => inv('store:reset') },
  win: {
    minimize: () => ipcRenderer.send('win:minimize'), maximize: () => ipcRenderer.send('win:maximize'),
    close: () => ipcRenderer.send('win:close'), hide: () => ipcRenderer.send('win:hide'),
    fullscreen: on => ipcRenderer.send('win:fullscreen', on), quit: () => ipcRenderer.send('win:quit')
  },
  stats: () => inv('sys:stats'), idle: () => inv('sys:idle'), info: () => inv('sys:info'),
  files: { search: (q, scope) => inv('files:search', q, scope), recent: () => inv('files:recent'), open: p => inv('files:open', p), reveal: p => inv('files:reveal', p) },
  apps: { list: () => inv('apps:list'), icon: p => inv('apps:icon', p), launch: p => inv('apps:launch', p), add: () => inv('apps:add') },
  bg: { pick: () => inv('bg:pick'), remove: f => inv('bg:remove', f) },
  power: a => inv('power', a),
  hud: { open: () => inv('hud:open'), close: () => inv('hud:close') },
  openData: () => inv('app:openData'), exportPrefs: () => inv('app:export'),
  on: (ch, cb) => { if (CHANNELS.includes(ch)) ipcRenderer.on(ch, (_e, ...a) => cb(...a)); }
});
