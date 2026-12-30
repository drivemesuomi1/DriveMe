// Email bodies. Kept apart from mailer.js so the wording can change without
// touching delivery, and so templates stay testable without network access.

const esc = (v) =>
  String(v == null ? '' : v).replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const PAY = { card: 'Card', mobilepay: 'MobilePay', invoice: 'Corporate invoice' };

/**
 * Service labels for the §7 concierge request. Kept here rather than imported
 * from the content layer because api/ is bundled on its own - these are the
 * only customer-visible service strings the API itself has to know.
 */
const SERVICE_LABEL = {
  fi: {
    branchTransfer: 'Toimipisteiden välinen siirto', homeDelivery: 'Kotiintoimitus',
    purchasedCarPickup: 'Ostoauton nouto', workshopTransfer: 'Huoltosiirto',
    other: 'Muu palvelu (tarkennetaan puhelimessa)',
    inspection: 'Auton vienti katsastukseen', workshop: 'Auton nouto huoltoon',
    tyre: 'Auton vienti renkaanvaihtoon', wash: 'Auton vienti pesuun',
    glass: 'Lasi-, kori- tai takaisinkutsuajo', pickupReturn: 'Auton nouto ja palautus',
    relocation: 'Auton siirtopalvelu', dealer: 'Palautus autoliikkeeseen tai leasingyhtiölle',
    journey: 'Kuljettaja matkalle omalla autolla',
    chauffeur: 'Yksityiskuljettaja ja auto',
    personalDriver: 'Oma kuljettaja', safeRideHome: 'Turvallinen kotiinkuljetus',
    airport: 'Kuljettaja lentoasemalle', business: 'Yritysasiakkuus',
  },
  sv: {
    branchTransfer: 'Flytt mellan verksamhetsställen', homeDelivery: 'Hemleverans till kunden',
    purchasedCarPickup: 'Hämtning av inköpt bil', workshopTransfer: 'Serviceflytt',
    other: 'Annan tjänst (preciseras per telefon)',
    inspection: 'Bilen till besiktning', workshop: 'Bilen till verkstad',
    tyre: 'Bilen till däckbyte', wash: 'Bilen till biltvätt',
    glass: 'Glas, plåt och återkallelse', pickupReturn: 'Upphämtning och retur',
    relocation: 'Bilflytt', dealer: 'Återlämning till bilhandel eller leasingbolag',
    journey: 'Förare för din resa i din egen bil',
    personalDriver: 'Personlig förare', safeRideHome: 'Trygg hemresa',
    airport: 'Förare till flygplatsen', business: 'Företagskund',
  },
  en: {
    branchTransfer: 'Branch-to-branch transfer', homeDelivery: 'Delivery to the customer',
    purchasedCarPickup: 'Purchased vehicle collection', workshopTransfer: 'Service transfer',
    other: 'Something else (to be specified on the call)',
    inspection: 'Vehicle inspection run', workshop: 'Workshop run',
    tyre: 'Tyre service run', wash: 'Wash and detailing run',
    glass: 'Glass, body shop or recall run', pickupReturn: 'Pickup and return',
    relocation: 'Vehicle relocation', dealer: 'Dealer or lease handover',
    journey: 'Driver for your journey',
    chauffeur: 'Private driver with a car',
    personalDriver: 'Personal driver', safeRideHome: 'Safe ride home',
    airport: 'Airport driver', business: 'Corporate account',
  },
};

const TYPE_LABEL = {
  general_move: 'Drive my car to another address',
  appointment_run: 'Take my car to a service',
  passenger_journey: 'A driver for the journey, customer in the car',
};

const RECURRENCE_LABEL = { once: 'one-time', recurring: 'recurring work' };

const SHAPE_LABEL = {
  fi: { oneWay: 'Yhteen suuntaan', pickupReturn: 'Nouto ja palautus', waitReturn: 'Odota ja palauta' },
  sv: { oneWay: 'Enkel riktning', pickupReturn: 'Upphämtning och retur', waitReturn: 'Föraren väntar och kör tillbaka' },
  en: { oneWay: 'One way', pickupReturn: 'Pickup and return', waitReturn: 'Wait and return' },
};

function serviceLabel(booking, lang) {
  if (!booking.service) return null;
  const table = SERVICE_LABEL[lang] || SERVICE_LABEL.fi;
  const base = table[booking.service] || booking.service;
  const shapes = SHAPE_LABEL[lang] || SHAPE_LABEL.fi;
  const shape = booking.shape ? shapes[booking.shape] : null;
  return shape ? base + ' - ' + shape : base;
}

/** Bookings are stored UTC; ops read them in Helsinki time. */
function whenLocal(iso) {
  // Null rather than "Not specified": an enquiry carries no time yet, and both
  // tables drop empty rows, so the line simply does not appear.
  if (!iso) return null;
  try {
    return new Intl.DateTimeFormat('en-GB', {
      dateStyle: 'full', timeStyle: 'short', timeZone: 'Europe/Helsinki',
    }).format(new Date(iso)) + ' (Helsinki)';
  } catch {
    return iso;
  }
}

const euro = (n) => (n == null ? '—' : '€' + Number(n).toFixed(2));

/* ==========================================================================
   Customer acknowledgement — sent the moment a request is submitted.
   The site promises "we'll confirm by email", so this is what keeps that
   promise. It deliberately does NOT carry a tracking link: tracking only
   opens once a chauffeur is assigned (migration 0004), so a link sent now
   would just show an error.
   ========================================================================== */
const COPY = {
  fi: {
    subject: (ref) => `Kiitos tarjouspyynnöstäsi — viite ${ref}`,
    eyebrow: 'Tarjouspyyntö vastaanotettu',
    // The same three sentences the page shows after a successful send.
    title: 'Kiitos tarjouspyynnöstäsi!',
    lede: 'DriveMe-tiimi ottaa sinuun yhteyttä 24 tunnin kuluessa. Varauksesi on vahvistettu vasta, kun hyväksyt tarjouksemme ja saat meiltä kirjallisen vahvistuksen.',
    next: 'Luemme pyyntösi ja lähetämme kiinteän hinnan. Jos jokin yksityiskohta puuttuu, kysymme sen ensin. Siirto vahvistetaan vasta kun hyväksyt tarjouksen - silloin sovimme avainten luovutuksen ja laskutuksen.',
    // Our car: no keys to hand over and no third-party provider to pay.
    nextChauffeur: 'Tarkistamme saatavuuden ja lähetämme kiinteän hinnan. Kun hyväksyt tarjouksen, saat kirjallisen vahvistuksen.',
    third: 'Kolmannen osapuolen palvelut — katsastus, huolto, renkaat, pesu tai muu vastaava — maksat suoraan valitsemallesi palveluntarjoajalle. Ne eivät sisälly DriveMe-hintaan.',
    detailsHead: 'Tarjouspyyntösi',
    rows: { ref:'Viite', when:'Ajankohta', pickup:'Noutopaikka', dest:'Määränpää', type:'Palvelu', price:'Hinta', pay:'Maksutapa', offer:'Etukoodi', flight:'Lennon numero' },
    open: 'Avoin — kuljettaja pysyy mukanasi',
    hourly: (h) => `Tuntiveloitus${h ? ` · ${h} h` : ''}`,
    p2p: 'Pisteestä pisteeseen',
    notChosen: 'Ei valittu',
    help: 'Jos jokin tieto on väärin, vastaa tähän viestiin.',
    foot: 'DriveMe · Mansio Group Oy · Helsinki',
  },
  sv: {
    subject: (ref) => `Tack för din offertförfrågan — referens ${ref}`,
    eyebrow: 'Offertförfrågan mottagen',
    title: 'Tack för din offertförfrågan!',
    lede: 'DriveMe-teamet kontaktar dig inom 24 timmar. Din bokning är bekräftad först när du godkänner vår offert och får vår skriftliga bekräftelse.',
    next: 'Vi läser din förfrågan och skickar ett fast pris. Om någon uppgift saknas frågar vi efter den först. Flytten bekräftas när du godkänner offerten - då kommer vi överens om nyckelöverlämning och fakturering.',
    third: 'Tredjepartstjänster — besiktning, service, däck eller tvätt — betalar du direkt till leverantören. De ingår inte i DriveMe-priset.',
    detailsHead: 'Din offertförfrågan',
    rows: { ref:'Referens', when:'Tidpunkt', pickup:'Upphämtning', dest:'Destination', type:'Tjänst', price:'Pris', pay:'Betalning', offer:'Förmånskod' },
    open: 'Öppen — föraren stannar hos dig',
    hourly: (h) => `Per timme${h ? ` · ${h} h` : ''}`,
    p2p: 'Punkt till punkt',
    notChosen: 'Inte valt',
    help: 'Om någon uppgift är fel, svara bara på det här meddelandet.',
    foot: 'DriveMe · Mansio Group Oy · Helsingfors',
  },
  en: {
    subject: (ref) => `Thank you for your enquiry — reference ${ref}`,
    eyebrow: 'Enquiry received',
    title: 'Thank you for your enquiry!',
    lede: 'The DriveMe team will contact you within 24 hours. Your booking is confirmed only after you accept our quote and receive our written confirmation.',
    next: 'We read your enquiry and send a fixed price. If a detail is missing we ask for it first. The transfer is confirmed once you accept the quote - that is when we agree the key handover and the invoicing.',
    nextChauffeur: 'We check availability and send you a fixed price. When you accept the quote, you get a written confirmation.',
    third: 'Third-party services — inspection, maintenance, tyres, wash or similar — are paid directly to the provider you choose. They are not part of the DriveMe fee.',
    detailsHead: 'Your enquiry',
    rows: { ref:'Reference', when:'When', pickup:'Pickup', dest:'Drop-off', type:'Service', price:'Price', pay:'Payment', offer:'Offer code', flight:'Flight number' },
    open: 'Open-ended — the driver stays with you',
    hourly: (h) => `By the hour${h ? ` · ${h} h` : ''}`,
    p2p: 'Point to point',
    notChosen: 'Not chosen',
    help: 'If any detail is wrong, just reply to this email.',
    foot: 'DriveMe · Mansio Group Oy · Helsinki',
  },
};

const PAY_LABEL = {
  fi: { card:'Kortti', mobilepay:'MobilePay', invoice:'Yrityslasku' },
  sv: { card:'Kort', mobilepay:'MobilePay', invoice:'Företagsfaktura' },
  en: { card:'Card', mobilepay:'MobilePay', invoice:'Corporate invoice' },
};

/**
 * Acknowledgement to the customer.
 * @param {string} lang 'fi' | 'en' — falls back to Finnish, the site default.
 */
export function customerConfirmation(booking, base, lang) {
  const L = COPY[lang] || COPY.fi;
  const ref = booking.id.slice(0, 8).toUpperCase();
  // An enquiry that names no service may well be a ride with our car, so it
  // gets the neutral wording too: nothing about keys or workshops.
  const withCar = booking.service === 'chauffeur' || booking.service === 'other';
  const next = (withCar && L.nextChauffeur) || L.next;
  const third = withCar ? null : L.third;
  const type = serviceLabel(booking, lang)
    || (booking.mode === 'hourly' ? L.hourly(booking.duration_hours) : L.p2p);

  // A quote-only job has no figure to show, and inventing one here would be
  // exactly the "fake total" the strategy warns against (§5).
  const priceNote = { fi: ' (ohjeellinen)', sv: ' (preliminärt)', en: ' (indicative)' };
  const quoteOnly = { fi: 'Vahvistamme kiinteän tarjouksen', sv: 'Vi bekräftar en fast offert', en: 'We will confirm a fixed quote' };
  const price = booking.quote_status === 'quote_required'
    ? (quoteOnly[lang] || quoteOnly.fi)
    : euro(booking.estimated_price) + (priceNote[lang] || priceNote.fi);

  const rows = [
    [L.rows.ref, ref],
    [L.rows.when, whenLocal(booking.scheduled_for)],
    [L.rows.pickup, booking.pickup_location],
    [L.rows.dest, booking.destination],
    [L.rows.type, type],
    [L.rows.price, price],
    [L.rows.pay, booking.payment_method ? (PAY_LABEL[lang] || PAY_LABEL.fi)[booking.payment_method] : null],
    [L.rows.offer, offerCodeOf(booking)],
    [L.rows.flight, flightOf(booking)],
  ].filter((r) => r[1] != null);

  const html = `<!doctype html><html lang="${esc(lang === 'en' ? 'en' : 'fi')}"><body style="margin:0;padding:24px;background:#F5F8FC;font-family:Inter,-apple-system,'Segoe UI',sans-serif;color:#0B1524">
  <div style="max-width:560px;margin:0 auto;background:#fff;border:1px solid #EAEFF6;border-radius:14px;overflow:hidden">
    <div style="padding:24px 24px 20px;border-bottom:1px solid #EAEFF6">
      <div style="font-size:12px;letter-spacing:.09em;text-transform:uppercase;color:#697687;font-weight:600">${esc(L.eyebrow)}</div>
      <div style="font-size:22px;font-weight:600;letter-spacing:-.01em;margin-top:6px">${esc(L.title)}</div>
      <p style="font-size:14.5px;line-height:1.6;color:#3A4757;margin:12px 0 0">${esc(L.lede)}</p>
      <p style="font-size:14.5px;line-height:1.6;color:#3A4757;margin:12px 0 0">${esc(next)}</p>${third ? `
      <p style="font-size:13.5px;line-height:1.6;color:#697687;margin:12px 0 0">${esc(third)}</p>` : ''}
    </div>
    <div style="padding:18px 24px 4px;font-size:11px;letter-spacing:.09em;text-transform:uppercase;color:#697687;font-weight:600">${esc(L.detailsHead)}</div>
    <table style="width:100%;border-collapse:collapse;font-size:14px">
      ${rows.map(([k, v]) => `<tr>
        <td style="padding:10px 24px;color:#697687;white-space:nowrap;border-bottom:1px solid #F2F5F9;vertical-align:top;width:140px">${esc(k)}</td>
        <td style="padding:10px 24px;border-bottom:1px solid #F2F5F9">${esc(v || '—')}</td>
      </tr>`).join('')}
    </table>
    <div style="padding:20px 24px;font-size:13px;color:#697687">${esc(L.help)}</div>
  </div>
  <div style="max-width:560px;margin:14px auto 0;font-size:11.5px;color:#8C97A6;text-align:center">${esc(L.foot)}</div>
</body></html>`;

  const text = [
    L.title, '', L.lede, '', next, '', ...(third ? [third, ''] : []), L.detailsHead,
    ...rows.map(([k, v]) => `${k}: ${v || '—'}`),
    '', L.help, '', L.foot,
  ].join('\n');

  return { subject: L.subject(ref), html, text };
}

/* The request form keeps a campaign code on the first line of the notes (see
   api/bookings.js: it needs no column of its own, and ops applies the discount
   by hand when confirming the price). These read that line, and the notes
   without it. */
const OFFER_LINE = /^Offer code: ([A-Z0-9-]{1,20})\n?/;
const offerCodeOf = (booking) => (OFFER_LINE.exec(booking.notes || '') || [])[1] || null;
/* The flight number is stored the same way, on the line after it. */
const FLIGHT_LINE = /^Flight number: ([A-Z0-9 ]{1,12})\n?/m;
const flightOf = (booking) => (booking.service === 'chauffeur' && (FLIGHT_LINE.exec(booking.notes || '') || [])[1]) || null;
const plainNotesOf = (booking) => {
  const notes = (booking.notes || '').replace(OFFER_LINE, '');
  return (booking.service === 'chauffeur' ? notes.replace(FLIGHT_LINE, '') : notes).trim() || null;
};

/**
 * Alert to the ops inbox for a new booking.
 * Reply-To is the customer, so replying from the inbox reaches them directly.
 */
export function bookingAlert(booking, base) {
  const ref = booking.id.slice(0, 8).toUpperCase();
  const type = serviceLabel(booking, 'en')
    || (booking.mode === 'hourly'
      ? 'By the hour' + (booking.duration_hours ? ' · ' + booking.duration_hours + ' h' : '')
      : 'Point to point');

  const vehicle = [booking.vehicle_plate, booking.vehicle_details, booking.vehicle_gearbox, booking.vehicle_fuel]
    .filter(Boolean).join(' · ');
  const appointment = [booking.provider, booking.appointment_time, booking.appointment_ref]
    .filter(Boolean).join(' · ');
  const company = booking.is_corporate
    ? [booking.company_name, booking.business_id, booking.invoice_email,
      booking.volume, RECURRENCE_LABEL[booking.recurrence]].filter(Boolean).join(' · ')
    : null;

  // Only rows with something in them: an ops alert that lists a dozen dashes
  // is harder to read at 07:00 than one that lists what was actually ordered.
  const rows = [
    ['Reference', ref],
    ['⚠ Manual review', booking.manual_review ? (booking.review_reason || 'Flagged') : null],
    ['Request type', TYPE_LABEL[booking.service_type] || null],
    ['Service', type],
    ['Customer', booking.customer_name],
    ['Phone', booking.customer_phone],
    ['Email', booking.customer_email || 'Not given - call the customer'],
    ['Company', company],
    ['When', whenLocal(booking.scheduled_for)
      ? whenLocal(booking.scheduled_for) + (booking.collection_window ? ' · window ' + booking.collection_window : '')
      : null],
    ['Deliver by', booking.delivery_by],
    ['Pickup', booking.pickup_location],
    ['Destination', booking.destination],
    ['Passengers', booking.passenger_count ? String(booking.passenger_count) : null],
    ['Booked as', booking.hours ? 'Driver for ' + booking.hours + ' h' : null],
    ['Luggage', booking.luggage],
    ['✈ Flight', flightOf(booking)],
    ['Stops', booking.extra_stops],
    // Operationally the first thing to read: a car that is not roadworthy gets
    // a towing partner, not a driver.
    ['⚠ Roadworthy', booking.roadworthy === false ? 'NO — customer says the car cannot be driven' : null],
    ['Roadworthy', booking.roadworthy === true ? 'Yes' : null],
    ['Return needed', booking.return_needed == null ? null : (booking.return_needed ? 'Yes' : 'No')],
    ['Return to', booking.return_location],
    ['Access notes', booking.access_notes],
    ['Appointment', appointment],
    ['Key handover', booking.key_method],
    ['Expected waiting', booking.wait_minutes ? booking.wait_minutes + ' min' : null],
    ['Driver hours', booking.duration_hours ? booking.duration_hours + ' h' : null],
    ['Vehicle', vehicle],
    ['Mileage', booking.vehicle_mileage ? booking.vehicle_mileage + ' km' : null],
    ['Vehicle notes', booking.vehicle_notes],
    ['Handover contacts', [booking.pickup_contact, booking.delivery_contact, booking.contact_notes].filter(Boolean).join(' · ')],
    // Indicative until a human sets confirmed_price in /admin (§5).
    ['Indicative price', booking.quote_status === 'quote_required'
      ? 'Manual fixed quote required'
      : euro(booking.estimated_price)],
    ['Payment', PAY[booking.payment_method] || null],
    ['★ Offer code', offerCodeOf(booking)],
    ['Customer notes', plainNotesOf(booking)],
    ['Owner authorisation', booking.vehicle_owner_authorization ? 'Confirmed on the request form' : null],
    ['Lead source', booking.lead_source],
  ].filter(function (r) { return r[1] != null && r[1] !== ''; });

  const html = `<!doctype html><html><body style="margin:0;padding:24px;background:#F5F8FC;font-family:Inter,-apple-system,'Segoe UI',sans-serif;color:#0B1524">
  <div style="max-width:560px;margin:0 auto;background:#fff;border:1px solid #EAEFF6;border-radius:14px;overflow:hidden">
    <div style="padding:20px 24px;border-bottom:1px solid #EAEFF6">
      <div style="font-size:12px;letter-spacing:.09em;text-transform:uppercase;color:#697687;font-weight:600">New booking</div>
      <div style="font-size:21px;font-weight:600;letter-spacing:-.01em;margin-top:4px">Reference ${esc(ref)}</div>
      <div style="font-size:13.5px;color:#697687;margin-top:2px">Not confirmed yet — call the customer, quote it, assign a driver, then confirm the fixed fee.</div>
    </div>
    <table style="width:100%;border-collapse:collapse;font-size:14px">
      ${rows.map(([k, v]) => `<tr>
        <td style="padding:11px 24px;color:#697687;white-space:nowrap;border-bottom:1px solid #F2F5F9;vertical-align:top;width:130px">${esc(k)}</td>
        <td style="padding:11px 24px;border-bottom:1px solid #F2F5F9">${esc(v || '—')}</td>
      </tr>`).join('')}
    </table>
    <div style="padding:22px 24px">
      <a href="${esc(base)}/admin" style="display:inline-block;background:#0F63BD;color:#fff;text-decoration:none;font-weight:600;font-size:14px;padding:12px 22px;border-radius:10px">Open in admin</a>
      <div style="font-size:12.5px;color:#697687;margin-top:14px">Assign an approved driver, then send them their GPS link from the booking drawer.</div>
    </div>
  </div>
  <div style="max-width:560px;margin:14px auto 0;font-size:11.5px;color:#8C97A6;text-align:center">
    Sent automatically by the DriveMe booking form · Mansio Group Oy
  </div>
</body></html>`;

  const text = [
    'NEW REQUEST — ' + ref,
    'Not confirmed yet; quote it, assign a driver, then confirm the fixed fee.',
    '',
    ...rows.map(([k, v]) => k + ': ' + (v || '—')),
    '',
    'Open in admin: ' + base + '/admin',
  ].join('\n');

  return {
    subject: `${booking.manual_review ? 'REVIEW — ' : ''}New request ${ref} — ${type} — ${booking.customer_name}`,
    html,
    text,
    replyTo: booking.customer_email || undefined,
  };
}

/**
 * Sent when a request could not be written to the database. The Driver First
 * plan's P0: a failed save must reach a person, with everything needed to
 * enter the request by hand, instead of disappearing into a log.
 */
export function requestFailureAlert(booking, base, reason) {
  const alert = bookingAlert(booking, base);
  const ref = booking.id.slice(0, 8).toUpperCase();
  const banner = `<div style="max-width:560px;margin:0 auto 14px;background:#FDECEC;border:1px solid #8C2F2F;color:#5A1D1D;border-radius:12px;padding:14px 18px;font-size:14px;line-height:1.5"><b>NOT SAVED — enter this request by hand.</b><br>The database did not accept it (${esc(reason || 'unknown error')}). The customer was told the request arrived; call them back as usual.</div>`;
  return {
    subject: `UNSAVED request ${ref} — enter manually — ${booking.customer_name}`,
    html: alert.html.replace(/<body[^>]*>/, (tag) => tag + banner),
    text: ['NOT SAVED - enter this request by hand.', 'Reason: ' + (reason || 'unknown error'), '', alert.text].join('\n'),
    replyTo: alert.replyTo,
  };
}
