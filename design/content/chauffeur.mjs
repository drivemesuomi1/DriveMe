/**
 * Yksityiskuljettaja / Chauffeur service / Privatchaufför: a driver WITH a car,
 * and the main page, which sells only this service.
 *
 * Source: "DriveMe: chauffeur main page and Google steps", version 2 (owner,
 * 30 December 2026), section 4. FINAL COPY: do not reword it here. The figures
 * come from api/_lib/pricing.js. The rules that came with the texts:
 *
 *  - No full price table on these pages; they link to the price page.
 *  - Never present a car as DriveMe's own, and name no brand, model or year.
 *  - No reviews, years in business or "insured" claims.
 *
 * Kept out of the `services` array because it has its own page layout;
 * services.mjs adds it to `byKey` so menus and cards can name it.
 */

import { CHAUFFEUR as C, OWN_DRIVER as O } from '../api/_lib/pricing.js';

export const chauffeur = {
  key: 'chauffeur',
  icon: 'driver',
  fi: {
    slug: 'yksityiskuljettaja',
    nav: 'Yksityiskuljettaja',
    short: 'Yksityiskuljettaja ja auto',
    serviceName: 'Yksityiskuljettaja ja auto',
    // Services page and 404 card, and the first link of the footer list.
    cardTitle: 'Yksityiskuljettaja ja auto',
    cardText: `Ammattikuljettaja ja premium-auto lentokentälle, kokouksiin ja juhliin. Alk. ${C.singleTripFrom} €.`,
    footerLabel: `Yksityiskuljettaja ja auto, alk. ${C.singleTripFrom} €`,
    // The line near the top of the own-car driver page.
    needCar: { text: 'Tarvitsetko myös auton? Katso yksityiskuljettaja ja premium-auto.', links: [{ text: 'yksityiskuljettaja ja premium-auto', href: '/yksityiskuljettaja/' }] },

    title: 'Yksityiskuljettaja Helsinki ja Espoo | DriveMe',
    description: `Yksityiskuljettaja ja premium-auto lentokentälle, satamaan, kokouksiin ja retkille. Lentokentälle ${C.toAirport} €, tunneiksi ${C.hour} €/tunti. Kiinteä hinta ennen matkaa.`,
    h1: 'Yksityiskuljettaja Helsingissä',
    sub: 'Premium-auto ja ammattikuljettaja. Kiinteä hinta ennen matkaa.',
    cta: 'Pyydä tarjous',
    call: 'Soita',
    servicesTitle: 'Palvelut',
    services: [
      { t: 'Lentokenttäkuljetukset', d: 'Kuljettaja odottaa tuloaulassa nimikyltin kanssa. Tunnin odotus sisältyy noutoon.', price: `${C.toAirport} € kentälle, ${C.fromAirport} € kentältä` },
      { t: 'Kaupunkimatkat', d: 'Ovelta ovelle Helsingissä, Espoossa, Vantaalla ja Kauniaisissa.', price: `alk. ${C.singleTripFrom} €` },
      { t: 'Kuljettaja tunneiksi', d: 'Sama kuljettaja ja auto kokouksiin, ostoksille tai iltamenoihin.', price: `${C.hour} €/tunti, vähintään 3 tuntia` },
      { t: 'Satamakuljetukset', d: 'Nouto laiva- tai risteilyterminaalista suoraan perille.', price: `alk. ${C.singleTripFrom} €` },
      { t: 'Retket', d: 'Helsinki, Porvoo tai Nuuksio omaan tahtiisi. Auto odottaa sillä välin.', price: `${C.day} €, 8 tuntia` },
    ],
    allPrices: 'Koko hinnasto',
    whyTitle: 'Miksi DriveMe',
    why: [
      { t: 'Kiinteä hinta', d: 'Näet koko hinnan arvonlisäveroineen ennen varausta.' },
      { t: 'Luvallinen kuljettaja', d: 'Ammattikuljettaja, jolla on taksinkuljettajan ajolupa.' },
      { t: 'Premium-auto', d: 'Premium-luokan auto 1–3 matkustajalle.' },
    ],
    stepsTitle: 'Näin varaat',
    steps: [
      'Lähetä matkasi tiedot',
      'Saat kiinteän hinnan 24 tunnin kuluessa',
      'Kuljettajasi odottaa sovitussa paikassa',
    ],
    faqTitle: 'Usein kysyttyä',
    faq: [
      { q: 'Paljonko yksityiskuljettaja maksaa?', a: `Lentokenttäkuljetus maksaa ${C.toAirport} € kentälle ja ${C.fromAirport} € kentältä. Kuljettaja ja auto tunneiksi maksaa ${C.hour} €/tunti, vähintään 3 tuntia. Hinnat sisältävät arvonlisäveron. Yöllä klo 22–06, sunnuntaisin ja pyhäpäivinä hinta on 25 % korkeampi.` },
      { q: 'Mitä hintaan sisältyy?', a: 'Kuljettaja, auto, polttoaine, apu matkatavaroiden kanssa ja 15 minuutin odotus noudossa. Lentokentällä odotusta sisältyy 60 minuuttia laskeutumisesta. Tuntivaraukseen sisältyy 20 km jokaista varattua tuntia kohti, ja lisäkilometri maksaa 1,50 €.' },
      { q: 'Voinko varata kuljettajan toiselle henkilölle?', a: 'Kyllä. Hotellit ja yritykset varaavat kuljetuksia vierailleen, ja sinä voit varata kyydin läheisellesi. Anna matkustajan nimi, puhelinnumero ja noutopaikka. Vahvistus tulee sinulle.' },
      { q: 'Ajatteko häihin, juhliin ja pitkille matkoille?', a: `Kyllä. Helsinki–Porvoo maksaa alk. ${C.porvooFrom} € ja Helsinki–Tampere tai Helsinki–Turku alk. ${C.tampereTurkuFrom} € yhteen suuntaan. Muista matkoista teemme kiinteän tarjouksen.` },
      { q: 'Onko teillä limusiineja?', a: 'Emme aja pidennettyjä limusiineja. Saat premium-luokan auton ja oman kuljettajan, mikä sopii useimpiin edustus- ja juhlakuljetuksiin.' },
      { q: 'Haluatko matkustaa omalla autollasi?', a: `Valitse Oma kuljettaja. Ammattikuljettaja ajaa silloin sinun autoasi, hinta ${O.hour} €/tunti, vähintään 3 tuntia.`, links: [{ text: 'Oma kuljettaja', href: '/oma-kuljettaja/' }] },
      { q: 'Kuka palvelun tarjoaa?', a: 'Mansio Group Oy (Y-tunnus 3631044-9), jolla on taksiliikennelupa. Toimistomme on Espoossa.' },
    ],
    formTitle: 'Pyydä tarjous',
    // Name, email, phone, pick-up, destination, notes.
    formLabels: ['Nimi', 'Sähköposti', 'Puhelin', 'Noutopaikka', 'Määränpää', 'Lisätiedot: päivä, aika, matkustajat'],
    send: 'Lähetä',
  },
  en: {
    slug: 'chauffeur-service',
    nav: 'Private driver',
    short: 'Private driver with a car',
    serviceName: 'Private driver with a car',
    // Services page and 404 card, and the first link of the footer list.
    cardTitle: 'Private driver with a car',
    cardText: `A professional driver and a premium car for the airport, meetings and events. From €${C.singleTripFrom}.`,
    footerLabel: `Private driver with a car, from €${C.singleTripFrom}`,
    // The line near the top of the own-car driver page.
    needCar: { text: 'Need a car too? See our private driver with a premium car.', links: [{ text: 'private driver with a premium car', href: '/en/chauffeur-service/' }] },

    title: 'Chauffeur service in Helsinki | Private driver | DriveMe',
    description: `Private driver and premium car in Helsinki for the airport, port, meetings and day trips. Airport from €${C.toAirport}, €${C.hour} per hour. Fixed price before you book.`,
    h1: 'Chauffeur service in Helsinki',
    sub: 'A premium car and a private driver. Fixed price before you book.',
    cta: 'Get a quote',
    call: 'Call',
    servicesTitle: 'Services',
    services: [
      { t: 'Airport transfers', d: 'Your driver waits in arrivals with your name on a sign. Pickup includes an hour of waiting.', price: `€${C.toAirport} to the airport, €${C.fromAirport} from it` },
      { t: 'City rides', d: 'Door to door in Helsinki, Espoo, Vantaa and Kauniainen.', price: `from €${C.singleTripFrom}` },
      { t: 'Driver by the hour', d: 'The same driver and car for meetings, shopping or an evening out.', price: `€${C.hour}/hour, minimum 3 hours` },
      { t: 'Port transfers', d: 'Pickup at the ferry or cruise terminal, straight to your door.', price: `from €${C.singleTripFrom}` },
      { t: 'Day trips', d: 'Helsinki, Porvoo or Nuuksio at your own pace. The car waits for you.', price: `€${C.day} for 8 hours` },
    ],
    allPrices: 'All prices',
    whyTitle: 'Why DriveMe',
    why: [
      { t: 'Fixed price', d: 'You see the full price, including VAT, before you book.' },
      { t: 'Licensed driver', d: 'A professional with a Finnish taxi driver\'s licence.' },
      { t: 'Premium car', d: 'A premium-class car for 1–3 passengers.' },
    ],
    stepsTitle: 'How to book',
    steps: [
      'Send us your trip',
      'Get a fixed price within 24 hours',
      'Your driver is waiting at the agreed place',
    ],
    faqTitle: 'Questions',
    faq: [
      { q: 'How much does a private driver cost in Helsinki?', a: `An airport transfer costs €${C.toAirport} to the airport and €${C.fromAirport} from the airport. A driver and car by the hour costs €${C.hour} per hour, minimum 3 hours. Prices include VAT. At night from 22:00 to 06:00, on Sundays and on public holidays the price is 25% higher.` },
      { q: 'What is included?', a: 'Driver, car, fuel, help with luggage and 15 minutes of waiting at pickup. Airport pickups include 60 minutes of waiting from landing. Hourly bookings include 20 km for each booked hour, and each extra kilometre costs €1.50.' },
      { q: 'Can I book for someone else?', a: 'Yes. Hotels and companies book rides for their guests, and you can book for a friend or relative. Give us the passenger\'s name, phone number and pickup place. The confirmation comes to you.' },
      { q: 'Do you drive to weddings, events and other cities?', a: `Yes. Helsinki–Porvoo costs from €${C.porvooFrom} and Helsinki–Tampere or Helsinki–Turku from €${C.tampereTurkuFrom} one way. We give a fixed quote for other trips.` },
      { q: 'Do you have limousines?', a: 'We do not drive stretch limousines. You get a premium-class car and your own driver, which suits most business and event trips.' },
      { q: 'Would you rather travel in your own car?', a: `Choose Personal driver. A professional then drives your car for €${O.hour} per hour, minimum 3 hours.`, links: [{ text: 'Personal driver', href: '/en/personal-driver/' }] },
      { q: 'Who provides the service?', a: 'Mansio Group Oy (Business ID 3631044-9), which holds a taxi licence. Our office is in Espoo.' },
    ],
    formTitle: 'Get a quote',
    // Name, email, phone, pick-up, destination, notes.
    formLabels: ['Name', 'Email', 'Phone', 'Pick-up', 'Destination', 'Notes: date, time, passengers'],
    send: 'Send',
  },
  sv: {
    slug: 'privatchauffor',
    nav: 'Privatchaufför',
    short: 'Privatchaufför med bil',
    serviceName: 'Privatchaufför med bil',
    // Services page and 404 card, and the first link of the footer list.
    cardTitle: 'Privatchaufför med bil',
    cardText: `Professionell förare och premiumbil till flygplatsen, möten och fester. Från ${C.singleTripFrom} €.`,
    footerLabel: `Privatchaufför med bil, från ${C.singleTripFrom} €`,
    // The line near the top of the own-car driver page.
    needCar: { text: 'Behöver du också en bil? Se vår privatchaufför med premiumbil.', links: [{ text: 'privatchaufför med premiumbil', href: '/sv/privatchauffor/' }] },

    title: 'Privatchaufför i Helsingfors och Esbo | DriveMe',
    description: `Privatchaufför och premiumbil till flygplatsen, hamnen, möten och utflykter. Till flygplatsen ${C.toAirport} €, per timme ${C.hour} €. Fast pris före resan.`,
    h1: 'Privatchaufför i Helsingfors',
    sub: 'Premiumbil och professionell förare. Fast pris före resan.',
    cta: 'Begär offert',
    call: 'Ring',
    servicesTitle: 'Tjänster',
    services: [
      { t: 'Flygplatsresor', d: 'Föraren väntar i ankomsthallen med namnskylt. En timmes väntetid ingår i hämtningen.', price: `${C.toAirport} € till flygplatsen, ${C.fromAirport} € därifrån` },
      { t: 'Stadsresor', d: 'Dörr till dörr i Helsingfors, Esbo, Vanda och Grankulla.', price: `från ${C.singleTripFrom} €` },
      { t: 'Chaufför per timme', d: 'Samma förare och bil för möten, shopping eller en kväll ute.', price: `${C.hour} €/timme, minst 3 timmar` },
      { t: 'Hamnresor', d: 'Hämtning vid färje- eller kryssningsterminalen, direkt till din dörr.', price: `från ${C.singleTripFrom} €` },
      { t: 'Utflykter', d: 'Helsingfors, Borgå eller Noux i din egen takt. Bilen väntar på dig.', price: `${C.day} €, 8 timmar` },
    ],
    allPrices: 'Hela prislistan',
    whyTitle: 'Varför DriveMe',
    why: [
      { t: 'Fast pris', d: 'Du ser hela priset inklusive moms innan du bokar.' },
      { t: 'Förare med tillstånd', d: 'Yrkesförare med körtillstånd för taxiförare.' },
      { t: 'Premiumbil', d: 'En bil i premiumklass för 1–3 passagerare.' },
    ],
    stepsTitle: 'Så bokar du',
    steps: [
      'Skicka uppgifter om resan',
      'Få ett fast pris inom 24 timmar',
      'Föraren väntar på den avtalade platsen',
    ],
    faqTitle: 'Vanliga frågor',
    faq: [
      { q: 'Vad kostar en privatchaufför?', a: `En flygplatsresa kostar ${C.toAirport} € till flygplatsen och ${C.fromAirport} € från flygplatsen. Förare och bil per timme kostar ${C.hour} €/timme, minst 3 timmar. Priserna inkluderar moms. Nattetid kl. 22–06, på söndagar och helgdagar är priset 25 % högre.` },
      { q: 'Vad ingår i priset?', a: 'Förare, bil, bränsle, hjälp med bagaget och 15 minuters väntetid vid upphämtning. På flygplatsen ingår 60 minuters väntetid från landningen. I timbokningar ingår 20 km per bokad timme, och varje extra kilometer kostar 1,50 €.' },
      { q: 'Kan jag boka för någon annan?', a: 'Ja. Hotell och företag bokar resor för sina gäster, och du kan boka för en vän eller anhörig. Ge oss passagerarens namn, telefonnummer och upphämtningsplats. Bekräftelsen kommer till dig.' },
      { q: 'Kör ni till bröllop, fester och andra städer?', a: `Ja. Helsingfors–Borgå kostar från ${C.porvooFrom} € och Helsingfors–Tammerfors eller Helsingfors–Åbo från ${C.tampereTurkuFrom} € i en riktning. För andra resor ger vi en fast offert.` },
      { q: 'Har ni limousiner?', a: 'Vi kör inte förlängda limousiner. Du får en bil i premiumklass och en egen förare, vilket passar de flesta representations- och festresor.' },
      { q: 'Vill du hellre resa i din egen bil?', a: `Välj Personlig förare. Då kör en yrkesförare din bil för ${O.hour} € per timme, minst 3 timmar.`, links: [{ text: 'Personlig förare', href: '/sv/personlig-forare/' }] },
      { q: 'Vem tillhandahåller tjänsten?', a: 'Mansio Group Oy (FO-nummer 3631044-9), som har taxitrafiktillstånd. Vårt kontor finns i Esbo.' },
    ],
    formTitle: 'Begär offert',
    // Name, email, phone, pick-up, destination, notes.
    formLabels: ['Namn', 'E-post', 'Telefon', 'Upphämtningsplats', 'Destination', 'Övrigt: datum, tid, passagerare'],
    send: 'Skicka',
  },
};

/** The main page: the same service in brief. */
export const chauffeurHome = {
  fi: {
    slug: '',
    title: 'Kuljettajapalvelu Helsinki, Espoo, Vantaa, Kauniainen | DriveMe',
    description: 'Oma kuljettaja ja premium-auto lentokentälle, satamaan, kokouksiin ja retkille Helsingissä, Espoossa, Vantaalla ja Kauniaisissa. Kiinteä hinta etukäteen.',
    h1: 'Kuljettajapalvelu Helsingissä',
    sub: 'Oma kuljettaja ja premium-auto. Kiinteä hinta ennen matkaa.',
    more: 'Lue lisää yksityiskuljettajasta',
    companies: { title: 'Hotelleille ja yrityksille', body: '10 % alennus, kun varaat vähintään 5 matkaa kuukaudessa. Yksi yhteyshenkilö ja yksi lasku kuukaudessa.', cta: 'Pyydä yritystarjous' },
  },
  en: {
    slug: 'en',
    title: 'Private drivers in Helsinki | DriveMe',
    description: 'Your own driver and a premium car in Helsinki, Espoo, Vantaa and Kauniainen: airport, port, meetings and day trips. Fixed price before you book.',
    h1: 'Private drivers in Helsinki',
    sub: 'Your own driver and a premium car. Fixed price before you book.',
    more: 'More about the chauffeur service',
    companies: { title: 'For hotels and companies', body: '10% off when you book at least 5 trips a month. One contact person and one monthly invoice.', cta: 'Get a company quote' },
  },
  sv: {
    slug: 'sv',
    title: 'Förartjänst i Helsingfors | DriveMe',
    description: 'Egen förare och premiumbil i Helsingfors, Esbo, Vanda och Grankulla: flygplats, hamn, möten och utflykter. Fast pris före resan.',
    h1: 'Förartjänst i Helsingfors',
    sub: 'Egen förare och premiumbil. Fast pris före resan.',
    more: 'Läs mer om privatchaufför',
    companies: { title: 'För hotell och företag', body: '10 % rabatt när du bokar minst 5 resor i månaden. En kontaktperson och en faktura per månad.', cta: 'Begär företagsoffert' },
  },
};
