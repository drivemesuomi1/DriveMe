/**
 * Block renderers - the reusable pieces every generated page is built from.
 *
 * The §10 service-page skeleton (H1 + outcome, CTA above the fold, process,
 * inclusions, customer duties, eligibility, price, FAQ, coverage + internal
 * links, final CTA) is assembled from these, so every service page carries
 * the same blocks in the same order.
 */

import {
  brand, ui, words, disclaimer, acknowledgements, eligibility as eligibilityCopy,
  refusal, cancellation, statusModel, launchGates, gateNotice, supplyNotice, screening, trustStrip,
} from '../content/site.mjs';
import { isServiceGated, SERVICE_GATES } from '../api/_lib/gates.js';
import { byKey } from '../content/services.mjs';
import { listPrice } from '../api/_lib/pricing.js';
import { esc } from './layout.mjs';
import { url, serviceUrl } from './routes.mjs';

/* --------------------------------------------------------------- icons */
const ICONS = {
  inspection: '<path d="M4 7h16v12H4z"/><path d="M8 3v4M16 3v4M8 13l2.5 2.5L16 10"/>',
  workshop: '<path d="M14.7 6.3a4 4 0 0 1 5 5L21 13l-3 3-1.7-1.3a4 4 0 0 1-5-5z"/><path d="M11 12 4 19l1.5 1.5L12.5 13"/>',
  tyre: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.4"/><path d="M12 3v5.6M12 15.4V21M3 12h5.6M15.4 12H21"/>',
  wash: '<path d="M12 3s5.5 6 5.5 9.6A5.5 5.5 0 0 1 12 18a5.5 5.5 0 0 1-5.5-5.4C6.5 9 12 3 12 3z"/><path d="M5 21h14"/>',
  glass: '<path d="M4 15 7 7h10l3 8z"/><path d="M4 15h16M9 7l-1 8M15 7l1 8"/>',
  pickup: '<path d="M3 16V9h13l4 4v3"/><circle cx="7.5" cy="17.5" r="1.9"/><circle cx="17" cy="17.5" r="1.9"/><path d="M3 12h13"/>',
  relocation: '<path d="M4 12h13"/><path d="m13 7 5 5-5 5"/><path d="M4 5v14"/>',
  dealer: '<path d="M4 20V9l8-5 8 5v11"/><path d="M9 20v-6h6v6"/>',
  driver: '<circle cx="12" cy="8" r="3.4"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/>',
  home: '<path d="M4 11 12 4l8 7"/><path d="M6 10v10h12V10"/><path d="M10 20v-5h4v5"/>',
  airport: '<path d="M3 14 21 7l-3 7 3 7-18-7z"/>',
  business: '<path d="M4 20V8h16v12z"/><path d="M9 8V5h6v3"/><path d="M4 13h16"/>',
};

/* Trust-bar glyphs: 24px grid, 1.5px stroke, rounded caps — same family as
   the card icons so the two never look like different sets. */
const TRUST_ICONS = {
  price: '<path d="M3 11.6V5.2A2.2 2.2 0 0 1 5.2 3h6.4a2.2 2.2 0 0 1 1.6.65l7.2 7.2a2.2 2.2 0 0 1 0 3.1l-6.3 6.3a2.2 2.2 0 0 1-3.1 0l-7.2-7.2A2.2 2.2 0 0 1 3 11.6z"/><circle cx="7.6" cy="7.6" r="1.35"/>',
  driver: '<circle cx="10" cy="8" r="3.2"/><path d="M3.5 20a6.5 6.5 0 0 1 13 0"/><path d="m16.5 12.5 1.8 1.8 3.2-3.4"/>',
  doc: '<rect x="3" y="6" width="18" height="14" rx="2.5"/><circle cx="12" cy="13" r="3.2"/><path d="M8.5 6l1.4-2.2h4.2L15.5 6"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 1.8"/>',
  pin: '<path d="M12 21s6.5-5.6 6.5-10.2A6.5 6.5 0 0 0 5.5 10.8C5.5 15.4 12 21 12 21z"/><circle cx="12" cy="10.6" r="2.4"/>',
  key: '<circle cx="8" cy="15" r="4.2"/><path d="m11 12 8.5-8.5"/><path d="m16 7 2.5 2.5"/><path d="m18.5 4.5 2 2"/>',
};

/**
 * The hero trust bar: a full-width band across the foot of the hero, one
 * verified claim per cell, hairline dividers between them.
 */
export function trustBar(locale) {
  return `<div class="trust-bar">
    <ul class="trust-bar-inner">${trustStrip[locale].map((item) => `<li>
      <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor"
           stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${TRUST_ICONS[item.icon]}</svg>
      <span>${esc(item.label)}</span>
    </li>`).join('')}</ul>
  </div>`;
}

/** One trust-bar glyph on its own, for panels outside the hero band. */
export const trustIcon = (name) =>
  `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor"
        stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${TRUST_ICONS[name] || TRUST_ICONS.doc}</svg>`;

export const icon = (name) =>
  `<svg viewBox="0 0 24 24" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">${ICONS[name] || ICONS.pickup}</svg>`;

/* ------------------------------------------------------------- helpers */

/** 89 as "89 €", or "€89" in English: the way the price list writes it. */
export const money = (n, locale) => (locale === 'en' ? `€${n}` : `${n} €`);

/** "alkaen 89 €", "55 €/tunti", the quote-only wording, or "not yet bookable". */
export function fromPrice(serviceKey, locale) {
  if (isServiceGated(serviceKey)) return words[locale].notBookable;
  const p = listPrice(serviceKey);
  if (!p) return words[locale].fixedQuote;
  if (p.per === 'hour') return `${money(p.amount, locale)}/${{ fi: 'tunti', en: 'hour', sv: 'h' }[locale]}`;
  return `${p.from ? `${ui[locale].priceFrom} ` : ''}${money(p.amount, locale)}`;
}

/** The list price of a sold service ({ amount, from, per }), or null. */
export const priceValue = (serviceKey) => (isServiceGated(serviceKey) ? null : listPrice(serviceKey));

export function isGated(service) {
  return isServiceGated(service.key);
}

/**
 * Heading emphasis: *…* in a content string becomes the italic serif accent.
 *
 * One accent phrase per heading, and only in headings — it is the single
 * decorative move in the whole system, so it has to stay rare to keep its
 * value. Escaping happens per-segment, so content is never trusted as markup.
 */
export function fancy(text) {
  return String(text)
    .split(/\*([^*]+)\*/)
    .map((part, i) => (i % 2 ? `<em class="serif">${esc(part)}</em>` : esc(part)))
    .join('');
}

/** The plain-text form, for <title>, meta and JSON-LD. */
export function plain(text) {
  return String(text).replace(/\*/g, '');
}

export function crumbs(trail) {
  return `<nav aria-label="Breadcrumb"><ol class="crumbs">${trail.map((c, i) => (
    i === trail.length - 1
      ? `<li><span aria-current="page">${esc(c.label)}</span></li>`
      : `<li><a href="${c.href}">${esc(c.label)}</a></li>`
  )).join('')}</ol></nav>`;
}

export function serviceCards(keys, locale, { showPrice = true } = {}) {
  return `<ul class="cards">${keys.map((k) => {
    const s = byKey[k];
    const c = s[locale];
    const gated = isGated(s);
    const tag = gated ? `<span class="tag">${words[locale].notBookable}</span>` : '';
    const price = showPrice && !gated && !c.cardText ? `<span class="from">${esc(fromPrice(k, locale))}</span>` : '';
    return `<li class="card">
      <span class="icon">${icon(s.icon)}</span>
      ${tag}
      <h3><a href="${serviceUrl(k, locale)}">${esc(c.cardTitle || c.nav)}</a></h3>
      <p>${esc(c.cardText || c.lead)}</p>
      ${price}
    </li>`;
  }).join('')}</ul>`;
}

export function stepsList(items, { cols = false, rows = false, two = false } = {}) {
  const cls = 'steps' + (cols ? ' cols' : '') + (rows ? ' rows' : '') + (two ? ' two' : '');
  return `<ol class="${cls}">${items.map((s) => (
    typeof s === 'string'
      ? `<li><p>${esc(s)}</p></li>`
      : `<li><div class="step-body"><h3>${fancy(s.t)}</h3><p>${esc(s.d)}</p></div></li>`
  )).join('')}</ol>`;
}

export function tickList(items, variant = 'plain', note, { two = false } = {}) {
  return `<ul class="ticks ${variant}${two ? ' two' : ''}">${items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>` +
    (note ? `<p class="list-note">${esc(note)}</p>` : '');
}

export function factCard(title, items, variant, note) {
  return `<div class="fact"><h3>${esc(title)}</h3>${tickList(items, variant, note)}</div>`;
}

// `level` is the title's heading level: 2 when the callout is a top-level
// block of a page (a sibling of the h2 sections), 3 when it sits inside one.
// The look is the same either way: site.css styles .callout h2 and h3 alike.
export function callout(title, body, tone = 'info', level = 3) {
  return `<div class="callout${tone === 'info' ? '' : ' ' + tone}">
    ${title ? `<h${level}>${esc(title)}</h${level}>` : ''}<p>${esc(body)}</p></div>`;
}

/** Escaped text with its `links` phrases (first occurrence) as anchors. */
export function linkify(text, links) {
  let html = esc(text);
  for (const l of links || []) {
    const phrase = esc(l.text);
    const at = html.indexOf(phrase);
    if (at < 0) throw new Error(`linkify: "${l.text}" is not in "${text.slice(0, 60)}"`);
    html = `${html.slice(0, at)}<a href="${l.href}">${phrase}</a>${html.slice(at + phrase.length)}`;
  }
  return html;
}

export function faqList(items) {
  return `<div class="faq">${items.map((f) => `<details>
    <summary>${esc(f.q)}</summary>
    <div class="answer"><p>${linkify(f.a, f.links)}</p></div>
  </details>`).join('')}</div>`;
}

export function table(head, rows, note) {
  return `<div class="table-scroll"><table>
    <thead><tr>${head.map((h) => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead>
    <tbody>${rows.map((r) => `<tr>${r.map((cell, i) => (
    i === 0 ? `<th scope="row" style="font-weight:600">${esc(cell)}</th>` : `<td>${esc(cell)}</td>`
  )).join('')}</tr>`).join('')}</tbody>
  </table></div>${note ? `<p class="table-note">${esc(note)}</p>` : ''}`;
}

/**
 * A two-column price list: the service and what it costs. It has no minimum
 * width, so it reads on a phone without scrolling sideways. `notes` are
 * [label, sentence] pairs printed under it.
 */
export function priceListTable({ head, rows, notes = [] }) {
  return `<table class="price-list">
    <thead><tr>${head.map((h) => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead>
    <tbody>${rows.map(([name, price]) => `<tr><th scope="row">${esc(name)}</th><td>${esc(price)}</td></tr>`).join('')}</tbody>
  </table>${notes.map(([label, body]) => `<p class="price-note"><strong>${esc(label)}</strong> ${esc(body)}</p>`).join('')}`;
}

export function priceTable(head, rows, note) {
  return `<div class="table-scroll"><table>
    <thead><tr>${head.map((h) => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead>
    <tbody>${rows.map((r) => `<tr>
      <th scope="row" style="font-weight:600">${r[4] ? `<a href="${esc(r[4])}">${esc(r[0])}</a>` : esc(r[0])}</th>
      <td><span class="price">${esc(r[1])}</span></td>
      <td>${esc(r[2])}</td>
      <td>${esc(r[3])}</td>
    </tr>`).join('')}</tbody>
  </table></div>${note ? `<p class="table-note">${esc(note)}</p>` : ''}`;
}

export function statusRail(locale) {
  return `<ol class="rail">${statusModel[locale].map((s) => `<li><span></span>${esc(s)}</li>`).join('')}</ol>`;
}

export function cancellationBlock(locale, id) {
  return `<div${id ? ` id="${id}"` : ''}>${tickList(cancellation[locale], 'plain')}</div>`;
}

export function ackList(locale) {
  return tickList(acknowledgements[locale], 'check', words[locale].ackNote);
}

export function eligibilityBlock(locale) {
  return tickList(eligibilityCopy[locale], 'check');
}

export function refusalBlock(locale) {
  return `<div class="callout warn"><p>${esc(refusal[locale])}</p></div>`;
}

export function disclaimerBlock(locale) {
  return `<div class="legal"><p>${esc(disclaimer[locale])}</p></div>`;
}

export function screeningBlock(locale) {
  const open = launchGates.driverScreening.live === false;
  return `<p class="prose">${esc(open ? screening[locale].open : screening[locale].closed)}</p>`;
}

/* Each gate has two bodies: `open` while the evidence is outstanding, and
   `cleared` once it is on file. Without the second one the page printed the
   "we do not market this yet" wording under a Cleared badge - which is what
   made /turvallisuus/ contradict /oma-kuljettaja/.

   The cleared wording says no more than the evidence on file in
   api/_lib/gates.js supports. Anything beyond that waits for the document. */
const GATE_COPY = {
  fi: {
    passengerTransport: {
      title: 'Matkustajakuljetus asiakkaan omalla autolla',
      open: 'Traficomin mukaan kaupallinen henkilöiden kuljettaminen henkilöautolla edellyttää taksiliikennelupaa, kuljettajalta taksinkuljettajan ajolupaa ja ajoneuvolta rekisteröintiä luvanvaraiseen käyttöön. Emme markkinoi kuljettajapalvelua käytettävissä olevana ennen kirjallista vahvistusta siitä, miten tämä koskee ajoa asiakkaan omalla autolla.',
      cleared: 'Saimme syyskuussa 2026 kirjallisen vahvistuksen siitä, miten matkustajakuljetus asiakkaan omalla autolla on järjestettävä, ja oma kuljettaja -palvelu on sen jälkeen ollut tilattavissa. Jokainen matka sovitaan erikseen, ja vahvistamme kiinteän hinnan ennen ajoa.',
    },
    chauffeurSupply: {
      title: 'Auto kuljettajalla - kaluston ja luvan varmistus',
      open: 'Palvelussa auto tulee meiltä, ei asiakkaalta. Ennen kuin avaamme sen, varmistamme auton tai kumppanin, todellisen matkustaja- ja matkatavarakapasiteetin, kuljettajien saatavuuden, palvelua koskevat luvat, vakuutuksen ja matkustajapalvelun ehdot. Emme julkaise kuvia tai esimerkkihintoja ennen kuin ne pitävät paikkansa.',
      cleared: 'Auto kuljettajalla -palvelu on avattu: auton tai kumppanin saatavuus, kapasiteetti, kuljettajat, luvat, vakuutus ja matkustajapalvelun ehdot on varmistettu. Hinnat ovat hinnastossa, ja vahvistamme kiinteän hinnan kirjallisesti ennen matkaa.',
    },
    custodyInsurance: {
      title: 'Vakuutus asiakkaan autolle DriveMen hallussa',
      open: 'Liikennevakuutus ei korvaa vahinkoa vakuutetulle ajoneuvolle itselleen. Hankimme erillisen vakuutuksen ajettavana tai hallussa olevalle autolle, avainten katoamiselle, varkaudelle ja pysäköintivahingoille. Julkaisemme sanan "vakuutettu" vasta, kun sanamuoto vastaa vakuutusehtoja.',
      cleared: 'Asiakkaan autolle DriveMen hallussa on voimassa oleva vakuutus. Kerromme kattavuuden ja omavastuun pyynnöstä, ja sanamuoto vastaa vakuutusehtoja.',
    },
    driverScreening: {
      title: 'Kuljettajien taustatarkistukset',
      open: 'Kerromme vain ne tarkistukset, jotka voimme laillisesti tehdä ja dokumentoida. Emme julkaise yleisluontoisia rikos- tai ajotaustaväitteitä ennen kuin lakimies ja tietosuojaohjeistus ovat hyväksyneet tarkistusten sisällön.',
      cleared: 'Tarkistusten sisältö on lakimiehen ja tietosuojaohjeistuksen hyväksymä, ja teemme jokaiselle kuljettajalle juuri ne tarkistukset, jotka kerromme.',
    },
    consumerTerms: {
      title: 'Kuluttajaehdot ja peruutusoikeus',
      open: 'Suomalainen lakimies tarkastaa etämyynnin tiedot, peruuttamisoikeuden, vastuun, reklamaatiot ja hinnanmuutokset. Ehdot eivät voi poistaa pakottavia kuluttajan oikeuksia.',
      cleared: 'Palveluehdot ovat suomalaisen lakimiehen tarkastamat etämyynnin tietojen, peruuttamisoikeuden, vastuun ja reklamaatioiden osalta. Ehdot eivät poista pakottavia kuluttajan oikeuksia.',
    },
  },
  en: {
    passengerTransport: {
      title: 'Passenger transport in the customer\u2019s own car',
      open: 'Traficom states that commercial passenger transport by passenger car requires a taxi transport licence, a taxi driving licence for the driver, and a vehicle registered for licensed operation. We do not market the driver service as available before written confirmation of how this applies to driving the customer\u2019s own car.',
      cleared: 'In September 2026 we received written confirmation of how passenger transport in the customer\u2019s own car has to be arranged, and the personal driver service has been available since. Every journey is agreed individually, and we confirm a fixed price before the drive.',
    },
    chauffeurSupply: {
      title: 'Chauffeur with a vehicle - supply and permissions',
      open: 'In this service the vehicle comes from us rather than from the customer. Before we open it we confirm the vehicle or the partner supplying it, the real passenger and luggage capacity, driver availability, the permissions that apply, insurance for that service and the passenger terms. We publish no photographs and no example prices until they are true.',
      cleared: 'The chauffeur service is open: vehicle or partner supply, capacity, drivers, permissions, insurance and passenger terms are confirmed. Prices are in the price list, and we confirm a fixed price in writing before the trip.',
    },
    custodyInsurance: {
      title: 'Insurance for customers\u2019 vehicles in DriveMe custody',
      open: 'The statutory motor liability policy does not compensate damage to the insured vehicle itself. We are obtaining explicit cover for vehicles being driven or held, lost keys, theft and parking incidents. We publish the word "insured" only with wording that matches the policy.',
      cleared: 'Customers\u2019 vehicles in DriveMe custody are covered by a policy of our own. We state the cover and the deductible on request, in wording that matches the policy.',
    },
    driverScreening: {
      title: 'Driver screening',
      open: 'We state only the checks we can lawfully carry out and document. We do not publish broad criminal or driving-record claims before counsel and data-protection guidance approve the exact checks.',
      cleared: 'The checks have been approved by counsel and data-protection guidance, and every driver goes through exactly the checks we describe.',
    },
    consumerTerms: {
      title: 'Consumer terms and cancellation',
      open: 'Finnish counsel reviews distance-selling information, cancellation rights, liability, complaints and price changes. Terms cannot remove mandatory consumer rights.',
      cleared: 'Our terms of service have been reviewed by Finnish counsel on distance-selling information, cancellation rights, liability and complaints. They do not remove mandatory consumer rights.',
    },
  },
  sv: {
    passengerTransport: {
      title: 'Persontransport i kundens egen bil',
      open: 'Enligt Traficom kräver kommersiell persontransport med personbil taxitrafiktillstånd, taxiförarlegitimation för föraren och att fordonet är registrerat för tillståndspliktig användning. Vi marknadsför inte förartjänsten som tillgänglig innan vi skriftligt har bekräftat hur detta gäller körning i kundens egen bil.',
      cleared: 'I september 2026 fick vi en skriftlig bekräftelse på hur persontransport i kundens egen bil ska ordnas, och tjänsten personlig förare har varit bokningsbar sedan dess. Varje resa avtalas separat.',
    },
    chauffeurSupply: {
      title: 'Bil med chaufför - fordon och tillstånd',
      open: 'I den här tjänsten kommer bilen från oss, inte från kunden. Innan vi öppnar den säkerställer vi bilen eller partnern, den verkliga passagerar- och bagagekapaciteten, förarnas tillgänglighet, de tillstånd som gäller, försäkringen för tjänsten och villkoren för persontransport. Vi publicerar inga bilder eller exempelpriser förrän de stämmer.',
      cleared: 'Tjänsten bil med chaufför är öppen: fordon eller partner, kapacitet, förare, tillstånd, försäkring och villkor för persontransport är bekräftade.',
    },
    custodyInsurance: {
      title: 'Försäkring för kundens bil i DriveMes vård',
      open: 'Trafikförsäkringen ersätter inte skador på det försäkrade fordonet självt. Vi skaffar ett separat skydd för bilar som körs eller förvaras av oss, för förlorade nycklar, stöld och parkeringsskador. Vi använder ordet "försäkrad" först när formuleringen motsvarar försäkringsvillkoren.',
      cleared: 'Kundens bil i DriveMes vård omfattas av en egen försäkring. Vi berättar om omfattningen och självrisken på begäran, med en formulering som motsvarar försäkringsvillkoren.',
    },
    driverScreening: {
      title: 'Bakgrundskontroll av förare',
      open: 'Vi berättar bara om de kontroller vi lagligt kan göra och dokumentera. Vi publicerar inga allmänt hållna påståenden om brotts- eller körhistorik innan jurist och dataskyddsanvisningar har godkänt kontrollernas innehåll.',
      cleared: 'Kontrollernas innehåll är godkänt av jurist och dataskyddsanvisningar, och varje förare genomgår exakt de kontroller vi beskriver.',
    },
    consumerTerms: {
      title: 'Konsumentvillkor och ångerrätt',
      open: 'En finsk jurist granskar informationen om distansförsäljning, ångerrätten, ansvaret, reklamationerna och prisförändringarna. Villkoren kan inte ta bort tvingande konsumenträttigheter.',
      cleared: 'Våra servicevillkor är granskade av en finsk jurist när det gäller information om distansförsäljning, ångerrätt, ansvar och reklamationer. De tar inte bort tvingande konsumenträttigheter.',
    },
  },
};

export function gateList(locale) {
  const cleared = words[locale].gateCleared;
  const waiting = words[locale].gateWaiting;
  return `<div class="gates">${Object.entries(launchGates).map(([key, gate]) => {
    const copy = GATE_COPY[locale][key];
    // The badge and the paragraph come from the same flag, so a gate cannot
    // say "cleared" and "we do not promise this yet" in the same breath. One
    // that is built but waits for the owner still reads as awaiting.
    const ok = gate.live && gate.confirmed !== false;
    return `<div class="gate ${ok ? 'cleared' : 'open'}">
      <h3>${esc(copy.title)} <span class="badge${ok ? ' ok' : ''}">${esc(ok ? cleared : waiting)}</span></h3>
      <p>${esc(ok ? copy.cleared : copy.open)}</p>
    </div>`;
  }).join('')}</div>`;
}

/* Which notice a gated service shows depends on what it is waiting for: the
   licence and insurance position, or the vehicle and the people to drive it. */
export function gateNoticeBlock(locale, serviceKey) {
  const body = SERVICE_GATES[serviceKey] === 'chauffeurSupply' ? supplyNotice : gateNotice;
  return `<div class="callout warn"><h3>${esc(words[locale].gateNoticeTitle)}</h3><p>${esc(body[locale])}</p></div>`;
}

export function companyBlock(locale, { only } = {}) {
  const w = words[locale];
  const all = {
    provider: w.companyProvider + brand.legalName + ' (DriveMe)',
    // The same fact without the label, for a card already headed "provider".
    name: brand.legalName + ' (DriveMe)',
    // Printed only once the owner has supplied it: an empty label or a
    // placeholder would be worse than saying nothing.
    businessId: brand.businessId ? w.companyBusinessId + brand.businessId : null,
    domicile: w.companyDomicile,
    phone: w.companyPhone + brand.phone,
    email: w.companyEmail + brand.email,
    area: w.companyArea + w.cities.join(', '),
  };
  const keys = only || Object.keys(all);
  return tickList(keys.map((k) => all[k]).filter(Boolean), 'plain');
}

export function coverageBlock(locale) {
  const t = ui[locale];
  const body = words[locale].coverageBody(words[locale].cities.join(', '));
  return `<div><h2>${esc(t.coverage)}</h2><p class="prose" style="margin-top:10px">${esc(body)}</p></div>`;
}

export function ctaBand(locale, { title, body, primaryHref, primaryLabel, secondaryHref, secondaryLabel } = {}) {
  const t = ui[locale];
  return `<section class="cta-band">
  <div class="wrap cta-inner">
    <div>
      <h2>${fancy(title || t.finalCta)}</h2>
      <p>${esc(body || words[locale].ctaBody)}</p>
    </div>
    <div class="cta-actions">
      <a class="btn btn-light" href="${primaryHref || t.bookHref}">${esc(primaryLabel || t.requestMove)} <span class="arrow" aria-hidden="true">→</span></a>
      <a class="btn btn-outline-light" href="${secondaryHref || `tel:${brand.phoneHref}`}">${esc(secondaryLabel || `${t.callUs} ${brand.phone}`)}</a>
    </div>
  </div>
</section>`;
}

/** The photograph each service page and card uses. */
export const serviceHeroImages = {
  branchTransfer: 'vehicle-relocation',
  homeDelivery: 'dealer-lease-handover',
  purchasedCarPickup: 'pickup-return',
  workshopTransfer: 'workshop-run',
  relocation: 'vehicle-inspection-run',
  personalDriver: 'personal-driver',
  business: 'business',
};

/**
 * Related services as photo cards rather than a row of pills: at the foot of
 * a long page a picture of the next service is what makes someone take it,
 * and the name alone reads like a footnote. Same photographs as the service
 * pages themselves, so a card is a preview of where it goes - and the price
 * rides along, which a bare link could never carry.
 */
export function relatedLinks(keys, locale, title) {
  const t = ui[locale];
  const cards = keys.map((k) => {
    const photo = `/assets/service-heroes/card/${serviceHeroImages[k]}`;
    const price = fromPrice(k, locale);
    return `<li><a class="rel-card" href="${serviceUrl(k, locale)}">
      <img src="${photo}-720.jpg" srcset="${photo}-720.jpg 720w, ${photo}-1280.jpg 1280w"
           sizes="(max-width: 600px) 100vw, (max-width: 1000px) 50vw, 340px"
           alt="" width="720" height="480" loading="lazy" decoding="async">
      <span class="rel-body">
        <span class="rel-name">${esc(byKey[k][locale].nav)}</span>
        <span class="rel-price">${esc(price)}</span>
      </span>
      <span class="rel-arrow" aria-hidden="true">→</span>
    </a></li>`;
  }).join('');

  return `<div>
    <div class="sec-head"><h2>${esc(title || t.related)}</h2></div>
    <ul class="rel-grid">${cards}</ul>
    <p class="rel-all"><a href="${url('services', locale)}">${esc(t.allServices)} →</a></p>
  </div>`;
}

/** Render one content block from pages.mjs. */
export function renderBlock(block, locale) {
  const heading = block.title ? `<h2>${esc(block.title)}</h2>` : '';
  const idAttr = block.id ? ` id="${block.id}"` : '';
  const wrap = (inner) => `<section class="stack-sm"${idAttr}>${heading}${inner}</section>`;

  switch (block.type) {
    case 'prose':
      return wrap(`<div class="prose">${block.body.map((p) => `<p>${esc(p)}</p>`).join('')}</div>${block.cta
        ? `<p class="sec-cta"><a class="btn btn-primary" href="${block.cta.href}">${esc(block.cta.label)}</a></p>` : ''}`);
    case 'list':
      return wrap(tickList(block.items, block.variant || 'plain', block.note, { two: block.two }));
    case 'steps':
      return wrap(stepsList(block.items, { rows: block.rows, two: block.two }));
    case 'table':
      return wrap(table(block.head, block.rows, block.note));
    case 'priceList':
      return wrap(`<p class="prose">${esc(block.intro)}</p>${priceListTable(block)}`);
    case 'priceTable':
      return wrap(priceTable(block.head, block.rows, block.note));
    case 'faq':
      return wrap(faqList(block.items));
    case 'callout':
      // A page-level block: its siblings carry h2 titles, so it does too.
      return callout(block.title, block.body, block.tone || 'info', 2);
    case 'statusRail':
      return wrap(statusRail(locale));
    case 'cancellation':
      return wrap(cancellationBlock(locale, null));
    case 'ackList':
      return wrap(ackList(locale));
    case 'eligibility':
      return wrap(eligibilityBlock(locale));
    case 'refusal':
      return wrap(refusalBlock(locale));
    case 'disclaimer':
      return wrap(disclaimerBlock(locale));
    case 'screening':
      return wrap(screeningBlock(locale));
    case 'gateList':
      return wrap(gateList(locale));
    case 'company':
      return wrap(companyBlock(locale));
    default:
      throw new Error(`unknown block type: ${block.type}`);
  }
}
