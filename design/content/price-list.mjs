/**
 * The price list in words (owner's brief, 30 December 2026). FINAL COPY: the
 * sentences are the owner's, the figures come from api/_lib/pricing.js. The
 * price page and the own-car page print these same rows, so one service cannot
 * have two prices. Swedish and the own-car waiting line: "fixes and Swedish
 * text", 30 December 2026.
 */
import {
  PRODUCTS as P, CHAUFFEUR as C, OWN_DRIVER as O, WAITING as W, PREMIUMS, CANCELLATION as X, COMPANY, MOVE_MAX_KM,
} from '../api/_lib/pricing.js';

const PCT = PREMIUMS.night.pct;

export const priceList = {
  fi: {
    lead: 'Kaikki hinnat sisältävät arvonlisäveron. Vahvistamme kiinteän hinnan kirjallisesti ennen matkaa.',
    head: ['Palvelu', 'Hinta'],
    chauffeur: {
      title: 'Yksityiskuljettaja ja auto',
      intro: `Ammattikuljettaja ja premium-luokan auto, 1–${C.maxPassengers} matkustajaa. Hinta on autolta, ei matkustajalta.`,
      rows: [
        ['Kuljetus lentokentälle Helsingistä, Espoosta, Vantaalta tai Kauniaisista', `${C.toAirport} €`],
        [`Nouto lentokentältä, sisältää nimikyltin ja ${C.airportWaitMinutes} minuutin odotuksen laskeutumisesta`, `${C.fromAirport} €`],
        ['Yksittäinen matka pääkaupunkiseudulla', `alk. ${C.singleTripFrom} €`],
        [`Kuljettaja ja auto tunneiksi, vähintään ${C.minHours} tuntia`, `${C.hour} €/tunti`],
        [`Koko päivä, ${C.dayHours} tuntia`, `${C.day} €`],
        ['Helsinki–Porvoo, yhteen suuntaan', `alk. ${C.porvooFrom} €`],
        ['Helsinki–Tampere tai Helsinki–Turku, yhteen suuntaan', `alk. ${C.tampereTurkuFrom} €`],
        ['Muut pitkät matkat', 'kiinteä tarjous'],
      ],
      notes: [
        ['Hintaan sisältyy:', `kuljettaja, auto, polttoaine, apu matkatavaroiden kanssa ja ${C.pickupWaitMinutes} minuutin odotus noudossa. Tuntivaraukseen sisältyy ${C.kmPerHour} km jokaista varattua tuntia kohti. Lisäkilometri maksaa ${C.extraKm.replace('.', ',')} €.`],
        ['Lisäodotus:', `${C.waitFee} € jokaiselta alkavalta ${C.waitUnitMinutes} minuutilta. Sovimme siitä kanssasi etukäteen.`],
      ],
    },
    ownCar: {
      title: 'Kuljettaja omaan autoosi',
      intro: 'Ammattikuljettaja ajaa sinun autoasi. Hinnat koskevat pääkaupunkiseutua.',
      rows: [
        [`Auton siirto osoitteesta toiseen, enintään ${MOVE_MAX_KM} km`, `alk. ${P.oneWay.from} €`],
        [`Katsastuskäynti: nouto, enintään ${W.waitReturnIncludedMinutes} minuutin odotus ja palautus`, `${P.inspection.from} €`],
        [`Huolto-, rengas- tai pesukäynti samalla käynnillä: nouto, enintään ${W.waitReturnIncludedMinutes} minuutin odotus ja palautus`, `${P.waitReturn.from} €`],
        ['Auto huoltoon ja myöhemmin takaisin, kaksi erillistä ajoa', `alk. ${P.serviceRun.from} €`],
        ['Kuljettaja kotiin juhlista tai illalliselta omalla autollasi', `alk. ${O.homeFrom} €`],
        [`Oma kuljettaja tunneiksi, vähintään ${O.minHours} tuntia`, `${O.hour} €/tunti`],
        ['Pitkän matkan siirto', 'kiinteä tarjous'],
      ],
      notes: [
        ['Hintaan eivät sisälly:', 'katsastuksen, huollon tai pesun maksut, auton polttoaine tai lataus eivätkä pysäköintimaksut.'],
        ['Odotus:', `${W.pickupIncludedMinutes} minuuttia noudossa sisältyy hintaan. Katsastus-, huolto-, rengas- ja pesukäynteihin sisältyy ${W.waitReturnIncludedMinutes} minuuttia. Lisäodotus maksaa ${W.unitFee} € jokaiselta alkavalta ${W.unitMinutes} minuutilta.`],
      ],
    },
    extra: {
      title: 'Yksi selkeä lisä',
      body: `Yöllä klo ${PREMIUMS.night.fromHour}–0${PREMIUMS.night.toHour}, sunnuntaisin ja pyhäpäivinä hinta on ${PCT} % korkeampi. Lisä veloitetaan vain kerran, ja se näkyy tarjouksessasi. Lauantaista tai nopeasta varauksesta emme veloita lisää.`,
    },
    companies: {
      title: 'Yrityksille ja hotelleille',
      body: `Kun varaat vähintään ${COMPANY.minTrips} matkaa kuukaudessa, saat ${COMPANY.discountPct} % alennuksen listahinnoista. Laskutamme kerran kuukaudessa, ja sinulla on yksi yhteyshenkilö.`,
      cta: 'Pyydä yritystarjous',
    },
    cancellation: {
      title: 'Peruutus',
      sentences: [
        `Voit perua maksutta viimeistään ${X.freeBeforeHours} tuntia ennen matkaa.`,
        `Sen jälkeen veloitamme ${X.lateFeePct} % hinnasta.`,
        'Jos kuljettaja on jo lähtenyt tai matkustaja ei saavu, veloitamme koko hinnan.',
      ],
    },
  },
  en: {
    lead: 'All prices include VAT. We confirm a fixed price in writing before the trip.',
    head: ['Service', 'Price'],
    chauffeur: {
      title: 'Private driver with a car',
      intro: `A professional driver and a premium car for 1–${C.maxPassengers} passengers. The price is per car, not per person.`,
      rows: [
        ['To the airport from Helsinki, Espoo, Vantaa or Kauniainen', `€${C.toAirport}`],
        [`Airport pickup, including a name sign and ${C.airportWaitMinutes} minutes of waiting from landing`, `€${C.fromAirport}`],
        ['Single trip in the Helsinki area', `from €${C.singleTripFrom}`],
        [`Driver and car by the hour, minimum ${C.minHours} hours`, `€${C.hour}/hour`],
        [`Full day, ${C.dayHours} hours`, `€${C.day}`],
        ['Helsinki–Porvoo, one way', `from €${C.porvooFrom}`],
        ['Helsinki–Tampere or Helsinki–Turku, one way', `from €${C.tampereTurkuFrom}`],
        ['Other long trips', 'fixed quote'],
      ],
      notes: [
        ['Included:', `driver, car, fuel, help with luggage and ${C.pickupWaitMinutes} minutes of waiting at pickup. Hourly bookings include ${C.kmPerHour} km for each booked hour. Each extra kilometre costs €${C.extraKm}.`],
        ['Extra waiting:', `€${C.waitFee} for each started ${C.waitUnitMinutes} minutes. We agree on it with you in advance.`],
      ],
    },
    ownCar: {
      title: 'A driver for your own car',
      intro: 'A professional driver drives your car. Prices are for the Helsinki area.',
      rows: [
        [`Car transfer from one address to another, up to ${MOVE_MAX_KM} km`, `from €${P.oneWay.from}`],
        [`Vehicle inspection: pickup, up to ${W.waitReturnIncludedMinutes} minutes of waiting and return`, `€${P.inspection.from}`],
        [`Service, tyre or wash visit in one go: pickup, up to ${W.waitReturnIncludedMinutes} minutes of waiting and return`, `€${P.waitReturn.from}`],
        ['Car to the garage and back later, two separate drives', `from €${P.serviceRun.from}`],
        ['Driver home from a party or dinner in your own car', `from €${O.homeFrom}`],
        [`Personal driver by the hour, minimum ${O.minHours} hours`, `€${O.hour}/hour`],
        ['Long-distance transfer', 'fixed quote'],
      ],
      notes: [
        ['Not included:', 'inspection, service or wash fees, fuel or charging for your car, and parking fees.'],
        ['Waiting:', `${W.pickupIncludedMinutes} minutes at pickup are included. Inspection, service, tyre and wash visits include ${W.waitReturnIncludedMinutes} minutes. Extra waiting costs €${W.unitFee} for each started ${W.unitMinutes} minutes.`],
      ],
    },
    extra: {
      title: 'One clear extra charge',
      body: `At night from ${PREMIUMS.night.fromHour}:00 to 0${PREMIUMS.night.toHour}:00, on Sundays and on public holidays the price is ${PCT}% higher. It is charged only once and shown in your quote. There is no extra charge for Saturdays or short-notice bookings.`,
    },
    companies: {
      title: 'For companies and hotels',
      body: `Book at least ${COMPANY.minTrips} trips a month and get ${COMPANY.discountPct}% off the list prices. We invoice once a month and you have one contact person.`,
      cta: 'Request a company quote',
    },
    cancellation: {
      title: 'Cancellation',
      sentences: [
        `Cancel free of charge up to ${X.freeBeforeHours} hours before the trip.`,
        `After that we charge ${X.lateFeePct}% of the price.`,
        'If the driver has already left or the passenger does not arrive, we charge the full price.',
      ],
    },
  },
  sv: {
    lead: 'Alla priser inkluderar moms. Vi bekräftar ett fast pris skriftligt före resan.',
    head: ['Tjänst', 'Pris'],
    chauffeur: {
      title: 'Privatchaufför med bil',
      intro: `En professionell förare och en bil i premiumklass för 1–${C.maxPassengers} passagerare. Priset gäller per bil, inte per person.`,
      rows: [
        ['Till flygplatsen från Helsingfors, Esbo, Vanda eller Grankulla', `${C.toAirport} €`],
        [`Hämtning på flygplatsen, inklusive namnskylt och ${C.airportWaitMinutes} minuters väntetid från landning`, `${C.fromAirport} €`],
        ['Enskild resa i huvudstadsregionen', `från ${C.singleTripFrom} €`],
        [`Förare och bil per timme, minst ${C.minHours} timmar`, `${C.hour} €/timme`],
        [`Hel dag, ${C.dayHours} timmar`, `${C.day} €`],
        ['Helsingfors–Borgå, enkel resa', `från ${C.porvooFrom} €`],
        ['Helsingfors–Tammerfors eller Helsingfors–Åbo, enkel resa', `från ${C.tampereTurkuFrom} €`],
        ['Övriga långa resor', 'fast offert'],
      ],
      notes: [
        ['I priset ingår:', `förare, bil, bränsle, hjälp med bagaget och ${C.pickupWaitMinutes} minuters väntetid vid upphämtningen. I timbokningar ingår ${C.kmPerHour} km per bokad timme. Varje extra kilometer kostar ${C.extraKm.replace('.', ',')} €.`],
        ['Extra väntetid:', `${C.waitFee} € för varje påbörjad ${C.waitUnitMinutes}-minutersperiod. Vi kommer överens om den med dig på förhand.`],
      ],
    },
    ownCar: {
      title: 'Förare till din egen bil',
      intro: 'En professionell förare kör din bil. Priserna gäller i huvudstadsregionen.',
      rows: [
        [`Flytt av bil från en adress till en annan, högst ${MOVE_MAX_KM} km`, `från ${P.oneWay.from} €`],
        [`Besiktning: upphämtning, högst ${W.waitReturnIncludedMinutes} minuters väntetid och retur`, `${P.inspection.from} €`],
        [`Service, däckbyte eller tvätt vid samma besök: upphämtning, högst ${W.waitReturnIncludedMinutes} minuters väntetid och retur`, `${P.waitReturn.from} €`],
        ['Bilen till service och tillbaka senare, två separata körningar', `från ${P.serviceRun.from} €`],
        ['Förare hem från fest eller middag i din egen bil', `från ${O.homeFrom} €`],
        [`Personlig förare per timme, minst ${O.minHours} timmar`, `${O.hour} €/timme`],
        ['Långdistansflytt', 'fast offert'],
      ],
      notes: [
        ['I priset ingår inte:', 'avgifter för besiktning, service eller tvätt, bränsle eller laddning för din bil och parkeringsavgifter.'],
        ['Väntetid:', `${W.pickupIncludedMinutes} minuter vid upphämtningen ingår i priset. I besök för besiktning, service, däckbyte och tvätt ingår ${W.waitReturnIncludedMinutes} minuter. Extra väntetid kostar ${W.unitFee} € för varje påbörjad ${W.unitMinutes}-minutersperiod.`],
      ],
    },
    extra: {
      title: 'Ett tydligt tillägg',
      body: `På natten kl. ${PREMIUMS.night.fromHour}–0${PREMIUMS.night.toHour}, på söndagar och på helgdagar är priset ${PCT} % högre. Tillägget debiteras bara en gång och syns i din offert. Vi tar inget tillägg för lördagar eller snabba bokningar.`,
    },
    companies: {
      title: 'För företag och hotell',
      body: `När du bokar minst ${COMPANY.minTrips} resor i månaden får du ${COMPANY.discountPct} % rabatt på listpriserna. Vi fakturerar en gång i månaden och du har en kontaktperson.`,
      cta: 'Begär företagsoffert',
    },
    cancellation: {
      title: 'Avbokning',
      sentences: [
        `Du kan avboka avgiftsfritt senast ${X.freeBeforeHours} timmar före resan.`,
        `Därefter debiterar vi ${X.lateFeePct} % av priset.`,
        'Om föraren redan har åkt eller passageraren inte kommer debiterar vi hela priset.',
      ],
    },
  },
};

/** The two rows the own-car driver page shows: home from a party, and by the hour. */
export const ownDriverRows = (locale) => priceList[locale].ownCar.rows.slice(4, 6);
