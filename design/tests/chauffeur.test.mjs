/**
 * The private driver with a car: /yksityiskuljettaja/ and
 * /en/chauffeur-service/ (owner's brief, December 2026). The rules that came
 * with the copy, and the promise that nothing goes live before the owner has
 * said yes.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { execFile } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

import { chauffeur } from '../content/chauffeur.mjs';
import { priceList } from '../content/price-list.mjs';
import { articles } from '../content/blog.mjs';
import { launchGates, awaitingOwner } from '../api/_lib/gates.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = async (rel) => (await readFile(join(ROOT, rel), 'utf8')).replace(/\r\n/g, '\n');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
const plain = (html) => html.replace(/<[^>]+>/g, '');

const PAGES = {
  fi: { path: '/yksityiskuljettaja/', form: '/pyyda-tarjous/?palvelu=chauffeur' },
  en: { path: '/en/chauffeur-service/', form: '/en/request-a-quote/?service=chauffeur' },
};
const fileOf = (p) => `${p.slice(1)}index.html`;
const mainOf = (html) => /<main[^>]*>([\s\S]*?)<\/main>/.exec(html)[1];

test('both pages carry the brief\'s title, description, H1 and every paragraph', async () => {
  for (const [l, p] of Object.entries(PAGES)) {
    const html = await read(fileOf(p.path));
    const c = chauffeur[l];
    assert.ok(html.includes(`<title>${esc(c.title)}</title>`), `${l} title`);
    assert.ok(html.includes(`<meta name="description" content="${esc(c.description)}">`), `${l} description`);
    assert.deepEqual([...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/g)].map((m) => plain(m[1])), [esc(c.h1)], `${l} h1`);
    const text = plain(mainOf(html));
    for (const s of [c.lead, c.soonBody, c.priceBody, c.companiesBody, c.driverBody, ...c.steps,
      ...c.uses.map((u) => `${u.t} ${u.d}`), ...c.faq.flatMap((f) => [f.q, f.a])]) {
      assert.ok(text.includes(esc(s)), `${l} lacks: ${s.slice(0, 60)}`);
    }
    // Buttons: the form with this service chosen, and the phone.
    assert.ok(mainOf(html).split(`href="${p.form}"`).length - 1 === 2, `${l} request buttons`);
    assert.ok(mainOf(html).split('href="tel:+358503572836"').length - 1 === 2, `${l} call buttons`);
  }
});

test('the pages show the price list, and keep the rest of the owner\'s rules', async () => {
  for (const [l, p] of Object.entries(PAGES)) {
    const main = mainOf(await read(fileOf(p.path)));
    const text = plain(main);
    // The prices are the list's, row for row, with what they include.
    for (const s of [...priceList[l].chauffeur.rows.flat(), ...priceList[l].chauffeur.notes.flat(), priceList[l].extra.body]) {
      assert.ok(text.includes(esc(s)), `${l} lacks: ${s}`);
    }
    assert.ok(main.includes(`href="${l === 'fi' ? '/hinnasto/' : '/en/pricing/'}"`), `${l} does not link to the price list`);
    assert.equal(/24\/7|vakuutet|insured|mercedes|bmw|audi|tesla|volvo|\bour (own )?(car|fleet)|oma autokanta/i.test(text), false, `${l} makes a claim the brief forbids`);
    // Mood photographs only, from the licensed set (content/chauffeur-photos.md),
    // and never described as DriveMe's car.
    const imgs = [...main.matchAll(/<img src="([^"]+)"[^>]*alt="([^"]*)"/g)];
    assert.equal(imgs.length, 3);
    for (const [, src, alt] of imgs) {
      assert.match(src, /^\/assets\/chauffeur\//);
      assert.equal(alt, '');
      await readFile(join(ROOT, src.slice(1)));
    }
  }
});

test('canonical, hreflang and language switch: Finnish and English only', async () => {
  for (const [l, p] of Object.entries(PAGES)) {
    const html = await read(fileOf(p.path));
    assert.ok(html.includes(`<link rel="canonical" href="https://driveme.fi${p.path}">`));
    const alt = [...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="https:\/\/driveme\.fi([^"]+)">/g)].map((m) => [m[1], m[2]]);
    assert.deepEqual(alt, [['fi-FI', PAGES.fi.path], ['en-FI', PAGES.en.path], ['x-default', PAGES.fi.path]], `${l} alternates`);
    const sw = /<nav class="lang lang-head"[\s\S]*?<\/nav>/.exec(html)[0];
    assert.match(sw, /href="\/sv\/"[^>]*data-lang="sv"|href="\/sv\/" hreflang="sv-FI"/, `${l} sends Swedish visitors to a missing page`);
    assert.equal(/<meta name="robots"[^>]*noindex/.test(html), false);
  }
  const xml = await read('sitemap.xml');
  for (const p of Object.values(PAGES)) assert.equal(xml.split(`<loc>https://driveme.fi${p.path}</loc>`).length - 1, 1, `${p.path} once in the sitemap`);
  assert.equal(/auto-kuljettajalla|chauffeur-helsinki|bil-med-chauffor/.test(xml), false);
});

test('structured data: Service without a price, FAQ only for visible questions', async () => {
  for (const [l, p] of Object.entries(PAGES)) {
    const html = await read(fileOf(p.path));
    const nodes = JSON.parse(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(html)[1]);
    const svc = nodes.find((n) => n['@type'] === 'Service');
    assert.equal(svc.name, chauffeur[l].serviceName);
    assert.deepEqual(svc.areaServed.map((a) => a.name), ['Helsinki', 'Espoo', 'Vantaa', 'Kauniainen']);
    assert.deepEqual(svc.provider, { '@id': 'https://driveme.fi/#business' });
    assert.equal('offers' in svc, false);
    assert.equal(/aggregateRating|"Review"/.test(JSON.stringify(nodes)), false);
    const faq = nodes.find((n) => n['@type'] === 'FAQPage').mainEntity.map((q) => q.name);
    assert.deepEqual(faq, chauffeur[l].faq.map((f) => f.q));
  }
});

test('the service leads the menu, the footer and both card lists; Swedish pages do not mention it', async () => {
  const first = { fi: ['index.html', 'palvelut/index.html'], en: ['en/index.html', 'en/services/index.html'] };
  for (const [l, files] of Object.entries(first)) {
    const { path } = PAGES[l];
    for (const f of files) {
      const html = await read(f);
      assert.equal(/<ul class="menu-list"><li><a href="([^"]+)"/.exec(html)[1], path, `${f} menu`);
      assert.equal(/<footer[\s\S]*?<h3>[^<]*<\/h3>\s*<ul><li><a href="([^"]+)"/.exec(html)[1], path, `${f} footer`);
      assert.equal(/<li class="(?:choice-)?card">[\s\S]*?<h3><a href="([^"]+)"/.exec(mainOf(html))[1], path, `${f} first card`);
    }
    const home = await read(files[0]);
    assert.match(home, new RegExp(`<a class="btn btn-light" href="${path}">`), `${l} hero button`);
    assert.match(home, /<p class="hero-alt"><a href="[^"]*(pyyda-tarjous|request-a-quote)/, `${l} keeps the transfer quote link`);
    const own = await read(l === 'fi' ? 'oma-kuljettaja/index.html' : 'en/personal-driver/index.html');
    assert.ok(own.includes(`need-car">`) && plain(own).includes(chauffeur[l].needCar.text), `${l} own-car pointer`);
  }
  for (const f of ['sv/index.html', 'sv/tjanster/index.html', 'sv/begar-offert/index.html']) {
    assert.equal(/yksityiskuljettaja|chauffeur-service|value="chauffeur"/.test((await read(f)).replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, '')), false, `${f} offers it without a Swedish text`);
  }
});

test('no page still says that DriveMe never brings a car', async () => {
  const files = ['index.html', 'en/index.html', 'sv/index.html', 'usein-kysyttya/index.html', 'en/faq/index.html', 'sv/vanliga-fragor/index.html',
    'meista/index.html', 'en/about/index.html', 'llms.txt', 'blogi/onko-kuljettajapalvelu-saatavilla-helsingissa/index.html'];
  for (const f of files) {
    assert.equal(/tuo kuljettajan, ei autoa|never the car|aldrig för bilen|kun palvelu on avattu|once that service is open|ei tarkoita asiakkaalle tarjottavaa autoa|perustuu aina siihen/i.test(await read(f)), false, f);
  }
  const post = articles.find((a) => a.slug === 'onko-kuljettajapalvelu-saatavilla-helsingissa');
  assert.equal(post.content.split('href="/yksityiskuljettaja/"').length - 1, 2);
});

test('the quote form knows this service, and the Swedish one does not', async () => {
  for (const f of ['pyyda-tarjous/index.html', 'en/request-a-quote/index.html']) {
    const cfg = JSON.parse(/<script id="booking-config"[^>]*>([\s\S]*?)<\/script>/.exec(await read(f))[1]);
    assert.equal(cfg.services.chauffeur.gated, false, f);
  }
});

test('supply is confirmed, but production will not build before the owner has said yes', async () => {
  if (launchGates.chauffeurSupply.approved) return;   // the owner has said yes
  assert.deepEqual(awaitingOwner(), ['chauffeurSupply']);
  const safety = await read('turvallisuus/index.html');
  assert.match(safety, /<h3>Auto kuljettajalla - kaluston ja luvan varmistus <span class="badge[^"]*">(?!Odottaa)/);
  const run = await new Promise((resolve) => {
    execFile(process.execPath, ['build/build.mjs'], { cwd: ROOT, env: { ...process.env, CONTEXT: 'production' } },
      (error, stdout, stderr) => resolve({ code: error ? error.code : 0, stderr }));
  });
  assert.notEqual(run.code, 0, 'a production build went through before the owner confirmed');
  assert.match(run.stderr, /waits for the owner/);
});
