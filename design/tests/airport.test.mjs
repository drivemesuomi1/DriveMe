/**
 * The airport pages (owner's brief of 30 December 2026, section 7): final
 * texts in three languages, and nothing live before the owner's yes.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { execFile } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { pageApprovals, awaitingOwner } from '../api/_lib/gates.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = async (rel) => (await readFile(join(ROOT, rel), 'utf8')).replace(/\r\n/g, '\n');
const plain = (html) => html.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ');

// Typed out from the brief, not read from content/, so a slip there shows here.
const PAGES = {
  fi: {
    path: '/lentokenttakuljetus/', chauffeur: '/yksityiskuljettaja/', home: '/', form: 'tarjous', prices: '/hinnasto/',
    title: 'Lentokenttäkuljetus Helsinki-Vantaa, kiinteä hinta | DriveMe',
    description: 'Yksityinen lentokenttäkuljetus premium-autolla. Kentälle 99 €, kentältä 119 € nimikyltin ja 60 minuutin odotuksen kanssa. Pyydä tarjous.',
    texts: ['Lentokenttäkuljetus Helsinki-Vantaalle', 'Oma kuljettaja ja premium-auto. Kiinteä hinta ennen matkaa.', 'Pyydä tarjous',
      'Kentälle Helsingistä, Espoosta, Vantaalta tai Kauniaisista', '99 €', 'Nouto kentältä', '119 €', '25 % korkeampi',
      'Nimikyltti tuloaulassa', '60 minuutin odotus laskeutumisesta sisältyy noutoon', 'Apu matkatavaroiden kanssa',
      'Mitä jos lentoni myöhästyy?', 'Anna lennon numero varatessasi, niin sovimme noudon sen mukaan. Odotusaika lasketaan laskeutumisesta.',
      'Montako matkustajaa mahtuu?', '1–3 matkustajaa. Hinta on autolta, ei matkustajalta.', 'Nimi', 'Lähetä'],
  },
  en: {
    path: '/en/helsinki-airport-transfer/', chauffeur: '/en/chauffeur-service/', home: '/en/', form: 'quote', prices: '/en/pricing/',
    title: 'Helsinki Airport transfer with a private driver | DriveMe',
    description: 'Private Helsinki Airport transfer in a premium car. €99 to the airport, €119 from the airport with a name sign and 60 minutes of waiting.',
    texts: ['Private Helsinki Airport transfer', 'Your own driver and a premium car. Fixed price before you book.', 'Get a quote',
      'To the airport from Helsinki, Espoo, Vantaa or Kauniainen', '€99', 'Airport pickup', '€119', '25% higher',
      'Name sign in arrivals', '60 minutes of waiting from landing included in pickups', 'Help with luggage',
      'What if my flight is late?', 'Give us the flight number when you book and we plan the pickup around it. Waiting time is counted from landing.',
      'How many passengers fit?', '1–3 passengers. The price is per car, not per person.', 'Name', 'Send'],
  },
  sv: {
    path: '/sv/flygplatstransfer/', chauffeur: '/sv/privatchauffor/', home: '/sv/', form: 'offert', prices: '/sv/priser/',
    title: 'Flygplatstransfer Helsingfors-Vanda, fast pris | DriveMe',
    description: 'Privat flygplatstransfer med premiumbil. Till flygplatsen 99 €, från flygplatsen 119 € med namnskylt och 60 minuters väntetid. Begär offert.',
    texts: ['Flygplatstransfer till Helsingfors-Vanda', 'Egen förare och premiumbil. Fast pris före resan.', 'Begär offert',
      'Priser', 'Till flygplatsen från Helsingfors, Esbo, Vanda eller Grankulla', '99 €', 'Hämtning på flygplatsen', '119 €',
      'Priserna inkluderar moms. Nattetid kl. 22–06, på söndagar och helgdagar är priset 25 % högre.', 'Hela prislistan',
      'Varför DriveMe', 'Namnskylt i ankomsthallen', '60 minuters väntetid från landningen ingår i hämtningen', 'Hjälp med bagaget',
      'Vanliga frågor', 'Vad händer om mitt flyg är försenat?', 'Ge oss flygnumret när du bokar, så planerar vi hämtningen efter det. Väntetiden räknas från landningen.',
      'Hur många passagerare ryms?', '1–3 passagerare. Priset gäller per bil, inte per person.', 'Läs mer om privatchaufför', 'Namn', 'Skicka'],
  },
};
const file = (p) => `${p.slice(1)}index.html`;
const mainOf = (html) => /<main[^>]*>([\s\S]*?)<\/main>/.exec(html)[1];

test('the airport pages carry the brief\'s texts in its order', async () => {
  for (const p of Object.values(PAGES)) {
    const html = await read(file(p.path));
    assert.ok(html.includes(`<title>${p.title}</title>`), p.path);
    assert.ok(html.includes(`<meta name="description" content="${p.description}">`), p.path);
    assert.equal((html.match(/<h1/g) || []).length, 1, p.path);
    const text = plain(mainOf(html));
    let at = 0;
    for (const s of p.texts) {
      const i = text.indexOf(s, at);
      assert.ok(i >= 0, `${p.path} lacks, or has out of order: ${s}`);
      at = i + s.length;
    }
  }
});

test('canonical, hreflang, sitemap and language switch know all three languages', async () => {
  const xml = await read('sitemap.xml');
  for (const p of Object.values(PAGES)) {
    const html = await read(file(p.path));
    assert.ok(html.includes(`<link rel="canonical" href="https://driveme.fi${p.path}">`));
    const alt = [...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="https:\/\/driveme\.fi([^"]+)">/g)].map((m) => [m[1], m[2]]);
    assert.deepEqual(alt, [['fi-FI', PAGES.fi.path], ['en-FI', PAGES.en.path], ['sv-FI', PAGES.sv.path], ['x-default', PAGES.fi.path]]);
    assert.equal(/<meta name="robots"[^>]*noindex/.test(html), false);
    for (const q of Object.values(PAGES)) assert.ok(new RegExp(`<a href="${q.path}" hreflang=`).test(html), `${p.path} does not switch to ${q.path}`);
    assert.equal(xml.split(`<loc>https://driveme.fi${p.path}</loc>`).length - 1, 1);
  }
});

test('the form asks for the chauffeur and says it came from the airport page', async () => {
  for (const p of Object.values(PAGES)) {
    const html = await read(file(p.path));
    assert.ok(html.includes(`id="${p.form}"`) && html.includes(`href="#${p.form}"`), p.path);
    const cfg = JSON.parse(/<script id="booking-config"[^>]*>([\s\S]*?)<\/script>/.exec(html)[1]);
    assert.deepEqual([cfg.service, cfg.source, cfg.endpoint], ['chauffeur', 'airport', '/api/bookings']);
  }
});

test('the main page and the chauffeur page link to the airport page, and it links back', async () => {
  for (const p of Object.values(PAGES)) {
    for (const from of [p.home, p.chauffeur]) assert.ok(mainOf(await read(file(from))).includes(`<h3><a href="${p.path}">`), from);
    const main = mainOf(await read(file(p.path)));
    assert.ok(main.includes(`href="${p.chauffeur}"`) && main.includes(`href="${p.prices}"`), p.path);
  }
});

test('structured data matches the page', async () => {
  for (const p of Object.values(PAGES)) {
    const nodes = JSON.parse(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(await read(file(p.path)))[1]);
    const svc = nodes.find((n) => n['@type'] === 'Service');
    assert.equal(svc.offers.priceSpecification.minPrice, 99);
    assert.deepEqual(nodes.find((n) => n['@type'] === 'FAQPage').mainEntity.map((q) => q.name), p.texts.filter((t) => t.endsWith('?')));
  }
});

test('production will not build before the owner has said yes to the airport pages', async () => {
  const waiting = Object.keys(pageApprovals).filter((k) => !pageApprovals[k].approved);
  if (!waiting.length) return;
  assert.deepEqual(awaitingOwner(), waiting);
  const run = await new Promise((resolve) => {
    execFile(process.execPath, ['build/build.mjs'], { cwd: ROOT, env: { ...process.env, CONTEXT: 'production' } },
      (error, stdout, stderr) => resolve({ code: error ? error.code : 0, stderr }));
  });
  assert.notEqual(run.code, 0);
  assert.match(run.stderr, /waits for the owner/);
});
