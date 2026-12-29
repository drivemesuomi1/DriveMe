/**
 * Static site generator for the DriveMe content pages.
 *
 *   npm run build      → writes the §8 URL architecture into this folder
 *
 * Everything it emits is a plain HTML file with its own title, description,
 * H1 and body content (§11.1: "server-render or statically render each
 * service URL"). There is no client-side routing and no runtime templating:
 * what the crawler sees is what the reviewer sees in the file.
 *
 * Generated files are listed in .generated-files.json so a rebuild can clean
 * up after a slug change instead of leaving an orphan page behind.
 */

import { mkdir, writeFile, readFile, rm } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { ORIGIN, LOCALES, brand, ui, words, nav, menuGroups, howItWorks, trustStrip } from '../content/site.mjs';
import { services, byKey } from '../content/services.mjs';
import { chauffeur } from '../content/chauffeur.mjs';
import { isServiceGated, awaitingOwner } from '../api/_lib/gates.js';
import { SERVICE_PRODUCTS, PRODUCTS, servicesOfType, WAITING, PREMIUMS, CANCELLATION } from '../api/_lib/pricing.js';
import { home, servicesHub, pricing, howPage, safety, faqPage, terms, contact, booking, blog, about } from '../content/pages.mjs';
import { offer, OFFER, offerExpired } from '../content/offer.mjs';
import { articles, articlePath, fiDate } from '../content/blog.mjs';
import { page, esc, serviceSchema, breadcrumbSchema, faqSchema, websiteSchema, HREFLANG } from './layout.mjs';
import { url, serviceUrl, allPages, fileFor } from './routes.mjs';
import {
  crumbs, serviceCards, stepsList, factCard, callout, faqList, tickList, fancy, plain, trustIcon,
  serviceHeroImages,
  fromPrice, priceValue, typicalRange, isGated, gateNoticeBlock, eligibilityBlock, refusalBlock, trustBar,
  coverageBlock, companyBlock, relatedLinks, linkify, ctaBand, renderBlock, statusRail, disclaimerBlock,
} from './blocks.mjs';
import { serviceUrl as _serviceUrl } from './routes.mjs';
import { bookingForm, bookingScript } from './booking-form.mjs';

/* The hero photograph (client, 5 Oct 2026), in place of the reel that used to
   run here. Two widths: a phone fetches a quarter of the bytes of the large
   one, and neither is anywhere near the 7.6MB the video cost. The file names
   carry the year because /assets is cached for a year - a new picture needs a
   new name to reach anyone who has been here before. */
/**
 * Intrinsic size of a JPEG, read from its SOF marker, so every service hero
 * carries width and height without a hand-kept table that drifts when a
 * photo is replaced. Returns null for anything it cannot read.
 */
function jpegSize(rel) {
  try {
    const b = readFileSync(join(ROOT, rel));
    let i = 2;
    while (i + 9 < b.length) {
      if (b[i] !== 0xFF) { i++; continue; }
      const m = b[i + 1];
      if (m >= 0xC0 && m <= 0xCF && ![0xC4, 0xC8, 0xCC].includes(m)) {
        return { width: b.readUInt16BE(i + 7), height: b.readUInt16BE(i + 5) };
      }
      i += 2 + b.readUInt16BE(i + 2);
    }
  } catch { /* missing file: no dimensions */ }
  return null;
}

const heroDims = (name) => {
  const d = jpegSize(`assets/service-heroes/${name}.jpg`);
  return d ? ` width="${d.width}" height="${d.height}"` : '';
};

const HERO_PHOTO = {
  src: '/assets/hero-chauffeur-2026.jpg',
  srcset: '/assets/hero-chauffeur-2026-1000.jpg 1000w, /assets/hero-chauffeur-2026.jpg 1600w',
};

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const MANIFEST = join(ROOT, '.generated-files.json');

const written = [];

async function emit(path, html) {
  const rel = fileFor(path);
  const file = join(ROOT, rel);
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, html, 'utf8');
  written.push(rel);
  return rel;
}

async function emitRaw(rel, body) {
  const file = join(ROOT, rel);
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, body, 'utf8');
  written.push(rel);
}

/* ======================================================================
   Homepage — the Driver First Growth Plan (13 Sep 2026):
   1 header + price CTA · 2 hero: "a driver for your car", price request,
   quick start, trust bar · 3 the two things sold now (move to an address,
   run to a service) · 4 service cards · 5 four-step process · 6 starting
   prices + typical ranges · 7 you hand over the keys, nobody rides along ·
   8 corporate · 9 safety · 10 FAQ, coverage, contact, legal footer.

   Deliberately absent: the passenger service ("I need a driver", own-car
   chauffeur imagery) - the plan keeps it off the homepage until it can be
   sold - plus the §12.1 removals: founder story, market counters, franchise
   roadmap, prototype screenshots and any unsupported instant/guaranteed or
   reply-time claim.
   ================================================================== */
function renderHome(locale) {
  const c = home[locale];
  const t = ui[locale];
  const w = words[locale];
  const business = byKey.business[locale];
  const src = (tag) => `${t.bookHref}?${w.params.source}=${tag}`;

  const body = `
<section class="hero">
  <!-- Full-bleed photograph. The scrim is weighted to the left so the copy
       keeps its contrast while the picture stays readable on the right. -->
  <div class="hero-bg" aria-hidden="true">
    <img class="hero-photo" src="${HERO_PHOTO.src}" srcset="${HERO_PHOTO.srcset}" sizes="100vw"
         alt="" width="1600" height="900" fetchpriority="high" decoding="async">
    <span class="hero-scrim"></span>
  </div>
  <div class="wrap hero-grid">
    <div class="hero-copy reveal">
      <p class="eyebrow">${esc(c.eyebrow)}</p>
      <h1><span class="accent">${esc(c.h1Accent)}</span> ${esc(c.h1Rest)}</h1>
      <p class="lead">${linkedLead(c, locale)}</p>
      <div class="hero-ctas">
        <a class="btn btn-light" href="${c.primary.href}">${esc(c.primary.label)} <span class="arrow" aria-hidden="true">→</span></a>
        <a class="btn btn-outline-light" href="${c.secondary.href}">${esc(c.secondary.label)}</a>
      </div>
      ${c.transferLink ? `<p class="hero-alt"><a href="${c.transferLink.href}">${esc(c.transferLink.label)} →</a></p>` : ''}
      <p class="hero-trust">${esc(c.trustLine)}</p>
    </div>
    ${quickStart(locale)}
  </div>
  ${trustBar(locale)}
</section>

<!-- Block 2 of the brief: what the buyer gets, before the service list. Only
     claims the operating workflow actually supports. -->
<!-- Three choices, in the customer's words. The chauffeur card appears only
     once its gate is open: until the owner has confirmed the vehicle, the
     capacity, the drivers, the permissions and the insurance, the homepage
     does not offer it. -->
<section class="sec sec-raised">
  <div class="wrap">
    <div class="sec-head"><h2>${fancy(c.choicesTitle)}</h2></div>
    <ul class="choices">
      ${c.choices.filter((ch) => !isGated(byKey[ch.key])).map((ch) => `<li class="choice-card">
        <h3><a href="${serviceUrl(ch.key, locale)}">${esc(ch.title)}</a></h3>
        <p>${esc(ch.body)}</p>
        <a class="btn btn-primary btn-sm" href="${ch.href}">${esc(t.requestPrice)}</a>
      </li>`).join('')}
    </ul>
    <p class="choices-business">${esc(c.businessLine)}
      <a href="${serviceUrl('business', locale)}">${esc(byKey.business[locale].nav)} →</a></p>
  </div>
</section>

<!-- Three things that can be shown, not three adjectives. -->
<section class="sec">
  <div class="wrap">
    <div class="sec-head"><h2>${fancy(c.trustTitle)}</h2></div>
    ${stepsList(c.trustPoints, { cols: true })}
  </div>
</section>

<section class="sec sec-navy">
  <div class="wrap">
    <div class="sec-head"><h2>${fancy(c.stepsTitle)}</h2></div>
    ${stepsList(c.bookingSteps, { cols: true })}
  </div>
</section>

<!-- The proof section the brief asks for. We have no reviews yet, so this is
     the evidence we do have: what every job records. -->
<section class="sec sec-raised">
  <div class="wrap split">
    <div class="split-copy">
      <h2>${fancy(c.proofTitle)}</h2>
      <p class="lead">${esc(c.proofBody)}</p>
      ${tickList(c.proofPoints, 'check')}
      <p><a class="btn btn-ghost" href="${url('safety', locale)}">${esc(w.safetyAndInsurance)}</a></p>
    </div>
    ${figure('/assets/l-fleet-interior.jpg', w.alt.interior)}
  </div>
</section>

<section class="sec">
  <div class="wrap">
    <div class="sec-head"><h2>${fancy(c.faqTitle)}</h2></div>
    ${faqList(homeFaq(locale))}
    <p style="margin-top:18px"><a href="${url('faq', locale)}">${esc(w.allQuestions)} →</a></p>
    <div style="margin-top:30px">${coverageBlock(locale)}</div>
  </div>
</section>

${ctaBand(locale, { title: c.ctaTitle, body: c.ctaBody, primaryHref: src('home_cta') })}
`;

  return page({
    id: 'home', locale, navKey: null,
    title: c.title, description: c.description, body,
    // The hero photograph is the largest thing on the page and the first thing
    // a visitor sees, so the browser is told to fetch it before it has parsed
    // the body - it is the Largest Contentful Paint on every homepage.
    headExtra: `<link rel="preload" as="image" href="${HERO_PHOTO.src}" imagesrcset="${HERO_PHOTO.srcset}" imagesizes="100vw" fetchpriority="high">`,
    schema: [
      // No BreadcrumbList here: the homepage shows no breadcrumb, and a
      // one-item trail ("Home") describes nothing a crawler can use.
      websiteSchema(locale),
      faqSchema(homeFaq(locale)),
    ],
  });
}

/**
 * Hero quick start: the one question the enquiry starts from.
 *
 * It is deliberately NOT a second booking interface - the §12 audit found two
 * of those on the old site. Nothing here submits: the visitor says which
 * service they need and the enquiry form opens with it already selected.
 *
 * No price. A figure here could only be a starting price for a route nobody
 * has described yet, which is exactly how "Espoo to Rovaniemi" came to read
 * 89 EUR (client feedback, 10 Oct 2026). The quote is written by a person.
 */
function quickStart(locale) {
  const q = home[locale].quick;
  const t = ui[locale];
  const w = words[locale];
  // Every transfer that is sold, so a dealer can pick a branch move here
  // rather than discovering it two clicks later. The general move leads,
  // because it is the one a private customer recognises.
  const sold = (type) => servicesOfType(type).filter((k) => !isGated(byKey[k]));
  const keys = ['relocation'].concat(
    sold('general_move').filter((k) => k !== 'relocation'),
    sold('appointment_run'),
  );
  const options = keys.map((k) => {
    const label = k === 'relocation' ? q.moveOption : byKey[k][locale].nav;
    return `<option value="${k}">${esc(label)}</option>`;
  }).join('');

  return `<form class="quick-start reveal" id="quick-start" action="${t.bookHref}" method="get">
    <h2>${fancy(q.title)}</h2>
    <p class="qs-lead">${esc(q.lead)}</p>
    <input type="hidden" name="${w.params.source}" value="home_quick">
    <div class="qs-field">
      <label for="qs-service">${esc(q.service)}</label>
      <select id="qs-service" name="${w.params.service}">${options}</select>
    </div>
    <button class="btn btn-accent" type="submit">${esc(q.submit)} <span class="arrow" aria-hidden="true">→</span></button>
    <div class="qs-foot">
      <p class="qs-note">${esc(q.note)}</p>
    </div>
  </form>`;
}

/**
 * The service mosaic directly under the homepage hero, laid out after the
 * service grid on cleava.fi in DriveMe's navy and blue: every service that is
 * sold as a photo tile, the general car move as the large lead tile. Each tile
 * links to its service page and carries a one-line summary and its price.
 *
 * `focus` is the object-position that keeps the driver and the car in frame
 * when the landscape photo is cropped into a tall or narrow tile.
 */
const MOSAIC = [
  { key: 'branchTransfer', lead: true, focus: '40% 60%' },
  { key: 'homeDelivery', focus: '36% 50%' },
  { key: 'purchasedCarPickup', focus: '50% 55%' },
  { key: 'workshopTransfer', focus: '62% 55%' },
  { key: 'relocation', focus: '74% 55%' },
  { key: 'business', focus: '58% 45%' },
];

function serviceMosaic(locale) {
  const c = home[locale].mosaic;
  const t = ui[locale];
  const w = words[locale];
  const tiles = MOSAIC.filter((m) => !isGated(byKey[m.key])).map((m) => {
    const s = byKey[m.key][locale];
    const photo = `/assets/service-heroes/card/${serviceHeroImages[m.key]}`;
    const price = priceValue(m.key) == null ? c.quote : fromPrice(m.key, locale);
    const sizes = m.lead
      ? '(max-width: 940px) 100vw, 800px'
      : '(max-width: 560px) 100vw, (max-width: 940px) 50vw, 400px';
    return `<li class="svc-tile${m.lead ? ' svc-tile-lead' : ''}">
        <a href="${serviceUrl(m.key, locale)}">
          <img src="${photo}-720.jpg" srcset="${photo}-720.jpg 720w, ${photo}-1280.jpg 1280w" sizes="${sizes}"
               alt="" width="720" height="480" loading="lazy" decoding="async" style="object-position:${m.focus}">
          <span class="svc-tile-body">
            <h3 class="svc-tile-title">${esc(s.nav)}</h3>
            <span class="svc-tile-text">${esc(c.blurbs[m.key])}</span>
            <span class="svc-tile-price">${esc(price)}</span>
          </span>
          <span class="svc-tile-arrow" aria-hidden="true">→</span>
        </a>
      </li>`;
  }).join('\n      ');

  return `<section class="sec sec-navy svc-mosaic-sec">
  <div class="wrap">
    <div class="svc-mosaic-head">
      <h2>${fancy(c.title)}</h2>
      <div>
        <p>${esc(c.intro)}</p>
        <p class="svc-mosaic-link"><a href="${t.bookHref}?${w.params.source}=home_services">${esc(t.requestMove)} →</a></p>
      </div>
    </div>
    <ul class="svc-mosaic">
      ${tiles}
    </ul>
    <div class="svc-mosaic-foot">
      <span class="svc-mosaic-label">${esc(t.coverage)}</span>
      <span>${esc(words[locale].cities.join(' · '))}</span>
      <a href="${url('services', locale)}">${esc(t.allServices)} →</a>
    </div>
  </div>
</section>`;
}

/** A framed photograph for a split section — same treatment as the hero. */
function figure(src, alt) {
  return `<figure class="split-media reveal">
    <img src="${src}" alt="${esc(alt)}" width="1600" height="1200" loading="lazy" decoding="async">
  </figure>`;
}

/**
 * Four things the safety section can state as fact today. Kept short because
 * the page behind it carries the full picture, gates included.
 */
function safetyPoints(locale) {
  return words[locale].safetyPoints;
}

/**
 * The services section at the foot of the main information pages (how it
 * works, FAQ, contact, about, safety, terms): the same photo cards the
 * service pages use for related services, so every main page links to the
 * three core services in its own content, plus "all services" for the rest.
 * A gated service is never shown.
 */
const MAIN_PAGE_SERVICES = ['relocation', 'workshopTransfer', 'personalDriver'];
function mainPageServices(locale) {
  const keys = MAIN_PAGE_SERVICES.filter((k) => !isGated(byKey[k]));
  const label = nav[locale].find((n) => n.key === 'services').label;
  return `<section class="sec sec-raised">
  <div class="wrap">
    ${relatedLinks(keys, locale, label)}
  </div>
</section>`;
}

/** Homepage FAQ: any homepage-specific questions first, five in all. */
function homeFaq(locale) {
  const extra = home[locale].faqExtra || [];
  return extra.concat(faqPage[locale].items).slice(0, 5);
}

/**
 * The hero lead with its service keywords linked to their pages (first
 * occurrence of each phrase in `leadLinks`), so the homepage passes its
 * relevance to the service pages with descriptive anchors. Plain text where a
 * language defines no links.
 */
function linkedLead(c, locale) {
  let html = esc(c.lead);
  for (const l of c.leadLinks || []) {
    const phrase = esc(l.text);
    const at = html.indexOf(phrase);
    if (at < 0) throw new Error(`leadLinks: "${l.text}" is not in the ${locale} lead`);
    html = `${html.slice(0, at)}<a href="${serviceUrl(l.service, locale)}">${phrase}</a>${html.slice(at + phrase.length)}`;
  }
  return html;
}

/* ====================================================== services hub */
function renderServicesHub(locale) {
  const c = servicesHub[locale];
  const t = ui[locale];
  const body = `
<section class="page-head">
  <div class="wrap page-head-inner">
    ${crumbs([{ label: t.breadcrumbHome, href: url('home', locale) }, { label: plain(c.h1) }])}
    <h1>${fancy(c.h1)}</h1>
    <p class="lead">${esc(c.lead)}</p>
  </div>
</section>
<section class="sec">
  <div class="wrap stack">
    ${c.groups.map((g) => `<div>
      <div class="sec-head"><h2>${esc(g.title)}</h2><p>${esc(g.body)}</p></div>
      ${serviceCards(g.keys, locale)}
    </div>`).join('')}
  </div>
</section>
${ctaBand(locale)}`;

  return page({
    id: 'services', locale, navKey: 'services',
    title: c.title, description: c.description, body,
    schema: [breadcrumbSchema([
      { label: t.breadcrumbHome, href: url('home', locale) },
      { label: plain(c.h1), href: url('services', locale) },
    ])],
  });
}

/* ==================================================== service pages */
function renderService(service, locale) {
  const c = service[locale];
  const t = ui[locale];
  const gated = isGated(service);
  // A journey carries the customer; every other service moves the car alone.
  const withPassengers = SERVICE_PRODUCTS[service.key].type === 'passenger';
  const path = serviceUrl(service.key, locale);
  const heroImage = serviceHeroImages[service.key];
  const bookHref = `${t.bookHref}?${words[locale].params.service}=${service.key}`;

  const body = `
<!-- Operational note (${service.key}): ${esc(service.devNote)} -->
<section class="page-head${heroImage ? ' service-hero' : ''}${heroImage && service.category === 'driver' ? ' service-hero-passenger' : ''}${['homeDelivery', 'relocation'].includes(service.key) ? ' service-hero-right' : ''}">
  ${heroImage ? `<img class="service-hero-photo" src="/assets/service-heroes/${heroImage}.jpg" alt="${esc(c.nav)}"${heroDims(heroImage)} fetchpriority="high" decoding="async">\n  ` : ''}<div class="wrap page-head-inner">
    ${heroImage ? '<div class="service-hero-copy">\n    ' : ''}${crumbs([
    { label: t.breadcrumbHome, href: url('home', locale) },
    { label: nav[locale][0].label, href: url('services', locale) },
    { label: c.nav },
  ])}
    <h1>${fancy(c.h1)}</h1>
    <p class="lead">${esc(c.lead)}</p>
    <div class="hero-ctas" style="margin-top:24px">
      ${gated
    ? `<a class="btn btn-ghost" href="mailto:${brand.email}?subject=${encodeURIComponent(c.nav)}">${esc(words[locale].registerInterest)}</a>`
    : `<a class="btn btn-primary" href="${bookHref}">${esc(t.requestPrice)}</a>`}
      <a class="btn btn-ghost" href="tel:${brand.phoneHref}">${esc(t.callUs)} ${esc(brand.phone)}</a>
    </div>
    ${service.key === 'personalDriver' && chauffeur[locale] && !isServiceGated('chauffeur')
    ? `<p class="page-head-note need-car">${linkify(chauffeur[locale].needCar.text, chauffeur[locale].needCar.links)}</p>` : ''}
    <div class="meta-row">
      <span><b>${esc(t.price)}:</b> ${esc(fromPrice(service.key, locale))}</span>
      ${gated ? '' : `<span><b>${esc(t.passengers)}:</b> ${esc(withPassengers ? t.withPassengers : t.noPassengerShort)}</span>`}
      <span><b>${esc(words[locale].appointment)}:</b> ${esc(appointmentLabel(service.appointment, locale))}</span>
      <span><b>${esc(t.coverage)}:</b> ${esc(words[locale].cities.join(', '))}</span>
    </div>
${heroImage ? '    </div>\n' : ''}  </div>
</section>

<section class="sec">
  <div class="wrap stack">
    ${gated ? gateNoticeBlock(locale, service.key) : withPassengers ? '' : callout(null, t.noPassenger)}
    <div>
      <div class="sec-head"><h2>${esc(t.steps)}</h2></div>
      ${stepsList(c.steps, { rows: true })}
    </div>

    ${c.destinations ? `<div>
      <div class="sec-head"><h2>${esc(menuGroups[locale].destinations)}</h2></div>
      <!-- The five destination pages were consolidated into this one, so each
           destination keeps a line of its own and an id the menu links to. -->
      <ul class="dest-list">${c.destinations.map((d) => `<li id="${d.id}">
        <h3>${esc(d.label)}</h3>
        <p>${esc(d.body)}</p>
      </li>`).join('')}</ul>
    </div>` : ''}

    <div class="facts">
      ${factCard(t.included, c.included, 'check')}
      ${factCard(t.customer, c.customer, 'plain')}
      ${factCard(t.excluded, c.excluded, 'cross')}
    </div>

    ${callout(t.boundary, c.boundary)}

    <div>
      <div class="sec-head"><h2>${esc(t.eligibility)}</h2></div>
      ${eligibilityBlock(locale)}
      <div style="margin-top:16px">${refusalBlock(locale)}</div>
    </div>

    <div>
      <div class="sec-head"><h2>${esc(t.price)}</h2></div>
      <p class="prose">${esc(priceProse(service, locale))}</p>
      <p style="margin-top:12px"><a href="${url('pricing', locale)}">${esc(words[locale].fullPriceList)} →</a></p>
    </div>

    <div>
      <div class="sec-head"><h2>${esc(t.faq)}</h2></div>
      ${faqList(c.faq)}
    </div>

    ${coverageBlock(locale)}
    ${relatedLinks(service.related, locale)}
  </div>
</section>

${ctaBand(locale, gated ? {
    title: words[locale].interestTitle,
    body: words[locale].interestBody,
    primaryHref: `mailto:${brand.email}?subject=${encodeURIComponent(c.nav)}`,
    primaryLabel: words[locale].sendEmail,
  } : {
    primaryHref: bookHref,
    // A passenger page must not end in transfer language.
    ...(withPassengers ? {
      body: words[locale].ctaBodyPassenger,
      primaryLabel: ui[locale].requestPrice,
    } : {}),
  })}
`;

  return page({
    id: `service:${service.key}`, locale,
    // Since the 28 October brief the service transfer lives inside the
    // Services menu rather than beside it, so every service page but the
    // business hub marks "Palvelut".
    navKey: service.key === 'business' ? 'business' : 'services',
    // Not sold yet: an interest page only, kept out of the index (Driver First plan).
    noindex: gated,
    title: c.title, description: c.description, body,
    schema: [
      serviceSchema({
        name: c.nav, description: c.description, path, locale,
        priceFrom: gated ? null : priceValue(service.key),
      }),
      breadcrumbSchema([
        { label: t.breadcrumbHome, href: url('home', locale) },
        { label: nav[locale][0].label, href: url('services', locale) },
        { label: c.nav, href: path },
      ]),
      faqSchema(c.faq),
    ],
  });
}

function appointmentLabel(kind, locale) {
  const labels = words[locale].appointmentLabels;
  return labels[kind] || labels.depends;
}

function priceProse(service, locale) {
  const w = words[locale].price;
  const name = service[locale].nav;
  if (isGated(service)) return w.gated(name);
  if (SERVICE_PRODUCTS[service.key].type === 'passenger') return w.journey(name);

  const range = typicalRange(service.key);
  const priced = PRODUCTS[SERVICE_PRODUCTS[service.key].default]
    && !PRODUCTS[SERVICE_PRODUCTS[service.key].default].quote;
  return [
    w.intro(name, fromPrice(service.key, locale)),
    range ? w.typical(range[0], range[1]) : '',
    // A starting price has to say what it is a starting price for (brief,
    // 28 October 2026, page 5).
    priced ? ui[locale].fromScope : '',
    w.indicative,
    SERVICE_PRODUCTS[service.key].type === 'appointment_run' ? w.toProvider : w.ownCosts,
  ].filter(Boolean).join(' ');
}

/* ============================================== generic block pages */
function renderBlockPage(id, def, locale, navKey) {
  const c = def[locale];
  const t = ui[locale];
  const body = `
<section class="page-head">
  <div class="wrap page-head-inner">
    ${crumbs([{ label: t.breadcrumbHome, href: url('home', locale) }, { label: plain(c.h1) }])}
    <h1>${fancy(c.h1)}</h1>
    <p class="lead">${esc(c.lead)}</p>
  </div>
</section>
<section class="sec">
  <div class="wrap stack">
    ${c.reviewNotice ? callout(words[locale].reviewPending, c.reviewNotice, 'warn', 2) : ''}
    ${c.blocks.map((b) => renderBlock(b, locale)).join('\n')}
  </div>
</section>
${/* The price list links every row to its service already. */ id === 'pricing' ? '' : mainPageServices(locale)}
${ctaBand(locale)}`;

  return page({
    id, locale, navKey,
    title: c.title, description: c.description, body,
    schema: [breadcrumbSchema([
      { label: t.breadcrumbHome, href: url('home', locale) },
      { label: plain(c.h1), href: url(id, locale) },
    ])],
  });
}

/* ============================================================== FAQ */
function renderFaq(locale) {
  const c = faqPage[locale];
  const t = ui[locale];
  const body = `
<section class="page-head">
  <div class="wrap page-head-inner">
    ${crumbs([{ label: t.breadcrumbHome, href: url('home', locale) }, { label: plain(c.h1) }])}
    <h1>${fancy(c.h1)}</h1>
    <p class="lead">${esc(c.lead)}</p>
  </div>
</section>
<section class="sec">
  <div class="wrap stack">
    ${faqList(c.items)}
    ${disclaimerBlock(locale)}
  </div>
</section>
${mainPageServices(locale)}
${ctaBand(locale)}`;

  return page({
    id: 'faq', locale, navKey: 'faq',
    title: c.title, description: c.description, body,
    schema: [
      faqSchema(c.items),
      breadcrumbSchema([
        { label: t.breadcrumbHome, href: url('home', locale) },
        { label: plain(c.h1), href: url('faq', locale) },
      ]),
    ],
  });
}

/* ============================================ new-customer offer page
   A campaign page, so it carries the code and the end date rather than any
   new promise: the services, the prices and the boundaries are the ones the
   rest of the site already states, and each section links to the service page
   that sells it. Past the end date the page stays (links to it live on in
   inboxes and search results) but says the offer has closed. */
function renderOffer(locale) {
  const c = offer[locale];
  const t = ui[locale];
  const over = offerExpired();
  const bookHref = `${t.bookHref}?${words[locale].params.source}=offer&${words[locale].params.offer}=${OFFER.code}`;

  // Copy on one side, the photograph of that service on the other, turn and
  // turn about - the same split the homepage uses. A column of headings over
  // an empty half of the screen is what the page looked like before.
  const section = (s, i) => `<section class="sec${i % 2 ? ' sec-raised' : ''}">
  <div class="wrap split${i % 2 ? ' split-flip' : ''}">
    <div class="split-copy">
      <h2>${fancy(s.title)}</h2>
      <p class="lead">${esc(s.body[0])}</p>
      ${s.body.slice(1).map((p) => `<p class="prose">${esc(p)}</p>`).join('')}
      ${s.list ? tickList(s.list, 'check', null, { two: s.list.length > 4 }) : ''}
      ${s.after ? `<p class="prose">${esc(s.after)}</p>` : ''}
      ${s.services ? `<ul class="linkset">${s.services.map((k) => (
    `<li><a href="${serviceUrl(k, locale)}">${esc(byKey[k][locale].nav)}</a></li>`
  )).join('')}</ul>` : ''}
    </div>
    ${figure(s.photo, s.alt)}
  </div>
</section>`;

  const body = `
<section class="page-head offer-head service-hero">
  <img class="service-hero-photo" src="/assets/service-heroes/new-customer-offer.jpg" alt="" width="1672" height="941" fetchpriority="high" decoding="async">
  <div class="wrap page-head-inner">
    <div class="service-hero-copy">
    ${crumbs([{ label: t.breadcrumbHome, href: url('home', locale) }, { label: plain(c.h1) }])}
    <p class="eyebrow">${esc(c.eyebrow)}</p>
    <h1>${fancy(c.h1)}</h1>
    <p class="lead">${esc(c.lead)}</p>
    ${over ? callout(null, c.expired, 'warn') : `<div class="offer-code">
      <span class="offer-code-label">${esc(c.codeLabel)}</span>
      <strong class="offer-code-value">${esc(OFFER.code)}</strong>
    </div>
    <p class="offer-code-hint">${esc(c.codeHint)}</p>`}
    <div class="offer-actions">
      <a class="btn btn-primary" href="${over ? t.bookHref : bookHref}">${esc(over ? t.requestMove : c.cta)} <span class="arrow" aria-hidden="true">→</span></a>
      <a class="btn btn-ghost" href="${url('pricing', locale)}">${esc(c.ctaSecondary)}</a>
    </div>
    <p class="offer-meta">${over ? '' : `<span class="offer-until">${esc(c.validUntil)}</span> · `}${esc(c.areaLine)}</p>
    </div>
  </div>
</section>

${c.sections.map(section).join('\n')}

<section class="sec sec-navy">
  <div class="wrap">
    <div class="sec-head"><h2>${fancy(c.whyTitle)}</h2></div>
    <ul class="offer-why">
      ${c.why.map((w) => `<li>
        <span class="offer-why-icon">${trustIcon(w.icon)}</span>
        <h3>${esc(w.title)}</h3>
        <p>${esc(w.body)}</p>
      </li>`).join('')}
    </ul>
  </div>
</section>

<section class="sec">
  <div class="wrap">
    <div class="sec-head"><h2>${fancy(c.stepsTitle)}</h2></div>
    ${stepsList(c.steps.map((s) => ({ t: s.title, d: s.body })), { cols: true })}
  </div>
</section>

${ctaBand(locale, over ? {} : {
    title: c.bandTitle, body: c.bandBody, primaryHref: bookHref, primaryLabel: c.bandCta,
  })}

<section class="sec sec-raised">
  <div class="wrap stack">
    <div class="offer-terms">
      <h2>${esc(c.termsTitle)}</h2>
      ${c.terms.map((p) => `<p>${esc(p)}</p>`).join('')}
    </div>
    ${disclaimerBlock(locale)}
  </div>
</section>`;

  return page({
    id: 'offer', locale, navKey: null,
    title: c.title, description: c.description, body,
    schema: [breadcrumbSchema([
      { label: t.breadcrumbHome, href: url('home', locale) },
      { label: plain(c.h1), href: url('offer', locale) },
    ])],
  });
}

/* ========================================================== contact */
function renderContact(locale) {
  const c = contact[locale];
  const t = ui[locale];
  const body = `
<section class="page-head">
  <div class="wrap page-head-inner">
    ${crumbs([{ label: t.breadcrumbHome, href: url('home', locale) }, { label: plain(c.h1) }])}
    <h1>${fancy(c.h1)}</h1>
    <p class="lead">${esc(c.lead)}</p>
  </div>
</section>
<section class="sec">
  <div class="wrap">
    <div class="facts">
      <div class="fact">
        <h2>${esc(words[locale].getInTouch)}</h2>
        <dl class="contact-list">
          <div><dt>${esc(t.phoneLabel)}</dt><dd><a href="tel:${brand.phoneHref}">${esc(brand.phone)}</a></dd></div>
          <div><dt>${esc(t.generalEmailLabel)}</dt><dd><a href="mailto:${brand.email}">${esc(brand.email)}</a></dd></div>
          <div><dt>${esc(t.serviceEmailLabel)}</dt><dd><a href="mailto:${brand.serviceEmail}">${esc(brand.serviceEmail)}</a></dd></div>
        </dl>
        <p class="contact-cta"><a href="${t.bookHref}">${esc(t.requestPrice)} →</a></p>
      </div>
      <div class="fact">
        <h2>${esc(c.hoursTitle)}</h2>
        ${tickList(c.hours, 'plain', c.hoursNote)}
      </div>
      <div class="fact">
        <h2>${esc(c.areaTitle)}</h2>
        ${tickList(words[locale].cities, 'check', c.areaNote)}
      </div>
      <div class="fact">
        <h2>${esc(c.companyTitle)}</h2>
        <dl class="contact-list">
          <div><dt>${esc(t.officeLabel)}</dt><dd><a href="${esc(brand.office.maps)}" target="_blank" rel="noopener">${esc(brand.office.street)}<br>${esc(brand.office.postalCode)} ${esc(brand.office.city)}</a></dd></div>
          <div><dt>${esc(words[locale].companyProvider.trim().replace(/:$/, ''))}</dt><dd>${esc(brand.legalName)} (DriveMe)</dd></div>
          ${brand.businessId ? `<div><dt>${esc(words[locale].companyBusinessId.trim().replace(/:$/, ''))}</dt><dd>${esc(brand.businessId)}</dd></div>` : ''}
        </dl>
      </div>
    </div>
    <div style="margin-top:26px">${disclaimerBlock(locale)}</div>
  </div>
</section>
${mainPageServices(locale)}
${ctaBand(locale)}`;

  return page({
    id: 'contact', locale, navKey: 'contact',
    title: c.title, description: c.description, body,
    schema: [breadcrumbSchema([
      { label: t.breadcrumbHome, href: url('home', locale) },
      { label: plain(c.h1), href: url('contact', locale) },
    ])],
  });
}

/* ========================================================== booking */
/* ============================================================= the blog
   Soro publishes the articles into #soro-blog with a script of its own, so
   this page is a frame around someone else's widget: heading, a line saying
   what the blog is for, the container, and a way back to the quote form.

   The container is not left empty. A widget that is disabled, blocked or
   still empty would otherwise leave a blank page under a heading, and the
   visitor would read that as a broken site rather than as "no posts yet". */
/** The synced articles as plain links: title, date and excerpt. */
function blogList(locale) {
  const c = blog[locale];
  return `<h2 class="blog-list-title">${esc(c.listTitle)}</h2>
    <ul class="blog-list"${locale === 'fi' ? '' : ' lang="fi"'}>${articles.map((a) => `
      <li class="blog-item">
        <h3><a href="${articlePath(a.slug)}">${esc(a.title)}</a></h3>
        <p class="blog-meta"><time datetime="${esc(a.isoDate)}">${esc(fiDate(a.isoDate))}</time></p>
        <p>${esc(a.excerpt)}</p>
      </li>`).join('')}
    </ul>`;
}

/**
 * One synced Soro article as its own page. Finnish only, self-canonical, in
 * the sitemap with its real publication date. The body is the sanitised HTML
 * from content/blog/articles.json (build/blog-sync.mjs keeps only p, h2-h4,
 * lists, emphasis and safe links).
 */
function renderArticle(a) {
  const locale = 'fi';
  const c = blog.fi;
  const t = ui.fi;
  const path = articlePath(a.slug);
  const body = `
<section class="page-head">
  <div class="wrap page-head-inner">
    ${crumbs([
    { label: t.breadcrumbHome, href: url('home', locale) },
    { label: plain(c.h1), href: url('blog', locale) },
    { label: a.title },
  ])}
    <h1>${esc(a.title)}</h1>
    <p class="lead">${esc(a.excerpt)}</p>
    <p class="hint page-head-note">${esc(c.published)} <time datetime="${esc(a.isoDate)}">${esc(fiDate(a.isoDate))}</time> · DriveMe</p>
  </div>
</section>
<section class="sec">
  <div class="wrap">
    <article class="prose blog-article">
      ${/* The first image of the page, so not lazy: it is the likely LCP on a
           phone. Real dimensions come from the sync (image header). */
  a.image ? `<img class="blog-article-image" src="${esc(a.image)}" alt=""${a.imageWidth ? ` width="${a.imageWidth}" height="${a.imageHeight}"` : ''} fetchpriority="high" decoding="async">` : ''}
      ${a.content}
    </article>
    <p class="blog-back"><a href="${url('blog', locale)}">← ${esc(c.back)}</a></p>
  </div>
</section>
${ctaBand(locale, { title: c.ctaTitle, body: c.ctaBody })}`;

  return page({
    id: 'blog', locale, navKey: null, selfPath: path,
    langTargets: { fi: path, en: url('blog', 'en'), sv: url('blog', 'sv') },
    // The brand suffix only while the whole title stays within ~60 characters;
    // a long article title is more useful whole than cut off in results.
    title: a.title.length <= 49 ? `${a.title} | DriveMe` : a.title,
    description: a.excerpt,
    body,
    schema: [
      {
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: a.title,
        description: a.excerpt,
        datePublished: a.isoDate,
        inLanguage: 'fi-FI',
        url: `${ORIGIN}${path}`,
        mainEntityOfPage: `${ORIGIN}${path}`,
        ...(a.image ? { image: a.image } : {}),
        author: { '@id': `${ORIGIN}/#business` },
        publisher: { '@id': `${ORIGIN}/#business` },
      },
      breadcrumbSchema([
        { label: t.breadcrumbHome, href: url('home', locale) },
        { label: plain(c.h1), href: url('blog', locale) },
        { label: a.title, href: path },
      ]),
    ],
  });
}

function renderBlog(locale) {
  const c = blog[locale];
  const t = ui[locale];
  const body = `
<section class="page-head">
  <div class="wrap page-head-inner">
    ${crumbs([{ label: t.breadcrumbHome, href: url('home', locale) }, { label: plain(c.h1) }])}
    <h1>${fancy(c.h1)}</h1>
    <p class="lead">${esc(c.lead)}</p>
    ${c.note ? `<p class="hint page-head-note">${esc(c.note)}</p>` : ''}
  </div>
</section>
<section class="sec">
  <div class="wrap">
    <!-- The static list is what a crawler (or a visitor without JavaScript)
         reads. The Soro widget replaces the contents of #soro-blog with its
         own live list when it runs, so nobody sees the list twice. -->
    <div id="soro-blog" class="blog-feed">${articles.length ? blogList(locale) : `<p class="blog-pending">${esc(c.pending)}</p>`}</div>
    <script src="${brand.blogEmbed.origin}/api/embed/${brand.blogEmbed.id}" defer></script>
  </div>
</section>
${ctaBand(locale, { title: c.ctaTitle, body: c.ctaBody })}`;

  return page({
    id: 'blog', locale, navKey: null,
    title: c.title, description: c.description, body,
    schema: [breadcrumbSchema([
      { label: t.breadcrumbHome, href: url('home', locale) },
      { label: plain(c.h1), href: url('blog', locale) },
    ])],
  });
}

function renderBooking(locale) {
  const c = booking[locale];
  const t = ui[locale];
  const body = `
<section class="page-head">
  <div class="wrap page-head-inner">
    ${crumbs([{ label: t.breadcrumbHome, href: url('home', locale) }, { label: plain(c.h1) }])}
    <h1>${fancy(c.h1)}</h1>
    <p class="lead">${esc(c.lead)}</p>
  </div>
</section>
${bookingForm(locale)}`;

  return page({
    id: 'booking', locale, navKey: null,
    title: c.title, description: c.description, body,
    headExtra: '<meta name="robots" content="noindex,follow">',
    bodyEnd: bookingScript(locale),
    schema: [breadcrumbSchema([
      { label: t.breadcrumbHome, href: url('home', locale) },
      { label: plain(c.h1), href: url('booking', locale) },
    ])],
  });
}

/* ============================================================== 404 */
/**
 * A real 404 (§11.1), in the site's own shell, that offers the two paths and
 * the service hub instead of a dead end. Written to /404.html, which is what
 * both Netlify and Vercel serve for an unmatched path.
 */
function render404() {
  const locale = 'fi';
  const t = ui[locale];
  const body = `
<section class="page-head">
  <div class="wrap page-head-inner">
    <p class="eyebrow" style="color:var(--ink-3)">404</p>
    <h1>Sivua ei löytynyt</h1>
    <p class="lead">Etsimääsi sivua ei ole tai sen osoite on muuttunut. Alta löydät yleisimmät palvelut.<br>
      <span lang="en">The page you were looking for does not exist or has moved.</span></p>
  </div>
</section>
<section class="sec">
  <div class="wrap stack">
    ${serviceCards(['branchTransfer', 'homeDelivery', 'purchasedCarPickup', 'workshopTransfer'], locale)}
    <ul class="linkset">
      <li><a href="${url('home', locale)}">Etusivu</a></li>
      <li><a href="${url('services', locale)}">${esc(t.allServices)}</a></li>
      <li><a href="${url('pricing', locale)}">Hinnasto</a></li>
      <li><a href="${url('contact', locale)}">Yhteystiedot</a></li>
      <li><a href="/en/">In English</a></li>
    </ul>
  </div>
</section>
${ctaBand(locale)}`;

  return page({
    id: 'home', locale, canonical: false, navKey: null,
    title: 'Sivua ei löytynyt | DriveMe',
    description: 'Etsimääsi sivua ei löytynyt. Katso DriveMen palvelut, hinnasto ja yhteystiedot.',
    body,
  });
}

/* ================================================ private driver + car */
/**
 * /yksityiskuljettaja/ and /en/chauffeur-service/. Same shell, buttons and
 * blocks as the own-car page, in the order and words of the owner's brief
 * (content/chauffeur.mjs). No photograph: none of a car or driver may appear
 * here until the owner sends one. No transfer copy, no price, no "handover".
 */
function renderChauffeur(locale) {
  const c = chauffeur[locale];
  const t = ui[locale];
  const path = serviceUrl('chauffeur', locale);
  const bookHref = `${t.bookHref}?${words[locale].params.service}=chauffeur`;
  const telHref = `tel:${brand.phoneHref}`;
  const section = (title, inner) => `<div>
      <div class="sec-head"><h2>${esc(title)}</h2></div>
      ${inner}
    </div>`;
  const para = (text) => `<p class="prose">${esc(text)}</p>`;

  const body = `
<section class="page-head">
  <div class="wrap page-head-inner">
    ${crumbs([
    { label: t.breadcrumbHome, href: url('home', locale) },
    { label: nav[locale][0].label, href: url('services', locale) },
    { label: c.nav },
  ])}
    <h1>${esc(c.h1)}</h1>
    <p class="lead">${esc(c.lead)}</p>
    <div class="hero-ctas" style="margin-top:24px">
      <a class="btn btn-primary" href="${bookHref}">${esc(c.request)}</a>
      <a class="btn btn-ghost" href="${telHref}">${esc(c.call)}</a>
    </div>
  </div>
</section>

<section class="sec">
  <div class="wrap stack">
    ${section(c.usesTitle, `<ul class="dest-list uses-list">${c.uses.map((u) => `<li><p><strong>${esc(u.t)}</strong> ${esc(u.d)}</p></li>`).join('')}</ul>`)}
    ${section(c.stepsTitle, stepsList(c.steps, { rows: true }))}
    ${section(c.soonTitle, `${para(c.soonBody)}
      <p class="sec-cta"><a class="btn btn-primary" href="${telHref}">${esc(c.call)}</a></p>`)}
    ${section(c.priceTitle, para(c.priceBody))}
    ${section(c.companiesTitle, `${para(c.companiesBody)}
      <p class="sec-cta"><a class="btn btn-primary" href="${bookHref}">${esc(c.request)}</a></p>`)}
    ${section(c.driverTitle, para(c.driverBody))}
    ${section(c.faqTitle, faqList(c.faq))}
  </div>
</section>
`;

  return page({
    id: 'service:chauffeur', locale, navKey: 'services',
    noindex: isServiceGated('chauffeur'),
    floatCta: { href: bookHref, label: c.request },
    title: c.title, description: c.description, body,
    schema: [
      serviceSchema({ name: c.serviceName, description: c.description, path, locale, priceFrom: null }),
      breadcrumbSchema([
        { label: t.breadcrumbHome, href: url('home', locale) },
        { label: nav[locale][0].label, href: url('services', locale) },
        { label: c.nav, href: path },
      ]),
      faqSchema(c.faq),
    ],
  });
}

/* ===================================================== sitemap/robots */
function sitemap() {
  const items = allPages()
    // The request form and unsold services are noindex, so they stay out.
    .filter((p) => p.id !== 'booking' && !(p.id.startsWith('service:') && isServiceGated(p.id.slice(8))))
    .map((p) => {
      const alt = LOCALES
        .filter((l) => allPages().some((q) => q.id === p.id && q.locale === l))
        .map((l) => {
          const q = allPages().find((x) => x.id === p.id && x.locale === l);
          return `    <xhtml:link rel="alternate" hreflang="${HREFLANG[l]}" href="${ORIGIN}${q.path}"/>`;
        }).join('\n')
        // x-default points at Finnish, the primary market language. The table
        // is the one layout.mjs uses for the <head> links: this used to be its
        // own ternary, which labelled the Swedish page en-FI and left two
        // alternates claiming the same language - enough to void the cluster.
        + `\n    <xhtml:link rel="alternate" hreflang="x-default" href="${ORIGIN}${allPages().find((x) => x.id === p.id && x.locale === 'fi').path}"/>`;
      const priority = p.id === 'home' ? '1.0' : p.id.startsWith('service:') ? '0.8' : '0.6';
      return `  <url>
    <loc>${ORIGIN}${p.path}</loc>
${alt}
    <changefreq>weekly</changefreq>
    <priority>${priority}</priority>
  </url>`;
    }).join('\n');

  // Blog articles: Finnish only (no alternates), dated from Soro's own
  // publication time - the one lastmod in this file that is a real date.
  const posts = articles.map((a) => `  <url>
    <loc>${ORIGIN}${articlePath(a.slug)}</loc>
    <lastmod>${a.isoDate.slice(0, 10)}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.5</priority>
  </url>`).join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${items}${posts ? `
${posts}` : ''}
</urlset>
`;
}

function robots() {
  const rules = `Allow: /

# Operational surfaces: no public search value, and they carry job tokens.
Disallow: /admin
Disallow: /track
Disallow: /driver
${LOCALES.map((l) => `Disallow: ${url('booking', l)}`).join('\n')}

# Legacy concept pages kept for internal reference only (see /legacy).
Disallow: /legacy
Disallow: /01-driveme-landing
Disallow: /02-driveme-light`;

  // A crawler follows only the most specific group that names it, so the
  // crawlers that decide whether an assistant may cite us get the same rules
  // spelled out: welcome on every public page, kept out of the same
  // operational ones. These are the search-and-citation bots, not the
  // model-training ones (GPTBot, ClaudeBot, CCBot) - training access is the
  // owner's call and is left to the catch-all group.
  const AI_SEARCH_BOTS = [
    // The two search engines, named explicitly because the brief asks for it
    // (28 October 2026, page 6). The catch-all already allowed them; naming
    // them makes the intent auditable - and because a crawler follows only
    // the group that names it, each one repeats the same disallows.
    'Googlebot',
    'Bingbot',
    'OAI-SearchBot',      // whether ChatGPT Search can cite us
    'Claude-SearchBot',   // whether Claude's search can cite us
    'PerplexityBot',      // Perplexity's index
    'Google-Extended',    // Gemini grounding
  ];

  return `# DriveMe — robots.txt
User-agent: *
${rules}

${AI_SEARCH_BOTS.map((bot) => `User-agent: ${bot}\n${rules}`).join('\n\n')}

Sitemap: ${ORIGIN}/sitemap.xml
`;
}

/**
 * /llms.txt — the plain-language summary an assistant reads when it is asked
 * who drives a car to the inspection in Helsinki. Generated from the same
 * content and the same price file as the pages, so it cannot drift from them.
 */
function llmsTxt() {
  const line = (key) => {
    const s = byKey[key];
    const product = PRODUCTS[SERVICE_PRODUCTS[key]?.default];
    const price = !product || product.quote || product.hidden
      ? 'quoted individually'
      : `from ${product.from} € incl. VAT`;
    return `- [${s.fi.nav}](${ORIGIN}${url(`service:${key}`, 'fi')}): ${s.en.short}, ${price}.`;
  };
  const sold = [byKey.chauffeur, ...services].filter((s) => !isGated(s)).map((s) => s.key);

  return `# DriveMe

> A driver for your own car in the Helsinki capital region. We collect a
> roadworthy car and drive it where it needs to go — the inspection, a
> workshop, a tyre change, a wash, or another address — and bring it back as
> agreed. We also drive the customer in their own car when they ask for it,
> and arrange a private driver with a premium car to order.

- Operator: ${brand.legalName} (DriveMe), ${brand.city}, Finland
- Service area: ${brand.coverage.join(', ')} - these four cities only, not
  the rest of Uusimaa. The car is always collected in one of them; a longer
  move from there to elsewhere in Finland is priced on a separate quote.
- Phone: ${brand.phone} · Email: ${brand.email}
- Languages: Finnish (${ORIGIN}/), English (${ORIGIN}/en/), Swedish (${ORIGIN}/sv/)
- Prices include VAT. Third-party charges (inspection, service, tyres, wash)
  are paid by the customer directly to that provider.
- A request is not a booking: DriveMe sends a fixed price by email within 24
  hours, and the booking exists once the customer accepts that quote.
- Two driver services: "Oma kuljettaja" drives the customer's own car;
  "Yksityiskuljettaja" is a professional driver with a premium car arranged to
  order. DriveMe does not rent out cars without a driver.

## Pricing rules (VAT included)

- Car moved to another address: from ${PRODUCTS.oneWay.from} € (typically ${PRODUCTS.oneWay.typical[0]}–${PRODUCTS.oneWay.typical[1]} €)
- Service, tyre or wash run with a later return: from ${PRODUCTS.serviceRun.from} € (typically ${PRODUCTS.serviceRun.typical[0]}–${PRODUCTS.serviceRun.typical[1]} €)
- Inspection run, driver waits up to ${WAITING.waitReturnIncludedMinutes} min and returns the car: from ${PRODUCTS.inspection.from} €
- Private driver with a car, personal driver in the customer's own car, and business transfers: quoted individually
- Starting prices cover one job inside the capital region on a weekday.
- Waiting: ${WAITING.includedMinutes} min included per handover, then ${WAITING.hourlyRate} €/h in ${WAITING.unitMinutes}-minute units.
- Premiums (only the highest one applies): night ${PREMIUMS.night.fromHour}–${PREMIUMS.night.toHour} +${PREMIUMS.night.pct} %, weekend +${PREMIUMS.weekend.pct} %, public holiday +${PREMIUMS.publicHoliday.pct} %, under ${PREMIUMS.urgent.withinHours} h notice +${PREMIUMS.urgent.pct} %.
- Cancellation: free at least ${CANCELLATION.freeBeforeHours} h before pickup; later, ${CANCELLATION.lateFeePct} % of the DriveMe fee.

## Common questions

- Can I hire someone to drive my own car in Helsinki? Yes — DriveMe supplies
  a professional driver for the customer's own car in ${brand.coverage.join(', ')}.
- Can I book a private driver with a car? Yes — a professional driver and a
  premium car to order, for the airport, meetings and events
  (${ORIGIN}${url('service:chauffeur', 'fi')}).
- Is there a service that takes my car to the inspection? Yes — the customer
  books the inspection; DriveMe collects the car, takes it to the station and
  returns it (${ORIGIN}${url('service:workshopTransfer', 'fi')}).
- Can someone move my car within Helsinki? Yes — a vehicle transfer to another
  address (${ORIGIN}${url('service:relocation', 'fi')}).
- How do I book? Send the quote form (${ORIGIN}${url('booking', 'fi')}) or call
  ${brand.phone}.

## Services

${sold.map(line).join('\n')}

## Key pages

- [Prices](${ORIGIN}${url('pricing', 'fi')})
- [How it works](${ORIGIN}${url('how', 'fi')})
- [Safety and insurance](${ORIGIN}${url('safety', 'fi')})
- [Frequently asked questions](${ORIGIN}${url('faq', 'fi')})
- [Terms of service](${ORIGIN}${url('terms', 'fi')})
- [Contact](${ORIGIN}${url('contact', 'fi')})
${articles.length ? `
## Articles (Finnish)

${articles.map((a) => `- [${a.title}](${ORIGIN}${articlePath(a.slug)}): ${a.excerpt}`).join('\n')}
` : ''}`;
}

/**
 * _redirects - Soro widget deep links (?post=<slug>) to the static article,
 * one rule per SYNCED article. Netlify applies this file before netlify.toml.
 * An article that exists in Soro but has not been synced yet matches nothing,
 * so its shared link still opens /blogi/ and the widget renders it.
 */
function blogRedirects() {
  const lines = ['# Generated by build/build.mjs from content/blog/articles.json - do not edit.'];
  for (const a of articles) {
    for (const from of [url('blog', 'fi'), url('blog', 'en'), url('blog', 'sv')]) {
      lines.push(`${from} post=${a.slug} ${articlePath(a.slug)} 301!`);
    }
  }
  return lines.join('\n') + '\n';
}

/* =============================================================== main */
/**
 * Two safeguards for work the owner has not approved yet, both driven by the
 * CONTEXT variable Netlify sets on every build:
 *  - production: stop. The deploy fails, the live site stays as it is, and the
 *    log says what is missing.
 *  - deploy previews and branch deploys: tell crawlers to stay out of all of
 *    it. (Netlify does this for previews too; this does not depend on it.)
 * A local build has no CONTEXT and does neither.
 */
async function releaseSafeguards() {
  const context = process.env.CONTEXT;
  const waiting = awaitingOwner();
  if (context === 'production' && waiting.length) {
    throw new Error(`production build stopped: ${waiting.join(', ')} still waits for the owner's confirmation. See api/_lib/gates.js (confirmed: false).`);
  }
  if (context && context !== 'production') {
    await writeFile(join(ROOT, '_headers'), '/*\n  X-Robots-Tag: noindex, nofollow\n', 'utf8');
  }
}

async function main() {
  await releaseSafeguards();
  // Remove pages from a previous build whose slug has since changed.
  try {
    const previous = JSON.parse(await readFile(MANIFEST, 'utf8'));
    for (const rel of previous) {
      await rm(join(ROOT, rel), { force: true });
    }
  } catch { /* first run */ }

  for (const locale of LOCALES) {
    await emit(url('home', locale), renderHome(locale));
    await emit(url('services', locale), renderServicesHub(locale));
    await emit(url('pricing', locale), renderBlockPage('pricing', pricing, locale, 'pricing'));
    await emit(url('how', locale), renderBlockPage('how', howPage, locale, 'how'));
    await emit(url('safety', locale), renderBlockPage('safety', safety, locale, 'safety'));
    await emit(url('terms', locale), renderBlockPage('terms', terms, locale, null));
    await emit(url('faq', locale), renderFaq(locale));
    await emit(url('contact', locale), renderContact(locale));
    await emit(url('booking', locale), renderBooking(locale));
    await emit(url('offer', locale), renderOffer(locale));
    await emit(url('blog', locale), renderBlog(locale));
    await emit(url('about', locale), renderBlockPage('about', about, locale, 'about'));
    for (const s of services) {
      await emit(serviceUrl(s.key, locale), renderService(s, locale));
    }
  }

  for (const locale of LOCALES) {
    if (chauffeur[locale]) await emit(serviceUrl('chauffeur', locale), renderChauffeur(locale));
  }

  for (const a of articles) {
    await emit(articlePath(a.slug), renderArticle(a));
  }

  await emitRaw('404.html', render404());
  await emitRaw('sitemap.xml', sitemap());
  await emitRaw('robots.txt', robots());
  await emitRaw('llms.txt', llmsTxt());
  await emitRaw('_redirects', blogRedirects());

  await writeFile(MANIFEST, JSON.stringify(written.sort(), null, 2), 'utf8');
  console.log(`built ${written.length} files:`);
  for (const w of written) console.log('  ' + w);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
