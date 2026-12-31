/**
 * Standalone pages: the homepage and the seven supporting pages in the §8
 * information architecture, expressed as blocks the renderer understands.
 *
 * Block vocabulary (see build/blocks.mjs):
 *   prose | list | steps | table | faq | callout | cards | cta | priceTable |
 *   statusRail | ackList | gateList
 */

import { PRODUCTS, CHAUFFEUR, OWN_DRIVER, WAITING, CANCELLATION } from '../api/_lib/pricing.js';
import { priceList } from './price-list.mjs';

// The main page sells the private driver with a car: content/chauffeur.mjs.
export { chauffeurHome as home } from './chauffeur.mjs';

/* -------------------------------------------------------------------------
 * Services hub
 * ---------------------------------------------------------------------- */
export const servicesHub = {
  fi: {
    slug: 'palvelut',
    title: 'Autonsiirrot ja huoltosiirrot Helsingissä | DriveMe',
    description: 'DriveMen siirtopalvelut: toimipisteiden väliset siirrot, kotiintoimitukset, ostoautojen noudot, huoltosiirrot ja yksittäiset auton siirrot pääkaupunkiseudulla.',
    h1: 'Autonsiirrot ja *huoltosiirrot*',
    lead: 'Kuljettaja ajaa auton sinne, minne sen pitää mennä. Yrityssiirrot hinnoitellaan reitin mukaan, yksittäiset siirrot ja huoltoajot julkaistun hinnaston mukaan.',
    groups: [
      { title: 'Kuljettajapalvelut', body: 'Yksityiskuljettaja ja auto tilauksesta, tai kuljettaja asiakkaan omaan autoon.', keys: ['chauffeur', 'personalDriver'] },
      { title: 'Autonsiirrot autoalan yrityksille', body: 'Toimipisteiden väliset siirrot, myytyjen autojen kotiintoimitukset ja ostoautojen noudot. Jokaisesta siirrosta jää dokumentoitu luovutus.', keys: ['branchTransfer', 'homeDelivery', 'purchasedCarPickup'] },
      { title: 'Huoltosiirrot ja yksittäiset siirrot', body: 'Auto varattuun huoltoon, katsastukseen, renkaanvaihtoon tai pesuun ja takaisin - tai siirto osoitteesta toiseen.', keys: ['workshopTransfer', 'relocation'] },
      { title: 'Muut palvelut', body: 'Toistuvat siirrot sovitulla laskutuskäytännöllä.', keys: ['business'] },
    ],
  },
  en: {
    slug: 'en/services',
    title: 'Vehicle transfers and service runs in Helsinki | DriveMe',
    description: 'DriveMe transfers: branch-to-branch moves, deliveries to customers, purchased-vehicle collections, service transfers and single car moves.',
    h1: 'Vehicle transfers and *service runs*',
    lead: 'A driver takes the car where it needs to go. Company transfers are priced by route; single moves and service runs follow the published price list.',
    groups: [
      { title: 'Driver services', body: 'A private driver with a car to order, or a driver for the customer\u2019s own car.', keys: ['chauffeur', 'personalDriver'] },
      { title: 'Transfers for the motor trade', body: 'Branch-to-branch moves, deliveries of sold cars and collections of purchased ones. Every transfer leaves a documented handover.', keys: ['branchTransfer', 'homeDelivery', 'purchasedCarPickup'] },
      { title: 'Service transfers and single moves', body: 'A car to a booked service, inspection, tyre change or wash and back - or a move from one address to another.', keys: ['workshopTransfer', 'relocation'] },
      { title: 'Other services', body: 'Recurring transfers on an agreed billing arrangement.', keys: ['business'] },
    ],
  },
};

/* -------------------------------------------------------------------------
 * Pricing (§5)
 * ---------------------------------------------------------------------- */
// The rows, the notes and the figures live in content/price-list.mjs, where the
// private-driver page and the own-car page read them too.
const priceListPage = {
  fi: {
    h1: 'Hinnasto',
    lead: priceList.fi.lead,
    actions: true,
  },
  en: {
    h1: 'Prices',
    lead: priceList.en.lead,
    actions: true,
  },
};

export const pricing = {
  fi: {
    slug: 'hinnasto',
    title: 'DriveMe hinnasto | Kuljettajapalvelut Helsingissä',
    description: `Yksityiskuljettaja ja auto lentokentälle ${CHAUFFEUR.toAirport} €, auton siirto alkaen ${PRODUCTS.oneWay.from} €, katsastuskäynti ${PRODUCTS.inspection.from} €. Hinnat sisältävät arvonlisäveron.`,
    ...priceListPage.fi,
    blocks: [
      { type: 'priceList', id: 'yksityiskuljettaja', ...priceList.fi.chauffeur, head: priceList.fi.head },
      { type: 'priceList', id: 'oma-auto', ...priceList.fi.ownCar, head: priceList.fi.head },
      { type: 'prose', title: priceList.fi.extra.title, body: [priceList.fi.extra.body] },
      { type: 'prose', title: priceList.fi.companies.title, body: [priceList.fi.companies.body], cta: { href: '/pyyda-tarjous/?palvelu=business', label: priceList.fi.companies.cta } },
      { type: 'prose', title: priceList.fi.cancellation.title, id: 'peruutus', body: [priceList.fi.cancellation.sentences.join(' ')] },
    ],
  },
  en: {
    slug: 'en/pricing',
    title: 'DriveMe pricing | Driver services in Helsinki',
    description: `Private driver with a car to the airport €${CHAUFFEUR.toAirport}, car transfer from €${PRODUCTS.oneWay.from}, vehicle inspection visit €${PRODUCTS.inspection.from}. All prices include VAT.`,
    ...priceListPage.en,
    blocks: [
      { type: 'priceList', id: 'private-driver', ...priceList.en.chauffeur, head: priceList.en.head },
      { type: 'priceList', id: 'own-car', ...priceList.en.ownCar, head: priceList.en.head },
      { type: 'prose', title: priceList.en.extra.title, body: [priceList.en.extra.body] },
      { type: 'prose', title: priceList.en.companies.title, body: [priceList.en.companies.body], cta: { href: '/en/request-a-quote/?service=business', label: priceList.en.companies.cta } },
      { type: 'prose', title: priceList.en.cancellation.title, id: 'cancellation', body: [priceList.en.cancellation.sentences.join(' ')] },
    ],
  },
};

/* -------------------------------------------------------------------------
 * How it works (§7)
 * ---------------------------------------------------------------------- */
export const howPage = {
  fi: {
    slug: 'nain-se-toimii',
    title: 'Näin DriveMe toimii | Hintapyynnöstä valmiiseen työhön',
    description: 'Hintapyynnöstä vahvistukseen, noudosta dokumentoituun luovutukseen. Näin DriveMe siirtää autosi ilman, että sinun tarvitsee lähteä mukaan.',
    h1: 'Näin DriveMe *toimii*',
    lead: 'Tarjouspyyntö vie alle minuutin, ja jokainen tarjous kirjoitetaan käsin. Siksi jokaisella vahvistetulla työllä on oikea kuljettaja, oikea aika ja oikea hinta.',
    blocks: [
      {
        type: 'steps', title: 'Asiakkaan polku', rows: true, two: true,
        items: [
          { t: 'Valitse tarvitsemasi palvelu', d: 'Toimipisteiden välinen siirto, kotiintoimitus, ostoauton nouto, huoltosiirto, yksittäinen siirto, oma kuljettaja - tai muu palvelu.' },
          { t: 'Kerro reitti, ajankohta ja auto', d: 'Nouto- ja kohdeosoite, toivottu päivä ja ajoneuvon tiedot yhdessä kentässä.' },
          { t: 'Jätä nimi, puhelin ja sähköposti', d: 'Saat sähköpostiisi kuittauksen. Tarjouspyyntö ei vielä vahvista varausta.' },
          { t: 'Saat kiinteän hinnan 24 tunnin kuluessa', d: 'Jos jokin yksityiskohta puuttuu, kysymme sen ennen tarjousta.' },
          { t: 'DriveMe vahvistaa kuljettajan, ajan ja hinnan', d: 'Vasta vahvistus tekee varauksesta sitovan.' },
          { t: 'Nouto dokumentoidaan', d: 'Avaimet, kunto, mittarilukema ja polttoaine- tai lataustaso aikaleimatuin kuvin. Sinun ei tarvitse lähteä mukaan.' },
          { t: 'Saat tilapäivitykset', d: 'Jokaisesta luovutuksesta ilmoitetaan.' },
          { t: 'Palautus tai toimitus kuitataan', d: 'Sinä tai valtuuttamasi vastaanottaja vahvistaa vastaanoton.' },
          { t: 'Saat kuitin tai laskun', d: 'Sekä lyhyen arviointipyynnön.' },
        ],
      },
      { type: 'statusRail', title: 'Työn tila' },
      {
        type: 'list', title: 'Tarjouspyynnössä kysymme', variant: 'check', two: true,
        items: [
          'Mitä palvelua tarvitset.',
          'Nouto- ja kohdeosoite sekä toivottu päivä.',
          'Ajoneuvon tiedot: merkki, malli, vuosimalli ja vaihteisto samassa kentässä.',
          'Palvelun mukaan: matkustajamäärä, rekisteritunnus ja ajokuntoisuus, tai varattu huoltoaika ja paluukuljetus.',
          'Nimi, puhelinnumero ja sähköposti.',
          'Yrityksen nimi, Y-tunnus ja siirtojen määrä, jos pyydät tarjousta yrityksen puolesta. Vapaaehtoisia.',
        ],
      },
      {
        type: 'list', title: 'Ennen vahvistusta sovimme', variant: 'plain', two: true,
        items: [
          'Ajoneuvo: rekisteritunnus, merkki, malli, vaihteisto ja käyttövoima.',
          'Kelpoisuus: ajokunto, vakuutus, rekisteröinti, katsastus ja tiedossa olevat viat.',
          'Luovutus: omistajan tai haltijan valtuutus, avainten luovutustapa ja yhteyshenkilöt.',
          'Ajanvaraus: palveluntarjoaja, aika, varausnumero ja yhteyshenkilö.',
          'Maksu: DriveMe-maksutapa ja yritysasiakkaan laskutustiedot.',
          'Ehdot: odotus, peruutus ja kolmannen osapuolen maksut.',
        ],
      },
      {
        type: 'callout', tone: 'info', title: 'Tarjouspyyntö ei ole vahvistus',
        body: 'Lomakkeen lähettäminen luo tarjouspyynnön. Työ on vahvistettu vasta, kun hyväksyt tarjouksen ja saat meiltä vahvistuksen kuljettajasta, ajasta ja kiinteästä hinnasta.',
      },
    ],
  },
  en: {
    slug: 'en/how-it-works',
    title: 'How DriveMe works | From price request to completed job',
    description: 'From price request to confirmation, from collection to documented handover. How DriveMe moves your car without you travelling with it.',
    h1: 'How DriveMe *works*',
    lead: 'An enquiry takes under a minute, and every quote is written by a person. That is why every confirmed job has a real driver, a real time and a real price.',
    blocks: [
      {
        type: 'steps', title: 'The customer journey', rows: true, two: true,
        items: [
          { t: 'Choose the service you need', d: 'A branch transfer, a delivery to a customer, a purchased-car collection, a service transfer, a single transfer, a personal driver - or something else.' },
          { t: 'Give the route, the timing and the car', d: 'Collection and destination address, the day you want and the vehicle details in one field.' },
          { t: 'Leave your name, phone and email', d: 'You get a receipt by email. An enquiry does not confirm a booking yet.' },
          { t: 'You get a fixed price within 24 hours', d: 'If a detail is missing, we ask for it before quoting.' },
          { t: 'DriveMe confirms driver, time and fee', d: 'Only the confirmation makes the booking binding.' },
          { t: 'Collection is documented', d: 'Keys, condition, mileage and fuel or charge level in timestamped photos. You do not need to travel with the car.' },
          { t: 'You receive status updates', d: 'Every handover is notified.' },
          { t: 'Return or delivery is signed off', d: 'You or your authorised recipient confirms receipt.' },
          { t: 'You receive a receipt or invoice', d: 'Plus a short rating request.' },
        ],
      },
      { type: 'statusRail', title: 'Job status' },
      {
        type: 'list', title: 'What the price request asks', variant: 'check', two: true,
        items: [
          'Service: a move to another address, or a run to a provider.',
          'Collection address or postcode.',
          'Destination address, or the provider and booked time.',
          'Preferred day and time.',
          'Name and phone number. Email is optional.',
          'Confirmation that you may hand the car to our driver.',
        ],
      },
      {
        type: 'list', title: 'What we agree before confirming', variant: 'plain', two: true,
        items: [
          'Vehicle: registration, make, model, transmission and fuel type.',
          'Eligibility: roadworthy, insured, registered, inspected, known faults.',
          'Handover: owner or keeper authority, key method and contacts.',
          'Appointment: provider, time, booking reference and contact.',
          'Payment: DriveMe payment method and invoice details for companies.',
          'Terms: waiting, cancellation and third-party charges.',
        ],
      },
      {
        type: 'callout', tone: 'info', title: 'A request is not a confirmation',
        body: 'Submitting the form creates a price request. The job is confirmed only when you receive our confirmation of the driver, time and fixed fee.',
      },
    ],
  },
};

/* -------------------------------------------------------------------------
 * Safety (§6.1, §7.1)
 * ---------------------------------------------------------------------- */
const splitFi = [
  ['Turvallinen ajo ja luovutus', 'Vastuussa', 'Antaa oikeat tiedot autosta', 'Ei vastuussa'],
  ['Ajanvarauksen olemassaolo', 'Tarkistaa annetut tiedot', 'Varaa ja vahvistaa', 'Vahvistaa saatavuuden'],
  ['Korjaus-, katsastus- ja pesutyö', 'Ei palveluntarjoaja', 'Valitsee ja hyväksyy', 'Vastuussa'],
  ['Kolmannen osapuolen maksu', 'Ei maksa etukäteen', 'Maksaa suoraan', 'Laskuttaa ja perii'],
  ['Ajoneuvon kelpoisuus', 'Voi kieltäytyä tarkistusten jälkeen', 'Takaa ja ilmoittaa', 'Voi kieltäytyä vastaanotosta'],
  ['DriveMe-hinta ja aikataulu', 'Kertoo ja toteuttaa', 'Maksaa ja on tavoitettavissa luovutuksessa', 'Ei vastuussa'],
];
const splitEn = [
  ['Safe driving and handover', 'Responsible', 'Accurate vehicle disclosure', 'Not responsible'],
  ['Appointment exists', 'Checks supplied details', 'Books and confirms', 'Confirms availability'],
  ['Repair, inspection or wash work', 'Not the provider', 'Selects and approves', 'Responsible'],
  ['Third-party payment', 'Does not advance by default', 'Pays directly', 'Invoices and collects'],
  ['Vehicle eligibility', 'May refuse after checks', 'Warrants and discloses', 'May refuse intake'],
  ['DriveMe fee and timing', 'Discloses and delivers', 'Pays and is available for handover', 'Not responsible'],
];

export const safety = {
  fi: {
    slug: 'turvallisuus',
    title: 'Näin suojaamme autosi ja tietosi | DriveMe',
    description: 'Dokumentoitu nouto ja luovutus, kuljettajien perehdytys, vakuutus- ja lupatilanne sekä poikkeustilanteiden toimintamalli.',
    h1: 'Näin suojaamme *autosi ja tietosi*',
    lead: 'Kerromme avoimesti mitä on jo käytössä ja mikä odottaa vahvistusta. Emme julkaise lupauksia, joita emme voi näyttää toteen.',
    blocks: [
      {
        type: 'list', title: 'Dokumentoimme jokaisen työn', variant: 'check',
        items: [
          'Aikaleimatut kuvat auton kaikilta sivuilta, renkaista, tuulilasista ja näkyvistä vaurioista noudossa.',
          'Mittarilukema, polttoaine- tai lataustaso ja varoitusvalot kuvattuna auton ollessa paikallaan.',
          'Avainten ja asiakirjojen vastaanoton kirjaus.',
          'Luovutuksen aika, paikka ja vastaanottaja tai hyväksytty avainlaatikko.',
          'Samat kuvat palautuksessa, jotta kunto on todennettavissa molemmissa päissä.',
        ],
      },
      { type: 'screening', title: 'Kuljettajat' },
      { type: 'gateList', title: 'Mitä odotamme ennen kuin lupaamme enemmän' },
      {
        type: 'table', title: 'Vastuunjako',
        head: ['Asia', 'DriveMe', 'Asiakas', 'Palveluntarjoaja'],
        rows: splitFi,
      },
      {
        type: 'list', title: 'Poikkeustilanteet', variant: 'plain',
        items: [
          'Palveluntarjoajalla ei ole varausta: otamme yhteyttä sinuun, odotamme vain sisältyvän ajan ja sinä ratkaiset asian suoraan palveluntarjoajan kanssa.',
          'Palveluntarjoaja pyytää lisätöitä: kuljettaja ei hyväksy mitään, vaan ohjaa pyynnön sinulle.',
          'Auto ei ole ajokuntoinen: emme aja, dokumentoimme tilanteen ja ehdotamme hinauskumppania.',
          'Auto määrätään ajokieltoon: emme aja, varmistamme avaimet ja pyydämme sinua järjestämään lainmukaisen kuljetuksen.',
          'Kolmannen osapuolen palvelu viivästyy: valitset myöhemmän palautuksen, veloitettavan odotuksen tai uuden ajan.',
          'Emme tavoita sinua: hyväksymisrajamme on 0 euroa emmekä hyväksy kolmannen osapuolen töitä.',
          'Vahinko tai onnettomuus: turvallisuus ensin, tarvittaessa hätäkeskus, ilmoitus valvomoon, kuvat ja vakuutusprosessi ilman vastuunmyöntöä paikan päällä.',
          'Avainten luovutus epäonnistuu: 15 minuutin yhteydenottoprosessi, minkä jälkeen sovelletaan vahvistettujen ehtojen mukaista epäonnistuneen luovutuksen maksua.',
        ],
      },
      { type: 'refusal', title: 'Milloin emme ota autoa ajettavaksi' },
      {
        type: 'list', title: 'Tietosi', variant: 'plain',
        items: [
          'Keräämme vain työn hoitamiseen tarvittavat tiedot ja säilytämme kuvat palvelun todentamiseksi.',
          'Emme kuvaa tarpeettomia henkilöasiakirjoja emmekä auton sisältöä ilman syytä.',
          'Pyydämme poistamaan käteisen, arvoesineet ja tarpeettomat henkilötiedot autosta ennen noutoa.',
          'Seurantalinkki on henkilökohtainen ja voimassa vain kyseisen työn ajan.',
        ],
      },
    ],
  },
  en: {
    slug: 'en/safety',
    title: 'How we protect your car and your data | DriveMe',
    description: 'Documented collection and handover, driver training, our insurance and licensing position, and how exceptions are handled.',
    h1: 'How we protect *your car and your data*',
    lead: 'We state plainly what is already in place and what is awaiting confirmation. We do not publish promises we cannot evidence.',
    blocks: [
      {
        type: 'list', title: 'Every job is documented', variant: 'check',
        items: [
          'Timestamped photos of every side of the car, wheels, windscreen and visible damage at collection.',
          'Mileage, fuel or charge level and warning lights photographed while the car is stationary.',
          'A record of the keys and documents received.',
          'Handover time, place and receiver or approved key drop.',
          'The same photos at return, so the condition is evidenced at both ends.',
        ],
      },
      { type: 'screening', title: 'Drivers' },
      { type: 'gateList', title: 'What we are waiting for before promising more' },
      { type: 'table', title: 'Responsibility split', head: ['Issue', 'DriveMe', 'Customer', 'Third-party provider'], rows: splitEn },
      {
        type: 'list', title: 'Exceptions', variant: 'plain',
        items: [
          'The provider has no appointment: we contact you, wait only within the allowance, and you resolve it directly with the provider.',
          'The provider asks for more work: the driver approves nothing and refers the request to you.',
          'The vehicle is not roadworthy: we do not drive, we document it and suggest a towing partner.',
          'The vehicle is placed under a driving ban: we do not drive, we secure the keys and ask you to arrange legal transport.',
          'The third-party service is delayed: you choose a later return, chargeable waiting, or a reschedule.',
          'We cannot reach you: our approval limit is zero euro and we approve no third-party work.',
          'Damage or accident: safety first, emergency services if needed, dispatch notification, photos, and the insurance process without admitting liability on site.',
          'Key handover fails: a 15-minute contact process, then the failed-handover fee under the confirmed terms.',
        ],
      },
      { type: 'refusal', title: 'When we will not take the car' },
      {
        type: 'list', title: 'Your data', variant: 'plain',
        items: [
          'We collect only what the job needs and keep the photos as service evidence.',
          'We do not photograph unnecessary personal documents or the contents of the car without cause.',
          'We ask you to remove cash, valuables and unnecessary personal data before collection.',
          'A tracking link is personal and valid only for that job.',
        ],
      },
    ],
  },
};

/* -------------------------------------------------------------------------
 * FAQ (§10 core service FAQs)
 * ---------------------------------------------------------------------- */
export const faqPage = {
  fi: {
    slug: 'usein-kysyttya',
    title: 'Usein kysyttyä kuljettajapalvelusta | DriveMe',
    description: 'Tarvitsenko ajanvarauksen, kuka maksaa palveluntarjoajalle, miten peruutus toimii ja voiko joku viedä autoni katsastukseen? Vastaukset täällä.',
    h1: 'Usein kysyttyä *DriveMe-palvelusta*',
    lead: 'Jos et löydä vastausta, soita tai kirjoita, niin autamme.',
    items: [
      { q: 'Tarvitsenko ajanvarauksen?', a: 'Kyllä katsastukseen, huoltoon, lasi- ja korikorjaamoon sekä takaisinkutsuun. Pesuun ja renkaanvaihtoon vain, jos palveluntarjoaja ei ota vastaan ilman ajanvarausta; jonotuksesta voi tulla odotusveloitus.' },
      { q: 'Kuka maksaa palveluntarjoajalle?', a: 'Asiakas maksaa suoraan. DriveMe-palkkio kattaa vain vahvistetun DriveMe-palvelun.' },
      { q: 'Voiko kuljettaja hyväksyä korjauksia?', a: 'Ei. Palveluntarjoajan on otettava yhteyttä asiakkaaseen kaikissa hyväksynnöissä.' },
      { q: 'Entä jos autoa ei voi ajaa?', a: 'DriveMe kieltäytyy työstä tai keskeyttää sen, ja asiakas järjestää hinauksen tai muun lainmukaisen kuljetuksen.' },
      { q: 'Miten auton kunto dokumentoidaan?', a: 'Aikaleimatuin kuvin noudossa ja toimituksessa sekä mittarilukemalla ja polttoaine- tai lataustasolla.' },
      { q: 'Voitteko ottaa minkä tahansa auton?', a: 'Vain laillisesti ajokuntoisen ja vakuutetun auton, joka sopii nimetylle kuljettajalle ja varauksen tietoihin.' },
      { q: 'Voiko joku muu luovuttaa avaimet?', a: 'Kyllä, kun se on valtuutettu varauksessa ja henkilöllisyys sekä luovutustapa on vahvistettu.' },
      { q: 'Sisältyykö kolmannen osapuolen maksu hintaan?', a: 'Ei, ellei tarjouksessa nimenomaisesti niin sanota.' },
      { q: 'Onko DriveMe korjaamo tai katsastusasema?', a: 'Ei. DriveMe myy kuljetuksen, säilytysvastuun ajon ajaksi, dokumentoidun luovutuksen ja sovitun koordinoinnin - ei korjausta, katsastusta, neuvontaa eikä maksunvälitystä.' },
      { q: 'Millä alueella toimitte?', a: 'Helsingissä, Espoossa, Vantaalla ja Kauniaisissa. Auto noudetaan aina näiltä alueilta. Pidemmän siirron sieltä muualle Suomeen hinnoittelemme erikseen.' },
      { q: 'Milloin varaus on sitova?', a: 'Kun olemme vahvistaneet kuljettajan, ajan ja kiinteän hinnan. Lomakkeen lähettäminen luo vasta pyynnön.' },
      { q: 'Voinko matkustaa auton mukana?', a: 'Kyllä. Oma kuljettaja -palvelussa kuljettaja ajaa sinut ja matkaseurueesi omalla autollasi, esimerkiksi tapahtumaan, työpäivän tapaamisiin tai lentoasemalle. Auton siirroissa ja huoltosiirroissa taas kukaan ei matkusta autossa.' },
      { q: 'Miten peruutus toimii?', a: priceList.fi.cancellation.sentences.join(' ') },
      { q: 'Voinko palkata kuljettajan ajamaan omaa autoani Helsingissä?', a: 'Kyllä. DriveMe tuo ammattikuljettajan, joka ajaa omaa autoasi Helsingissä, Espoossa, Vantaalla ja Kauniaisissa. Kuljettaja voi siirtää auton toiseen osoitteeseen, viedä sen huoltoon tai katsastukseen ja takaisin, tai ajaa sinut ja seurueesi perille omalla autollasi. Jos tarvitset myös auton, valitse yksityiskuljettaja ja premium-auto.', links: [{ text: 'yksityiskuljettaja ja premium-auto', href: '/yksityiskuljettaja/' }] },
      { q: 'Mitä oma kuljettaja maksaa?', a: `Oma kuljettaja maksaa ${OWN_DRIVER.hour} €/tunti, vähintään ${OWN_DRIVER.minHours} tuntia. Saat kiinteän hinnan ennen ajoa.` },
      { q: 'Paljonko kuljettajapalvelu maksaa?', a: `Auton siirto toiseen osoitteeseen alkaen ${PRODUCTS.oneWay.from} €, auto huoltoon ja myöhemmin takaisin alkaen ${PRODUCTS.serviceRun.from} € ja katsastuskäynti ${PRODUCTS.inspection.from} €. Oma kuljettaja tunneiksi maksaa ${OWN_DRIVER.hour} €/tunti, vähintään ${OWN_DRIVER.minHours} tuntia. Yritysten siirrot hinnoitellaan tapauskohtaisesti. Hinnat sisältävät arvonlisäveron, ja kiinteä hinta vahvistetaan aina ennen ajoa.` },
      { q: 'Voiko joku viedä autoni katsastukseen puolestani?', a: `Kyllä. Varaat katsastusajan, ja DriveMen kuljettaja noutaa auton, vie sen asemalle ja tuo takaisin. Katsastuskäynti maksaa ${PRODUCTS.inspection.from} € ja sisältää enintään ${WAITING.waitReturnIncludedMinutes} minuuttia odotusta; katsastusmaksun maksat suoraan asemalle.` },
      { q: 'Miten varaan kuljettajan?', a: 'Lähetä tarjouspyyntö lomakkeella (noin minuutti) tai soita +358 50 357 2836. Lähetämme kiinteän hinnan 24 tunnin kuluessa. Varaus on vahvistettu, kun hyväksyt tarjouksen ja vahvistamme kuljettajan ja ajan.' },
    ],
  },
  en: {
    slug: 'en/faq',
    title: 'FAQ: a driver for your own car in Helsinki | DriveMe',
    description: 'Do I need an appointment, who pays the provider, how does cancellation work, and can someone take my car to the inspection? Answers here.',
    h1: 'Frequently *asked questions*',
    lead: 'If your answer is not here, call or write and we will help.',
    items: [
      { q: 'Do I need an appointment?', links: [{ text: 'inspection, workshop, glass, body shop and recall work', href: '/en/service-transfer/' }], a: 'Yes for inspection, workshop, glass, body shop and recall work. For a wash or tyres, only if the provider does not accept walk-ins; queue time may be charged.' },
      { q: 'Who pays the provider?', a: 'The customer pays directly. The DriveMe fee covers only the confirmed DriveMe service.' },
      { q: 'Can the driver approve repairs?', a: 'No. The provider must contact the customer for all approvals.' },
      { q: 'What if the car cannot be driven?', a: 'DriveMe refuses or pauses the job, and the customer arranges towing or legal transport.' },
      { q: 'How is condition documented?', a: 'Timestamped pickup and delivery photos plus mileage and fuel or charge level.' },
      { q: 'Can you take any vehicle?', a: 'Only a legally roadworthy, insured vehicle compatible with the assigned driver and the booking details.' },
      { q: 'Can someone else hand over the keys?', a: 'Yes, when authorised in the booking and the identity and handover method are confirmed.' },
      { q: 'Is the third-party fee included?', a: 'No, unless an offer expressly says so.' },
      { q: 'Is DriveMe a workshop or inspection station?', a: 'No. DriveMe sells transportation, custody during the drive, documented handover and agreed coordination - not repairs, inspections, advice or payment intermediation.' },
      { q: 'Where do you operate?', a: 'In Helsinki, Espoo, Vantaa and Kauniainen. The car is always collected in one of these cities. A longer move from there to elsewhere in Finland is priced separately.' },
      { q: 'When is a booking binding?', a: 'When we have confirmed the driver, the time and the fixed fee. Submitting the form only creates a request.' },
      { q: 'Can I travel with the car?', a: 'Yes. With the personal driver service a driver takes you and your passengers in your own car, for example to an event, business meetings or the airport. On a vehicle transfer or service run, nobody travels in the car.' },
      { q: 'How does cancellation work?', a: priceList.en.cancellation.sentences.join(' ') },
      { q: 'Can I hire someone to drive my own car in Helsinki?', a: 'Yes. DriveMe provides a professional driver for your own car in Helsinki, Espoo, Vantaa and Kauniainen. The driver can move the car to another address, take it to the service or inspection and back, or drive you and your passengers in your own car. If you need a car too, choose our private driver with a premium car.', links: [{ text: 'private driver with a premium car', href: '/en/chauffeur-service/' }] },
      { q: 'How much does a personal driver cost?', a: `A personal driver costs €${OWN_DRIVER.hour} per hour, minimum ${OWN_DRIVER.minHours} hours. You get a fixed price before the drive.` },
      { q: 'How much does a driver for my car cost?', a: `A car moved to another address is from €${PRODUCTS.oneWay.from}, a car taken to the garage and back later from €${PRODUCTS.serviceRun.from} and an inspection visit €${PRODUCTS.inspection.from}. A personal driver by the hour is €${OWN_DRIVER.hour}/hour, minimum ${OWN_DRIVER.minHours} hours. Business transfers are quoted individually. Prices include VAT, and a fixed price is always confirmed before the drive.` },
      { q: 'Can someone take my car to the inspection for me?', a: `Yes. You book the inspection slot, and a DriveMe driver collects the car, takes it to the station and brings it back. An inspection visit is €${PRODUCTS.inspection.from} and includes up to ${WAITING.waitReturnIncludedMinutes} minutes of waiting; you pay the inspection fee directly to the station.` },
      { q: 'How do I book a driver?', a: 'Send a quote request through the form (about a minute) or call +358 50 357 2836. We send a fixed price within 24 hours. The booking is confirmed when you accept the quote and we confirm the driver and the time.' },
    ],
  },
};

/* -------------------------------------------------------------------------
 * Terms (§6) - developer copy, legal review required (Gate D)
 * ---------------------------------------------------------------------- */
export const terms = {
  fi: {
    slug: 'ehdot',
    title: 'Palveluehdot ja vastuunjako | DriveMe',
    description: 'DriveMen palveluehdot: vastuunjako, ajoneuvon kelpoisuus, varauksen vakuutukset, peruutusehdot ja yhteystiedot.',
    h1: 'Palveluehdot ja vastuunjako',
    lead: 'Nämä ehdot kertovat, mistä DriveMe vastaa ja mistä asiakas ja palveluntarjoaja vastaavat.',
    reviewNotice: 'Tämä sivu on toteutusversio, joka odottaa suomalaisen lakimiehen tarkastusta etämyynnin tiedonantovelvollisuudesta, peruuttamisoikeudesta, vastuusta ja reklamaatiokäytännöistä. Ehdot eivät voi poistaa pakottavia kuluttajan oikeuksia.',
    blocks: [
      { type: 'disclaimer', title: 'Palvelun sisältö ja vastuunjako' },
      { type: 'ackList', title: 'Varauksen yhteydessä vahvistettavat asiat' },
      { type: 'eligibility', title: 'Ajoneuvon kelpoisuus' },
      { type: 'refusal', title: 'Oikeus kieltäytyä työstä' },
      { type: 'prose', title: 'Yksityiskuljettaja ja auto', body: ['Tässä palvelussa DriveMe järjestää sekä kuljettajan että auton. Varaus on sitova, kun olet hyväksynyt kiinteän hinnan ja saanut kirjallisen vahvistuksen. Vahvistuksessa on noutopaikka, määränpää, aika ja hinta. Hinnaston odotusajat ja alla olevat peruutusehdot koskevat myös tätä palvelua. Asiakkaan auton kuntoa ja vakuutusta koskevat kohdat eivät koske tätä palvelua.'] },
      { type: 'cancellation', title: 'Peruutusehdot', id: 'peruutus' },
      {
        type: 'list', title: 'Mitä emme tee', variant: 'cross',
        items: [
          'Hinaus tai tiepalvelu - ohjaamme hinauskumppanille.',
          'Vianmääritys, korjausneuvonta tai takuupäätökset.',
          'Korjausten varaaminen tai hyväksyminen asiakkaan puolesta.',
          'Ilman saattajaa matkustavan lapsen kuljetus.',
          'Hoidollinen tai avustettu kuljetus.',
          'Liikennekäytöstä poistetun, ajokiellossa olevan tai turvattoman auton siirto.',
          'Siirrot Suomen rajojen ulkopuolelle.',
          'Auton säilytys.',
          'Auton osto, arvonmääritys tai kaupan neuvottelu.',
          'Kolmannen osapuolen kulujen maksaminen asiakkaan puolesta ilman ennakkomaksua.',
        ],
      },
      {
        type: 'prose', title: 'Reklamaatiot', id: 'reklamaatiot',
        body: [
          'Ota yhteyttä sähköpostitse tai puhelimitse heti, kun huomaat puutteen palvelussamme. Käsittelemme reklamaation ja vastaamme siihen kirjallisesti.',
          'Kolmannen osapuolen työtä koskevat reklamaatiot osoitetaan kyseiselle palveluntarjoajalle, koska työ perustuu asiakkaan ja palveluntarjoajan väliseen sopimukseen.',
          'Kuluttaja-asiakkaalla on oikeus saattaa riita kuluttajariitalautakunnan käsiteltäväksi. Kuluttajaneuvonta antaa maksutonta neuvontaa.',
        ],
      },
      {
        type: 'prose', title: 'Tietosuoja', id: 'tietosuoja',
        body: [
          'Käsittelemme henkilötietoja palvelun toteuttamiseksi: yhteystiedot, osoitteet, ajoneuvotiedot, luovutus- ja kuntokuvat sekä työn tilatiedot.',
          'Kuvat ja luovutuskirjaukset säilytetään palvelun todentamiseksi ja mahdollisten vahinkotilanteiden selvittämiseksi.',
          'Seurantalinkki toimii ilman kirjautumista ja on voimassa vain kyseisen työn ajan.',
          'Emme myy henkilötietoja emmekä käytä niitä muuhun kuin palvelun toteuttamiseen, sen todentamiseen ja lakisääteisiin velvoitteisiin.',
        ],
      },
      { type: 'company', title: 'Palveluntarjoaja' },
    ],
  },
  en: {
    slug: 'en/terms',
    title: 'Terms of service and responsibility boundaries | DriveMe',
    description: 'DriveMe terms: responsibility split, vehicle eligibility, booking acknowledgements, cancellation and contact details.',
    h1: 'Terms of service and responsibility boundaries',
    lead: 'These terms state what DriveMe is responsible for, and what the customer and the provider are responsible for.',
    reviewNotice: 'This page is an implementation draft awaiting review by Finnish counsel on distance-selling information, cancellation rights, liability and complaints. Terms cannot remove mandatory consumer rights.',
    blocks: [
      { type: 'disclaimer', title: 'What the service covers' },
      { type: 'ackList', title: 'What you confirm when booking' },
      { type: 'eligibility', title: 'Vehicle eligibility' },
      { type: 'refusal', title: 'Right to refuse a job' },
      { type: 'prose', title: 'Private driver with a car', body: ['In this service DriveMe arranges both the driver and the car. A booking is binding when you have accepted the fixed price and received a written confirmation. The confirmation states the pickup place, destination, time and price. The waiting times in the price list and the cancellation terms below also apply to this service. The points about the condition and insurance of the customer\'s car do not apply to it.'] },
      { type: 'cancellation', title: 'Cancellation', id: 'cancellation' },
      {
        type: 'list', title: 'What we do not do', variant: 'cross',
        items: [
          'Breakdown response or towing - we refer to a towing partner.',
          'Diagnosis, repair advice or warranty decisions.',
          'Booking or approving repairs on the customer’s behalf.',
          'Unaccompanied child transport.',
          'Medical or assisted transport.',
          'Moving deregistered, driving-banned or unsafe vehicles.',
          'Transfers outside Finland.',
          'Vehicle storage.',
          'Car buying, valuation or negotiation.',
          'Advancing third-party costs without prepayment.',
        ],
      },
      {
        type: 'prose', title: 'Complaints', id: 'complaints',
        body: [
          'Contact us by email or phone as soon as you notice a defect in our service. We handle the complaint and answer in writing.',
          'Complaints about third-party work are addressed to that provider, because the work is based on the agreement between the customer and the provider.',
          'A consumer may take a dispute to the Finnish Consumer Disputes Board. Consumer Advisory Services give free guidance.',
        ],
      },
      {
        type: 'prose', title: 'Privacy', id: 'privacy',
        body: [
          'We process personal data to deliver the service: contact details, addresses, vehicle details, handover and condition photos, and job status.',
          'Photos and handover records are kept as evidence of the service and to resolve any damage question.',
          'A tracking link works without login and is valid only for that job.',
          'We do not sell personal data or use it for anything beyond delivering the service, evidencing it, and statutory obligations.',
        ],
      },
      { type: 'company', title: 'Service provider' },
    ],
  },
};

/* -------------------------------------------------------------------------
 * Contact
 * ---------------------------------------------------------------------- */
export const contact = {
  fi: {
    slug: 'yhteystiedot',
    title: 'Yhteystiedot: puhelin, sähköposti ja toimisto | DriveMe',
    description: 'Ota yhteyttä DriveMeen: puhelin, sähköposti ja palvelualue pääkaupunkiseudulla. Pyydä hinta auton siirrolle.',
    h1: 'Yhteystiedot',
    lead: 'Yksi yhteyshenkilö hoitaa työn alusta loppuun. Poikkeustilanteessa saat oikean ihmisen kiinni.',
    // OWNER DECISION PENDING: publish the real service hours here once they
    // are confirmed. Until then the page states only what is true today.
    hoursTitle: 'Pyynnöt ja yhteydenotot',
    hours: [
      'Hintapyynnön voi jättää lomakkeella milloin tahansa.',
      'Lähetämme kiinteän hinnan sähköpostiin 24 tunnin kuluessa. Kiireellisissä asioissa soita.',
      'Varaus vahvistuu, kun hyväksyt tarjouksen ja vahvistamme kuljettajan ja ajan.',
      'Yön, sunnuntain ja pyhäpäivien lisä on kerrottu hinnastossa.',
    ],
    areaTitle: 'Palvelualue',
    areaNote: 'Auto noudetaan aina näiltä alueilta. Pidemmän siirron muualle Suomeen hinnoittelemme erikseen.',
    // Who the customer is dealing with, and where: the same constants the
    // footer and the LocalBusiness schema read.
    companyTitle: 'Yritys ja toimisto',
  },
  en: {
    slug: 'en/contact',
    title: 'Contact: phone, email and office in Espoo | DriveMe',
    description: 'Contact DriveMe: phone, email and service area in the Helsinki capital region. Get a price to move your car.',
    h1: 'Contact',
    lead: 'One contact person runs the job from start to finish. When a job needs judgement, you reach a real person.',
    hoursTitle: 'Requests and contact',
    hours: [
      'You can send a price request with the form at any time.',
      'We email a fixed price within 24 hours. For anything urgent, call.',
      'The booking is confirmed when you accept the quote and we confirm the driver and the time.',
      'The night, Sunday and public-holiday charge is in the price list.',
    ],
    areaTitle: 'Service area',
    areaNote: 'The car is always collected in these cities. A longer move elsewhere in Finland is priced separately.',
    companyTitle: 'Company and office',
  },
};

/* -------------------------------------------------------------------------
 * About - who runs the service (brief, 28 October 2026)
 * ---------------------------------------------------------------------- */
export const about = {
  fi: {
    slug: 'meista',
    title: 'Meistä: DriveMe on Mansio Group Oy:n palvelu | DriveMe',
    description: 'DriveMe on Mansio Group Oy:n kuljettaja- ja autonsiirtopalvelu pääkaupunkiseudulla. Kuka palvelun tuottaa, mitä teemme ja mitä emme tee.',
    h1: 'DriveMe on *Mansio Group Oy:n* palvelu',
    lead: 'Olemme suomalainen kuljettajapalvelu pääkaupunkiseudulla. Ajamme asiakkaan omaa autoa ja siirrämme autoja sovittuun osoitteeseen. Tarjoamme myös yksityiskuljettajan ja premium-auton tilauksesta.',
    blocks: [
      {
        type: 'prose',
        title: 'Mitä teemme',
        body: [
          'DriveMe tekee kolme asiaa. Ajamme asiakkaan oman auton sovittuun osoitteeseen ilman matkustajia. Ajamme asiakasta hänen omassa autossaan, kun hän haluaa itse matkustaa mukana.',
          'Hoidamme autoalanyritysten siirrot: toimipisteiden väliset ajot, kotiintoimitukset, ostoautojen noudot ja huoltosiirrot. Jokainen työ hinnoitellaan etukäteen ja vahvistetaan kirjallisesti.',
        ],
      },
      {
        type: 'company',
        title: 'Palveluntarjoaja',
      },
      {
        type: 'list', title: 'Miten työskentelemme', variant: 'check',
        items: [
          'Kerromme hinnan ennen ajoa, emmekä veloita enempää ilman erikseen sovittua muutosta.',
          'Dokumentoimme noudon ja luovutuksen kuvin, mittarilukemin ja kuittauksin.',
          'Nimeämme kuljettajan jokaiseen työhön ja kerromme, kuka auton noutaa.',
          'Kerromme avoimesti, mitä emme vielä voi luvata - myös silloin kun se maksaa meille työn.',
        ],
      },
      {
        type: 'list', title: 'Mitä emme tee', variant: 'cross',
        items: [
          'Emme hinaa emmekä kuljeta autoa lavetilla.',
          'Emme ole korjaamo, katsastusasema, rengasliike emmekä autopesula.',
          'Emme ota kantaa korjauspäätöksiin emmekä hyväksy töitä asiakkaan puolesta.',
          'Emme aja autoa, joka ei ole ajokuntoinen tai on ajokiellossa.',
        ],
      },
    ],
  },
  en: {
    slug: 'en/about',
    title: 'About: DriveMe is a service of Mansio Group Oy | DriveMe',
    description: 'DriveMe is the driver and vehicle transfer service of Mansio Group Oy in the Helsinki capital region. Who provides it, what we do and what we do not do.',
    h1: 'DriveMe is a service of *Mansio Group Oy*',
    lead: 'We are a Finnish driver service in the Helsinki capital region. We drive the customer\u2019s own car and move cars to an agreed address. We also offer a private driver and a premium car to order.',
    blocks: [
      {
        type: 'prose',
        title: 'What we do',
        body: [
          'DriveMe does three things. We drive a customer\u2019s own car to an agreed address with nobody travelling in it. We drive the customer in their own car when they want to travel too.',
          'And we handle transfersfor the motor trade: branch moves, deliveries to customers, purchased-car collections and service transfers. Every job is priced in advance and confirmed in writing.',
        ],
      },
      {
        type: 'company',
        title: 'Service provider',
      },
      {
        type: 'list', title: 'How we work', variant: 'check',
        items: [
          'We state the price before the drive, and do not charge more without a separately agreed change.',
          'We document collection and handover with photographs, mileage and a signed record.',
          'We name a driver for every job and tell you who is collecting the car.',
          'We say plainly what we cannot promise yet - including when that costs us the work.',
        ],
      },
      {
        type: 'list', title: 'What we do not do', variant: 'cross',
        items: [
          'We do not tow, and we do not move cars on a trailer.',
          'We are not a workshop, inspection station, tyre shop or car wash.',
          'We do not make repair decisions or approve work on your behalf.',
          'We do not drive a car that is not roadworthy or is under a driving ban.',
        ],
      },
    ],
  },
};

/* -------------------------------------------------------------------------
 * Blog - the articles themselves are in content/blog/articles.json
 * ---------------------------------------------------------------------- */
export const blog = {
  fi: {
    slug: 'blogi',
    title: 'Blogi: autonsiirrot ja autoalan logistiikka | DriveMe',
    description: 'Artikkeleita autonsiirroista, huoltosiirroista ja autoalan logistiikasta pääkaupunkiseudulla. DriveMen blogi.',
    h1: 'DriveMen *blogi*',
    lead: 'Kirjoitamme autonsiirroista, huoltosiirroista ja autoalan arjesta pääkaupunkiseudulla - siitä, mitä siirron tilaaminen käytännössä vaatii ja mitä kannattaa tietää etukäteen.',
    listTitle: 'Kaikki artikkelit',
    readArticle: 'Lue artikkeli',
    published: 'Julkaistu',
    back: 'Kaikki artikkelit',
    ctaTitle: 'Tarvitsetko siirron *nyt*?',
    ctaBody: 'Kerro reitti, ajankohta ja auto, niin lähetämme kiinteän hinnan 24 tunnin kuluessa.',
  },
  en: {
    slug: 'en/blog',
    title: 'Blog: vehicle transfers and motor-trade logistics | DriveMe',
    description: 'Articles on vehicle transfers, service transfers and motor-trade logistics in the Helsinki capital region. The DriveMe blog.',
    h1: 'The DriveMe *blog*',
    lead: 'We write about vehicle transfers, service transfers and the day-to-day of the motor trade in the capital region - what ordering a transfer actually involves, and what is worth knowing in advance.',
    listTitle: 'All articles (in Finnish)',
    readArticle: 'Read the article',
    published: 'Published',
    back: 'All articles',
    note: 'Articles are published in Finnish.',
    ctaTitle: 'Need a transfer *now*?',
    ctaBody: 'Tell us the route, the timing and the car, and we send a fixed price within 24 hours.',
  },
};

/* -------------------------------------------------------------------------
 * Booking request flow (§7)
 * ---------------------------------------------------------------------- */
export const booking = {
  fi: {
    slug: 'pyyda-tarjous',
    title: 'Pyydä tarjous | DriveMe',
    description: 'Jätä tarjouspyyntö noin minuutissa. Lähetämme kiinteän hinnan 24 tunnin kuluessa.',
    h1: 'Pyydä tarjous',
    lead: 'Lähetämme kiinteän hinnan 24 tunnin kuluessa. Tarjouspyyntö ei vielä vahvista varausta.',
  },
  en: {
    slug: 'en/request-a-quote',
    title: 'Book Now | DriveMe',
    description: 'Send your request in about a minute. We send a fixed price within 24 hours.',
    h1: 'Book Now',
    lead: 'We send a fixed price within 24 hours. An enquiry does not confirm a booking yet.',
  },
};

/* Swedish, from content/sv/pages.mjs. */
import * as SV from './sv/pages.mjs';
Object.assign(servicesHub, { sv: SV.servicesHub });
Object.assign(pricing, { sv: SV.pricing });
Object.assign(howPage, { sv: SV.howPage });
Object.assign(safety, { sv: SV.safety });
Object.assign(faqPage, { sv: SV.faqPage });
Object.assign(terms, { sv: SV.terms });
Object.assign(contact, { sv: SV.contact });
Object.assign(booking, { sv: SV.booking });
Object.assign(blog, { sv: SV.blog });
Object.assign(about, { sv: SV.about });

export { CANCELLATION };
