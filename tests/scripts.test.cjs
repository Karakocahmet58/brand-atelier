'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const scripts = path.join(__dirname, '../skills/brand-atelier/scripts');
const run = (name, ...args) => spawnSync(process.execPath, [path.join(scripts, name), ...args], { encoding: 'utf8' });
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'brand-atelier-'));
test.after(() => fs.rmSync(tmp, { recursive: true, force: true }));

function pageAt(name, html) {
  const file = path.join(tmp, name + '.html');
  fs.writeFileSync(file, html);
  return pathToFileURL(file).href;
}
const captures = (dir) => fs.readdirSync(dir).map((d) => ({ dir: path.join(dir, d), data: JSON.parse(fs.readFileSync(path.join(dir, d, 'capture.json'), 'utf8')) }));

const sections = `<main><section style="height:400px"><h1>TITLE</h1></section>
<section style="height:300px"><h2>Pressed the same day it is picked</h2><p>Text</p></section>
<section style="height:300px;display:grid;grid-template-columns:repeat(3,1fr)"><div style="height:200px">a</div><div style="height:200px">b</div><div style="height:200px">c</div></section>
<section style="height:200px"><form><input></form></section></main>`;
const html = (title, bg, font) => `<!doctype html><html lang="tr"><title>${title}</title><body style="margin:0;background:${bg};font-family:'${font}'">${sections.replace('TITLE', title)}</body></html>`;

test('capture measures colour, type and sections', () => {
  const out = path.join(tmp, 'mine');
  const r = run('capture.cjs', out, pageAt('mine', html('Merhaba', 'oklch(0.6 0.2 30)', 'Foo Sans')));
  assert.equal(r.status, 0, r.stdout + r.stderr);
  const [{ dir, data }] = captures(out);
  assert.equal(data.lang, 'tr');
  assert.match(data.backgrounds[0].value, /^#[0-9a-f]{6}$/);
  assert.match(data.fonts[0].value, /^Foo Sans/);
  assert.deepEqual(data.sections.map((s) => s.kind), ['text', 'text', 'grid', 'form']);
  for (const f of ['desktop.png', 'full.png', 'mobile.png']) assert.ok(fs.statSync(path.join(dir, f)).size > 0);
});

test('capture marks a page without its stylesheet as INVALID', () => {
  const out = path.join(tmp, 'unstyled');
  run('capture.cjs', out, pageAt('unstyled', '<!doctype html><link rel="stylesheet" href="http://127.0.0.1:9/x.css"><h1>Plain</h1>'));
  assert.match(captures(out)[0].data.warnings.join(), /^INVALID/);
});

test('capture reports a heading word split across lines', () => {
  const out = path.join(tmp, 'split');
  run('capture.cjs', out, pageAt('split', '<!doctype html><h1 style="width:300px;font-size:80px;overflow-wrap:anywhere">Fikri dönüştürüyoruz.</h1>'));
  assert.deepEqual(captures(out)[0].data.brokenHeadingWords, ['dönüştürüyoruz']);
});

test('compare reports overlaps and stays quiet for a different page', () => {
  const refs = path.join(tmp, 'refs');
  run('capture.cjs', refs, pageAt('twin', html('Other', 'oklch(0.6 0.2 30)', 'Foo Sans')), pageAt('different', '<!doctype html><body style="background:#fff;font-family:Bar"><h1>Nothing alike</h1>'));
  const mine = path.join(captures(path.join(tmp, 'mine'))[0].dir, 'capture.json');
  const r = run('compare.cjs', mine, refs);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /near-identical colour/);
  assert.match(r.stdout, /same typeface: foo sans/);
  assert.match(r.stdout, /same heading phrase: "pressed the same day it is picked"/);
  assert.match(r.stdout, /section order 100% the same/);
  assert.match(r.stdout, /different\.html: no measurable overlap/);
});

test('bad input fails with a clear message', () => {
  assert.equal(run('capture.cjs').status, 2);
  assert.match(run('capture.cjs', tmp, 'example.com').stderr, /Not a full/);
  fs.mkdirSync(path.join(tmp, 'empty'));
  const mine = path.join(captures(path.join(tmp, 'mine'))[0].dir, 'capture.json');
  assert.equal(run('compare.cjs', mine, path.join(tmp, 'empty')).status, 1);
});
