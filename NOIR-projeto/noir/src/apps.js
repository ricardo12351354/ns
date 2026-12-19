'use strict';
const fs = require('fs');
const path = require('path');
const os = require('os');

function startMenuDirs() {
  const dirs = [];
  if (process.env.ProgramData) dirs.push(path.join(process.env.ProgramData, 'Microsoft', 'Windows', 'Start Menu', 'Programs'));
  if (process.env.APPDATA) dirs.push(path.join(process.env.APPDATA, 'Microsoft', 'Windows', 'Start Menu', 'Programs'));
  return dirs;
}

function collect(dir, out, depth = 0) {
  let entries;
  try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch (_) { return; }
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) { if (depth < 3) collect(full, out, depth + 1); }
    else if (/\.(lnk|url)$/i.test(e.name) && !/uninstall|desinstalar|readme|help|ajuda/i.test(e.name)) {
      out.set(e.name.replace(/\.(lnk|url)$/i, '').toLowerCase(), { name: e.name.replace(/\.(lnk|url)$/i, ''), path: full });
    }
  }
}

function scanApps() {
  if (process.platform !== 'win32') return [];
  const map = new Map();
  for (const d of startMenuDirs()) collect(d, map);
  return [...map.values()].sort((a, b) => a.name.localeCompare(b.name, 'pt'));
}

module.exports = { scanApps, collect };
