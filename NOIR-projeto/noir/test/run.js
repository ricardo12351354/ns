'use strict';
const assert = require('assert');
const fs = require('fs'); const os = require('os'); const path = require('path');
const { Store } = require('../src/store'); const { searchFiles, recentFiles } = require('../src/search'); const DEF = require('../src/defaults');
(async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'noir-'));
  // persistência
  const f = path.join(tmp, 'p.json'); let s = new Store(f, DEF);
  s.set('settings.clock24', false); s.set('mode', 'focus'); s.set('widgets', { clock: false, calendar: true, system: true, audio: true, notes: true, timer: true }); s.flush();
  s = new Store(f, DEF);
  assert.strictEqual(s.get('settings.clock24'), false); assert.strictEqual(s.get('mode'), 'focus'); assert.strictEqual(s.get('widgets.clock'), false); assert.strictEqual(s.get('settings.animations'), true);
  fs.writeFileSync(f, '{corrompido'); assert.strictEqual(new Store(f, DEF).get('mode'), 'normal');
  s.reset(); assert.strictEqual(s.get('mode'), 'normal');
  console.log('ok persistência');
  // pesquisa
  const root = path.join(tmp, 'docs'); fs.mkdirSync(path.join(root, 'a', 'b'), { recursive: true }); fs.mkdirSync(path.join(root, 'node_modules'));
  for (const n of ['relatorio final.docx', 'Relatorio-2026.pdf', 'foto.png', 'a/b/final relatorio.txt', 'node_modules/relatorio.js', '.escondido-relatorio']) fs.writeFileSync(path.join(root, n), 'x');
  let r = await searchFiles('relatorio', [root]); assert.strictEqual(r.results.length, 3, JSON.stringify(r.results.map(x => x.name)));
  assert.ok(/^relatorio/i.test(r.results[0].name)); r = await searchFiles('final relatorio', [root]); assert.strictEqual(r.results.length, 2);
  r = await searchFiles('inexistente', [root]); assert.strictEqual(r.results.length, 0); assert.strictEqual((await searchFiles('', [root])).results.length, 0);
  const rec = await recentFiles([root]); assert.ok(rec.length >= 4 && rec[0].mtime >= rec[1].mtime);
  console.log('ok pesquisa de ficheiros');
  fs.rmSync(tmp, { recursive: true, force: true });
})().catch(e => { console.error('FALHOU:', e); process.exit(1); });
