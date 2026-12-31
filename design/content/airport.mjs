/**
 * Lentokenttäkuljetus / Helsinki Airport transfer: the private driver with a
 * car, for the one trip people search for most.
 *
 * Source: "DriveMe: chauffeur main page and Google steps", version 2 (owner,
 * 30 December 2026), section 7. FINAL COPY: do not reword it here. The figures
 * come from api/_lib/pricing.js. `note` repeats the owner's own sentences from
 * the chauffeur page, so nobody meets the night price only in the quote.
 *
 * Finnish and English only: the owner has not written a Swedish page. Headings
 * and form labels come from content/chauffeur.mjs.
 */

import { CHAUFFEUR as C } from '../api/_lib/pricing.js';

export const airport = {
  fi: {
    slug: 'lentokenttakuljetus',
    nav: 'Lentokenttäkuljetus',
    title: 'Lentokenttäkuljetus Helsinki-Vantaa, kiinteä hinta | DriveMe',
    description: `Yksityinen lentokenttäkuljetus premium-autolla. Kentälle ${C.toAirport} €, kentältä ${C.fromAirport} € nimikyltin ja 60 minuutin odotuksen kanssa. Pyydä tarjous.`,
    h1: 'Lentokenttäkuljetus Helsinki-Vantaalle',
    sub: 'Oma kuljettaja ja premium-auto. Kiinteä hinta ennen matkaa.',
    pricesTitle: 'Hinnat',
    prices: [
      { t: 'Kentälle Helsingistä, Espoosta, Vantaalta tai Kauniaisista', price: `${C.toAirport} €` },
      { t: 'Nouto kentältä', price: `${C.fromAirport} €` },
    ],
    note: 'Hinnat sisältävät arvonlisäveron. Yöllä klo 22–06, sunnuntaisin ja pyhäpäivinä hinta on 25 % korkeampi.',
    points: [
      'Nimikyltti tuloaulassa',
      '60 minuutin odotus laskeutumisesta sisältyy noutoon',
      'Apu matkatavaroiden kanssa',
    ],
    faq: [
      { q: 'Mitä jos lentoni myöhästyy?', a: 'Anna lennon numero varatessasi, niin sovimme noudon sen mukaan. Odotusaika lasketaan laskeutumisesta.' },
      { q: 'Montako matkustajaa mahtuu?', a: '1–3 matkustajaa. Hinta on autolta, ei matkustajalta.' },
    ],
  },
  en: {
    slug: 'helsinki-airport-transfer',
    nav: 'Helsinki Airport transfer',
    title: 'Helsinki Airport transfer with a private driver | DriveMe',
    description: `Private Helsinki Airport transfer in a premium car. €${C.toAirport} to the airport, €${C.fromAirport} from the airport with a name sign and 60 minutes of waiting.`,
    h1: 'Private Helsinki Airport transfer',
    sub: 'Your own driver and a premium car. Fixed price before you book.',
    pricesTitle: 'Prices',
    prices: [
      { t: 'To the airport from Helsinki, Espoo, Vantaa or Kauniainen', price: `€${C.toAirport}` },
      { t: 'Airport pickup', price: `€${C.fromAirport}` },
    ],
    note: 'Prices include VAT. At night from 22:00 to 06:00, on Sundays and on public holidays the price is 25% higher.',
    points: [
      'Name sign in arrivals',
      '60 minutes of waiting from landing included in pickups',
      'Help with luggage',
    ],
    faq: [
      { q: 'What if my flight is late?', a: 'Give us the flight number when you book and we plan the pickup around it. Waiting time is counted from landing.' },
      { q: 'How many passengers fit?', a: '1–3 passengers. The price is per car, not per person.' },
    ],
  },
};
