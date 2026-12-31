/**
 * The quote form (client, 30 December 2026: "as short as possible and very
 * easy to use on a phone").
 *
 * Exactly six fields: name, email, phone, pick-up, destination and notes. The
 * notes field carries the hint "Date, time and number of passengers"; nothing
 * else is asked, and nothing about the car.
 *
 * The service is not a question. A button on a service page names its service
 * in the link (?palvelu=…), booking.js keeps it in a hidden input and shows it
 * as one line of text, and a visitor who arrives without one is saved as
 * "other". Ops settles the rest on the call back.
 *
 * No price is calculated here, the submit is an enquiry rather than a booking,
 * and a successful send shows the exact 24-hour confirmation the client
 * specified, repeated in the confirmation email by api/_lib/emails.js.
 */

import { services, byKey } from '../content/services.mjs';
import { brand, ui } from '../content/site.mjs';
import { SERVICE_ALIASES } from '../api/_lib/pricing.js';
import { isServiceGated } from '../api/_lib/gates.js';
import { esc } from './layout.mjs';
import { url } from './routes.mjs';
import { form as svForm } from '../content/sv/form.mjs';

const COPY = {
  fi: {
    service: 'Palvelu',
    name: 'Nimi',
    email: 'Sähköposti',
    phone: 'Puhelinnumero',
    pickup: 'Noutopaikka',
    destination: 'Määränpää',
    notes: 'Lisätiedot',
    notesHint: 'Päivä, kellonaika ja matkustajien määrä',

    submit: 'Pyydä kiinteä tarjous',
    submitting: 'Lähetetään…',
    promise: 'Vastaamme tarjouksella 24 tunnin kuluessa.',
    trustLine: 'Maksuton tarjous · Ei sitoumusta · Läpinäkyvä hinnoittelu',
    requiredNote: 'Tähdellä * merkityt kentät ovat pakollisia.',
    enquiryNote: 'Tarjouspyyntö ei vahvista varausta.',

    errorTitle: 'Tarkista nämä kohdat',
    required: 'Tämä tieto tarvitaan.',
    badEmail: 'Tarkista sähköpostiosoite.',
    badPhone: 'Tarkista puhelinnumero.',
    failed: 'Tarjouspyyntöä ei saatu lähetettyä. Yritä uudelleen tai soita numeroon ' + brand.phone + '.',

    sideTitle: 'Näin etenemme',
    sideSteps: [
      'Luemme pyyntösi ja lähetämme kiinteän hinnan 24 tunnin kuluessa.',
      'Jos jokin tieto puuttuu, kysymme sen ennen tarjousta.',
      'Varaus vahvistuu vasta, kun hyväksyt tarjouksen.',
    ],
    sideCallTitle: 'Tarvitsetko vastauksen heti?',
    terms: 'Palveluehdot',

    doneTitle: 'Kiitos tarjouspyynnöstäsi!',
    doneBody: 'DriveMe-tiimi ottaa sinuun yhteyttä 24 tunnin kuluessa. Varauksesi on vahvistettu vasta, kun hyväksyt tarjouksemme ja saat meiltä kirjallisen vahvistuksen.',
    doneRef: 'Viitteesi',
    doneAgain: 'Lähetä uusi tarjouspyyntö',
    gatedTitle: 'Tämä palvelu ei ole vielä varattavissa',
    gatedBody: 'Palvelu ei ole vielä varattavissa. Kerromme heti, kun se avautuu - jätä yhteystietosi puhelimitse tai sähköpostilla.',
  },
  en: {
    service: 'Service',
    name: 'Name',
    email: 'Email',
    phone: 'Phone number',
    pickup: 'Pick-up',
    destination: 'Destination',
    notes: 'Notes',
    notesHint: 'Date, time and number of passengers',

    submit: 'Get my fixed-price quote',
    submitting: 'Sending…',
    promise: 'We will get back to you with an offer within 24 hours.',
    trustLine: 'Free quotation · No obligation · Transparent pricing',
    requiredNote: 'Fields marked * are required.',
    enquiryNote: 'An enquiry does not confirm a booking.',

    errorTitle: 'Please check these fields',
    required: 'This field is required.',
    badEmail: 'Please check the email address.',
    badPhone: 'Please check the phone number.',
    failed: 'We could not send your enquiry. Please try again or call ' + brand.phone + '.',

    sideTitle: 'How we proceed',
    sideSteps: [
      'We read your enquiry and send a fixed price within 24 hours.',
      'If a detail is missing, we ask for it before quoting.',
      'The booking is confirmed only once you accept the quote.',
    ],
    sideCallTitle: 'Need an answer right away?',
    terms: 'Terms of service',

    doneTitle: 'Thank you for your enquiry!',
    doneBody: 'The DriveMe team will contact you within 24 hours. Your booking is confirmed only after you accept our quote and receive our written confirmation.',
    doneRef: 'Your reference',
    doneAgain: 'Send another enquiry',
    gatedTitle: 'This service cannot be booked yet',
    gatedBody: 'This service is not bookable yet. We will tell you as soon as it opens - leave your details by phone or email.',
  },
  sv: svForm,
};

/* The asterisk follows the input's own `required`, so the marker cannot drift
   away from what validation enforces. booking.js toggles it where the service
   decides (a company enquiry has no single route). */
const field = (id, label, input) => `
          <div class="field">
            <label for="${id}">${esc(label)}<span class="req" data-for="${id}"${/ required/.test(input) ? '' : ' hidden'}>*</span></label>
            ${input}
            <span class="err" id="${id}-err" role="alert"></span>
          </div>`;

const text = (id, { type = 'text', autocomplete, required = true, extra = '' } = {}) =>
  `<input type="${type}" id="${id}" name="${id}" autocomplete="${autocomplete}" aria-describedby="${id}-err"${extra}${required ? ' required' : ''}>`;

/** What booking.js reads. `extra` fixes the service on a page that sells one. */
function formConfig(locale, extra = {}) {
  const c = COPY[locale];

  // The services a link may name, with the words shown for each. A gated one
  // is listed too, so the page can say it is not open yet.
  const known = [byKey.chauffeur, ...services];

  return `<script id="booking-config" type="application/json">${JSON.stringify({
    locale,
    services: Object.fromEntries(known.map((s) => [s.key, {
      name: s[locale].serviceName || s[locale].nav,
      gated: isServiceGated(s.key),
    }])),
    // Retired service keys and what answers for them now, so a link made
    // before the catalogue was consolidated still names the right service.
    aliases: SERVICE_ALIASES,
    copy: {
      required: c.required, badEmail: c.badEmail, badPhone: c.badPhone,
      submitting: c.submitting, failed: c.failed, doneRef: c.doneRef,
      gatedTitle: c.gatedTitle, gatedBody: c.gatedBody,
    },
    endpoint: '/api/bookings',
    ...extra,
  })}</script>`;
}

const errorSummary = (c) => `<div class="summary-box" id="error-summary" hidden tabindex="-1">
          <h2>${esc(c.errorTitle)}</h2>
          <ul></ul>
        </div>
        <div id="gate-warning" hidden></div>`;

const donePanel = (locale) => {
  const c = COPY[locale];
  return `<div class="done" id="done-panel" hidden tabindex="-1">
      <h2>${esc(c.doneTitle)}</h2>
      <p>${esc(c.doneBody)}</p>
      <p class="ref" id="done-ref"></p>
      <p class="done-call"><a href="tel:${brand.phoneHref}">${esc(ui[locale].callUs)} ${esc(brand.phone)}</a></p>
      <p style="margin-top:18px"><button class="btn btn-ghost" type="button" id="again-btn">${esc(c.doneAgain)}</button></p>
    </div>`;
};

/**
 * The same six fields at the foot of the main page and the chauffeur page,
 * with the owner's labels (content/chauffeur.mjs). It always asks for the
 * private driver with a car; `source` tells the two pages apart in the lead.
 */
export function chauffeurForm(locale, copy, source) {
  const [name, email, phone, pickup, destination, notes] = copy.formLabels;
  const row = (id, label, input) => `
        <div class="field f-${id}">
          <label for="${id}">${esc(label)}</label>
          ${input}
          <span class="err" id="${id}-err" role="alert"></span>
        </div>`;
  return `<div class="prem-form">
      <form id="request-form" novalidate>
        <div id="enquiry-shell" class="prem-fields">
        <input type="hidden" id="service" name="service" value="chauffeur">
        ${errorSummary(COPY[locale])}${row('customer_name', name, text('customer_name', { autocomplete: 'name' }))}${row('customer_email', email, text('customer_email', { type: 'email', autocomplete: 'email', extra: ' inputmode="email" autocapitalize="none" spellcheck="false"' }))}${row('customer_phone', phone, text('customer_phone', { type: 'tel', autocomplete: 'tel', extra: ' inputmode="tel"' }))}${row('pickup_location', pickup, text('pickup_location', { autocomplete: 'street-address', extra: ' maxlength="300"' }))}${row('destination', destination, text('destination', { autocomplete: 'off', required: false, extra: ' maxlength="300"' }))}${row('notes', notes, '<textarea id="notes" name="notes" rows="2" maxlength="2000" aria-describedby="notes-err"></textarea>')}
        <button class="prem-btn" type="submit" id="submit-btn">${esc(copy.send)}</button>
        </div>
      </form>
      ${donePanel(locale)}
      ${formConfig(locale, { service: 'chauffeur', source })}
    </div>`;
}

export function bookingForm(locale) {
  const c = COPY[locale];

  return `
<section class="sec">
  <div class="wrap">
    <div class="enquiry-shell" id="enquiry-shell">
      <form class="enquiry-card" id="request-form" novalidate>
        <input type="hidden" id="service" name="service" value="other">
        <p class="enquiry-service" id="service-line" hidden>${esc(c.service)}: <strong id="service-name"></strong></p>

        ${errorSummary(c)}

        <div class="enquiry-fields">
          ${field('customer_name', c.name, text('customer_name', { autocomplete: 'name' }))}
          ${field('customer_email', c.email, text('customer_email', { type: 'email', autocomplete: 'email', extra: ' inputmode="email" autocapitalize="none" spellcheck="false"' }))}
          ${field('customer_phone', c.phone, text('customer_phone', { type: 'tel', autocomplete: 'tel', extra: ' inputmode="tel"' }))}
          ${field('pickup_location', c.pickup, text('pickup_location', { autocomplete: 'street-address', extra: ' maxlength="300"' }))}
          ${field('destination', c.destination, text('destination', { autocomplete: 'off', extra: ' maxlength="300"' }))}
          ${field('notes', c.notes, `<textarea id="notes" name="notes" rows="3" maxlength="2000" placeholder="${esc(c.notesHint)}" aria-describedby="notes-err"></textarea>`)}
        </div>

        <p class="hint form-required-note">${esc(c.requiredNote)}</p>

        <div class="enquiry-send">
          <button class="btn btn-primary btn-lg" type="submit" id="submit-btn">${esc(c.submit)} <span class="arrow" aria-hidden="true">→</span></button>
          <p class="enquiry-promise">${esc(c.promise)}</p>
          <p class="enquiry-trust">${esc(c.trustLine)}</p>
          <p class="enquiry-note" id="submit-hint">${esc(c.enquiryNote)}</p>
        </div>
      </form>

      <!-- No price panel. What the visitor needs here is what happens after
           they press send, and a way to reach a person if it is urgent. -->
      <aside class="enquiry-side">
        <h2>${esc(c.sideTitle)}</h2>
        <ol class="enquiry-steps">
          ${c.sideSteps.map((s) => `<li>${esc(s)}</li>`).join('')}
        </ol>
        <div class="enquiry-contact">
          <h3>${esc(c.sideCallTitle)}</h3>
          <p><a href="tel:${brand.phoneHref}">${esc(brand.phone)}</a></p>
          <p><a href="mailto:${brand.email}">${esc(brand.email)}</a></p>
        </div>
        <p class="enquiry-terms"><a href="${url('terms', locale)}">${esc(c.terms)}</a></p>
      </aside>
    </div>

    ${donePanel(locale)}

    ${formConfig(locale)}
  </div>
</section>`;
}

export function bookingScript() {
  return '<script src="/assets/booking.js?v=8" defer></script>';
}

export { COPY as bookingCopy };
