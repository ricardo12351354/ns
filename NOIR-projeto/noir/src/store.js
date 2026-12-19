'use strict';
const fs = require('fs');
const path = require('path');

function clone(o) { return JSON.parse(JSON.stringify(o)); }
function isObj(v) { return v && typeof v === 'object' && !Array.isArray(v); }
function merge(base, extra) {
  const out = clone(base);
  if (!isObj(extra)) return out;
  for (const k of Object.keys(extra)) {
    if (isObj(base[k]) && isObj(extra[k])) out[k] = merge(base[k], extra[k]);
    else out[k] = extra[k];
  }
  return out;
}

class Store {
  constructor(file, defaults) {
    this.file = file;
    this.defaults = defaults;
    this.timer = null;
    let saved = {};
    try { saved = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (_) { /* primeiro arranque ou ficheiro inválido */ }
    this.data = merge(defaults, saved);
  }
  get(key) {
    if (!key) return this.data;
    return key.split('.').reduce((o, k) => (o == null ? undefined : o[k]), this.data);
  }
  set(key, value) {
    const parts = key.split('.');
    let o = this.data;
    for (let i = 0; i < parts.length - 1; i++) {
      if (!isObj(o[parts[i]])) o[parts[i]] = {};
      o = o[parts[i]];
    }
    o[parts[parts.length - 1]] = value;
    this.save();
    return this.data;
  }
  reset() { this.data = clone(this.defaults); this.flush(); return this.data; }
  save() {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.flush(), 250);
  }
  flush() {
    clearTimeout(this.timer);
    try {
      fs.mkdirSync(path.dirname(this.file), { recursive: true });
      const tmp = this.file + '.tmp';
      fs.writeFileSync(tmp, JSON.stringify(this.data, null, 2));
      fs.renameSync(tmp, this.file);
    } catch (e) { console.error('Falha ao guardar preferências:', e.message); }
  }
}
module.exports = { Store, merge };
