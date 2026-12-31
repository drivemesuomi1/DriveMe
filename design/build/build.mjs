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

import { ORIGIN, LOCALES, brand, ui, words, nav, menuGroups } from '../content/site.mjs';
import { services, byKey } from '../content/services.mjs';
import { chauffeur, chauffeurHome } from '../content/chauffeur.mjs';
import { airport } from '../content/airport.mjs';
import { isServiceGated, awaitingOwner } from '../api/_lib/gates.js';
import {
  SERVICE_PRODUCTS, PRODUCTS, CHAUFFEUR, OWN_DRIVER, COMPANY, MOVE_MAX_KM, servicesOfType, WAITING, PREMIUMS, CANCELLATION,
} from '../api/_lib/pricing.js';
import { priceList, ownDriverRows } from '../content/price-list.mjs';
import { home, servicesHub, pricing, howPage, safety, faqPage, terms, contact, booking, blog, about } from '../content/pages.mjs';
import { articles, articlePath, fiDate } from '../content/blog.mjs';
import { page, esc, serviceSchema, breadcrumbSchema, faqSchema, websiteSchema, noBreakPrice, HREFLANG } from './layout.mjs';
import { url, serviceUrl, allPages, fileFor, routes } from './routes.mjs';
import {
  crumbs, serviceCards, stepsList, factCard, callout, faqList, tickList, fancy, plain, trustIcon,
  serviceHeroImages,
  fromPrice, priceValue, priceListTable, isGated, gateNoticeBlock, eligibilityBlock, refusalBlock,
  coverageBlock, companyBlock, relatedLinks, linkify, ctaBand, renderBlock, statusRail, disclaimerBlock,
} from './blocks.mjs';
import { serviceUrl as _serviceUrl } from './routes.mjs';
import { bookingForm, chauffeurForm, bookingScript } from './booking-form.mjs';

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

/* ==================================== main page and chauffeur page */
/*
 * The two pages the owner had redesigned (30 December 2026): white, navy and
 * light grey, serif headings, hairlines instead of boxes, one main button.
 * They share every section below; the words are in content/chauffeur.mjs and
 * the styles under .prem in site.css. All other pages keep their own look.
 */
/* The main page: the client's own photograph (31 December 2026), cropped to
   leave out the hotel's name, with the number plate covered. */
const CARS = { src: '/assets/chauffeur/cars', width: 2000, height: 1156, cls: ' is-cars' };
const NIGHT = { src: '/assets/chauffeur/helsinki-night', width: 2000, height: 1200, cls: '' };
const PHONE = '(max-width:760px)';
const FORM_ID = { fi: 'tarjous', en: 'quote', sv: 'offert' };

function premHero({ h1, sub }, c, locale, photo) {
  return `<section class="prem-hero${photo.cls}">
  <picture>
    <source media="${PHONE}" type="image/webp" srcset="${photo.src}-900.webp">
    <source type="image/webp" srcset="${photo.src}-2000.webp">
    <img src="${photo.src}-2000.jpg" alt="" width="${photo.width}" height="${photo.height}" fetchpriority="high" decoding="async">
  </picture>
  <div class="prem-w">
    <h1>${esc(h1)}</h1>
    <p>${esc(sub)}</p>
    <div class="prem-btns">
      <a class="prem-btn is-light" href="#${FORM_ID[locale]}">${esc(c.cta)}</a>
      <a class="prem-btn is-line" href="tel:${brand.phoneHref}">${esc(c.call)} ${esc(brand.phone)}</a>
    </div>
  </div>
</section>`;
}

/** The five services and their prices; the main page leaves the text out.
    The first one, airport transfers, has a page of its own in some languages. */
const premServices = (c, { texts, more, airportHref }) => `<section class="prem-sec">
  <div class="prem-w">
    <h2>${esc(c.servicesTitle)}</h2>
    <ul class="prem-list${texts ? '' : ' is-brief'}">${c.services.map((s, i) => `<li>
      <h3>${i === 0 && airportHref ? `<a href="${airportHref}">${esc(s.t)}</a>` : esc(s.t)}</h3>${texts ? `
      <p>${esc(s.d)}</p>` : ''}
      <p class="prem-price">${esc(s.price)}</p>
    </li>`).join('')}</ul>
    <a class="prem-more" href="${more.href}">${esc(more.label)}</a>
  </div>
</section>`;

const premWhy = (c) => `<section class="prem-sec is-navy">
  <div class="prem-w">
    <h2>${esc(c.whyTitle)}</h2>
    <ul class="prem-three">${c.why.map((w) => `<li><h3>${esc(w.t)}</h3><p>${esc(w.d)}</p></li>`).join('')}</ul>
  </div>
</section>`;

const premForm = (c, locale, source) => `<section class="prem-sec prem-quote" id="${FORM_ID[locale]}">
  <div class="prem-w">
    <div>
      <h2>${esc(c.formTitle)}</h2>
      <p class="prem-tel"><a href="tel:${brand.phoneHref}">${esc(brand.phone)}</a></p>
    </div>
    ${chauffeurForm(locale, c, source)}
  </div>
</section>`;

/** What both pages hand to page(): fonts, the hero first, one quote button. */
const premPage = (c, locale, photo) => ({
  // The upright serif is used on these pages only, so only they load it.
  headExtra: `<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,300..400&display=swap" rel="stylesheet">
<link rel="preload" as="image" type="image/webp" href="${photo.src}-900.webp" media="${PHONE}" fetchpriority="high">
<link rel="preload" as="image" type="image/webp" href="${photo.src}-2000.webp" media="(min-width:760.02px)" fetchpriority="high">`,
  cta: { href: `#${FORM_ID[locale]}`, label: c.cta },
  floatCta: false,
  bodyEnd: bookingScript(),
});

function renderHome(locale) {
  const h = home[locale];
  const c = chauffeur[locale];
  const body = `<div class="prem">
${premHero(h, c, locale, CARS)}
${premServices(c, { texts: false, airportHref: routes.airportTransfer[locale], more: { href: serviceUrl('chauffeur', locale), label: h.more } })}
${premWhy(c)}
<section class="prem-sec">
  <div class="prem-w prem-biz">
    <div>
      <h2>${esc(h.companies.title)}</h2>
      <p>${esc(h.companies.body)}</p>
    </div>
    <a class="prem-btn" href="#${FORM_ID[locale]}">${esc(h.companies.cta)}</a>
  </div>
</section>
${premForm(c, locale, 'home')}
</div>`;

  return page({
    id: 'home', locale, navKey: null,
    title: h.title, description: h.description, body: noBreakPrice(body),
    ...premPage(c, locale, CARS),
    schema: [websiteSchema(locale)],
  });
}

function renderChauffeur(locale) {
  const c = chauffeur[locale];
  const path = serviceUrl('chauffeur', locale);
  const body = `<div class="prem">
${premHero(c, c, locale, NIGHT)}
${premServices(c, { texts: true, airportHref: routes.airportTransfer[locale], more: { href: url('pricing', locale), label: c.allPrices } })}
${premWhy(c)}
<section class="prem-sec">
  <div class="prem-w">
    <h2>${esc(c.stepsTitle)}</h2>
    <ol class="prem-three prem-steps">${c.steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
  </div>
</section>
<section class="prem-sec prem-faq">
  <div class="prem-w">
    <h2>${esc(c.faqTitle)}</h2>
    ${c.faq.map((f) => `<details><summary>${esc(f.q)}</summary><p>${linkify(f.a, f.links)}</p></details>`).join('\n    ')}
  </div>
</section>
${premForm(c, locale, 'chauffeur')}
</div>`;

  return page({
    id: 'service:chauffeur', locale, navKey: 'services',
    noindex: isServiceGated('chauffeur'),
    title: c.title, description: c.description, body: noBreakPrice(body),
    ...premPage(c, locale, NIGHT),
    schema: [
      serviceSchema({ name: c.serviceName, description: c.description, path, locale, price: priceValue('chauffeur') }),
      breadcrumbSchema([
        { label: ui[locale].breadcrumbHome, href: url('home', locale) },
        { label: nav[locale][0].label, href: url('services', locale) },
        { label: c.nav, href: path },
      ]),
      faqSchema(c.faq),
    ],
  });
}

/** Airport page: hero, prices, three points, questions, form (owner's order). */
function renderAirport(locale) {
  const a = airport[locale];
  const c = chauffeur[locale];
  const path = url('airportTransfer', locale);
  const body = `<div class="prem">
${premHero(a, c, locale, { ...NIGHT, cls: ' is-long' })}
<section class="prem-sec">
  <div class="prem-w">
    <h2>${esc(a.pricesTitle)}</h2>
    <ul class="prem-list is-brief">${a.prices.map((p) => `<li>
      <h3>${esc(p.t)}</h3>
      <p class="prem-price">${esc(p.price)}</p>
    </li>`).join('')}</ul>
    <p class="prem-note">${esc(a.note)}</p>
    <a class="prem-more" href="${url('pricing', locale)}">${esc(c.allPrices)}</a>
  </div>
</section>
<section class="prem-sec is-navy">
  <div class="prem-w">
    <h2>${esc(c.whyTitle)}</h2>
    <ul class="prem-three">${a.points.map((p) => `<li><h3>${esc(p)}</h3></li>`).join('')}</ul>
  </div>
</section>
<section class="prem-sec">
  <div class="prem-w prem-faq">
    <h2>${esc(c.faqTitle)}</h2>
    ${a.faq.map((f) => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('\n    ')}
    <a class="prem-more" href="${serviceUrl('chauffeur', locale)}">${esc(chauffeurHome[locale].more)}</a>
  </div>
</section>
${premForm(c, locale, 'airport')}
</div>`;

  return page({
    id: 'airportTransfer', locale, navKey: 'services',
    title: a.title, description: a.description, body: noBreakPrice(body),
    ...premPage(c, locale, NIGHT),
    // A language without this page goes to its chauffeur page, not the front page.
    langTargets: Object.fromEntries(LOCALES.map((l) => [l, routes.airportTransfer[l] || serviceUrl('chauffeur', l)])),
    schema: [
      serviceSchema({ name: a.nav, description: a.description, path, locale, price: { amount: CHAUFFEUR.toAirport, from: true } }),
      breadcrumbSchema([
        { label: ui[locale].breadcrumbHome, href: url('home', locale) },
        { label: c.nav, href: serviceUrl('chauffeur', locale) },
        { label: a.nav, href: path },
      ]),
      faqSchema(a.faq),
    ],
  });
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
    ${service.key === 'personalDriver' && !isServiceGated('chauffeur')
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

    ${c.record ? `<div>
      <div class="sec-head"><h2>${esc(c.record.title)}</h2><p>${esc(c.record.body)}</p></div>
      ${tickList(c.record.points, 'check')}
    </div>` : ''}

    ${callout(t.boundary, c.boundary)}

    <div>
      <div class="sec-head"><h2>${esc(t.eligibility)}</h2></div>
      ${eligibilityBlock(locale)}
      <div style="margin-top:16px">${refusalBlock(locale)}</div>
    </div>

    <div>
      <div class="sec-head"><h2>${esc(t.price)}</h2></div>
      ${service.key === 'personalDriver'
    ? `<p class="prose">${esc(priceList[locale].lead)}</p>${priceListTable({
      head: priceList[locale].head,
      rows: ownDriverRows(locale),
      notes: [...priceList[locale].ownCar.notes, [`${priceList[locale].extra.title}:`, priceList[locale].extra.body]],
    })}`
    : `<p class="prose">${esc(priceProse(service, locale))}</p>`}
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
        price: priceValue(service.key),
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

  const priced = PRODUCTS[SERVICE_PRODUCTS[service.key].default]
    && !PRODUCTS[SERVICE_PRODUCTS[service.key].default].quote;
  return [
    w.intro(name, fromPrice(service.key, locale)),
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
    ${c.actions ? `<div class="hero-ctas" style="margin-top:24px">
      <a class="btn btn-primary" href="${t.bookHref}">${esc(locale === 'en' ? 'Request a quote' : t.requestPrice)}</a>
      <a class="btn btn-ghost" href="tel:${brand.phoneHref}">${esc(t.callUs)} ${esc(brand.phone)}</a>
    </div>` : ''}
  </div>
</section>
<section class="sec">
  <div class="wrap stack">
    ${c.reviewNotice ? callout(words[locale].reviewPending, c.reviewNotice, 'warn', 2) : ''}
    ${c.blocks.map((b) => renderBlock(b, locale)).join('\n')}
  </div>
</section>
${mainPageServices(locale)}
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
   Three list pages (Finnish, English, Swedish) and one page per article, all
   static, from content/blog/articles.json. */
/** The articles as plain links: title, date and excerpt. */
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
 * One article as its own page. Finnish only, self-canonical, in the sitemap
 * with its real publication date.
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
           phone. The entry carries its real dimensions. */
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
        ...(a.image ? { image: `${ORIGIN}${a.image}` } : {}),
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
    <div class="blog-feed">${blogList(locale)}</div>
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
      const priority = p.id === 'home' ? '1.0' : p.id.startsWith('service:') || p.id === 'airportTransfer' ? '0.8' : '0.6';
      return `  <url>
    <loc>${ORIGIN}${p.path}</loc>
${alt}
    <changefreq>weekly</changefreq>
    <priority>${priority}</priority>
  </url>`;
    }).join('\n');

  // Blog articles: Finnish only (no alternates), dated from their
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
    const p = priceValue(key);
    const price = key === 'chauffeur'
      ? `from ${CHAUFFEUR.singleTripFrom} €, to the airport ${CHAUFFEUR.toAirport} €, ${CHAUFFEUR.hour} € per hour, incl. VAT`
      : p ? `${p.from ? 'from ' : ''}${p.amount} €${p.per === 'hour' ? ' per hour' : ''} incl. VAT` : 'quoted individually';
    return `- [${s.fi.nav}](${ORIGIN}${url(`service:${key}`, 'fi')}): ${s.en.short}, ${price}.`;
  };
  const sold = [byKey.chauffeur, ...services].filter((s) => !isGated(s)).map((s) => s.key);

  return `# DriveMe

> Chauffeur service in Helsinki, Espoo, Vantaa and Kauniainen: a professional
> driver and a premium car for the airport, the harbour, meetings and tours, at
> a fixed price agreed before the trip. DriveMe also provides a driver for the
> customer's own car: personal driver, car transfers, and runs to inspection,
> service, tyre change or wash and back.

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

Private driver with a premium car (per car, 1–${CHAUFFEUR.maxPassengers} passengers):

- To the airport from the four cities: ${CHAUFFEUR.toAirport} €
- Airport pickup with a name sign and ${CHAUFFEUR.airportWaitMinutes} min of waiting from landing: ${CHAUFFEUR.fromAirport} €
- Single trip in the Helsinki area: from ${CHAUFFEUR.singleTripFrom} €
- By the hour: ${CHAUFFEUR.hour} €/h, minimum ${CHAUFFEUR.minHours} h; full day (${CHAUFFEUR.dayHours} h) ${CHAUFFEUR.day} €
- Helsinki–Porvoo one way: from ${CHAUFFEUR.porvooFrom} €; Helsinki–Tampere or Helsinki–Turku one way: from ${CHAUFFEUR.tampereTurkuFrom} €
- Includes driver, car, fuel, luggage help and ${CHAUFFEUR.pickupWaitMinutes} min of waiting at pickup. Extra waiting ${CHAUFFEUR.waitFee} € per started ${CHAUFFEUR.waitUnitMinutes} min.

A driver for the customer's own car (Helsinki area):

- Car transfer from one address to another, up to ${MOVE_MAX_KM} km: from ${PRODUCTS.oneWay.from} €
- Inspection visit, or a service, tyre or wash visit in one go, with up to ${WAITING.waitReturnIncludedMinutes} min of waiting and return: ${PRODUCTS.inspection.from} €
- Car to the garage and back later, two separate drives: from ${PRODUCTS.serviceRun.from} €
- Driver home from a party or dinner in the customer's own car: from ${OWN_DRIVER.homeFrom} €
- Personal driver by the hour: ${OWN_DRIVER.hour} €/h, minimum ${OWN_DRIVER.minHours} h
- ${WAITING.pickupIncludedMinutes} min of waiting at pickup is included. Extra waiting ${WAITING.unitFee} € per started ${WAITING.unitMinutes} min. Fuel, parking and third-party fees are not included.

For both services:

- Nights ${PREMIUMS.night.fromHour}–0${PREMIUMS.night.toHour}, Sundays and public holidays: +${PREMIUMS.night.pct} %, charged once. No extra charge for Saturdays or short notice.
- Companies and hotels with at least ${COMPANY.minTrips} trips a month: ${COMPANY.discountPct} % off the list prices.
- Other long trips and business transfers: fixed quote.
- Cancellation: free up to ${CANCELLATION.freeBeforeHours} h before the trip; after that ${CANCELLATION.lateFeePct} % of the price; the full price if the driver has already left or the passenger does not arrive.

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

- [Helsinki Airport transfer](${ORIGIN}${url('airportTransfer', 'en')})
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
 * _redirects - the old widget gave an article the address /blogi/?post=<slug>.
 * Links shared in that form still lead to the article's page, one rule per
 * article. Netlify applies this file before netlify.toml.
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
    throw new Error(`production build stopped: ${waiting.join(', ')} still waits for the owner's yes to the preview. See api/_lib/gates.js (approved: false).`);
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
    await emit(url('blog', locale), renderBlog(locale));
    await emit(url('about', locale), renderBlockPage('about', about, locale, 'about'));
    for (const s of services) {
      await emit(serviceUrl(s.key, locale), renderService(s, locale));
    }
  }

  for (const locale of LOCALES) {
    if (chauffeur[locale]) await emit(serviceUrl('chauffeur', locale), renderChauffeur(locale));
  }

  for (const locale of Object.keys(airport)) {
    await emit(url('airportTransfer', locale), renderAirport(locale));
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
