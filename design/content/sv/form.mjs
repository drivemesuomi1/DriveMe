/**
 * The quote form in Swedish: the six fields, the error messages and the
 * confirmation the customer sees after sending.
 *
 * Keyed exactly like the Finnish and English blocks in build/booking-form.mjs
 * and merged into them there.
 */

import { brand } from '../site.mjs';

export const form = {
  service: 'Tjänst',
  name: 'Namn',
  email: 'E-post',
  phone: 'Telefonnummer',
  pickup: 'Upphämtningsadress',
  destination: 'Destination',
  notes: 'Mer information',
  notesHint: 'Datum, tid och antal passagerare',

  submit: 'Begär fast offert',
  submitting: 'Skickar…',
  promise: 'Vi återkommer med en offert inom 24 timmar.',
  trustLine: 'Kostnadsfri offert · Utan förbindelse · Transparent prissättning',
  requiredNote: 'Fält märkta med * är obligatoriska.',
  enquiryNote: 'En offertförfrågan bekräftar ingen bokning.',

  errorTitle: 'Kontrollera de här punkterna',
  required: 'Den här uppgiften behövs.',
  badEmail: 'Kontrollera e-postadressen.',
  badPhone: 'Kontrollera telefonnumret.',
  failed: 'Förfrågan kunde inte skickas. Försök igen eller ring ' + brand.phone + '.',

  sideTitle: 'Så går vi vidare',
  sideSteps: [
    'Vi läser din förfrågan och skickar ett fast pris inom 24 timmar.',
    'Om någon uppgift saknas frågar vi efter den före offerten.',
    'Bokningen bekräftas först när du godkänner offerten.',
  ],
  sideCallTitle: 'Behöver du svar genast?',
  terms: 'Servicevillkor',

  doneTitle: 'Tack för din offertförfrågan!',
  doneBody: 'DriveMe-teamet kontaktar dig inom 24 timmar. Din bokning är bekräftad först när du godkänner vår offert och får vår skriftliga bekräftelse.',
  doneRef: 'Din referens',
  doneAgain: 'Skicka en ny offertförfrågan',
  gatedTitle: 'Den här tjänsten går inte att boka ännu',
  gatedBody: 'Tjänsten är inte bokningsbar ännu. Vi berättar så snart den öppnar - lämna dina uppgifter per telefon eller e-post.',
};
