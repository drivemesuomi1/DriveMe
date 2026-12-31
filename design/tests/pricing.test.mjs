import test from 'node:test';
import assert from 'node:assert/strict';

import {
  quote, premiumsFor, productFor, servicesOfType,
  PRODUCTS, CHAUFFEUR, OWN_DRIVER, COMPANY, listPrice, WAITING, PREMIUMS, CANCELLATION, SERVICE_PRODUCTS,
} from '../api/_lib/pricing.js';

/* A Tuesday and a Saturday at 10:00 Helsinki time, expressed in UTC so the
   test says the same thing on a CI box in another zone. Finland is UTC+3 in
   September (EEST), so 07:00Z is 10:00 local. */
const TUE_10 = new Date('2026-09-08T07:00:00Z');
const SAT_10 = new Date('2026-09-12T07:00:00Z');
const SUN_10 = new Date('2026-09-13T07:00:00Z');
const TUE_23 = new Date('2026-09-08T20:00:00Z');   // 23:00 local
const XMAS_10 = new Date('2026-12-25T08:00:00Z');  // 10:00 local, UTC+2 in winter
const WEEK_EARLIER = new Date('2026-09-01T07:00:00Z');

test('the prices are the owner\'s list of 30 December 2026', () => {
  assert.equal(PRODUCTS.oneWay.from, 89);
  assert.equal(PRODUCTS.inspection.from, 129);
  assert.equal(PRODUCTS.waitReturn.from, 129);
  assert.equal(PRODUCTS.serviceRun.from, 149);
  assert.equal(PRODUCTS.pickupReturn.from, 149);
  const { toAirport, fromAirport, singleTripFrom, hour, minHours, day, porvooFrom, tampereTurkuFrom, kmPerHour, extraKm, waitFee, waitUnitMinutes } = CHAUFFEUR;
  assert.deepEqual([toAirport, fromAirport, singleTripFrom, hour, minHours, day, porvooFrom, tampereTurkuFrom, kmPerHour, extraKm, waitFee, waitUnitMinutes],
    [99, 119, 89, 79, 3, 590, 149, 390, 20, '1.50', 20, 15]);
  assert.deepEqual(OWN_DRIVER, { homeFrom: 119, hour: 55, minHours: 3 });
  assert.deepEqual([WAITING.unitFee, WAITING.unitMinutes, WAITING.waitReturnIncludedMinutes, WAITING.pickupIncludedMinutes], [25, 30, 60, 15]);
  assert.deepEqual(COMPANY, { minTrips: 5, discountPct: 10 });
  assert.deepEqual(PREMIUMS, { night: { pct: 25, fromHour: 22, toHour: 6 }, sunday: { pct: 25 }, publicHoliday: { pct: 25 } });
  assert.deepEqual(listPrice('chauffeur'), { amount: 89, from: true, per: 'job' });
});

test('journeys are quoted per route; car moves have a starting price', () => {
  // Carrying people is quoted, never listed: the customer's own car under
  // `journey`, our car and driver under `chauffeur`.
  for (const key of servicesOfType('passenger')) {
    const product = PRODUCTS[SERVICE_PRODUCTS[key].default];
    assert.ok(['journey', 'chauffeur'].includes(SERVICE_PRODUCTS[key].default), key);
    assert.equal(product.quote, true, `${key} is never auto-priced`);
    assert.equal(product.from, null, `${key} carries no list price`);
  }
  // The business transfers are quoted by route, schedule and volume; the
  // general move and the service transfer keep their published prices.
  for (const key of ['relocation', 'workshopTransfer']) {
    assert.equal(PRODUCTS[SERVICE_PRODUCTS[key].default].quote, false, `${key} should have a list price`);
  }
  for (const key of ['branchTransfer', 'homeDelivery', 'purchasedCarPickup']) {
    assert.equal(PRODUCTS[SERVICE_PRODUCTS[key].default].quote, true, `${key} must be quoted, not priced`);
    assert.equal(PRODUCTS[SERVICE_PRODUCTS[key].default].from, null, `${key} carries no list price`);
  }
});

test('a standard run is priced from the published starting price', () => {
  const q = quote({ product: 'waitReturn', when: TUE_10, now: WEEK_EARLIER });
  assert.equal(q.quoteOnly, false);
  assert.equal(q.from, PRODUCTS.waitReturn.from);
  assert.equal(q.total, 129);
  assert.equal(q.indicative, true);
});

test('the catalogue splits into what is sold', () => {
  // The six offers of the 8 October 2026 brief: four primary transfers, the
  // general transfer, and the private driver as the one passenger service.
  assert.deepEqual(servicesOfType('general_move'),
    ['branchTransfer', 'homeDelivery', 'purchasedCarPickup', 'relocation']);
  assert.deepEqual(servicesOfType('appointment_run'), ['workshopTransfer']);
  // Two passenger services since the 28 October brief: the customer's own car
  // (personalDriver) and ours with a driver (chauffeur, gated until supply is
  // confirmed). Both are quoted, never listed.
  assert.deepEqual(servicesOfType('passenger'), ['personalDriver', 'chauffeur']);
  assert.deepEqual(servicesOfType('business'), ['business']);
});

test('the product follows the service and shape, never a free choice', () => {
  assert.equal(productFor('workshopTransfer', 'waitReturn'), 'waitReturn');
  assert.equal(productFor('workshopTransfer', 'pickupReturn'), 'serviceRun');
  assert.equal(productFor('workshopTransfer', 'oneWay'), 'oneWay');
  assert.equal(productFor('relocation', 'oneWay'), 'oneWay');
  assert.equal(productFor('relocation', 'pickupReturn'), 'pickupReturn');
  assert.equal(productFor('branchTransfer', 'oneWay'), 'transfer');
  // An unknown or unsupported shape falls back to the service's own default.
  assert.equal(productFor('workshopTransfer', 'bogus'), 'serviceRun');
  assert.equal(productFor('relocation', 'waitReturn'), 'oneWay');
  assert.equal(productFor('nope', 'oneWay'), null);
});

test('there is no distance surcharge anywhere in the quote', () => {
  const q = quote({ product: 'pickupReturn', when: TUE_10, now: WEEK_EARLIER });
  // The §12 audit removed the "beyond the metro area" charge outright: a long
  // route becomes a manual fixed quote, never a per-kilometre add-on.
  assert.deepEqual(q.lines.map((l) => l.key), ['base']);
  assert.equal(q.total, PRODUCTS.pickupReturn.from);
});

test('a route outside the launch service area becomes a manual fixed quote', () => {
  const q = quote({ product: 'oneWay', outsideArea: true, when: TUE_10, now: WEEK_EARLIER });
  assert.equal(q.quoteOnly, true);
  assert.equal(q.total, null);
  assert.equal(q.from, null);
});

test('quote-only products never invent a total', () => {
  for (const key of ['journey', 'longDistance', 'corporate']) {
    const q = quote({ product: key, when: TUE_10, now: WEEK_EARLIER });
    assert.equal(q.quoteOnly, true, key);
    assert.equal(q.total, null, key);
  }
});

test('a journey is quoted by hand, whatever else the request carries', () => {
  const q = quote({ product: 'journey', waitMinutes: 90, when: TUE_23, now: WEEK_EARLIER });
  assert.equal(q.quoteOnly, true);
  assert.equal(q.total, null);
  assert.deepEqual(q.lines, [], 'no premium or waiting line on a quoted journey');
});

test('waiting beyond the included hour costs 25 € for each started 30 minutes', () => {
  const inside = quote({ product: 'waitReturn', waitMinutes: 60, when: TUE_10, now: WEEK_EARLIER });
  assert.equal(inside.total, PRODUCTS.waitReturn.from);

  const over = quote({ product: 'waitReturn', waitMinutes: 70, when: TUE_10, now: WEEK_EARLIER });
  const waitLine = over.lines.find((l) => l.key === 'waiting');
  assert.equal(waitLine.minutes, 30, 'part of a unit bills the whole unit');
  assert.equal(waitLine.amount, 25);
});

test('the first 15 minutes at pickup are free on an own-car move', () => {
  assert.equal(quote({ product: 'oneWay', waitMinutes: 15, when: TUE_10 }).total, 89);
  assert.equal(quote({ product: 'oneWay', waitMinutes: 16, when: TUE_10 }).total, 89 + 25);
});

test('wait-and-return and the inspection run include a full hour of waiting', () => {
  for (const product of ['waitReturn', 'inspection']) {
    const q = quote({ product, waitMinutes: WAITING.waitReturnIncludedMinutes, when: TUE_10, now: WEEK_EARLIER });
    assert.equal(q.total, PRODUCTS[product].from, product);
    assert.equal(q.lines.some((l) => l.key === 'waiting'), false, product);
  }
});

test('night, Sunday and public holidays cost more; Saturday and short notice do not', () => {
  assert.deepEqual(premiumsFor(TUE_23, WEEK_EARLIER).map((p) => p.key), ['night']);
  assert.deepEqual(premiumsFor(SAT_10), []);
  assert.deepEqual(premiumsFor(SUN_10).map((p) => p.key), ['sunday']);
  assert.deepEqual(premiumsFor(XMAS_10, WEEK_EARLIER).map((p) => p.key), ['publicHoliday']);

  assert.deepEqual(premiumsFor(TUE_10), []);
});

test('premiums do not stack — only the highest single one is charged', () => {
  // A Sunday night is both; the customer pays once.
  const sunNight = new Date('2026-09-13T20:00:00Z');  // Sun 23:00 local
  const applied = premiumsFor(sunNight, WEEK_EARLIER);
  assert.equal(applied.length, 1);
  assert.equal(applied[0].key, 'night');
  assert.equal(applied[0].pct, PREMIUMS.night.pct);

  const q = quote({ product: 'serviceRun', when: sunNight, now: WEEK_EARLIER });
  const premiumLines = q.lines.filter((l) => l.key === 'premium');
  assert.equal(premiumLines.length, 1);
  const base = PRODUCTS.serviceRun.from;
  assert.equal(q.total, base + base * PREMIUMS.night.pct / 100);
});

test('the premium applies after waiting, so it is a premium on the whole job', () => {
  const q = quote({ product: 'serviceRun', waitMinutes: 45, when: TUE_23, now: WEEK_EARLIER });
  const wait = q.lines.find((l) => l.key === 'waiting').amount;
  const premium = q.lines.find((l) => l.key === 'premium').amount;
  // Rounded to cents: a price the customer sees must be payable.
  const raw = (PRODUCTS.serviceRun.from + wait) * PREMIUMS.night.pct / 100;
  assert.equal(premium, Math.round(raw * 100) / 100);
  assert.equal(q.total, PRODUCTS.serviceRun.from + wait + premium);
});

test('cancellation terms match what the pages publish', () => {
  assert.equal(CANCELLATION.freeBeforeHours, 24);
  assert.equal(CANCELLATION.lateFeePct, 50);
  assert.equal(CANCELLATION.afterDispatchPct, 100);
});

test('every product either has a starting price or is explicitly quote-only', () => {
  for (const [key, p] of Object.entries(PRODUCTS)) {
    assert.equal(
      p.quote === true || typeof p.from === 'number',
      true,
      `${key} must have a price or be quote-only`,
    );
    if (p.quote) assert.equal(p.from, null, `${key} must not carry a price it does not honour`);
  }
});
