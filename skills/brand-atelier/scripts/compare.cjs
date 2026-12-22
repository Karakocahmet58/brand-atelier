#!/usr/bin/env node
/*
 * Usage: node compare.cjs <your/capture.json> <references-dir>
 * Lists measurable overlaps between one capture and each reference capture.
 * It is a prompt for human judgement, not an originality score.
 */
'use strict';
const fs = require('fs');
const path = require('path');

const COLOR_DISTANCE = 0.05; // OKLab distance below which two colours read as the same
const MIN_CHROMA = 0.04;     // greys, black and white are shared by everyone, so skip them
const ORDER_MATCH = 0.75;
const COMMON_FONTS = /^(arial|helvetica|helvetica neue|times|times new roman|georgia|system-ui|sans-serif|serif|monospace|-apple-system)$/;

function toOklab(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459945 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}
const distance = (a, b) => Math.hypot(...toOklab(a).map((v, i) => v - toOklab(b)[i]));
const colors = (c) => [...new Set([...c.backgrounds, ...c.textColors].map((x) => x.value))]
  .filter((hex) => { const [, a, b] = toOklab(hex); return Math.hypot(a, b) > MIN_CHROMA; });
const fonts = (c) => new Set(c.fonts.map((f) => f.value.replace(/ \d+$/, '').toLowerCase()).filter((f) => !COMMON_FONTS.test(f)));
const headings = (c) => [...c.h1, ...c.h2].map((t) => t.toLowerCase().match(/[\p{L}\p{N}]+/gu) || []);

/* Longest run of 4+ consecutive words two headings share. */
function sharedPhrases(a, b) {
  const found = new Set();
  for (const x of headings(a)) for (const y of headings(b)) {
    let best = [];
    for (let i = 0; i < x.length; i++) for (let j = 0; j < y.length; j++) {
      let n = 0;
      while (i + n < x.length && j + n < y.length && x[i + n] === y[j + n]) n++;
      if (n > best.length) best = x.slice(i, i + n);
    }
    if (best.length >= 4) found.add(best.join(' '));
  }
  return [...found];
}

function orderSimilarity(a, b) {
  const [x, y] = [a, b].map((c) => c.sections.map((s) => s.kind));
  if (Math.min(x.length, y.length) < 4) return 0;
  const t = Array.from({ length: x.length + 1 }, () => new Array(y.length + 1).fill(0));
  for (let i = 1; i <= x.length; i++) for (let j = 1; j <= y.length; j++) {
    t[i][j] = x[i - 1] === y[j - 1] ? t[i - 1][j - 1] + 1 : Math.max(t[i - 1][j], t[i][j - 1]);
  }
  return t[x.length][y.length] / Math.max(x.length, y.length);
}

function overlaps(mine, ref) {
  const notes = [];
  for (const c of colors(mine)) {
    const near = colors(ref).filter((r) => distance(c, r) < COLOR_DISTANCE);
    if (near.length) notes.push(`near-identical colour: ${c} ~ ${near.join(', ')}`);
  }
  for (const f of fonts(mine)) if (fonts(ref).has(f)) notes.push(`same typeface: ${f}`);
  for (const p of sharedPhrases(mine, ref)) notes.push(`same heading phrase: "${p}"`);
  const order = orderSimilarity(mine, ref);
  if (order >= ORDER_MATCH) notes.push(`section order ${Math.round(order * 100)}% the same`);
  return notes;
}

function main() {
  const [mineFile, refDir] = process.argv.slice(2);
  if (!mineFile || !refDir) { console.error('Usage: node compare.cjs <your/capture.json> <references-dir>'); return 2; }
  const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
  const mine = read(mineFile);
  let compared = 0, flagged = 0;
  for (const name of fs.readdirSync(refDir).sort()) {
    const file = path.join(refDir, name, 'capture.json');
    if (!fs.existsSync(file) || path.resolve(file) === path.resolve(mineFile)) continue;
    const ref = read(file);
    if ((ref.warnings || []).some((w) => w.startsWith('INVALID'))) { console.log(`${name}: skipped, capture is invalid`); continue; }
    compared++;
    const notes = overlaps(mine, ref);
    if (notes.length) flagged++;
    console.log(notes.length ? `${name}:\n  - ${notes.join('\n  - ')}` : `${name}: no measurable overlap`);
  }
  if (!compared) { console.error(`No usable capture.json found under ${refDir}`); return 1; }
  console.log(`\n${flagged} of ${compared} references overlap somewhere. Compare composition by eye using the screenshots.`);
  return 0;
}

try { process.exitCode = main(); } catch (error) { console.error(error.message); process.exitCode = 1; }
