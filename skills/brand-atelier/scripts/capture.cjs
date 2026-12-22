#!/usr/bin/env node
/*
 * Usage: node capture.cjs <output-dir> <url> [url...]
 * Writes capture.json, desktop.png, full.png and mobile.png per page.
 * Opens only the given pages (and whatever those pages load). Sends nothing elsewhere.
 */
'use strict';
const fs = require('fs');
const path = require('path');

const USAGE = 'Usage: node capture.cjs <output-dir> <url> [url...]';
const PARALLEL_SITES = 4;
const MAX_FULL_HEIGHT = 8000;

/* Runs inside the page. */
function measure() {
  const isVisible = (el) => {
    const r = el.getBoundingClientRect();
    const s = getComputedStyle(el);
    return r.width > 1 && r.height > 1 && s.visibility !== 'hidden' && s.display !== 'none' && Number(s.opacity) > 0.05;
  };
  // Painting one pixel converts any CSS colour (oklch, lab, named) to sRGB.
  const ctx = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
  const seen = new Map();
  const toHex = (css) => {
    if (!seen.has(css)) {
      ctx.clearRect(0, 0, 1, 1);
      ctx.fillStyle = css;
      ctx.fillRect(0, 0, 1, 1);
      const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
      seen.set(css, a < 128 ? null : '#' + [r, g, b].map((n) => n.toString(16).padStart(2, '0')).join(''));
    }
    return seen.get(css);
  };
  const add = (tally, key, amount) => { if (key) tally[key] = (tally[key] || 0) + amount; };
  const rank = (tally, limit) => {
    const total = Object.values(tally).reduce((a, b) => a + b, 0) || 1;
    return Object.entries(tally).sort((a, b) => b[1] - a[1]).slice(0, limit)
      .map(([value, n]) => ({ value, share: Number((n / total).toFixed(3)) }));
  };
  const clean = (text) => (text || '').replace(/\s+/g, ' ').trim();

  const backgrounds = {}, textColors = {}, fonts = {}, fontSizes = {}, radii = {};
  for (const el of document.querySelectorAll('body, body *')) {
    if (!isVisible(el)) continue;
    const s = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    add(backgrounds, toHex(s.backgroundColor), r.width * r.height);
    if (/^(BUTTON|A|IMG|INPUT|ARTICLE|LI)$/.test(el.tagName)) add(radii, s.borderRadius, 1);
    const chars = [...el.childNodes].filter((n) => n.nodeType === 3).reduce((sum, n) => sum + clean(n.data).length, 0);
    if (!chars) continue;
    add(textColors, toHex(s.color), chars);
    add(fonts, s.fontFamily.split(',')[0].replace(/["']/g, '').trim() + ' ' + s.fontWeight, chars);
    add(fontSizes, s.fontSize, chars);
  }

  const blocks = (el) => [...el.children].filter((c) => isVisible(c) && c.getBoundingClientRect().height > 60);
  let root = document.querySelector('main') || document.body;
  while (blocks(root).length === 1) root = blocks(root)[0];
  const sections = blocks(root).slice(0, 30).map((el) => {
    const box = el.getBoundingClientRect();
    const media = [...el.querySelectorAll('img, video, canvas')].filter(isVisible);
    const largest = Math.max(0, ...media.map((m) => { const r = m.getBoundingClientRect(); return r.width * r.height; }));
    let columns = 1;
    for (const node of [el, ...el.querySelectorAll('*')]) {
      const kids = blocks(node);
      if (kids.length < 2) continue;
      const top = kids[0].getBoundingClientRect().top;
      columns = Math.max(columns, kids.filter((k) => Math.abs(k.getBoundingClientRect().top - top) < 4).length);
    }
    let kind = 'text';
    if (el.querySelector('form')) kind = 'form';
    else if (largest / (box.width * box.height) > 0.6) kind = 'full-media';
    else if (columns >= 3) kind = 'grid';
    else if (media.length) kind = 'media-text';
    const heading = el.matches('h1, h2, h3') ? el : el.querySelector('h1, h2, h3');
    return { kind, columns, height: Math.round(box.height), heading: clean(heading && heading.innerText).slice(0, 140) };
  });

  // A long word cut across two lines without a hyphen: common in Turkish, German and Finnish headlines.
  const brokenWords = new Set();
  for (const heading of [...document.querySelectorAll('h1, h2')].filter(isVisible)) {
    const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      for (const match of node.data.matchAll(/[\p{L}\p{N}]+/gu)) {
        const range = document.createRange();
        range.setStart(node, match.index);
        range.setEnd(node, match.index + match[0].length);
        const tops = [...range.getClientRects()].map((r) => Math.round(r.top));
        if (Math.max(...tops) - Math.min(...tops) > 8) brokenWords.add(match[0]);
      }
    }
  }

  const texts = (selector, limit) =>
    [...new Set([...document.querySelectorAll(selector)].filter(isVisible).map((el) => clean(el.innerText)).filter(Boolean))].slice(0, limit);
  return {
    title: document.title,
    lang: document.documentElement.lang,
    textLength: document.body.innerText.length,
    pageHeight: document.documentElement.scrollHeight,
    scrollsSideways: document.documentElement.scrollWidth > innerWidth + 1,
    h1: texts('h1', 3),
    h2: texts('h2', 12),
    nav: texts('nav a, header a', 14),
    backgrounds: rank(backgrounds, 8),
    textColors: rank(textColors, 6),
    fonts: rank(fonts, 8),
    fontSizes: rank(fontSizes, 10),
    radii: rank(radii, 5),
    brokenHeadingWords: [...brokenWords].slice(0, 10),
    sections,
  };
}

function findWarnings(page, missing) {
  const warnings = [];
  const hosts = (type) => [...missing[type]].join(', ');
  const share = (list, test) => list.filter((x) => test(x.value)).reduce((sum, x) => sum + x.share, 0);
  // Default serif text or default blue links mean the page's own styles never arrived.
  const unstyled = share(page.fonts, (v) => /^Times New Roman /.test(v)) > 0.3 || share(page.textColors, (v) => v === '#0000ee') > 0.1;
  if (missing.stylesheet && unstyled) warnings.push(`INVALID: styles did not load (${hosts('stylesheet')}). Ignore colours, type and layout.`);
  else if (missing.stylesheet) warnings.push(`A stylesheet did not load (${hosts('stylesheet')}). Often fonts only; confirm in the screenshots.`);
  if (missing.font) warnings.push(`A font did not load (${hosts('font')}). Screenshots may show a fallback.`);
  if (missing.image) warnings.push(`Some images did not load (${hosts('image')}). Do not read gaps as white space.`);
  if (page.brokenHeadingWords.length) warnings.push(`Heading words split across lines: ${page.brokenHeadingWords.join(', ')}.`);
  if (page.h1.some((t) => /^error$/i.test(t))) warnings.push('An error dialog may be covering the page.');
  const headline = [page.title, ...page.h1, ...page.h2].join(' ');
  if (/just a moment|access denied|attention required|application error|working on it|be right back|under maintenance/i.test(headline)) {
    warnings.push('Looks like an error, maintenance or bot-check page, not the real site.');
  } else if (page.textLength < 200) warnings.push('Almost no text. Check the screenshot before using this capture.');
  return warnings;
}

function folderName(url) {
  const name = (url.hostname + url.pathname).replace(/^www\./, '').replace(/[^a-z0-9.-]+/gi, '_').replace(/^_+|_+$/g, '') || 'page';
  return name.slice(-120);
}

async function capture(browser, outDir, address) {
  const url = new URL(address);
  const missing = {};
  const note = (request) => {
    const type = request.resourceType();
    if (!['stylesheet', 'font', 'image'].includes(type) || !/^https?:/.test(request.url())) return;
    (missing[type] = missing[type] || new Set()).add(new URL(request.url()).hostname);
  };
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  try {
    page.on('requestfailed', (r) => { if (!/ERR_ABORTED/.test((r.failure() || {}).errorText || '')) note(r); });
    page.on('response', (r) => { if (r.status() >= 400) note(r.request()); });
    const response = await page.goto(address, { waitUntil: 'load', timeout: 45000 });
    if (response && response.status() >= 400) throw new Error('HTTP ' + response.status());
    await page.waitForTimeout(2000);
    // Scroll through once so lazy images load.
    await page.evaluate(async () => {
      const end = Math.min(document.documentElement.scrollHeight, 20000);
      for (let y = 0; y < end; y += 700) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 120)); }
      scrollTo(0, 0);
    });
    await page.waitForTimeout(500);
    const measured = await page.evaluate(measure);
    const warnings = findWarnings(measured, missing);

    const dir = path.join(outDir, folderName(url));
    fs.mkdirSync(dir, { recursive: true });
    await page.screenshot({ path: path.join(dir, 'desktop.png') });
    await page.screenshot({ path: path.join(dir, 'full.png'), fullPage: true, clip: { x: 0, y: 0, width: 1440, height: Math.min(measured.pageHeight, MAX_FULL_HEIGHT) } });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(600);
    await page.screenshot({ path: path.join(dir, 'mobile.png') });
    const mobileScrollsSideways = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
    fs.writeFileSync(path.join(dir, 'capture.json'), JSON.stringify({
      url: address, finalUrl: page.url(), capturedAt: new Date().toISOString(), warnings, ...measured, mobileScrollsSideways,
    }, null, 2) + '\n');
    console.log([`OK    ${address} -> ${dir}`, ...warnings.map((w) => '      ' + w)].join('\n'));
    return true;
  } catch (error) {
    console.log(`FAIL  ${address}: ${error.message.split('\n')[0]}`);
    return false;
  } finally {
    await page.close();
  }
}

async function main() {
  const [outDir, ...addresses] = process.argv.slice(2);
  if (!outDir || !addresses.length) { console.error(USAGE); return 2; }
  for (const a of addresses) {
    let ok = false;
    try { ok = /^(https?|file):$/.test(new URL(a).protocol); } catch { /* reported below */ }
    if (!ok) { console.error(`Not a full http, https or file URL: ${a}\n${USAGE}`); return 2; }
  }
  let chromium;
  try { ({ chromium } = require('playwright')); } catch {
    console.error('Playwright is not installed. Run: npm install playwright && npx playwright install chromium');
    return 2;
  }
  // One host is visited one page at a time; different hosts run in parallel.
  const byHost = new Map();
  for (const a of addresses) { const h = new URL(a).hostname; byHost.set(h, [...(byHost.get(h) || []), a]); }
  const queue = [...byHost.values()];
  const browser = await chromium.launch();
  let succeeded = 0;
  try {
    await Promise.all(Array.from({ length: PARALLEL_SITES }, async () => {
      for (let group = queue.shift(); group; group = queue.shift()) {
        for (const a of group) if (await capture(browser, outDir, a)) succeeded++;
      }
    }));
  } finally { await browser.close(); }
  return succeeded ? 0 : 1;
}

main().then((code) => { process.exitCode = code; }, (error) => { console.error(error.message); process.exitCode = 1; });
