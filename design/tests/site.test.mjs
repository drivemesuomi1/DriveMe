/**
 * Guards on the generated site.
 *
 * The §12 audit findings, the §11.1 technical checklist and the Driver First
 * Growth Plan (13 Sep 2026) turned into assertions, so a future edit cannot
 * quietly put back a claim the business cannot support, or a passenger
 * service the business cannot sell yet. Run `npm run build` first
 * (npm run check does).
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, access, stat } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

import { allPages, fileFor, url, serviceUrl, routes } from '../build/routes.mjs';
import { services } from '../content/services.mjs';
import { brand, ui, words, nav, LOCALES } from '../content/site.mjs';
import { priceList } from '../content/price-list.mjs';
import { home } from '../content/pages.mjs';
import { isServiceGated } from '../api/_lib/gates.js';
import { PRODUCTS, SERVICE_PRODUCTS, listPrice } from '../api/_lib/pricing.js';
import { bookingCopy } from '../build/booking-form.mjs';
import { customerConfirmation } from '../api/_lib/emails.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
// Line endings normalised, so a Windows checkout reads like the repository.
const read = async (rel) => (await readFile(join(ROOT, rel), 'utf8')).replace(/\r\n/g, '\n');

const pages = allPages();
const gatedKeys = services.filter((s) => isServiceGated(s.key)).map((s) => s.key);
const soldKeys = services.filter((s) => !isServiceGated(s.key)).map((s) => s.key);
/** The four the brief calls primary - the homepage is built around these. */
const primaryKeys = ['branchTransfer', 'homeDelivery', 'purchasedCarPickup', 'workshopTransfer'];
/** Pages kept out of the index: the request form, and services not sold yet. */
const noindexIds = new Set(['booking', ...gatedKeys.map((k) => `service:${k}`)]);
const brandCoverage = 'Helsinki, Espoo, Vantaa, Kauniainen';

test('every route in the URL architecture produced a file', async () => {
  for (const p of pages) {
    await access(join(ROOT, fileFor(p.path)));
  }
});

test('every page has a unique title, a description and exactly one h1', async () => {
  const titles = new Map();
  for (const p of pages) {
    const html = await read(fileFor(p.path));
    const title = /<title>([^<]+)<\/title>/.exec(html)?.[1];
    assert.ok(title, `${p.path} has no <title>`);
    assert.ok(!titles.has(title), `duplicate title "${title}" on ${p.path} and ${titles.get(title)}`);
    titles.set(title, p.path);

    const desc = /<meta name="description" content="([^"]+)">/.exec(html)?.[1];
    assert.ok(desc && desc.length > 40, `${p.path} has no usable meta description`);

    const h1s = html.match(/<h1[^>]*>/g) || [];
    assert.equal(h1s.length, 1, `${p.path} should have exactly one h1`);
  }
});

test('indexable pages carry a self-referencing canonical and hreflang alternates', async () => {
  for (const p of pages) {
    if (p.id === 'booking') continue;            // noindex by design
    const html = await read(fileFor(p.path));
    assert.match(html, new RegExp(`<link rel="canonical" href="https://driveme\\.fi${p.path.replace(/\//g, '\\/')}">`),
      `${p.path} lacks a self-referencing canonical`);
    assert.match(html, /hreflang="fi-FI"/, `${p.path} lacks the fi alternate`);
    assert.match(html, /hreflang="en-FI"/, `${p.path} lacks the en alternate`);
    assert.match(html, /hreflang="sv-FI"/, `${p.path} lacks the sv alternate`);
    assert.match(html, /hreflang="x-default"/, `${p.path} lacks x-default`);
  }
});

test('the request form and unsold services are noindex', async () => {
  for (const p of pages) {
    const html = await read(fileFor(p.path));
    const noindex = /<meta name="robots" content="noindex/.test(html);
    assert.equal(noindex, noindexIds.has(p.id), `${p.path} noindex should be ${noindexIds.has(p.id)}`);
  }
});

test('nothing the audit or the Driver First plan removed has come back', async () => {
  const banned = [
    // §12: the metro surcharge, the subscription, the investor furniture and
    // the unsupported "instant / guaranteed / fully insured" claims.
    /beyond the metro/i,
    /metropolialueen ulkopuolel/i,
    /€\s?100\s?\/\s?(month|kk)/i,
    /100 € \/ kk/i,
    /five hours of driver time/i,
    /addressable market/i,
    /fully insured/i,
    /täysin vakuutettu/i,
    /taatusti|guaranteed to pass/i,
    /instant (booking|matching)/i,
    // Driver First P0: launch placeholders, an unstaffed reply-time promise,
    // the hourly passenger price and the passenger path.
    /ennen julkaisua/i,
    /before launch/i,
    /alle 15 minuu/i,
    /within 15 minutes/i,
    /39 €\/h/,
    /Tarvitsen kuljettajan/,
    /I need a driver/,
    /taustatarkastettu|background[- ]checked/i,
  ];
  for (const p of pages) {
    const html = await read(fileFor(p.path));
    for (const re of banned) {
      assert.equal(re.test(html), false, `${p.path} contains banned copy matching ${re}`);
    }
  }
});

test('the homepage offers the three choices and keeps business one click away', async () => {
  for (const locale of LOCALES) {
    const html = await read(fileFor(url('home', locale)));
    const c = home[locale];

    // The balanced hero the brief asks for, not a dealership-only one.
    // Compared as visible text: service keywords inside it are links.
    const leadHtml = /<p class="lead">([\s\S]*?)<\/p>/.exec(html)[1];
    assert.equal(leadHtml.replace(/<[^>]+>/g, ''), escapeHtml(c.lead), `${locale}: the hero lead is not the briefed one`);
    for (const l of c.leadLinks || []) {
      assert.ok(leadHtml.includes(`<a href="${serviceUrl(l.service, locale)}">${escapeHtml(l.text)}</a>`),
        `${locale}: "${l.text}" in the lead does not link to its service page`);
    }
    assert.match(html, new RegExp(`class="accent">${c.h1Accent}</span>`), `${locale}: hero heading`);

    // Every choice that is sold is on the page, each linking to its own
    // service page and to the form with its own service preselected.
    const sold = c.choices.filter((ch) => !isServiceGated(ch.key));
    const cards = [...html.matchAll(/<li class="choice-card">[\s\S]*?<\/li>/g)].map((m) => m[0]);
    assert.equal(cards.length, sold.length, `${locale}: ${cards.length} choice cards, expected ${sold.length}`);
    for (const ch of sold) {
      const card = cards.find((x) => x.includes(escapeHtml(ch.title)));
      assert.ok(card, `${locale}: no card for ${ch.key}`);
      assert.ok(card.includes(`href="${serviceUrl(ch.key, locale)}"`), `${locale}: ${ch.key} card does not link its page`);
      assert.ok(card.includes(`href="${ch.href}"`), `${locale}: ${ch.key} card does not preselect its service`);
    }
    // A gated choice is never advertised on the homepage.
    for (const ch of c.choices.filter((x) => isServiceGated(x.key))) {
      assert.equal(html.includes(escapeHtml(ch.title)), false, `${locale}: ${ch.key} is advertised while gated`);
    }

    // The business page keeps its visible link.
    assert.ok(html.includes(escapeHtml(c.businessLine)), `${locale}: no line for business customers`);
    assert.ok(html.includes(`href="${serviceUrl('business', locale)}"`), `${locale}: no link to the business page`);
  }
});

test('the homepage follows the brief: choices, trust, steps, proof, FAQ, CTA', async () => {
  for (const locale of LOCALES) {
    const html = await read(fileFor(url('home', locale)));
    const c = home[locale];
    // In this order, each one present exactly once.
    const order = [c.choicesTitle, c.trustTitle, c.stepsTitle, c.proofTitle, c.faqTitle]
      .map((title) => html.indexOf(escapeHtml(plainAccent(title))));
    for (const [i, at] of order.entries()) assert.ok(at > 0, `${locale}: section ${i + 1} is missing`);
    for (let i = 1; i < order.length; i++) {
      assert.ok(order[i] > order[i - 1], `${locale}: the sections are out of the briefed order`);
    }
    assert.match(html, /<section class="cta-band">/, `${locale}: no final CTA`);

    // Three trust points and three booking steps, no more.
    assert.equal(c.trustPoints.length, 3, `${locale}: ${c.trustPoints.length} trust points`);
    assert.equal(c.bookingSteps.length, 3, `${locale}: ${c.bookingSteps.length} booking steps`);
    for (const point of c.trustPoints) {
      assert.ok(html.includes(escapeHtml(point.t)), `${locale}: trust point "${point.t}" missing`);
    }

    // 350-550 words of useful copy, per the brief - the page's own content,
    // not the header, the menus and the footer that every page repeats.
    const main = /<main[^>]*>([\s\S]*?)<\/main>/.exec(html)[1];
    const words_ = main.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ').trim().split(' ').length;
    // The ceiling rose from 600 when the owner added a service card and a
    // second hero link (brief, December 2026).
    assert.ok(words_ >= 320 && words_ <= 640, `${locale}: ${words_} words of homepage copy`);
  }
});

test('the private driver has its own page, its own menu entry and no price', async () => {
  for (const locale of LOCALES) {
    const head = /<header class="site-head">([\s\S]*?)<\/header>/
      .exec(await read(fileFor(url('home', locale))))[1];
    // The brief puts the three customer paths in the services menu.
    assert.ok(head.includes(`href="${serviceUrl('personalDriver', locale)}"`),
      `${locale}: the private driver is not in the services menu`);
    assert.ok(head.includes(`href="${serviceUrl('relocation', locale)}"`),
      `${locale}: the car transfer is not in the services menu`);
    // A gated service stays out of it.
    for (const key of gatedKeys) {
      assert.equal(head.includes(`href="${serviceUrl(key, locale)}"`), false,
        `${locale}: ${key} is in the menu while gated`);
    }

    // Its own page shows the hourly price of the list.
    const page = await read(fileFor(serviceUrl('personalDriver', locale)));
    const own = /<section class="page-head[\s\S]*?<\/section>/.exec(page)[0];
    assert.ok(own.includes({ fi: '55 €/tunti', en: '€55/hour', sv: '55 €/h' }[locale]), `${locale}: the hourly price`);
  }
});

test('the quote form is six fields, and quotes nothing', async () => {
  const hint = { fi: 'Päivä, kellonaika ja matkustajien määrä', en: 'Date, time and number of passengers', sv: 'Datum, tid och antal passagerare' };
  for (const locale of LOCALES) {
    const html = await read(fileFor(url('booking', locale)));
    const form = /<form class="enquiry-card"[\s\S]*?<\/form>/.exec(html)[0];

    // Exactly the client's six (30 December 2026), in this order.
    const visible = [...form.matchAll(/<(?:input|select|textarea)\b[^>]*>/g)].map((m) => m[0]).filter((x) => !x.includes('type="hidden"'));
    assert.deepEqual(visible.map((x) => /id="([^"]+)"/.exec(x)[1]),
      ['customer_name', 'customer_email', 'customer_phone', 'pickup_location', 'destination', 'notes'], locale);
    assert.deepEqual(visible.map((x) => / required/.test(x)), [true, true, true, true, true, false], locale);
    assert.ok(form.includes(`placeholder="${hint[locale]}"`), `${locale}: the notes hint`);
    assert.match(form, /<input type="hidden" id="service" name="service" value="other">/);

    // Every sold service can be carried in by a link.
    const cfg = JSON.parse(/<script id="booking-config"[^>]*>([\s\S]*?)<\/script>/.exec(html)[1]);
    assert.deepEqual(Object.keys(cfg.services), (locale === 'sv' ? [] : ['chauffeur']).concat(soldKeys), locale);

    assert.equal(/\d+\s*€|€\d/.test(form), false, `${locale}: the quote form shows a price`);
    // And it says what it is: an enquiry, not a booking, answered in 24 hours.
    for (const key of ['enquiryNote', 'submit', 'trustLine', 'promise']) {
      assert.ok(form.includes(escapeHtml(bookingCopy[locale][key])), `${locale}: ${key} is missing`);
    }
  }
  assert.match(await read('pyyda-tarjous/index.html'), /<h1>Pyydä tarjous<\/h1>/);
  assert.match(await read('en/request-a-quote/index.html'), /<h1>Book Now<\/h1>/);
});

test('the confirmation the client specified is on the page and in the email', async () => {
  // Shown only after the API confirms the enquiry arrived - booking.js reveals
  // the panel in its success branch and nowhere else.
  const script = await read('assets/booking.js');
  assert.match(script, /finish\(res\.data\.reference\)/, 'the confirmation is not tied to a successful send');

  // The wording of the 28 October brief: a booking exists on acceptance of the
  // quote, not on the passing of 24 hours.
  const expected = {
    fi: ['Kiitos tarjouspyynnöstäsi!', 'DriveMe-tiimi ottaa sinuun yhteyttä 24 tunnin kuluessa. Varauksesi on vahvistettu vasta, kun hyväksyt tarjouksemme ja saat meiltä kirjallisen vahvistuksen.'],
    en: ['Thank you for your enquiry!', 'The DriveMe team will contact you within 24 hours. Your booking is confirmed only after you accept our quote and receive our written confirmation.'],
    sv: ['Tack för din offertförfrågan!', 'DriveMe-teamet kontaktar dig inom 24 timmar. Din bokning är bekräftad först när du godkänner vår offert och får vår skriftliga bekräftelse.'],
  };
  for (const locale of LOCALES) {
    const html = await read(fileFor(url('booking', locale)));
    const panel = /<div class="done" id="done-panel"[\s\S]*?<\/div>/.exec(html);
    assert.ok(panel, `${locale}: there is no confirmation panel`);
    assert.ok(panel[0].includes('hidden'), `${locale}: the confirmation is visible before anything was sent`);
    for (const line of expected[locale]) {
      assert.ok(panel[0].includes(escapeHtml(line)), `${locale}: the confirmation does not say "${line}"`);
      // The same words in the email, so the two cannot drift apart.
      const mail = customerConfirmation(
        { id: '0123456789abcdef', service: 'relocation', quote_status: 'quote_required', notes: null },
        'https://driveme.fi', locale,
      );
      assert.ok(mail.text.includes(line), `${locale}: the confirmation email does not say "${line}"`);
    }
  }
});

test('the third-party boundary is stated on every service page', async () => {
  for (const s of services) {
    for (const locale of LOCALES) {
      const html = await read(fileFor(serviceUrl(s.key, locale)));
      const boundary = s[locale].boundary.slice(0, 40);
      assert.ok(html.includes(escapeHtml(boundary)),
        `${s.key} (${locale}) does not show its responsibility boundary`);
    }
  }
});

test('every sold service page says the customer does not travel and shows its price', async () => {
  for (const key of soldKeys) {
    const p = listPrice(key);
    const carriesPassengers = SERVICE_PRODUCTS[key].type === 'passenger';
    for (const locale of LOCALES) {
      const html = await read(fileFor(serviceUrl(key, locale)));
      const promise = carriesPassengers ? ui[locale].withPassengers : ui[locale].noPassenger;
      assert.ok(html.includes(escapeHtml(promise)), `${key} (${locale}) does not say who travels`);
      if (p) {
        assert.ok(html.includes(locale === 'en' ? `€${p.amount}` : `${p.amount} €`), `${key} (${locale}) lacks its starting price`);
      } else {
        assert.ok(html.includes(ui[locale].fixedQuote || 'tarjous') || html.includes(words[locale].fixedQuote),
          `${key} (${locale}) does not say it is quoted`);
      }
    }
  }
});

test('prices agree across the price list, the service pages and the schema', async () => {
  for (const locale of ['fi', 'en']) {
    const text = (await read(fileFor(url('pricing', locale)))).replace(/<[^>]+>/g, '');
    const l = priceList[locale];
    for (const s of [l.lead, ...[l.chauffeur, l.ownCar].flatMap((x) => [x.title, x.intro, ...x.rows.flat(), ...x.notes.flat()]),
      ...[l.extra, l.companies].flatMap((x) => [x.title, x.body]), ...l.cancellation.sentences]) {
      assert.ok(text.includes(escapeHtml(s)), `${locale} price list lacks: ${s}`);
    }
    // The terms repeat the same cancellation rules.
    const terms = (await read(fileFor(url('terms', locale)))).replace(/<[^>]+>/g, '');
    for (const s of l.cancellation.sentences) assert.ok(terms.includes(escapeHtml(s)), `${locale} terms lack: ${s}`);
    const own = (await read(fileFor(serviceUrl('personalDriver', locale)))).replace(/<[^>]+>/g, '');
    for (const s of l.ownCar.rows.slice(4, 6).flat()) assert.ok(own.includes(escapeHtml(s)), `${locale} own-car page lacks: ${s}`);
  }
  for (const key of soldKeys) {
    const p = listPrice(key);
    const html = await read(fileFor(serviceUrl(key, 'fi')));
    const json = JSON.parse(/<script type="application\/ld\+json">\s*([\s\S]*?)\s*<\/script>/.exec(html)[1]);
    const svc = json.find((n) => n['@type'] === 'Service');
    if (p) {
      assert.equal(svc.offers.price, String(p.amount), `${key} schema price`);
    } else {
      // Quoted per route: the schema must not invent a figure either.
      assert.equal(svc.offers, undefined, `${key} publishes a price it does not have`);
    }
  }
});

test('a gated service offers no booking CTA, no price and says why', async () => {
  for (const key of gatedKeys) {
    for (const locale of LOCALES) {
      const html = await read(fileFor(serviceUrl(key, locale)));
      for (const l of LOCALES) {
        assert.equal(html.includes(`href="${url('booking', l)}?${words[l].params.service}=${key}"`), false,
          `${key} (${locale}) links to the booking form while gated`);
      }
      // Either notice is acceptable: one gate waits on the licence and
      // insurance position, the other on the vehicle and the people to drive it.
      assert.match(html, /(odottaa viranomais|awaiting regulatory|odottaa kaluston|awaiting confirmation of the vehicle|inväntar bekräftelse)/i,
        `${key} (${locale}) does not say it is awaiting clearance`);
      assert.equal(html.includes('"offers"'), false, `${key} (${locale}) schema claims a bookable offer`);
    }
  }
});

test('an ungated service does offer a booking CTA', async () => {
  assert.ok(soldKeys.length >= 6, 'the car-move catalogue should be bookable');
  for (const key of soldKeys) {
    const html = await read(fileFor(serviceUrl(key, 'fi')));
    const want = key === 'business'
      ? `href="${url('booking', 'fi')}?palvelu=business"`
      : `href="${url('booking', 'fi')}?palvelu=${key}"`;
    assert.ok(html.includes(want), `${key} has no request CTA`);
  }
});

test('service pages carry Service, BreadcrumbList and FAQPage schema', async () => {
  const html = await read(fileFor(serviceUrl('workshopTransfer', 'fi')));
  const json = JSON.parse(/<script type="application\/ld\+json">\s*([\s\S]*?)\s*<\/script>/.exec(html)[1]);
  const types = json.map((n) => n['@type']);
  assert.deepEqual(types, ['LocalBusiness', 'Service', 'BreadcrumbList', 'FAQPage']);
  // §11.1: no invented ratings.
  assert.equal(html.includes('aggregateRating'), false);
});

test('the sitemap lists every indexable page and no noindex one', async () => {
  const xml = await read('sitemap.xml');
  for (const p of pages) {
    const loc = `<loc>https://driveme.fi${p.path}</loc>`;
    if (noindexIds.has(p.id)) {
      assert.equal(xml.includes(loc), false, `${p.path} must not be in the sitemap`);
    } else {
      assert.ok(xml.includes(loc), `${p.path} is missing from the sitemap`);
    }
  }
});

test('every service page states the service area', async () => {
  for (const key of soldKeys) {
    for (const locale of LOCALES) {
      const html = await read(fileFor(serviceUrl(key, locale)));
      const cities = words[locale].cities;
      assert.ok(html.includes(cities.join(', ')), `${key} (${locale}) does not state the service area`);
    }
  }
});

test('the sitemap labels each language correctly and names a default', async () => {
  const xml = await read('sitemap.xml');
  const home = /<url>\s*<loc>https:\/\/driveme\.fi\/<\/loc>([\s\S]*?)<\/url>/.exec(xml);
  assert.ok(home, 'the homepage is missing from the sitemap');
  for (const locale of LOCALES) {
    const tag = `hreflang="${locale === 'fi' ? 'fi-FI' : locale === 'en' ? 'en-FI' : 'sv-FI'}" href="https://driveme.fi${url('home', locale)}"`;
    assert.ok(home[1].includes(tag), `the sitemap mislabels ${locale}: ${home[1]}`);
  }
  assert.ok(home[1].includes('hreflang="x-default" href="https://driveme.fi/"'), 'no x-default in the sitemap');
  // No language may be claimed twice: that voids the whole cluster.
  for (const tag of ['fi-FI', 'en-FI', 'sv-FI']) {
    assert.equal((home[1].match(new RegExp(`hreflang="${tag}"`, 'g')) || []).length, 1, `${tag} is claimed twice`);
  }
});

test('llms.txt tells an assistant what we sell, at the price we charge', async () => {
  const txt = await read('llms.txt');
  assert.match(txt, /^# DriveMe/, 'llms.txt has no title');
  assert.ok(txt.includes(brandCoverage), 'llms.txt does not state the service area');
  for (const key of soldKeys) {
    const path = url(`service:${key}`, 'fi');
    assert.ok(txt.includes(`https://driveme.fi${path}`), `llms.txt omits ${key}`);
  }
  // Prices in it come from the same file the pages and the API use.
  for (const key of ['oneWay', 'serviceRun']) {
    assert.ok(txt.includes(`from ${PRODUCTS[key].from} €`), `llms.txt lost the ${key} price`);
  }
  // A transfer quoted per route must never carry an invented figure.
  // llms.txt link notes use the `: ` separator the llmstxt.org format reads.
  assert.match(txt, /Toimipisteiden välinen siirto\]\([^)]*\): [^\n€]*quoted individually\./);
});

test('robots.txt keeps operational surfaces out and lets AI search in', async () => {
  const txt = await read('robots.txt');
  for (const path of ['/admin', '/track', '/driver', '/legacy', ...LOCALES.map((l) => url('booking', l))]) {
    assert.ok(txt.includes(`Disallow: ${path}`), `robots.txt does not disallow ${path}`);
  }
  // The host blocks it too, so a form URL that leaks is noindex either way.
  const netlify = await read('netlify.toml');
  for (const l of LOCALES) assert.ok(netlify.includes(`for = "${url('booking', l)}*"`), `netlify.toml does not noindex the ${l} form`);
  assert.match(txt, /User-agent: OAI-SearchBot\nAllow: \//);
  assert.ok(txt.includes('Sitemap: https://driveme.fi/sitemap.xml'));
});

test('the archived homepage is kept but marked noindex', async () => {
  const html = await read('legacy/index.html');
  assert.match(html, /<meta name="robots" content="noindex,nofollow">/);
});

test('the 404 page is a real page and claims no canonical of its own', async () => {
  const html = await read('404.html');
  assert.equal(html.includes('<link rel="canonical"'), false);
  assert.match(html, /<meta name="robots" content="noindex/);
  assert.match(html, /Sivua ei löytynyt/);
});

test('every page carries the 2026 logo, favicon and share image', async () => {
  for (const p of pages) {
    const html = await read(fileFor(p.path));
    assert.ok(html.includes('src="/assets/brand/driveme-logo-v2.png"'), `${p.path} header logo`);
    assert.ok(html.includes('src="/assets/brand/driveme-logo-v2-on-navy.png"'), `${p.path} footer logo`);
    assert.ok(html.includes('href="/assets/icons-v2/favicon-32.png"'), `${p.path} favicon`);
    assert.ok(html.includes('/assets/icons-v2/social-1200x630.png'), `${p.path} share image`);
    assert.equal(/driveme-navbar-(light|dark)\.png|driveme-social-logo\.png|driveme-icon-512\.png/.test(html), false,
      `${p.path} still points at the old artwork`);
  }
  for (const app of ['admin.html', 'driver.html', 'track.html']) {
    assert.ok((await read(app)).includes('/assets/icons-v2/favicon-32.png'), `${app} favicon`);
  }
  const manifest = JSON.parse(await read('site.webmanifest'));
  for (const icon of manifest.icons) await access(join(ROOT, icon.src));
  for (const f of ['favicon.ico', 'assets/icons-v2/apple-touch-icon.png', 'assets/icons-v2/social-1200x630.png',
    'assets/brand/driveme-logo-v2.png', 'assets/brand/driveme-logo-v2-on-navy.png']) {
    await access(join(ROOT, f));
  }
});

test('the footer lists both email addresses with their purpose', async () => {
  for (const p of pages) {
    const html = await read(fileFor(p.path));
    const foot = /<footer class="site-foot">([\s\S]*?)<\/footer>/.exec(html)[1];
    assert.ok(foot.includes('href="mailto:asiakaspalvelu@driveme.fi"'), `${p.path} footer lacks the customer-service email`);
    assert.ok(foot.includes('href="mailto:info@driveme.fi"'), `${p.path} footer lacks info@driveme.fi`);
    assert.ok(foot.includes(`<dt>${escapeHtml(ui[p.locale].serviceEmailLabel)}</dt>`), `${p.path} footer label`);
  }
  const contact = await read(fileFor(url('contact', 'fi')));
  assert.ok(contact.includes('<dt>Asiakaspalvelu</dt><dd><a href="mailto:asiakaspalvelu@driveme.fi">'), 'contact page lists customer service');
  const home = await read('index.html');
  assert.ok(home.includes('"contactType":"customer service","email":"asiakaspalvelu@driveme.fi"'), 'schema contact point');
});

/** How each language names itself in the switch. */
const LANG_NAMES = { fi: 'Suomi', en: 'English', sv: 'Svenska' };

test('every page offers all three languages and keeps you on the same page', async () => {
  for (const p of pages) {
    const html = await read(fileFor(p.path));
    const head = /<header class="site-head">([\s\S]*?)<\/header>/.exec(html)[1];
    assert.match(html, new RegExp(`<html lang="${p.locale}"[ >]`), `${p.path} is not marked as ${p.locale}`);
    // The service area is named in the page's own language: Helsingfors, not Helsinki.
    const cities = words[p.locale].cities.join(' · ');
    assert.ok(html.includes(`<p class="topbar-note">${cities}</p>`), `${p.path} names the area in another language`);
    assert.ok(html.includes(`<p class="foot-area">${cities}</p>`), `${p.path} footer names the area in another language`);

    // The header switch and the copy inside the phone menu, both complete.
    for (const cls of ['lang-head', 'lang-sheet']) {
      const at = head.indexOf(`<nav class="lang ${cls}"`);
      assert.ok(at >= 0, `${p.path} has no ${cls} language switch`);
      const sw = head.slice(at, head.indexOf(`</nav>`, at));
      for (const l of LOCALES) {
        assert.ok(sw.includes(`data-lang="${l}"`), `${p.path} (${cls}) does not offer ${l}`);
      }
      assert.ok(sw.includes(`data-lang="${p.locale}" aria-current="true"`), `${p.path} (${cls}) marks no current language`);
      // Each language names itself, so a visitor recognises their own.
      for (const l of LOCALES) assert.ok(sw.includes(`>${LANG_NAMES[l]}</span>`), `${p.path} (${cls}) does not name ${l} in ${l}`);
      // Same page, other language - not a dump back to the front page.
      const target = routes[p.id] ? routes[p.id] : null;
      if (target) {
        for (const l of LOCALES) assert.ok(sw.includes(`href="${target[l] || url('home', l)}"`), `${p.path} (${cls}) sends ${l} elsewhere`);
      }
    }

    // The header shows which language you are reading before it is opened.
    const trigger = head.slice(head.indexOf('<button type="button" class="lang-trigger"'));
    assert.ok(trigger.startsWith('<button type="button" class="lang-trigger" aria-expanded="false"'), `${p.path} has no language trigger`);
    assert.ok(trigger.slice(0, trigger.indexOf('</button>')).includes(`<span>${p.locale.toUpperCase()}</span>`), `${p.path} trigger does not show ${p.locale}`);
  }
});

test('the expired offer is gone, and its addresses lead to the price list', async () => {
  const toml = await read('netlify.toml');
  for (const [from, to] of [['/uuden-asiakkaan-etu/', '/hinnasto/'], ['/en/new-customer-offer/', '/en/pricing/'], ['/sv/nykundserbjudande/', '/sv/priser/']]) {
    assert.ok(toml.includes(`from = "${from}"\n  to = "${to}"\n  status = 301`), from);
    await assert.rejects(access(join(ROOT, from.slice(1), 'index.html')), from);
    for (const p of pages) assert.equal((await read(fileFor(p.path))).includes(from), false, `${p.path} links to ${from}`);
  }
});

test('no page shows a price or a charge that has been withdrawn', async () => {
  for (const p of pages) {
    const text = (await read(fileFor(p.path))).replace(/<[^>]+>/g, ' ');
    assert.equal(/\b(169|199) €|€(169|199)\b|\b35 €|€35\b|[+] ?15 ?%/.test(text), false, `${p.path} shows an old price`);
    assert.equal(/<(del|s|strike)>/.test(text), false);
  }
});

test('the blog pages list the articles themselves, without a script', async () => {
  const xml = await read('sitemap.xml');
  for (const locale of LOCALES) {
    const html = await read(fileFor(url('blog', locale)));
    assert.match(html, /<ul class="blog-list"/, `${locale}: no article list`);
    assert.equal(/<script[^>]+src="https?:/.test(html), false, `${locale}: a third-party script is back`);
    // An ordinary indexable page, linked from the footer.
    assert.ok(html.includes(`<link rel="canonical" href="https://driveme.fi${url('blog', locale)}">`), `${locale}: the blog has no canonical`);
    assert.equal(/<meta name="robots"[^>]*noindex/.test(html), false, `${locale}: the blog is noindexed`);
    assert.ok(xml.includes(`<loc>https://driveme.fi${url('blog', locale)}</loc>`), `${locale} blog is missing from the sitemap`);
  }
});

test('every page footer carries the office address, linked to the map', async () => {
  const { office } = brand;
  for (const p of pages) {
    const html = await read(fileFor(p.path));
    const foot = /<footer class="site-foot">([\s\S]*?)<\/footer>/.exec(html)[1];
    assert.ok(foot.includes(escapeHtml(office.street)), `${p.path} footer has no street address`);
    assert.ok(foot.includes(`${office.postalCode} ${office.city}`), `${p.path} footer has no postcode and town`);
    // One link, to the map, opened without handing over the opener window.
    assert.ok(foot.includes(`href="${escapeHtml(office.maps)}" target="_blank" rel="noopener"`),
      `${p.path} address is not a safe link to the map`);
    assert.ok(foot.includes(`<dt>${escapeHtml(ui[p.locale].officeLabel)}</dt>`),
      `${p.path} address is not labelled in ${p.locale}`);
  }
  // And the same address as a real postal address in the schema.
  const home = await read(fileFor(url('home', 'fi')));
  const json = JSON.parse(/<script type="application\/ld\+json">\s*([\s\S]*?)\s*<\/script>/.exec(home)[1]);
  const biz = [].concat(json).find((n) => n['@type'] === 'LocalBusiness');
  assert.equal(biz.address.streetAddress, office.street, 'the schema has no street address');
  assert.equal(biz.address.postalCode, office.postalCode, 'the schema has no postcode');
  assert.equal(biz.address.addressLocality, office.city, 'the schema names the wrong town');
  assert.equal(biz.hasMap, office.maps, 'the schema has no map link');
});

test('every page footer links the social profiles, and the schema claims them', async () => {
  for (const p of pages) {
    const html = await read(fileFor(p.path));
    for (const s of brand.social) {
      assert.ok(html.includes(`href="${s.href}"`), `${p.path} footer does not link ${s.label}`);
    }
    // Opened in a new tab, and never handed the opener window.
    assert.match(html, /class="foot-social"/, `${p.path} has no social row`);
    assert.equal(/foot-social[\s\S]{0,400}target="_blank"(?![^>]*rel="noopener")/.test(html), false,
      `${p.path} opens a social profile without rel="noopener"`);
  }
  // The same two addresses, told to search engines as one organisation.
  const home = await read(fileFor(url('home', 'fi')));
  const json = JSON.parse(/<script type="application\/ld\+json">\s*([\s\S]*?)\s*<\/script>/.exec(home)[1]);
  const biz = [].concat(json).find((n) => n['@type'] === 'LocalBusiness');
  assert.deepEqual(biz.sameAs, brand.social.map((s) => s.href), 'the schema does not claim the profiles');
  // Nothing plain-http on an https page.
  for (const s of brand.social) assert.match(s.href, /^https:\/\//, `${s.label} is not an https link`);
});

test('the header marks the section the page actually belongs to', async () => {
  // One service page used to mark "Vehicle transfers" whatever it was, so the
  // service transfer page claimed to be somewhere it was not.
  const expected = {
    // Since the 28 October brief every service page but the business hub
    // belongs to the Services menu.
    workshopTransfer: 'services',
    chauffeur: 'services',
    business: 'business',
    branchTransfer: 'services',
    homeDelivery: 'services',
    purchasedCarPickup: 'services',
    relocation: 'services',
    personalDriver: 'services',
  };
  for (const key of soldKeys) {
    for (const locale of LOCALES) {
      const html = await read(fileFor(serviceUrl(key, locale)));
      const head = /<header class="site-head">([\s\S]*?)<\/header>/.exec(html)[1];
      const marked = [...head.matchAll(/(?:aria-current="page"|data-current="true")/g)].length;
      assert.equal(marked, 1, `${key} (${locale}) marks ${marked} nav items`);

      const want = nav[locale].find((n) => n.key === expected[key]).label;
      const around = head.slice(Math.max(0, head.search(/aria-current="page"|data-current="true"/) - 200));
      assert.ok(around.includes(escapeHtml(want)), `${key} (${locale}) should mark ${want}`);
    }
  }
});

test('the homepage hero is a photograph, preloaded, in two widths', async () => {
  for (const locale of LOCALES) {
    const html = await read(fileFor(url('home', locale)));
    const hero = /<div class="hero-bg"[\s\S]*?<\/div>/.exec(html);
    assert.ok(hero, `${locale} homepage has no hero background`);

    // The reel is gone: no video element, no .mp4 anywhere on the page.
    assert.equal(/<video/.test(html), false, `${locale} homepage still carries a video`);
    assert.equal(/\.mp4/.test(html), false, `${locale} homepage still references the reel`);

    const img = /<img class="hero-photo"[^>]*>/.exec(hero[0]);
    assert.ok(img, `${locale} hero has no photograph`);
    assert.match(img[0], /fetchpriority="high"/, `${locale} hero photo is not prioritised`);
    assert.match(img[0], /width="1600" height="900"/, `${locale} hero photo reserves no space`);
    assert.match(img[0], /srcset="[^"]*1000w,[^"]*1600w"/, `${locale} hero photo has no small variant`);
    assert.ok(hero[0].includes('<span class="hero-scrim">'), `${locale} hero lost its scrim`);

    // Preloaded, because it is the largest paint on the page.
    assert.match(html, /<link rel="preload" as="image" href="\/assets\/hero-chauffeur-2026\.jpg"[^>]*imagesrcset=/,
      `${locale} hero photo is not preloaded`);
  }

  // Both files exist and stay small enough to be a hero, not a download.
  for (const [file, limit] of [['assets/hero-chauffeur-2026.jpg', 400], ['assets/hero-chauffeur-2026-1000.jpg', 200]]) {
    const { size } = await stat(join(ROOT, file));
    assert.ok(size > 0 && size < limit * 1024, `${file} is ${Math.round(size / 1024)}kB, over the ${limit}kB budget`);
  }
});

test('the detailed B2B content lives on the business page, not the homepage', async () => {
  // "Put detailed B2B information on its own page" (brief, 28 Oct 2026).
  for (const locale of LOCALES) {
    const html = await read(fileFor(url('home', locale)));
    assert.equal(/<li class="svc-tile/.test(html), false, `${locale}: the photo mosaic is back on the homepage`);
    assert.equal(/<article class="path">/.test(html), false, `${locale}: the four-card B2B block is back`);

    // And the business page still carries them.
    const biz = await read(fileFor(serviceUrl('business', locale)));
    for (const key of ['branchTransfer', 'homeDelivery', 'purchasedCarPickup']) {
      assert.ok(biz.includes(`href="${serviceUrl(key, locale)}"`), `${locale}: the business page lost ${key}`);
    }
  }
});

/** The part of a heading before its *accent*: that much is contiguous text in
    the rendered HTML, while the accent itself sits inside an <em>. */
function plainAccent(title) {
  return title.split('*')[0].trim() || title.replace(/\*/g, '');
}

function escapeHtml(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
