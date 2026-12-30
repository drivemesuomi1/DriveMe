/**
 * Yksityiskuljettaja / Private chauffeur: a driver WITH a car.
 *
 * Source: "DriveMe: new chauffeur page and more focus on chauffeur service"
 * (owner's brief, December 2026), section 3. The page texts are FINAL COPY:
 * do not reword them here. The rules that came with them:
 *
 *  - Prices come from content/price-list.mjs (owner's list, 30 December 2026)
 *    and stay out of the Service structured data.
 *  - The car is arranged to order. Never write that DriveMe owns a car or a
 *    fleet, and name no brand, model or year.
 *  - No customer names, years in business, "24/7", "vakuutettu" / "insured".
 *  - The photographs are licensed stock (content/chauffeur-photos.md), used for
 *    mood: they show no brand, and nothing may present them as DriveMe's car.
 *
 * Finnish and English only: there is no Swedish text, and none is to be
 * machine-translated. That is why this is not in content/services.mjs, where
 * every service has all three languages; services.mjs adds it to `byKey` so
 * menus and cards can name it, and callers skip a language it does not have.
 *
 * A `links` entry turns its text (first occurrence in the answer) into a link.
 */

import { CHAUFFEUR as C } from '../api/_lib/pricing.js';

const PHONE = '+358 50 357 2836';

export const chauffeur = {
  key: 'chauffeur',
  icon: 'driver',
  fi: {
    slug: 'yksityiskuljettaja',
    nav: 'Yksityiskuljettaja',
    short: 'Yksityiskuljettaja ja auto',
    serviceName: 'Yksityiskuljettaja ja auto',
    cardTitle: 'Yksityiskuljettaja ja auto',
    cardText: 'Ammattikuljettaja ja premium-auto lentokentälle, kokouksiin ja juhliin. Kiinteä tarjous.',
    title: 'Yksityiskuljettaja Helsinki ja Espoo | DriveMe',
    description: 'Yksityiskuljettaja ja premium-auto tilauksesta lentokentälle, kokouksiin ja juhliin pääkaupunkiseudulla. Kiinteä hinta ennen matkaa. Pyydä tarjous.',
    h1: 'Yksityiskuljettaja ja premium-auto tilauksesta',
    lead: 'DriveMe tuo sinulle ammattikuljettajan ja premium-luokan auton Helsingissä, Espoossa, Vantaalla ja Kauniaisissa. Matkusta lentokentälle, kokouksiin tai juhliin omalla aikataulullasi. Saat kiinteän hinnan ennen matkaa.',
    request: 'Pyydä kuljettaja',
    call: `Soita ${PHONE}`,
    usesTitle: 'Mihin yksityiskuljettajaa käytetään?',
    uses: [
      { t: 'Lentokenttäkuljetukset:', d: 'nouto Helsinki-Vantaalta tai kyyti lennolle. Kerro lennon numero, niin sovimme noudon sen mukaan.' },
      { t: 'Kokous- ja työpäivät:', d: 'sama kuljettaja vie sinut tapaamisesta toiseen ja odottaa sovitun ajan.' },
      { t: 'Hotellivieraat ja yritysvieraat:', d: 'varaa kuljetus asiakkaalle, puhujalle tai johtoryhmälle.' },
      { t: 'Häät, juhlat ja illalliset:', d: 'perille ajoissa ja takaisin kotiin tai hotelliin.' },
      { t: 'Pidemmät matkat:', d: 'teemme kiinteän tarjouksen reitin mukaan.' },
    ],
    stepsTitle: 'Näin varaat',
    steps: [
      'Kerro nouto-osoite, määränpää, aika, matkustajien määrä ja matkatavarat.',
      'Tarkistamme saatavuuden ja lähetämme kiinteän hinnan.',
      'Kun hyväksyt tarjouksen, saat kirjallisen vahvistuksen.',
      'Kuljettajasi odottaa sovitussa paikassa ja auttaa matkatavaroiden kanssa.',
    ],
    soonTitle: 'Tarvitsetko kuljettajan pian?',
    soonBody: `Soita numeroon ${PHONE}. Kerromme, saammeko kuljettajan ja auton toivomaasi aikaan.`,
    priceTitle: 'Mitä hintaan vaikuttaa?',
    priceBody: 'Hinta riippuu reitistä, kellonajasta, matkan kestosta ja odotusajasta. Voit varata yhden matkan, kuljettajan muutamaksi tunniksi tai koko päivän. Näet hinnan arvonlisäveroineen ennen kuin päätät.',
    companiesTitle: 'Hotelleille ja yrityksille',
    companiesBody: 'Järjestämme kuljetuksia hotellien, tapahtumanjärjestäjien ja yritysten vieraille. Saat yhden yhteyshenkilön ja hinnan etukäteen. Kerro, millaisia kuljetuksia tarvitset, niin teemme ehdotuksen.',
    driverTitle: 'Kuka ajaa?',
    driverBody: 'Kuljettajamme on ammattikuljettaja, jolla on taksinkuljettajan ajolupa. Palvelun tarjoaa Mansio Group Oy (Y-tunnus 3631044-9), jolla on taksiliikennelupa. Toimistomme on Espoossa.',
    faqTitle: 'Usein kysyttyä yksityiskuljettajasta',
    faq: [
      {
        q: 'Tuleeko auto teiltä?',
        a: 'Kyllä. Järjestämme matkaa varten premium-luokan auton ja kuljettajan. Jos haluat matkustaa omalla autollasi, valitse Oma kuljettaja.',
        links: [{ text: 'Oma kuljettaja', href: '/oma-kuljettaja/' }],
      },
      { q: 'Paljonko yksityiskuljettaja maksaa?', a: `Lentokenttäkuljetus maksaa ${C.toAirport} € kentälle ja ${C.fromAirport} € kentältä. Kuljettaja ja auto tunneiksi maksaa ${C.hour} €/tunti, vähintään ${C.minHours} tuntia. Hinnat sisältävät arvonlisäveron. Saat kiinteän hinnan kirjallisesti ennen matkaa.` },
      { q: 'Voiko kuljettajan varata koko päiväksi?', a: 'Kyllä. Kerro päivän aikataulu ja osoitteet, niin hinnoittelemme päivän kokonaisuutena.' },
      { q: 'Voinko varata kuljetuksen toiselle henkilölle?', a: 'Kyllä. Anna matkustajan nimi, puhelinnumero ja noutopaikka. Tarjous ja vahvistus tulevat sinulle.' },
      { q: 'Missä palvelu toimii?', a: 'Helsingissä, Espoossa, Vantaalla ja Kauniaisissa. Pidemmistä matkoista teemme erillisen tarjouksen.' },
    ],
    // The line on the own-car page (section 4.4).
    needCar: {
      text: 'Tarvitsetko myös auton? Katso yksityiskuljettaja ja premium-auto.',
      links: [{ text: 'yksityiskuljettaja ja premium-auto', href: '/yksityiskuljettaja/' }],
    },
  },
  en: {
    slug: 'chauffeur-service',
    nav: 'Private driver',
    short: 'Private driver with a car',
    serviceName: 'Private driver with a car',
    cardTitle: 'Private driver with a car',
    cardText: 'A professional driver and a premium car for the airport, meetings and events. Fixed quote.',
    title: 'Private chauffeur in Helsinki and Espoo | DriveMe',
    description: 'A private driver and a premium car to order for the airport, meetings and events in the Helsinki area. Fixed price before the trip. Request a quote.',
    h1: 'Your private driver and a premium car, to order',
    lead: 'DriveMe brings you a professional driver and a premium car in Helsinki, Espoo, Vantaa and Kauniainen. Travel to the airport, meetings or events on your own schedule. You get a fixed price before the trip.',
    request: 'Request a driver',
    call: `Call ${PHONE}`,
    usesTitle: 'When to use a private driver',
    uses: [
      { t: 'Airport transfers:', d: 'pickup from Helsinki Airport or a ride to your flight. Give us the flight number and we will plan the pickup around it.' },
      { t: 'Meetings and working days:', d: 'the same driver takes you from one meeting to the next and waits for the agreed time.' },
      { t: 'Hotel and business guests:', d: 'book a ride for a client, a speaker or a management team.' },
      { t: 'Weddings, parties and dinners:', d: 'arrive on time and get back home or to your hotel.' },
      { t: 'Longer trips:', d: 'we give you a fixed quote for the route.' },
    ],
    stepsTitle: 'How to book',
    steps: [
      'Tell us the pickup address, destination, time, number of passengers and luggage.',
      'We check availability and send you a fixed price.',
      'When you accept the quote, you get a written confirmation.',
      'Your driver waits at the agreed place and helps with luggage.',
    ],
    soonTitle: 'Need a driver soon?',
    soonBody: `Call ${PHONE}. We will tell you if a driver and a car are available at the time you need.`,
    priceTitle: 'What affects the price?',
    priceBody: 'The price depends on the route, time of day, length of the trip and waiting time. You can book a single ride, a driver for a few hours or a full day. You see the price, including VAT, before you decide.',
    companiesTitle: 'For hotels and companies',
    companiesBody: 'We arrange rides for guests of hotels, event organisers and companies. You get one contact person and a price in advance. Tell us what kind of rides you need and we will make a proposal.',
    driverTitle: 'Who drives?',
    driverBody: 'Your driver is a professional who holds a Finnish taxi driver\'s licence. The service is provided by Mansio Group Oy (Business ID 3631044-9), which holds a taxi licence. Our office is in Espoo.',
    faqTitle: 'Questions about the private driver service',
    faq: [
      {
        q: 'Does the car come from you?',
        a: 'Yes. We arrange a premium car and a driver for your trip. If you want to travel in your own car, choose Personal driver.',
        links: [{ text: 'Personal driver', href: '/en/personal-driver/' }],
      },
      { q: 'How much does a private driver cost?', a: `An airport transfer costs €${C.toAirport} to the airport and €${C.fromAirport} from the airport. A driver and car by the hour costs €${C.hour} per hour, minimum ${C.minHours} hours. Prices include VAT. You get a fixed price in writing before the trip.` },
      { q: 'Can I book a driver for the whole day?', a: 'Yes. Send us the schedule and addresses and we will price the day as a whole.' },
      { q: 'Can I book for someone else?', a: 'Yes. Give us the passenger\'s name, phone number and pickup place. The quote and confirmation come to you.' },
      { q: 'Where do you operate?', a: 'In Helsinki, Espoo, Vantaa and Kauniainen. We quote longer trips separately.' },
    ],
    needCar: {
      text: 'Need a car too? See our private driver with a premium car.',
      links: [{ text: 'private driver with a premium car', href: '/en/chauffeur-service/' }],
    },
  },
};
