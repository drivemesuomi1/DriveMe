/**
 * DriveMe pricing - the single source of truth for every published price.
 *
 * Both the published price list and the server-side quote import this module,
 * so a page can never advertise a number the API does not charge. That drift
 * is exactly what the §12 audit found on the old site (a €10 "beyond metro"
 * line that never reached the total, a €24 demo fare under a €105 minimum,
 * and a €100/month subscription that valued driver time below the list rate).
 *
 * Prices are the owner's list of 30 December 2026, VAT included.
 *
 * Two rules the strategy is explicit about, both enforced below:
 *
 *  1. No geographic surcharge input. The customer never calculates kilometres
 *     "outside a boundary". A route the service area does not cover becomes a
 *     manual fixed quote, not a surcharge the customer has to compute.
 *
 *  2. What we show before confirmation is INDICATIVE: a `from` figure plus
 *     disclosed premium lines. The fixed fee is set by a human in /admin
 *     before the job is confirmed.
 *
 * Change a price here and nowhere else.
 */

export const VAT_INCLUDED = true;         // consumer prices shown incl. VAT
export const CURRENCY = 'EUR';

/**
 * `from` is the list price. It is a starting price ("alkaen") unless
 * `exact: true`. `quote: true` means a request for the product is always
 * answered with a manual fixed quote.
 */
export const PRODUCTS = {
  // One address to another, up to MOVE_MAX_KM.
  oneWay: { from: 89, quote: false, unit: 'job' },
  // Out now, back later: two separate drives.
  pickupReturn: { from: 149, quote: false, unit: 'job' },
  serviceRun: { from: 149, quote: false, unit: 'job' },
  // Collected, up to an hour of waiting, and returned in the same visit.
  waitReturn: { from: 129, exact: true, quote: false, unit: 'job' },
  inspection: { from: 129, exact: true, quote: false, unit: 'job' },
  // A journey with the customer in the car: route, duration and driver
  // logistics differ too much for a list price, so every one is quoted.
  journey: { from: null, quote: true, unit: 'job' },
  // The business transfers (branch to branch, home delivery, purchased-car
  // collection). Route, schedule, volume and the driver's return leg decide
  // the price, so each one is quoted: "Yrityssiirrot hinnoitellaan reitin,
  // aikataulun ja siirtomaaran mukaan."
  transfer: { from: null, quote: true, unit: 'job' },
  longDistance: { from: null, quote: true, unit: 'job' },
  // A driver and a car. The list below (CHAUFFEUR) is published; a request
  // is still answered with a fixed quote.
  chauffeur: { from: null, quote: true, unit: 'job' },
  corporate: { from: null, quote: true, unit: 'contract' },
};

/** The longest car transfer the starting price covers. */
export const MOVE_MAX_KM = 30;

/** Private driver with a car: the published list, per car (1-3 passengers). */
export const CHAUFFEUR = {
  maxPassengers: 3,
  toAirport: 99,
  fromAirport: 119,
  airportWaitMinutes: 60,
  singleTripFrom: 89,
  hour: 79,
  minHours: 3,
  day: 590,
  dayHours: 8,
  porvooFrom: 149,
  tampereTurkuFrom: 390,
  pickupWaitMinutes: 15,
  kmPerHour: 20,
  extraKm: '1.50',
  waitFee: 20,
  waitUnitMinutes: 15,
};

/** A driver in the customer's own car, with the customer on board. */
export const OWN_DRIVER = { homeFrom: 119, hour: 55, minHours: 3 };

/** Companies and hotels that book regularly. */
export const COMPANY = { minTrips: 5, discountPct: 10 };

/** Waiting on jobs in the customer's own car. */
export const WAITING = {
  // At pickup, on every other own-car job.
  pickupIncludedMinutes: 15,
  // An inspection, or a service visit where the driver waits.
  waitReturnIncludedMinutes: 60,
  // Beyond that: a fee for each started unit.
  unitFee: 25,
  unitMinutes: 30,
};

/**
 * One extra charge: nights, Sundays and public holidays. It is charged once,
 * however many of them apply. Saturdays and short notice cost nothing extra.
 */
export const PREMIUMS = {
  night: { pct: 25, fromHour: 22, toHour: 6 },
  sunday: { pct: 25 },
  publicHoliday: { pct: 25 },
};

/** Cancellation terms, in machine-readable form. */
export const CANCELLATION = {
  freeBeforeHours: 24,
  lateFeePct: 50,
  // The driver has left, or the passenger does not arrive.
  afterDispatchPct: 100,
};

/**
 * Finnish public holidays that fall on a fixed date. Moving feasts (Easter,
 * Midsummer, Ascension) are deliberately not computed here: the indicative
 * quote must never be *more* than the confirmed fee, so a missed holiday
 * simply means ops adds the premium when confirming.
 */
const FIXED_HOLIDAYS = ['01-01', '05-01', '12-06', '12-24', '12-25', '12-26'];

export const SERVICE_TZ = 'Europe/Helsinki';

/** Wall-clock parts of an instant in the service timezone. */
export function serviceParts(date) {
  const fmt = new Intl.DateTimeFormat('en-GB', {
    timeZone: SERVICE_TZ,
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', weekday: 'short', hour12: false,
  });
  const p = Object.fromEntries(fmt.formatToParts(date).map((x) => [x.type, x.value]));
  return {
    date: `${p.year}-${p.month}-${p.day}`,
    monthDay: `${p.month}-${p.day}`,
    hour: Number(p.hour === '24' ? '0' : p.hour),
    minute: Number(p.minute),
    weekday: p.weekday,                       // Mon, Tue, ...
  };
}

/**
 * Which premiums apply to a job.
 * @param {Date} when     scheduled pickup
 */
export function premiumsFor(when) {
  const out = [];
  if (!(when instanceof Date) || Number.isNaN(when.getTime())) return out;
  const p = serviceParts(when);

  if (p.hour >= PREMIUMS.night.fromHour || p.hour < PREMIUMS.night.toHour) {
    out.push({ key: 'night', pct: PREMIUMS.night.pct });
  }
  if (p.weekday === 'Sun') {
    out.push({ key: 'sunday', pct: PREMIUMS.sunday.pct });
  }
  if (FIXED_HOLIDAYS.includes(p.monthDay)) {
    out.push({ key: 'publicHoliday', pct: PREMIUMS.publicHoliday.pct });
  }
  // A job can qualify for several; charge the single highest rather than
  // stacking them into a number no customer would accept.
  if (out.length <= 1) return out;
  return [out.reduce((a, b) => (b.pct > a.pct ? b : a))];
}

/**
 * The indicative DriveMe fee for a request.
 *
 * @param {object} input
 * @param {string} input.product      key of PRODUCTS
 * @param {number} [input.hours]      personal-driver hours
 * @param {number} [input.waitMinutes] expected waiting the customer asked for
 * @param {Date}   [input.when]       scheduled pickup
 * @param {boolean}[input.outsideArea] route leaves the launch service area
 * @returns {{quoteOnly:boolean, from:number|null, lines:Array, total:number|null, indicative:true}}
 */
export function quote(input) {
  const product = PRODUCTS[input.product];
  if (!product) throw new Error(`unknown product: ${input.product}`);

  // Outside the launch service area, or a product that has no list price:
  // one manual fixed quote, never a computed guess.
  if (product.quote || input.outsideArea) {
    return { quoteOnly: true, from: null, lines: [], total: null, indicative: true };
  }

  const lines = [];
  let base;
  if (product.unit === 'hour') {
    const hours = Math.max(product.minHours || 1, Math.ceil((input.hours || 0) * 2) / 2);
    base = hours * product.from;
    lines.push({ key: 'driverTime', hours, rate: product.from, amount: base });
  } else {
    base = product.from;
    lines.push({ key: 'base', product: input.product, amount: base });
  }

  // Waiting the customer has already asked for, beyond what the product includes.
  const included = input.product === 'waitReturn' || input.product === 'inspection'
    ? WAITING.waitReturnIncludedMinutes
    : WAITING.pickupIncludedMinutes;
  const extraWait = Math.max(0, (input.waitMinutes || 0) - included);
  if (extraWait > 0) {
    const units = Math.ceil(extraWait / WAITING.unitMinutes);
    const amount = units * WAITING.unitFee;
    lines.push({ key: 'waiting', minutes: units * WAITING.unitMinutes, amount });
    base += amount;
  }

  const premiums = premiumsFor(input.when);
  for (const pr of premiums) {
    const amount = round2((base * pr.pct) / 100);
    lines.push({ key: 'premium', premium: pr.key, pct: pr.pct, amount });
  }

  const total = round2(lines.reduce((sum, l) => sum + l.amount, 0));
  return { quoteOnly: false, from: product.from, lines, total, indicative: true };
}

function round2(n) {
  return Math.round(n * 100) / 100;
}

/**
 * The service catalogue as the booking flow and the API see it.
 *
 * `type` is the plan's split of what is sold now:
 *   general_move    "Aja autoni toiseen osoitteeseen" - address to address
 *   appointment_run "Vie autoni palveluun" - to an inspection, workshop,
 *                   tyre shop, wash, body shop or dealer
 *   passenger       the customer and their passengers travel in the car,
 *                   driven by us - quoted per route
 *   business        contract lead, priced by quote
 *
 * `shapes` maps each trip shape the customer can pick to the product that
 * prices it; `defaultShape` is preselected. The server derives the product
 * from service + shape through productFor(), so a browser can never choose a
 * cheaper product than the shape it asked for.
 */
const SERVICES = {
  // --- the four primary business transfers (brief, 8 Oct 2026) ----------
  branchTransfer: { type: 'general_move', defaultShape: null, shapes: {}, product: 'transfer' },
  homeDelivery: { type: 'general_move', defaultShape: null, shapes: {}, product: 'transfer' },
  purchasedCarPickup: { type: 'general_move', defaultShape: null, shapes: {}, product: 'transfer' },
  // A booked service trip: outbound, the provider's own work, then the return
  // leg or a driver who waits. Priced from the published list.
  workshopTransfer: {
    type: 'appointment_run', defaultShape: 'pickupReturn',
    shapes: { pickupReturn: 'serviceRun', waitReturn: 'waitReturn', oneWay: 'oneWay' },
  },

  // The general transfer absorbed pickup-and-return and the dealer handover,
  // so it still answers for a move that comes back later.
  relocation: {
    type: 'general_move', defaultShape: 'oneWay',
    shapes: { oneWay: 'oneWay', pickupReturn: 'pickupReturn' },
  },
  personalDriver: { type: 'passenger', defaultShape: null, shapes: {}, product: 'journey' },
  chauffeur: { type: 'passenger', defaultShape: null, shapes: {}, product: 'chauffeur' },
  business: { type: 'business', defaultShape: null, shapes: {}, product: 'corporate' },
};

/** The product that prices a service in a given shape (default shape when unknown). */
export function productFor(service, shape) {
  const s = SERVICES[service];
  if (!s) return null;
  if (s.product) return s.product;
  return s.shapes[shape] || s.shapes[s.defaultShape];
}

/**
 * Per-service summary used by the pages: `default` is the product behind the
 * published "from" price, `allowed` every product the service can be priced
 * as, `shapes` the choices the booking form offers.
 */
export const SERVICE_PRODUCTS = Object.fromEntries(Object.entries(SERVICES).map(([key, s]) => {
  const def = productFor(key, s.defaultShape);
  return [key, {
    type: s.type,
    default: def,
    defaultShape: s.defaultShape,
    shapes: { ...s.shapes },
    allowed: [...new Set([def, ...Object.values(s.shapes)])],
  }];
}));

/**
 * What a service costs on its page, its card and in structured data:
 * { amount, from, per } or null when it is quoted. A service with several
 * products shows the cheapest way to buy that service.
 */
export function listPrice(serviceKey) {
  if (serviceKey === 'personalDriver') return { amount: OWN_DRIVER.hour, from: false, per: 'hour' };
  if (serviceKey === 'chauffeur') return { amount: CHAUFFEUR.singleTripFrom, from: true, per: 'job' };
  if (serviceKey === 'workshopTransfer') return { amount: PRODUCTS.waitReturn.from, from: true, per: 'job' };
  const p = PRODUCTS[SERVICE_PRODUCTS[serviceKey]?.default];
  return p && !p.quote ? { amount: p.from, from: !p.exact, per: 'job' } : null;
}

/**
 * Service keys that were retired when the catalogue was consolidated into the
 * six offers (developer brief, 8 October 2026), and the service that answers
 * for them now. Old deep links - a bookmarked ?palvelu=inspection, a mail
 * campaign, a page Google still has - keep working instead of 400ing.
 */
export const SERVICE_ALIASES = {
  inspection: 'workshopTransfer',
  workshop: 'workshopTransfer',
  tyre: 'workshopTransfer',
  wash: 'workshopTransfer',
  glass: 'workshopTransfer',
  pickupReturn: 'relocation',
  dealer: 'relocation',
  journey: 'personalDriver',
  safeRideHome: 'personalDriver',
  airport: 'personalDriver',
};

/** The live service key for whatever the caller asked for. */
export const resolveService = (key) => SERVICE_ALIASES[key] || key;

/** Service keys by type, in catalogue order. */
export function servicesOfType(type) {
  return Object.keys(SERVICES).filter((k) => SERVICES[k].type === type);
}
