/**
 * The blog: every article in content/blog/articles.json is a static,
 * crawlable, self-canonical, dated page with a picture of our own.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

import { articles, articlePath } from '../content/blog.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
// Line endings normalised: a Windows checkout with core.autocrlf turns the
// generated files into CRLF, while the repository and Netlify have LF.
const read = async (rel) => (await readFile(join(ROOT, rel), 'utf8')).replace(/\r\n/g, '\n');

test('nothing on the site depends on Soro', async () => {
  assert.ok(articles.length >= 22, 'articles are missing');
  for (const a of articles) {
    assert.equal(a.image, `/assets/blog/${a.slug}.webp`, `${a.slug} picture`);
    assert.ok((await stat(join(ROOT, a.image))).size > 5000, `${a.image} is empty`);
    assert.equal(/<(script|style|iframe|img|object|embed|form)|\son\w+=|javascript:/i.test(a.content), false, `${a.slug} carries active markup`);
  }
  for (const f of ['blogi/index.html', 'en/blog/index.html', 'sv/blogg/index.html', 'index.html', 'netlify.toml', 'vercel.json',
    ...articles.map((a) => `${articlePath(a.slug).slice(1)}index.html`)]) {
    assert.equal(/trysoro|soro-blog|afocirmbqdxnkyescnev/.test(await read(f)), false, `${f} still points at Soro`);
  }
});

test('every article is an indexable, self-canonical page in the sitemap', async () => {
  const xml = await read('sitemap.xml');
  const slugs = new Set();
  for (const a of articles) {
    assert.ok(!slugs.has(a.slug), `duplicate slug ${a.slug}`);
    slugs.add(a.slug);
    const path = articlePath(a.slug);
    const html = await read(`${path.slice(1)}index.html`);
    assert.ok(html.includes(`<link rel="canonical" href="https://driveme.fi${path}">`), `${path} canonical`);
    assert.equal(/<meta name="robots"[^>]*noindex/.test(html), false, `${path} is noindexed`);
    // Finnish only: no hreflang alternates claiming a translation that does not exist.
    assert.equal(/<link rel="alternate" hreflang/.test(html), false, `${path} claims alternates`);
    assert.match(html, /<html lang="fi"/);
    assert.equal((html.match(/<h1[\s>]/g) || []).length, 1, `${path} has one h1`);
    assert.ok(html.includes('"@type":"BlogPosting"'), `${path} has no BlogPosting`);
    assert.ok(html.includes(`"datePublished":"${a.isoDate}"`), `${path} BlogPosting date`);
    assert.equal(/<script(?! type="application\/ld\+json"| type="speculationrules"| src="\/assets\/)/.test(html), false,
      `${path} carries a script it should not`);
    assert.ok(xml.includes(`<loc>https://driveme.fi${path}</loc>\n    <lastmod>${a.isoDate.slice(0, 10)}</lastmod>`), `${path} sitemap entry`);
  }
  // The blog pages link every article as a plain <a>, readable without JavaScript.
  for (const page of ['blogi/index.html', 'en/blog/index.html', 'sv/blogg/index.html']) {
    const html = await read(page);
    for (const a of articles) assert.ok(html.includes(`href="${articlePath(a.slug)}"`), `${page} misses ${a.slug}`);
  }
});

test('widget deep links (?post=) redirect per article, never blanket', async () => {
  const lines = (await read('_redirects')).split('\n').filter((l) => l && !l.startsWith('#'));
  assert.equal(lines.length, articles.length * 3, 'one rule per article per blog page');
  for (const a of articles) {
    for (const from of ['/blogi/', '/en/blog/', '/sv/blogg/']) {
      assert.ok(lines.includes(`${from} post=${a.slug} ${articlePath(a.slug)} 301!`), `${from}?post=${a.slug} is not redirected`);
    }
  }
  // A placeholder rule would send an unknown slug to a 404 instead of the list.
  assert.equal(lines.some((l) => l.includes(':post')), false, '_redirects has a blanket ?post= rule');
  const toml = await read('netlify.toml');
  assert.equal(/query\s*=\s*\{\s*post/.test(toml), false, 'netlify.toml has a blanket ?post= rule');
});

test('speculation rules prefetch only safe GET pages', async () => {
  const html = await read('index.html');
  const m = /<script type="speculationrules">([\s\S]*?)<\/script>/.exec(html);
  assert.ok(m, 'no speculation rules on the homepage');
  const rules = JSON.parse(m[1]);
  assert.deepEqual(Object.keys(rules), ['prefetch'], 'only prefetch: prerender would run scripts and beacons');
  const rule = rules.prefetch[0];
  assert.equal(rule.eagerness, 'moderate');
  const excluded = rule.where.and[1].not.href_matches;
  for (const p of ['/api/*', '/admin*', '/track*', '/driver*', '/pyyda-tarjous/*', '/en/request-a-quote/*', '/sv/begar-offert/*', '/*?t=*']) {
    assert.ok(excluded.includes(p), `speculation rules do not exclude ${p}`);
  }
  // The app surfaces are hand-written and must not carry the rules at all.
  for (const f of ['admin.html', 'track.html', 'driver.html']) {
    assert.equal((await read(f)).includes('speculationrules'), false, `${f} carries speculation rules`);
  }
});
