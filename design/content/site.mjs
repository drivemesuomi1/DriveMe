/**
 * Site-wide content: brand, navigation, coverage, contact and the legal
 * boundary copy that has to read identically on every page.
 *
 * Source: "DriveMe - Service and Website Growth Strategy" (Mansio Group Oy,
 * 8 September 2026) - §6 responsibility boundaries, §8 information
 * architecture - as refocused by "DriveMe: A Driver for Your Car" (Driver
 * First Growth Plan, 13 September 2026): the site sells a driver for the
 * customer's own car, with nobody travelling in it.
 *
 * Finnish is the primary market language (§8). English mirrors it under /en/
 * and Swedish under /sv/ - Swedish is an official language of Finland, so the
 * site is published in it rather than translated on demand. The Swedish copy
 * lives in content/sv/ so a Swedish speaker can read and correct it as one
 * document; it is merged into these objects at the foot of this file.
 */

export const LOCALES = ['fi', 'en', 'sv'];
export const DEFAULT_LOCALE = 'fi';

export const ORIGIN = 'https://driveme.fi';

export const brand = {
  name: 'DriveMe',
  legalName: 'Mansio Group Oy',
  phone: '+358 50 357 2836',
  phoneHref: '+358503572836',
  email: 'info@driveme.fi',
  serviceEmail: 'asiakaspalvelu@driveme.fi',
  city: 'Helsinki',
  country: 'FI',
  // §12 audit, "Coverage differs": one launch area, used everywhere.
  coverage: ['Helsinki', 'Espoo', 'Vantaa', 'Kauniainen'],
  // Supplied by the owner, 11 October 2026. Read by the footer, the homepage
  // company card, the terms page and the LocalBusiness schema, so the number
  // is published in one form everywhere.
  businessId: '3631044-9',
  // The parent company, as the footer names it.
  group: 'Mansio Group',
  /* The office. One definition: the footer prints it, and the
     LocalBusiness schema publishes it as a real postal address. `maps` uses
     Google's documented universal URL, which opens the app on a phone and
     the website on a desktop. */
  office: {
    street: 'Kuunsäde 3 A, liiketila T1',
    postalCode: '02210',
    city: 'Espoo',
    maps: 'https://www.google.com/maps/search/?api=1&query=Kuuns%C3%A4de%203%20A%2C%2002210%20Espoo',
  },
  /* The Soro blog widget: one feed, embedded on the blog page in every
     language. Changing the id here changes every page at once. */
  blogEmbed: {
    id: '6b051979-2cf5-4d49-972c-2efc869762e0',
    origin: 'https://app.trysoro.com',
  },
  /* The profiles DriveMe actually posts on. One list: the footer renders it
     and the LocalBusiness schema declares it as sameAs, so a new channel is
     added in one place. */
  social: [
    { key: 'facebook', label: 'Facebook', href: 'https://www.facebook.com/profile.php?id=61595698043597' },
    { key: 'instagram', label: 'Instagram', href: 'https://www.instagram.com/drivemefinland/' },
    { key: 'linkedin', label: 'LinkedIn', href: 'https://www.linkedin.com/company/driveme-suomi/' },
  ],
};

/**
 * Which nav keys appear in the header bar. Safety and FAQ are deliberately
 * absent: §8 lists them in the navigation, but seven items leave the Finnish
 * labels — which run about 30% longer than the English — with no room to
 * breathe. Both stay one hover away in the services menu, sit in the footer,
 * and are linked from the homepage sections that describe them.
 */
// Five items, two of them menus. "How it works" sits inside both menus
// rather than taking a sixth slot in the bar.
export const headerNav = ['services', 'business', 'pricing', 'about', 'contact'];

/** §8 recommended navigation — the full set of top-level pages. */
export const nav = {
  fi: [
    { key: 'services', label: 'Palvelut', href: '/palvelut/', menu: 'move' },
    { key: 'serviceTransfers', label: 'Huoltosiirrot', href: '/huoltosiirto/' },
    { key: 'about', label: 'Meistä', href: '/meista/' },
    { key: 'how', label: 'Näin se toimii', href: '/nain-se-toimii/' },
    { key: 'pricing', label: 'Hinnasto', href: '/hinnasto/' },
    { key: 'business', label: 'Yrityksille', href: '/yrityksille/' },
    { key: 'safety', label: 'Turvallisuus', href: '/turvallisuus/' },
    { key: 'faq', label: 'Usein kysyttyä', href: '/usein-kysyttya/' },
    { key: 'contact', label: 'Yhteystiedot', href: '/yhteystiedot/' },
  ],
  en: [
    { key: 'services', label: 'Services', href: '/en/services/', menu: 'move' },
    { key: 'serviceTransfers', label: 'Service transfers', href: '/en/service-transfer/' },
    { key: 'about', label: 'About', href: '/en/about/' },
    { key: 'how', label: 'How it works', href: '/en/how-it-works/' },
    { key: 'pricing', label: 'Pricing', href: '/en/pricing/' },
    { key: 'business', label: 'For companies', href: '/en/for-companies/' },
    { key: 'safety', label: 'Safety', href: '/en/safety/' },
    { key: 'faq', label: 'FAQ', href: '/en/faq/' },
    { key: 'contact', label: 'Contact', href: '/en/contact/' },
  ],
};

/** Headings inside the services drop-down: the two things sold now. */
export const menuGroups = {
  fi: {
    appointment: 'Huoltosiirrot',
    appointmentIntro: 'Yksi siirto, minkä tahansa varatun autopalvelun luo ja takaisin.',
    destinations: 'Mihin siirto sopii',
    move: 'Autonsiirrot',
    moveIntro: 'Ajokuntoinen auto paikasta toiseen, dokumentoidulla luovutuksella.',
    passenger: 'Kuljettajapalvelu',
    business: 'Yrityksille',
    all: 'Kaikki palvelut',
    how: 'Näin se toimii',
    pricing: 'Hinnasto',
    safety: 'Turvallisuus',
    faq: 'Usein kysyttyä',
  },
  en: {
    appointment: 'Service transfers',
    appointmentIntro: 'One transfer, to any booked car service and back again.',
    destinations: 'What it covers',
    move: 'Vehicle transfers',
    moveIntro: 'A roadworthy car from one place to another, handover documented.',
    passenger: 'Driver service',
    business: 'For companies',
    all: 'All services',
    how: 'How it works',
    pricing: 'Pricing',
    safety: 'Safety',
    faq: 'FAQ',
  },
};

export const ui = {
  fi: {
    lang: 'fi-FI',
    skip: 'Siirry sisältöön',
    bookCta: 'Pyydä tarjous',
    bookHref: '/pyyda-tarjous/',
    callUs: 'Soita',
    menu: 'Valikko',
    close: 'Sulje',
    language: 'Kieli',
    breadcrumbHome: 'Etusivu',
    included: 'DriveMe-palveluun sisältyy',
    customer: 'Asiakkaan vastuulla',
    excluded: 'Ei sisälly',
    eligibility: 'Ajoneuvon kelpoisuus ja epäämisoikeus',
    steps: 'Näin se etenee',
    price: 'Hinta',
    faq: 'Usein kysyttyä',
    coverage: 'Palvelualue',
    related: 'Liittyvät palvelut',
    boundary: 'Vastuunjako',
    requestPrice: 'Pyydä tarjous',
    finalCta: 'Kuljettaja autollesi, *kun et ehdi itse*',
    priceFrom: 'alkaen',
    vatNote: 'Hinnat sisältävät arvonlisäveron.',
    // The brief asks for the scope of the starting price to be stated wherever
    // the figure appears, so it cannot read as the price of any journey.
    fromScope: 'Alkaen-hinta koskee yhtä siirtoa pääkaupunkiseudun sisällä arkipäivisin. Pidemmät reitit, ilta- ja viikonloppuajot sekä odotus hinnoitellaan tarjouksessa.',
    thirdParty: 'Kolmannen osapuolen maksut eivät sisälly hintaan, vaan ne maksetaan suoraan palveluntarjoajalle.',
    onThisPage: 'Tällä sivulla',
    allServices: 'Kaikki palvelut',
    readMore: 'Lue lisää',
    requestMove: 'Pyydä tarjous auton siirrosta',
    officeLabel: 'Toimisto',
    phoneLabel: 'Puhelin',
    serviceEmailLabel: 'Asiakaspalvelu',
    generalEmailLabel: 'Yleiset asiat',
    noPassenger: 'Sinun ei tarvitse lähteä mukaan. Kuljettaja ajaa autosi perille, eikä autossa kuljeteta matkustajia.',
    passengers: 'Matkustajat',
    noPassengerShort: 'Ei matkustajia, et lähde mukaan',
    withPassengers: 'Sinä ja matkaseurueesi',
  },
  en: {
    lang: 'en-FI',
    skip: 'Skip to content',
    bookCta: 'Request a quote',
    bookHref: '/en/request-a-quote/',
    callUs: 'Call',
    menu: 'Menu',
    close: 'Close',
    language: 'Language',
    breadcrumbHome: 'Home',
    included: 'Included in the DriveMe service',
    customer: 'Customer responsibilities',
    excluded: 'Not included',
    eligibility: 'Vehicle eligibility and refusal rules',
    steps: 'How it runs',
    price: 'Price',
    faq: 'Frequently asked',
    coverage: 'Service area',
    related: 'Related services',
    boundary: 'Responsibility boundary',
    requestPrice: 'Request a quote',
    finalCta: 'A driver for your car, *when you cannot make the trip*',
    priceFrom: 'from',
    vatNote: 'Prices include Finnish VAT.',
    fromScope: 'The starting price covers one transfer inside the capital region on a weekday. Longer routes, evening and weekend work and waiting are priced in the quote.',
    thirdParty: 'Third-party charges are not included and are paid directly to the provider.',
    onThisPage: 'On this page',
    allServices: 'All services',
    readMore: 'Read more',
    requestMove: 'Request a quote for a transfer',
    officeLabel: 'Office',
    phoneLabel: 'Phone',
    serviceEmailLabel: 'Customer service',
    generalEmailLabel: 'General enquiries',
    noPassenger: 'You do not need to travel with the car. The driver takes it to the destination and carries no passengers.',
    passengers: 'Passengers',
    noPassengerShort: 'None, you do not travel with it',
    withPassengers: 'You and your passengers',
  },
};

/**
 * §6 recommended short disclaimer, in the document's own wording. Both
 * versions end with the sentence that keeps the terms fair under Finnish
 * consumer law - do not drop it (§6, "Why the final sentence is necessary").
 */
export const disclaimer = {
  fi: 'DriveMe tarjoaa ajoneuvon nouto-, ajo-, toimitus- ja sovitut luovutuspalvelut. Katsastus-, huolto-, korjaus-, rengas-, pesu-, detailing-, pysäköinti- ja muut kolmannen osapuolen palvelut perustuvat asiakkaan ja asiakkaan valitseman palveluntarjoajan väliseen erilliseen sopimukseen. Asiakas vastaa ajanvarauksesta, työn hyväksymisestä ja palveluntarjoajan maksamisesta. DriveMe ei takaa kolmannen osapuolen saatavuutta, aikataulua, hintaa, työn laatua tai lopputulosta. DriveMe vastaa omasta palvelustaan sovellettavan lain mukaisesti.',
  en: 'DriveMe provides vehicle collection, driving, delivery and agreed handover services. Any inspection, maintenance, repair, tyre, washing, detailing, parking or other third-party service is supplied under a separate agreement between the customer and the selected provider. The customer is responsible for booking the appointment, approving the work and paying the provider directly. DriveMe does not guarantee the availability, schedule, price, workmanship or outcome of a third-party service. DriveMe remains responsible for its own service to the extent required by applicable law.',
};

/** §6 mandatory booking acknowledgements - rendered on /varaus/ and /ehdot/. */
export const acknowledgements = {
  fi: [
    'Olen ajoneuvon omistaja, haltija tai valtuutettu käyttäjä ja valtuutan DriveMen ajamaan sitä tässä varauksessa.',
    'Ajoneuvo on rekisteröity liikennekäyttöön, vakuutettu ja ajokuntoinen, eikä sillä ole ajokieltoa.',
    'Olen ilmoittanut tiedossani olevat viat, varoitusvalot, muutokset ja erityiset käyttöohjeet.',
    'Olen varannut tai vahvistanut kolmannen osapuolen ajanvarauksen silloin, kun palvelu sitä edellyttää.',
    'Hyväksyn ja maksan kolmannen osapuolen palvelut suoraan; DriveMellä ei ole valtuutta hyväksyä lisätöitä.',
    'Olen poistanut autosta käteisen, arvoesineet, kielletyt tavarat ja tarpeettomat henkilötiedot.',
    'Valtuutan kunto-, mittarilukema-, polttoaine- tai lataustaso- ja luovutusvalokuvat palvelun todentamiseksi.',
    'Hyväksyn vahvistetun DriveMe-hinnan, odotussäännöt ja peruutusehdot.',
  ],
  en: [
    'I am the owner, keeper or authorised user of the vehicle and authorise DriveMe to drive it for this booking.',
    'The vehicle is registered for traffic use, insured, roadworthy and not subject to a driving ban.',
    'I have disclosed known faults, warning lights, modifications and special operating instructions.',
    'I have booked or confirmed the third-party appointment where required.',
    'I will approve and pay third-party services directly; DriveMe is not authorised to approve extra work.',
    'I have removed cash, valuables, prohibited items and unnecessary personal data from the vehicle.',
    'I authorise condition, mileage, fuel/charge and handover photographs for service evidence.',
    'I accept the confirmed DriveMe fee, waiting rules and cancellation conditions.',
  ],
};

/** §6 customer vehicle eligibility - the default block on every service page. */
export const eligibility = {
  fi: [
    'Voimassa oleva rekisteröinti, vakuutus ja lain edellyttämä katsastus.',
    'Oikeat kausirenkaat ja turvallinen rengaskunto.',
    'Riittävä polttoaine tai lataus suunniteltuun reittiin sekä kohtuullinen varmuusvara.',
    'Ei voimassa olevaa ajokieltoa, turvallisuutta vaarantavaa vauriota, vakavaa nestevuotoa tai kriittistä varoitusta.',
    'Tavanomaiset hallintalaitteet, jotka vastaavat kuljettajan ajo-oikeutta ja ilmoitettua osaamista.',
    'Avaimet ja mahdollinen lukkopulttiavain käytettävissä.',
  ],
  en: [
    'Valid registration, insurance and legally required inspection.',
    'Correct seasonal tyres and safe tyre condition.',
    'Sufficient fuel or battery to complete the planned route plus reasonable reserve.',
    'No active driving ban, unsafe damage, serious fluid leak or critical warning.',
    'Normal controls compatible with the assigned driver’s licence and disclosed competence.',
    'Keys and any wheel-lock key provided as needed.',
  ],
};

/** What the driver does when a vehicle cannot be accepted (§7.1). */
export const refusal = {
  fi: 'Kuljettaja ei aja autoa, joka vaikuttaa turvattomalta, laittomalta tai olennaisesti varaustiedoista poikkeavalta. Tällöin dokumentoimme tilanteen, keskeytämme työn ja asiakas järjestää hinauksen tai muun lainmukaisen kuljetuksen. Veloitamme vain ehdoissa kerrotun perusmaksun ja toteutuneen ajan.',
  en: 'A driver will not drive a vehicle that appears unsafe, illegal or materially different from the booking information. We document the situation, pause the job, and the customer arranges towing or another legal transport method. Only the base fee and incurred time stated in the terms are charged.',
};

/** §12.1 trust strip - verified claims only. */
export const trustStrip = {
  fi: [
    { icon: 'price', label: 'Hinta vahvistetaan ennen ajoa' },
    { icon: 'driver', label: 'Ammattimainen kuljettaja' },
    { icon: 'doc', label: 'Dokumentoitu nouto ja palautus' },
    { icon: 'key', label: 'Sinun ei tarvitse lähteä mukaan' },
    { icon: 'pin', label: 'Helsinki, Espoo, Vantaa, Kauniainen' },
  ],
  en: [
    { icon: 'price', label: 'Price confirmed in advance' },
    { icon: 'driver', label: 'Professional driver' },
    { icon: 'doc', label: 'Documented pickup and return' },
    { icon: 'key', label: 'You do not travel with the car' },
    { icon: 'pin', label: 'Helsinki, Espoo, Vantaa, Kauniainen' },
  ],
};

/** The customer journey, condensed to the four steps on the homepage. */
export const howItWorks = {
  fi: [
    { t: 'Pyydä tarjous', d: 'Kerro reitti, toivottu ajankohta ja auto. Lomakkeen täyttäminen vie noin minuutin.' },
    { t: 'Saat kiinteän hinnan 24 tunnin kuluessa', d: 'Luemme pyyntösi ja lähetämme hinnan sähköpostiisi. Tarjouspyyntö ei vielä vahvista varausta.' },
    { t: 'Kuljettaja noutaa autosi', d: 'Kuvaamme kunnon, mittarilukeman sekä polttoaine- tai lataustason. Sinun ei tarvitse lähteä mukaan.' },
    { t: 'Auto perille tai takaisin', d: 'Jokainen luovutus kirjataan, ja saat tiedon toimituksesta tai palautuksesta.' },
  ],
  en: [
    { t: 'Ask for a quote', d: 'Tell us the route, the timing you want and the car. The form takes about a minute.' },
    { t: 'You get a fixed price within 24 hours', d: 'We read your enquiry and send the price by email. An enquiry does not confirm a booking yet.' },
    { t: 'The driver collects your car', d: 'We photograph condition, mileage and fuel or charge level. You do not need to travel with it.' },
    { t: 'Delivered, or back home', d: 'Every handover is recorded, and you hear when the car is delivered or returned.' },
  ],
};

/** §7 status model, shown to customers on /nain-se-toimii/. */
export const statusModel = {
  fi: ['Pyyntö vastaanotettu', 'Odottaa tietoja', 'Vahvistettu', 'Kuljettaja nimetty', 'Kuljettaja matkalla', 'Auto noudettu', 'Palveluntarjoajalla tai siirrossa', 'Valmis palautettavaksi', 'Palautetaan', 'Toimitettu', 'Valmis'],
  en: ['Requested', 'Awaiting information', 'Confirmed', 'Driver assigned', 'Driver en route', 'Vehicle collected', 'At provider / in transit', 'Ready for return', 'Returning', 'Delivered', 'Completed'],
};

/** §5 cancellation recommendation. */
export const cancellation = {
  fi: [
    'Maksuton peruutus vähintään 24 tuntia ennen vahvistettua noutoa.',
    'Alle 24 tuntia ennen noutoa: 50 % DriveMe-palkkiosta.',
    'Kuljettajan lähdön jälkeen tai jos asiakas tai palveluntarjoaja ei ole paikalla: perusmaksu sekä toteutunut aika, pysäköinti ja matka ehdoissa kerrottuun enimmäismäärään asti.',
    'Kolmannen osapuolen peruutusmaksuihin sovelletaan aina asiakkaan ja kyseisen palveluntarjoajan välistä erillistä sopimusta.',
  ],
  en: [
    'Free cancellation at least 24 hours before the confirmed pickup.',
    'Less than 24 hours before pickup: 50% of the DriveMe fee.',
    'After driver dispatch or a customer or provider no-show: the base fee plus incurred time, parking and travel, capped as stated in the terms.',
    'Third-party cancellation fees are always governed by the customer’s separate agreement with that provider.',
  ],
};

/**
 * §6.1 launch gates live in api/_lib/gates.js, because the API has to refuse
 * a gated service just as firmly as the page has to stop advertising it.
 * Re-exported here so the content layer reads from one source.
 */
export { launchGates, SERVICE_GATES, isServiceGated } from '../api/_lib/gates.js';

export const gateNotice = {
  fi: 'Tämä palvelu odottaa viranomais- ja vakuutusvahvistusta. Otamme vastaan yhteydenottoja, mutta emme vahvista ajoja ennen kuin lupa- ja vakuutusasiat on varmistettu kirjallisesti.',
  en: 'This service is awaiting regulatory and insurance confirmation. We take expressions of interest, but we do not confirm jobs before the licensing and insurance position is confirmed in writing.',
};

/* A service whose gate is about supply rather than law: the vehicle, the
   capacity, the drivers and the terms have to be confirmed before anything is
   promised (developer brief, 28 October 2026, page 4). */
export const supplyNotice = {
  fi: 'Tämä palvelu odottaa kaluston ja lupien vahvistusta. Otamme vastaan yhteydenottoja, mutta emme vahvista ajoja ennen kuin auto, kuljettajat, luvat ja vakuutus on varmistettu.',
  en: 'This service is awaiting confirmation of the vehicle and the permissions. We take expressions of interest, but we do not confirm jobs before the vehicle, the drivers, the permissions and the insurance are in place.',
};

/** Screening wording while Gate C is open (§6.1 Gate C, §12 audit). */
export const screening = {
  fi: {
    open: 'Jokaisella kuljettajalla on voimassa oleva ajo-oikeus, jonka tarkistamme ja kirjaamme, sekä henkilökohtainen perehdytys DriveMen nouto-, luovutus- ja dokumentointiohjeisiin. Emme julkaise laajempia taustatarkastusväitteitä ennen kuin tarkistusten sisältö on lakimiehen ja tietosuojaohjeistuksen hyväksymä.',
    closed: 'Jokaiselle kuljettajalle tehdään julkaistu, dokumentoitu tarkistuslista ennen ensimmäistä ajoa.',
  },
  en: {
    open: 'Every driver has a valid driving licence that we verify and record, plus personal training on DriveMe collection, handover and documentation rules. We do not publish broader background-check claims until the exact checks are approved by counsel and data-protection guidance.',
    closed: 'Every driver completes the published, documented check list before their first job.',
  },
};

export const footer = {
  fi: {
    tagline: 'Kuljettaja autollesi pääkaupunkiseudulla. Sinun ei tarvitse lähteä mukaan.',
    groupLine: 'Osa Mansio Groupia',
    columns: [
      { title: 'Kuljettajapalvelut', keys: ['chauffeur', 'personalDriver'] },
      { title: 'Siirrot ja huoltoajot', keys: ['workshopTransfer', 'relocation'] },
      { title: 'Autonsiirrot yrityksille', keys: ['business', 'branchTransfer', 'homeDelivery', 'purchasedCarPickup'] },
    ],
    legalLinks: [
      { label: 'Blogi', href: '/blogi/' },
      { label: 'Palveluehdot', href: '/ehdot/' },
      { label: 'Peruutusehdot', href: '/ehdot/#peruutus' },
      { label: 'Tietosuoja', href: '/ehdot/#tietosuoja' },
      { label: 'Turvallisuus', href: '/turvallisuus/' },
    ],
    company: 'Mansio Group Oy · Helsinki, Suomi',
    note: 'DriveMe on Mansio Group Oy:n palvelu. DriveMe ei ole korjaamo, katsastusasema, rengasliike, autopesula, vakuutusyhtiö eikä maksunvälittäjä.',
  },
  en: {
    tagline: 'A driver for your car in the Helsinki capital region. You do not need to travel with it.',
    groupLine: 'Part of Mansio Group',
    columns: [
      { title: 'Driver services', keys: ['chauffeur', 'personalDriver'] },
      { title: 'Transfers and service runs', keys: ['workshopTransfer', 'relocation'] },
      { title: 'Transfers for businesses', keys: ['business', 'branchTransfer', 'homeDelivery', 'purchasedCarPickup'] },
    ],
    legalLinks: [
      { label: 'Blog', href: '/en/blog/' },
      { label: 'Terms of service', href: '/en/terms/' },
      { label: 'Cancellation', href: '/en/terms/#cancellation' },
      { label: 'Privacy', href: '/en/terms/#privacy' },
      { label: 'Safety', href: '/en/safety/' },
    ],
    company: 'Mansio Group Oy · Helsinki, Finland',
    note: 'DriveMe is a service of Mansio Group Oy. DriveMe is not a workshop, inspection station, tyre shop, car wash, insurer or payment intermediary.',
  },
};

/* ==========================================================================
   Swedish
   ==========================================================================
   Merged rather than interleaved: content/sv/ holds the Swedish wording as
   one readable document, and these assignments give every object its `sv`
   alongside `fi` and `en`. */
import * as SV from './sv/site.mjs';

Object.assign(nav, { sv: SV.nav });
Object.assign(menuGroups, { sv: SV.menuGroups });
Object.assign(ui, { sv: SV.ui });
Object.assign(disclaimer, { sv: SV.disclaimer });
Object.assign(acknowledgements, { sv: SV.acknowledgements });
Object.assign(eligibility, { sv: SV.eligibility });
Object.assign(refusal, { sv: SV.refusal });
Object.assign(trustStrip, { sv: SV.trustStrip });
Object.assign(howItWorks, { sv: SV.howItWorks });
Object.assign(statusModel, { sv: SV.statusModel });
Object.assign(cancellation, { sv: SV.cancellation });
Object.assign(gateNotice, { sv: SV.gateNotice });
Object.assign(supplyNotice, { sv: SV.supplyNotice });
Object.assign(screening, { sv: SV.screening });
Object.assign(footer, { sv: SV.footer });

/**
 * Micro-copy the page templates need: the words that used to sit inline in
 * build/ as `locale === 'fi' ? ... : ...`, which cannot express a third
 * language.
 */
export const words = {
  fi: {
    // The service area in this language: the Swedish page says Helsingfors.
    cities: brand.coverage,
    notBookable: 'Ei vielä varattavissa',
    fixedQuote: 'Kiinteä tarjous',
    ackNote: 'Käymme nämä läpi kanssasi ennen kuin varaus vahvistetaan.',
    gateCleared: 'Vahvistettu',
    gateWaiting: 'Odottaa vahvistusta',
    gateNoticeTitle: 'Palvelu ei ole vielä varattavissa',
    companyProvider: 'Palveluntarjoaja: ',
    companyBusinessId: 'Y-tunnus: ',
    companyDomicile: 'Kotipaikka: Helsinki, Suomi',
    companyPhone: 'Puhelin: ',
    companyEmail: 'Sähköposti: ',
    companyArea: 'Palvelualue: ',
    coverageBody: (areas) => `Palvelemme alueilla ${areas}, ja auto noudetaan aina näiltä alueilta. Pidemmän siirron muualle Suomeen hinnoittelemme erikseen.`,
    ctaBody: 'Kerro, mistä auto noudetaan ja minne se menee. Vahvistamme kiinteän hinnan ennen ajoa.',
    ctaBodyPassenger: 'Kerro aikataulu, reitti ja matkustajien määrä. Saat kiinteän hinnan ennen varausta.',
    registerInterest: 'Ilmoita kiinnostuksesi',
    interestTitle: 'Kerro kiinnostuksestasi',
    interestBody: 'Ilmoitamme heti, kun lupa- ja vakuutusasiat on vahvistettu ja palvelu on varattavissa.',
    sendEmail: 'Lähetä sähköposti',
    appointment: 'Ajanvaraus',
    fullPriceList: 'Koko hinnasto',
    allQuestions: 'Kaikki kysymykset',
    safetyAndInsurance: 'Turvallisuus ja vakuutukset',
    reviewPending: 'Tarkastus kesken',
    getInTouch: 'Yhteys',
    information: 'Tietoa',
    params: { source: 'lahde', service: 'palvelu', pickup: 'nouto', date: 'pvm', type: 'tyyppi', offer: 'etu' },
    typeValues: { move: 'siirto', service: 'palvelu', journey: 'matka' },
    typicalShort: (a, b) => `Tyypillisesti ${a}–${b} €`,
    safetyPoints: [
      'Aikaleimatut kuvat noudossa ja palautuksessa',
      'Mittarilukema sekä polttoaine- tai lataustaso kirjataan',
      'Luovutuksen aika, paikka ja vastaanottaja tallennetaan',
      'Kerromme avoimesti, mitkä lupa- ja vakuutusasiat ovat vielä kesken',
    ],
    price: {
      gated: (name) => `${name} ei ole vielä varattavissa, joten emme julkaise sille hintaa.`,
      journey: (name) => `${name}: kiinteä tarjous. Hinta muodostuu reitistä, matkan kestosta, matkustajien määrästä ja kuljettajan paluusta, ja vahvistamme sen ennen matkaa. Polttoaine, lataus, tiemaksut ja pysäköinti kerrotaan tarjouksessa erikseen.`,
      intro: (name, from) => `${name}: ${from}. Hinta sisältää arvonlisäveron.`,
      typical: (a, b) => `Tyypillinen hinta pääkaupunkiseudulla on ${a}–${b} € reitin, ajankohdan ja odotuksen mukaan.`,
      indicative: 'Lopullinen hinta riippuu reitistä, ajankohdasta ja odotuksesta, joten vahvistamme kiinteän DriveMe-hinnan tarjouksessa ennen ajoa.',
      toProvider: 'Palveluntarjoajan maksun, esimerkiksi katsastuksen tai huollon, maksat suoraan palveluntarjoajalle.',
      ownCosts: 'Mahdolliset polttoaine-, pysäköinti- ja tiemaksut kerrotaan tarjouksessa erikseen.',
    },
    appointmentLabels: {
      required: 'Vaaditaan', recommended: 'Suositeltu',
      // "Ei tarvita" alone read as "turn up whenever". It answers whether a
      // third-party appointment is needed; DriveMe always confirms in advance.
      none: 'Ei palveluntarjoajan aikaa',
      advance: 'Vaatii ennakkovahvistuksen',
      flight: 'Lennon tiedot', depends: 'Riippuu työstä',
    },
    alt: {
      handover: 'Kuljettaja ajaa asiakkaan autoa yksin',
      corporate: 'DriveMen kuljettaja ja yritysasiakas luovuttamassa autoa',
      interior: 'Auton keskikonsoli ja vaihteenvalitsin',
    },
  },
  en: {
    cities: brand.coverage,
    notBookable: 'Not yet bookable',
    fixedQuote: 'Fixed quote',
    ackNote: 'We go through these with you before the booking is confirmed.',
    gateCleared: 'Cleared',
    gateWaiting: 'Awaiting confirmation',
    gateNoticeTitle: 'Not yet bookable',
    companyProvider: 'Service provider: ',
    companyBusinessId: 'Business ID: ',
    companyDomicile: 'Domicile: Helsinki, Finland',
    companyPhone: 'Phone: ',
    companyEmail: 'Email: ',
    companyArea: 'Service area: ',
    coverageBody: (areas) => `We serve ${areas}, and the car is always collected there. A longer move elsewhere in Finland is priced separately.`,
    ctaBody: 'Tell us where the car is and where it needs to go. We confirm a fixed price before the drive.',
    ctaBodyPassenger: 'Tell us the schedule, the route and how many are travelling. You get a fixed price before booking.',
    registerInterest: 'Register interest',
    interestTitle: 'Register your interest',
    interestBody: 'We will tell you as soon as the licensing and insurance position is confirmed and the service is bookable.',
    sendEmail: 'Send an email',
    appointment: 'Appointment',
    fullPriceList: 'Full price list',
    allQuestions: 'All questions',
    safetyAndInsurance: 'Safety and insurance',
    reviewPending: 'Review pending',
    getInTouch: 'Get in touch',
    information: 'Information',
    params: { source: 'source', service: 'service', pickup: 'pickup', date: 'date', type: 'type', offer: 'offer' },
    typeValues: { move: 'move', service: 'service', journey: 'journey' },
    typicalShort: (a, b) => `Typically ${a}–${b} €`,
    safetyPoints: [
      'Timestamped photos at collection and at return',
      'Mileage and fuel or charge level recorded',
      'Handover time, place and receiver logged',
      'We state plainly which licensing and insurance items are still open',
    ],
    price: {
      gated: (name) => `${name} cannot be booked yet, so we do not publish a price for it.`,
      journey: (name) => `${name}: a fixed quote. The price comes from the route, the duration, the number of passengers and the driver's return leg, and we confirm it before the trip. Fuel, charging, tolls and parking are stated separately in the quote.`,
      intro: (name, from) => `${name}: ${from}, VAT included.`,
      typical: (a, b) => `A typical job in the capital region is ${a}–${b} €, depending on route, timing and waiting.`,
      indicative: 'The final price depends on the route, the timing and any waiting, so we confirm a fixed DriveMe fee in the quote before the drive.',
      toProvider: 'The provider\u2019s own charge, such as the inspection or the service, is paid directly to the provider.',
      ownCosts: 'Any fuel, parking or toll costs are stated separately in the quote.',
    },
    appointmentLabels: {
      required: 'Required', recommended: 'Recommended',
      none: 'No provider appointment',
      advance: 'Advance confirmation required',
      flight: 'Flight details', depends: 'Depends on the job',
    },
    alt: {
      handover: 'A driver alone at the wheel of a customer\u2019s car',
      corporate: 'A DriveMe driver and business customer handing over a vehicle',
      interior: 'The centre console and gear selector of a car',
    },
  },
  sv: SV.words,
};
