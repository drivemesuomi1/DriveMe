/**
 * The private driver with a car: the main page and the chauffeur page in three
 * languages (owner's redesign, 30 December 2026). The rules that came
 * with the copy, and the promise that nothing goes live before the owner has
 * said yes.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { execFile } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

import { chauffeur, chauffeurHome } from '../content/chauffeur.mjs';
import { articles } from '../content/blog.mjs';
import { launchGates, awaitingOwner } from '../api/_lib/gates.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = async (rel) => (await readFile(join(ROOT, rel), 'utf8')).replace(/\r\n/g, '\n');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
const plain = (html) => html.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ');

const PAGES = {
  fi: { path: '/yksityiskuljettaja/', home: '/', prices: '/hinnasto/', services: '/palvelut/', own: '/oma-kuljettaja/', form: 'tarjous' },
  en: { path: '/en/chauffeur-service/', home: '/en/', prices: '/en/pricing/', services: '/en/services/', own: '/en/personal-driver/', form: 'quote' },
  sv: { path: '/sv/privatchauffor/', home: '/sv/', prices: '/sv/priser/', services: '/sv/tjanster/', own: '/sv/personlig-forare/', form: 'offert' },
};
const fileOf = (p) => `${p.slice(1)}index.html`;
const mainOf = (html) => /<main[^>]*>([\s\S]*?)<\/main>/.exec(html)[1];

/** Every string of `list`, in this order. */
const inOrder = (text, list, label) => {
  let at = 0;
  for (const s of list) {
    const i = text.indexOf(esc(s), at);
    assert.ok(i >= 0, `${label} lacks, or has out of order: ${s}`);
    at = i + esc(s).length;
  }
};

test('both pages carry the brief\'s texts, in the brief\'s order', async () => {
  for (const [l, p] of Object.entries(PAGES)) {
    const c = chauffeur[l];
    const h = chauffeurHome[l];
    const why = [c.whyTitle, ...c.why.flatMap((w) => [w.t, w.d])];
    const form = [c.formTitle, '+358 50 357 2836', ...c.formLabels, c.send];
    const hero = [c.cta, `${c.call} +358 50 357 2836`, c.servicesTitle];
    const want = {
      [p.path]: [c, [c.h1, c.sub, ...hero, ...c.services.flatMap((s) => [s.t, s.d, s.price]), c.allPrices,
        ...why, c.stepsTitle, ...c.steps, c.faqTitle, ...c.faq.flatMap((f) => [f.q, f.a]), ...form]],
      [p.home]: [h, [h.h1, h.sub, ...hero, ...c.services.flatMap((s) => [s.t, s.price]), h.more,
        ...why, h.companies.title, h.companies.body, h.companies.cta, ...form]],
    };
    for (const [path, [meta, texts]] of Object.entries(want)) {
      const html = await read(fileOf(path));
      assert.ok(html.includes(`<title>${esc(meta.title)}</title>`), `${path} title`);
      assert.ok(html.includes(`<meta name="description" content="${esc(meta.description)}">`), `${path} description`);
      assert.deepEqual([...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/g)].map((m) => plain(m[1])), [esc(meta.h1)], `${path} h1`);
      inOrder(plain(mainOf(html)), texts, path);
    }
  }
});

test('the pages keep the rest of the owner\'s rules', async () => {
  for (const p of Object.values(PAGES)) {
    for (const path of [p.path, p.home]) {
      const html = await read(fileOf(path));
      const main = mainOf(html);
      assert.equal(/<table/.test(main), false, `${path}: the full price list belongs on the price page`);
      assert.equal(/24\/7|vakuutet|insured|försäkra|mercedes|bmw|audi|tesla|volvo|\bour (own )?(car|fleet)|oma autokanta/i.test(plain(main)), false, `${path} makes a claim the brief forbids`);
      assert.equal(/float-cta|vip|btn-gold/.test(html), false, path);
      const imgs = [...main.matchAll(/<img src="([^"]+)" alt="([^"]*)"/g)].map((m) => [m[1], m[2]]);
      assert.deepEqual(imgs, [[`/assets/chauffeur/${path === p.home ? 'cars' : 'helsinki-night'}-2000.jpg`, '']]);
    }
    assert.ok(mainOf(await read(fileOf(p.path))).includes(`class="prem-more" href="${p.prices}"`), `${p.path} to the price list`);
    assert.ok(mainOf(await read(fileOf(p.home))).includes(`class="prem-more" href="${p.path}"`), `${p.home} to the chauffeur page`);
  }
});

test('the form on both pages is six fields and always asks for the chauffeur', async () => {
  for (const [l, p] of Object.entries(PAGES)) {
    for (const [path, source] of [[p.path, 'chauffeur'], [p.home, 'home']]) {
      const html = await read(fileOf(path));
      const main = mainOf(html);
      assert.ok(main.includes(`id="${p.form}"`), path);
      assert.ok(main.split(`href="#${p.form}"`).length > 1, `${path} quote button`);
      const form = /<form id="request-form"[\s\S]*?<\/form>/.exec(main)[0];
      assert.match(form, /<input type="hidden" id="service" name="service" value="chauffeur">/);
      const ids = [...form.matchAll(/<(?:input|textarea)\b[^>]*>/g)].map((m) => m[0]).filter((x) => !x.includes('type="hidden"')).map((x) => /id="([^"]+)"/.exec(x)[1]);
      assert.deepEqual(ids, ['customer_name', 'customer_email', 'customer_phone', 'pickup_location', 'destination', 'notes'], path);
      const cfg = JSON.parse(/<script id="booking-config"[^>]*>([\s\S]*?)<\/script>/.exec(html)[1]);
      assert.deepEqual([cfg.locale, cfg.service, cfg.source, cfg.endpoint, cfg.services.chauffeur.gated], [l, 'chauffeur', source, '/api/bookings', false], path);
      assert.match(html, /<script src="\/assets\/booking\.js\?v=\d+" defer>/, path);
    }
  }
});

test('canonical, hreflang and sitemap link the three languages', async () => {
  const xml = await read('sitemap.xml');
  for (const [l, p] of Object.entries(PAGES)) {
    const html = await read(fileOf(p.path));
    assert.ok(html.includes(`<link rel="canonical" href="https://driveme.fi${p.path}">`));
    const alt = [...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="https:\/\/driveme\.fi([^"]+)">/g)].map((m) => [m[1], m[2]]);
    assert.deepEqual(alt, [['fi-FI', PAGES.fi.path], ['en-FI', PAGES.en.path], ['sv-FI', PAGES.sv.path], ['x-default', PAGES.fi.path]], `${l} alternates`);
    assert.equal(/<meta name="robots"[^>]*noindex/.test(html), false);
    assert.equal(xml.split(`<loc>https://driveme.fi${p.path}</loc>`).length - 1, 1, `${p.path} once in the sitemap`);
  }
  assert.equal(/auto-kuljettajalla|chauffeur-helsinki|bil-med-chauffor/.test(xml), false);
});

test('structured data: the visible price, FAQ only for visible questions', async () => {
  for (const [l, p] of Object.entries(PAGES)) {
    const html = await read(fileOf(p.path));
    const nodes = JSON.parse(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(html)[1]);
    const svc = nodes.find((n) => n['@type'] === 'Service');
    assert.equal(svc.name, chauffeur[l].serviceName);
    assert.deepEqual(svc.areaServed.map((a) => a.name), ['Helsinki', 'Espoo', 'Vantaa', 'Kauniainen']);
    assert.deepEqual(svc.provider, { '@id': 'https://driveme.fi/#business' });
    assert.equal(svc.offers.priceSpecification.minPrice, 89);
    assert.equal(/aggregateRating|"Review"/.test(JSON.stringify(nodes)), false);
    const faq = nodes.find((n) => n['@type'] === 'FAQPage').mainEntity.map((q) => q.name);
    assert.deepEqual(faq, chauffeur[l].faq.map((f) => f.q));
  }
});

test('the service leads the footer and the services page, and the own-car page points to it', async () => {
  for (const [l, p] of Object.entries(PAGES)) {
    for (const f of [p.home, p.services]) {
      const [, href, label] = /<footer[\s\S]*?<h3>[^<]*<\/h3>\s*<ul><li><a href="([^"]+)">([^<]+)/.exec(await read(fileOf(f)));
      assert.deepEqual([href, plain(label)], [p.path, chauffeur[l].footerLabel], `${f} footer`);
    }
    const main = mainOf(await read(fileOf(p.services)));
    const card = /<li class="card">[\s\S]*?<\/li>/.exec(main)[0];
    assert.ok(card.includes(`href="${p.path}"`) && plain(card).includes(chauffeur[l].cardText), `${l} first card`);
    assert.match(chauffeur[l].cardText, /(Alk\. 89 €|From €89|Från 89 €)\.$/);
    const own = await read(fileOf(p.own));
    assert.ok(own.includes('need-car">') && plain(own).includes(chauffeur[l].needCar.text), `${l} own-car pointer`);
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

test('the quote page knows this service in every language', async () => {
  for (const f of ['pyyda-tarjous/index.html', 'en/request-a-quote/index.html', 'sv/begar-offert/index.html']) {
    const cfg = JSON.parse(/<script id="booking-config"[^>]*>([\s\S]*?)<\/script>/.exec(await read(f))[1]);
    assert.equal(cfg.services.chauffeur.gated, false, f);
    assert.equal(cfg.service, undefined, f);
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

test('every footer and the business description carry the owner\'s wording (31 December 2026)', async () => {
  const footer = {
    fi: 'Yksityiskuljettaja ja premium-auto pääkaupunkiseudulla. Myös kuljettaja omaan autoosi.',
    en: 'Private driver and premium car in the Helsinki region. Also a driver for your own car.',
    sv: 'Privatchaufför och premiumbil i huvudstadsregionen. Även förare till din egen bil.',
  };
  const business = 'Yksityiskuljettaja ja premium-auto Helsingissä, Espoossa, Vantaalla ja Kauniaisissa: lentokenttä- ja satamakuljetukset, kaupunkimatkat, kuljettaja tunneiksi ja retket. Lisäksi kuljettaja asiakkaan omaan autoon.';
  for (const [l, home] of [['fi', '/'], ['en', '/en/'], ['sv', '/sv/']]) {
    const html = await read(fileOf(home));
    assert.ok(/<div class="foot-brand">[\s\S]*?<\/div>/.exec(html)[0].includes(footer[l]), `${l} footer`);
    assert.ok(html.includes(business), `${l} business description`);
  }
});
