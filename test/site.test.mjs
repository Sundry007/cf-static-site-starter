import { before, test } from 'node:test';
import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

import { build } from '../build.mjs';
import { safeTarget } from '../preview.mjs';

const OUT = 'dist-test';
const read = (path) => readFile(`${OUT}/${path}`, 'utf8');

// Hard-coded on purpose: if the generator changes what it considers indexable,
// these expectations must be updated deliberately, not silently recomputed.
const EXPECTED_INDEXABLE = [
  'https://example.com/',
  'https://example.com/about/',
  'https://example.com/notes/',
  'https://example.com/zh-tw/',
];

before(async () => {
  await build({ outDir: OUT });
});

test('sitemap contains exactly the indexable pages', async () => {
  const xml = await read('sitemap.xml');
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
  assert.deepEqual(locs.sort(), [...EXPECTED_INDEXABLE].sort());
});

test('partly translated locale: home is indexable, the rest is not', async () => {
  const home = await read('zh-tw/index.html');
  assert.doesNotMatch(home, /name="robots"/);

  const about = await read('zh-tw/about/index.html');
  assert.match(about, /<meta name="robots" content="noindex, follow">/);
});

test('noindex page advertises no hreflang alternates at all', async () => {
  const html = await read('zh-tw/about/index.html');
  // Only <link rel="alternate"> counts; the language switcher's <a hreflang> is navigation.
  assert.doesNotMatch(html, /<link rel="alternate" hreflang=/);
});

test('fully indexed locale does not advertise a noindex sibling', async () => {
  const html = await read('about/index.html');
  assert.doesNotMatch(html, /<link rel="alternate" hreflang="zh-Hant"/);
  assert.match(html, /<link rel="alternate" hreflang="en" href="https:\/\/example\.com\/about\/"/);
  assert.match(html, /<link rel="alternate" hreflang="x-default" href="https:\/\/example\.com\/about\/"/);
});

test('home page advertises en, zh-Hant and x-default', async () => {
  const html = await read('index.html');
  const tags = [...html.matchAll(/rel="alternate" hreflang="([^"]+)"/g)].map((match) => match[1]);
  assert.deepEqual(tags.sort(), ['en', 'x-default', 'zh-Hant']);
});

test('canonical is always self-referencing', async () => {
  const cases = [
    ['index.html', 'https://example.com/'],
    ['about/index.html', 'https://example.com/about/'],
    ['zh-tw/index.html', 'https://example.com/zh-tw/'],
    ['zh-tw/about/index.html', 'https://example.com/zh-tw/about/'],
    ['ja/notes/index.html', 'https://example.com/ja/notes/'],
  ];

  for (const [file, expected] of cases) {
    const html = await read(file);
    assert.match(html, new RegExp(`<link rel="canonical" href="${expected.replace(/[/.]/g, '\\$&')}">`), file);
  }
});

test('fully disabled locale is noindex everywhere', async () => {
  for (const file of ['ja/index.html', 'ja/about/index.html', 'ja/notes/index.html']) {
    const html = await read(file);
    assert.match(html, /content="noindex, follow"/, file);
    assert.doesNotMatch(html, /<link rel="alternate" hreflang=/, file);
  }
});

test('no page requests a third-party font host', async () => {
  const entries = await readdir(OUT, { recursive: true });
  const htmlFiles = entries.filter((entry) => entry.endsWith('.html'));

  assert.ok(htmlFiles.length >= 9, `expected at least 9 html files, got ${htmlFiles.length}`);

  for (const file of htmlFiles) {
    const html = await readFile(`${OUT}/${file}`, 'utf8');
    assert.doesNotMatch(html, /fonts\.googleapis\.com|fonts\.gstatic\.com/, file);
  }
});

test('robots.txt points at the sitemap and does not disallow noindex paths', async () => {
  const txt = await read('robots.txt');
  assert.match(txt, /Sitemap: https:\/\/example\.com\/sitemap\.xml/);
  assert.doesNotMatch(txt, /^Disallow:/m);
});

test('llms.txt lists only indexable pages', async () => {
  const txt = await read('llms.txt');
  assert.match(txt, /Indexed pages \(4\)/);
  assert.match(txt, /https:\/\/example\.com\/zh-tw\//);
  assert.doesNotMatch(txt, /\/ja\//);
  assert.doesNotMatch(txt, /zh-tw\/about/);
});

test('404 page is noindex and does not claim a canonical', async () => {
  const html = await read('404.html');
  assert.match(html, /content="noindex, follow"/);
  assert.doesNotMatch(html, /rel="canonical"/);
});

test('build refuses to clean a directory outside the project', async () => {
  await assert.rejects(() => build({ outDir: '.' }), /refusing to clean/);
  await assert.rejects(() => build({ outDir: '../outside' }), /refusing to clean/);
});

test('preview refuses traversal and sibling-prefix escapes', () => {
  const root = resolve('dist');

  assert.equal(safeTarget(root, '/index.html'), resolve('dist', 'index.html'));
  assert.equal(safeTarget(root, '/about/'), resolve('dist', 'about', 'index.html'));
  assert.equal(safeTarget(root, '/../dist-evil/x.html'), null);
  assert.equal(safeTarget(root, '/../../x.html'), null);
});
