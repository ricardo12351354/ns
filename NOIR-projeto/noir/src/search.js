'use strict';
const fs = require('fs');
const path = require('path');

const SKIP = new Set(['node_modules', '.git', 'appdata', '$recycle.bin', 'system volume information', '.cache', '.npm', '.vscode', '__pycache__']);

async function walk(root, visit, opts) {
  const stack = [[root, 0]];
  while (stack.length) {
    if (opts.stop()) return;
    const [dir, depth] = stack.pop();
    let handle;
    try { handle = await fs.promises.opendir(dir); } catch (_) { continue; }
    try {
      for await (const ent of handle) {
        if (opts.stop()) return;
        const name = ent.name;
        if (name.startsWith('.') || name.startsWith('$')) continue;
        const full = path.join(dir, name);
        opts.visited++;
        if (ent.isDirectory()) {
          if (!SKIP.has(name.toLowerCase()) && depth < opts.maxDepth) stack.push([full, depth + 1]);
          visit(full, name, true);
        } else if (ent.isFile()) {
          visit(full, name, false);
        }
      }
    } catch (_) { /* pasta inacessível */ }
  }
}

async function statSafe(p) { try { return await fs.promises.stat(p); } catch (_) { return null; } }

async function searchFiles(query, roots, o = {}) {
  const tokens = String(query || '').toLowerCase().split(/\s+/).filter(Boolean);
  if (!tokens.length) return { results: [], truncated: false, visited: 0 };
  const limit = o.limit || 150;
  const started = Date.now();
  const opts = { maxDepth: o.maxDepth || 7, visited: 0, stop: () => hits.length >= limit * 3 || opts.visited > (o.maxVisited || 80000) || Date.now() - started > (o.timeout || 8000) };
  const hits = [];
  for (const root of roots) {
    await walk(root, (full, name, isDir) => {
      const lower = name.toLowerCase();
      if (tokens.every(t => lower.includes(t))) hits.push({ path: full, name, isDir, rank: lower.startsWith(tokens[0]) ? 0 : 1 });
    }, opts);
    if (opts.stop()) break;
  }
  hits.sort((a, b) => a.rank - b.rank || a.name.length - b.name.length);
  const top = hits.slice(0, limit);
  const results = [];
  for (const h of top) {
    const st = await statSafe(h.path);
    results.push({ path: h.path, name: h.name, dir: path.dirname(h.path), isDir: h.isDir, size: st ? st.size : 0, mtime: st ? st.mtimeMs : 0 });
  }
  return { results, truncated: hits.length > limit || opts.stop(), visited: opts.visited };
}

async function recentFiles(roots, o = {}) {
  const found = [];
  const opts = { maxDepth: 3, visited: 0, stop: () => opts.visited > 20000 };
  for (const root of roots) {
    await walk(root, (full, name, isDir) => { if (!isDir) found.push({ full, name }); }, opts);
  }
  const withStat = [];
  for (const f of found.slice(0, 4000)) {
    const st = await statSafe(f.full);
    if (st) withStat.push({ path: f.full, name: f.name, dir: path.dirname(f.full), isDir: false, size: st.size, mtime: st.mtimeMs });
  }
  withStat.sort((a, b) => b.mtime - a.mtime);
  return withStat.slice(0, o.limit || 12);
}

module.exports = { searchFiles, recentFiles };
