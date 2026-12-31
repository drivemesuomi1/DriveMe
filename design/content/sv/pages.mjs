/**
 * The standalone pages in Swedish: services hub, prices, how it
 * works, safety, FAQ, terms, contact and the request page.
 *
 * Keyed exactly like content/pages.mjs and merged into it there. Prices come
 * from api/_lib/pricing.js like every other language, so a Swedish page can
 * never quote a figure the API does not charge.
 *
 * REVIEW PENDING: /sv/villkor/ is the Swedish face of the terms and carries the
 * same consumer-law weight as the Finnish page. It should go to the same
 * counsel before the company relies on it.
 */

import { PRODUCTS, CHAUFFEUR, OWN_DRIVER } from '../../api/_lib/pricing.js';
import { priceList } from '../price-list.mjs';

export const servicesHub = {
  slug: 'sv/tjanster',
  title: 'Bilflyttar och serviceflyttar i Helsingfors | DriveMe',
  description: 'Alla DriveMes tjänster: bilen till besiktning, verkstad, däckbyte och tvätt, bilflytt mellan adresser, förare för din resa och flyttar av företagsbilar.',
  h1: 'Bilflyttar och *servicekörningar*',
  lead: 'En förare kör din bil dit den ska. Du behöver inte åka med, och leverantören väljer du alltid själv.',
  groups: [
    { title: 'Förartjänster', body: 'Privatchaufför med bil på beställning, eller en förare till kundens egen bil.', keys: ['chauffeur', 'personalDriver'] },
    { title: 'Bilflyttar för bilbranschen', body: 'Flyttar mellan verksamhetsställen, hemleveranser av sålda bilar och hämtning av inköpta bilar. Varje flytt lämnar en dokumenterad överlämning.', keys: ['branchTransfer', 'homeDelivery', 'purchasedCarPickup'] },
    { title: 'Serviceflyttar och enskilda flyttar', body: 'Bilen till bokad service, besiktning, däckbyte eller tvätt och tillbaka - eller en flytt från en adress till en annan.', keys: ['workshopTransfer', 'relocation'] },
    { title: 'Andra tjänster', body: 'Återkommande flyttar med avtalad fakturering.', keys: ['business'] },
  ],
};

export const pricing = {
  slug: 'sv/priser',
  title: 'DriveMe priser | Privatchaufför och förartjänster i Helsingfors',
  description: `Privatchaufför med bil till flygplatsen ${CHAUFFEUR.toAirport} €, bilflytt från ${PRODUCTS.oneWay.from} €, besiktningskörning ${PRODUCTS.inspection.from} €. Alla priser inkluderar moms.`,
  h1: 'Priser',
  lead: priceList.sv.lead,
  actions: true,
  blocks: [
    { type: 'priceList', id: 'privatchauffor', ...priceList.sv.chauffeur, head: priceList.sv.head },
    { type: 'priceList', id: 'egen-bil', ...priceList.sv.ownCar, head: priceList.sv.head },
    { type: 'prose', title: priceList.sv.extra.title, body: [priceList.sv.extra.body] },
    { type: 'prose', title: priceList.sv.companies.title, body: [priceList.sv.companies.body], cta: { href: '/sv/begar-offert/?tjanst=business', label: priceList.sv.companies.cta } },
    { type: 'prose', title: priceList.sv.cancellation.title, id: 'avbokning', body: [priceList.sv.cancellation.sentences.join(' ')] },
  ],
};

export const howPage = {
  slug: 'sv/sa-fungerar-det',
  title: 'Så fungerar DriveMe | Från offert till slutfört uppdrag',
  description: 'Från prisförfrågan till bekräftelse, från upphämtning till dokumenterad överlämning. Så flyttar DriveMe din bil utan att du behöver åka med.',
  h1: 'Så *fungerar DriveMe*',
  lead: 'En offertförfrågan tar under en minut, och varje offert skrivs av en människa. Därför har varje bekräftat uppdrag en riktig förare, en riktig tid och ett riktigt pris.',
  blocks: [
    {
      type: 'steps', title: 'Kundens väg', rows: true, two: true,
      items: [
        { t: 'Välj den tjänst du behöver', d: 'Flytt mellan verksamhetsställen, hemleverans, hämtning av inköpt bil, serviceflytt, en enskild flytt, personlig förare - eller en annan tjänst.' },
        { t: 'Ange rutt, tidpunkt och bil', d: 'Upphämtnings- och destinationsadress, önskad dag och bilens uppgifter i ett fält.' },
        { t: 'Lämna namn, telefon och e-post', d: 'Du får en bekräftelse per e-post. Förfrågan bekräftar ännu ingen bokning.' },
        { t: 'Du får ett fast pris inom 24 timmar', d: 'Om någon uppgift saknas frågar vi efter den före offerten.' },
        { t: 'DriveMe bekräftar förare, tid och pris', d: 'Först bekräftelsen gör bokningen bindande.' },
        { t: 'Upphämtningen dokumenteras', d: 'Nycklar, skick, mätarställning och bränsle- eller laddningsnivå i tidsstämplade bilder. Du behöver inte åka med.' },
        { t: 'Du får statusuppdateringar', d: 'Varje överlämning meddelas.' },
        { t: 'Retur eller leverans kvitteras', d: 'Du eller din behöriga mottagare bekräftar mottagandet.' },
        { t: 'Du får kvitto eller faktura', d: 'Samt en kort begäran om omdöme.' },
      ],
    },
    { type: 'statusRail', title: 'Uppdragets status' },
    {
      type: 'list', title: 'Det här frågar offertförfrågan', variant: 'check', two: true,
      items: [
        'Vilken tjänst du behöver.',
        'Upphämtnings- och destinationsadress samt önskad dag.',
        'Bilens uppgifter: märke, modell, årsmodell och växellåda i samma fält.',
        'Beroende på tjänsten: antal passagerare, registernummer och kördugligheten, eller bokad servicetid och returtransport.',
        'Namn, telefonnummer och e-post.',
        'Företagets namn, FO-nummer och antal flyttar om du begär offert för ett företag. Frivilliga.',
      ],
    },
    {
      type: 'list', title: 'Det här kommer vi överens om före bekräftelsen', variant: 'plain', two: true,
      items: [
        'Fordonet: registernummer, märke, modell, växellåda och drivkraft.',
        'Skicket: körduglighet, försäkring, registrering, besiktning och kända fel.',
        'Överlämningen: ägarens eller innehavarens fullmakt, nyckelrutin och kontaktpersoner.',
        'Tidsbokningen: leverantör, tid, bokningsnummer och kontaktperson.',
        'Betalningen: DriveMes betalsätt och företagskundens faktureringsuppgifter.',
        'Villkoren: väntetid, avbokning och tredje parts avgifter.',
      ],
    },
    {
      type: 'callout', tone: 'info', title: 'En offertförfrågan är ingen bekräftelse',
      body: 'Att skicka formuläret skapar en offertförfrågan. Uppdraget är bekräftat först när du godkänner offerten och får vår bekräftelse på förare, tid och fast pris.',
    },
  ],
};

const splitSv = [
  ['Trygg körning och överlämning', 'Ansvarar', 'Ger korrekta uppgifter om bilen', 'Ansvarar inte'],
  ['Att tidsbokningen finns', 'Kontrollerar de uppgifter som lämnats', 'Bokar och bekräftar', 'Bekräftar tillgängligheten'],
  ['Reparation, besiktning och tvätt', 'Är inte leverantör', 'Väljer och godkänner', 'Ansvarar'],
  ['Betalning till tredje part', 'Lägger inte ut i förskott', 'Betalar direkt', 'Fakturerar och driver in'],
  ['Fordonets skick', 'Får neka efter kontroll', 'Garanterar och uppger', 'Får neka att ta emot'],
  ['DriveMes pris och tidtabell', 'Uppger och genomför', 'Betalar och är anträffbar vid överlämningen', 'Ansvarar inte'],
];

export const safety = {
  slug: 'sv/sakerhet',
  title: 'Så skyddar vi din bil och dina uppgifter | DriveMe',
  description: 'Dokumenterad upphämtning och överlämning, förarnas introduktion, försäkrings- och tillståndsläget samt hur undantag hanteras.',
  h1: 'Så skyddar vi *din bil och dina uppgifter*',
  lead: 'Vi berättar öppet vad som redan är på plats och vad som inväntar bekräftelse. Vi publicerar inga löften vi inte kan visa.',
  blocks: [
    {
      type: 'list', title: 'Vi dokumenterar varje uppdrag', variant: 'check',
      items: [
        'Tidsstämplade bilder på bilens alla sidor, däcken, vindrutan och synliga skador vid upphämtningen.',
        'Mätarställning, bränsle- eller laddningsnivå och varningslampor fotograferade när bilen står stilla.',
        'Anteckning om mottagna nycklar och handlingar.',
        'Tid, plats och mottagare för överlämningen, eller godkänt nyckelinkast.',
        'Samma bilder vid returen, så att skicket går att styrka i båda ändar.',
      ],
    },
    { type: 'screening', title: 'Förarna' },
    { type: 'gateList', title: 'Det här inväntar vi innan vi lovar mer' },
    { type: 'table', title: 'Ansvarsfördelning', head: ['Fråga', 'DriveMe', 'Kunden', 'Leverantören'], rows: splitSv },
    {
      type: 'list', title: 'Undantag', variant: 'plain',
      items: [
        'Leverantören har ingen bokning: vi kontaktar dig, väntar bara den tid som ingår och du löser saken direkt med leverantören.',
        'Leverantören föreslår tilläggsarbete: föraren godkänner ingenting utan hänvisar frågan till dig.',
        'Bilen är inte körduglig: vi kör inte, vi dokumenterar situationen och föreslår en bogseringspartner.',
        'Bilen beläggs med körförbud: vi kör inte, vi säkrar nycklarna och ber dig ordna laglig transport.',
        'Tredje parts tjänst blir försenad: du väljer senare retur, debiterbar väntetid eller en ny tid.',
        'Vi når inte dig: vår godkännandegräns är noll euro och vi godkänner inga arbeten hos tredje part.',
        'Skada eller olycka: säkerheten först, nödcentralen vid behov, anmälan till ledningscentralen, bilder och försäkringsprocessen utan att erkänna ansvar på plats.',
        'Nyckelöverlämningen misslyckas: en kontaktprocess på 15 minuter, därefter tillämpas avgiften för misslyckad överlämning enligt de bekräftade villkoren.',
      ],
    },
    { type: 'refusal', title: 'När vi inte tar emot bilen' },
    {
      type: 'list', title: 'Dina uppgifter', variant: 'plain',
      items: [
        'Vi samlar bara in det uppdraget kräver och sparar bilderna som bevis på tjänsten.',
        'Vi fotograferar inga onödiga identitetshandlingar och inte bilens innehåll utan orsak.',
        'Vi ber dig ta bort kontanter, värdesaker och onödiga personuppgifter ur bilen före upphämtningen.',
        'Spårningslänken är personlig och gäller bara under uppdraget.',
      ],
    },
  ],
};

export const faqPage = {
  slug: 'sv/vanliga-fragor',
  title: 'Vanliga frågor om förare till din bil | DriveMe',
  description: 'Behöver jag en tidsbokning, vem betalar leverantören, hur fungerar avbokning och vad kostar en förare till min bil? Svaren finns här.',
  h1: 'Vanliga frågor *om DriveMe*',
  lead: 'Hittar du inte svaret? Ring eller skriv, så hjälper vi dig.',
  items: [
    { q: 'Behöver jag en bokad tid?', a: 'Ja för besiktning, service, glas- och plåtverkstad samt återkallelser. För tvätt och däckbyte bara om leverantören inte tar emot utan bokning; kötid kan leda till väntedebitering.' },
    { q: 'Vem betalar leverantören?', a: 'Kunden betalar direkt. DriveMe-arvodet täcker endast den bekräftade DriveMe-tjänsten.' },
    { q: 'Får föraren godkänna reparationer?', a: 'Nej. Leverantören måste kontakta kunden för alla godkännanden.' },
    { q: 'Vad händer om bilen inte går att köra?', a: 'DriveMe nekar eller avbryter uppdraget, och kunden ordnar bogsering eller annan laglig transport.' },
    { q: 'Hur dokumenteras bilens skick?', a: 'Med tidsstämplade bilder vid upphämtning och leverans samt mätarställning och bränsle- eller laddningsnivå.' },
    { q: 'Kan ni ta emot vilken bil som helst?', a: 'Endast en lagligt körduglig och försäkrad bil som passar den utsedda föraren och uppgifterna i bokningen.' },
    { q: 'Kan någon annan lämna över nycklarna?', a: 'Ja, när det är godkänt i bokningen och identiteten och överlämningssättet är bekräftade.' },
    { q: 'Ingår tredje parts avgift i priset?', a: 'Nej, om det inte uttryckligen står i offerten.' },
    { q: 'Är DriveMe en verkstad eller besiktningsstation?', a: 'Nej. DriveMe säljer transporten, ansvaret för bilen under körningen, den dokumenterade överlämningen och den överenskomna samordningen - inte reparation, besiktning, rådgivning eller betalningsförmedling.' },
    { q: 'Vilket område betjänar ni?', a: 'Helsingfors, Esbo, Vanda och Grankulla. Bilen hämtas alltid i någon av dessa städer. En längre flytt därifrån till annan ort i Finland prissätter vi separat.' },
    { q: 'När är bokningen bindande?', a: 'När vi har bekräftat förare, tid och fast pris. Att skicka formuläret skapar bara en förfrågan.' },
    { q: 'Kan jag åka med i bilen?', a: 'Ja. I tjänsten Personlig förare kör föraren dig och ditt sällskap i din egen bil, till exempel till ett evenemang, arbetsmöten eller flygplatsen. Vid en bilflytt eller serviceflytt åker däremot ingen med.' },
    { q: 'Hur fungerar avbokning?', a: priceList.sv.cancellation.sentences.join(' ') },
    { q: 'Kan jag anlita någon som kör min egen bil i Helsingfors?', a: 'Ja. DriveMe ordnar en yrkesförare för din egen bil i Helsingfors, Esbo, Vanda och Grankulla. Föraren kan flytta bilen till en annan adress, köra den till service eller besiktning och tillbaka, eller köra dig och ditt sällskap i din egen bil.' },
    { q: 'Vad kostar en personlig förare?', a: `En personlig förare kostar ${OWN_DRIVER.hour} € per timme, minst ${OWN_DRIVER.minHours} timmar. Du får ett fast pris före körningen.` },
    { q: 'Vad kostar en förare till min bil?', a: `En bilflytt till en annan adress kostar från ${PRODUCTS.oneWay.from} €. Ett besök på besiktning, service, däckbyte eller tvätt där föraren väntar kostar ${PRODUCTS.waitReturn.from} €. Om bilen hämtas senare kostar det från ${PRODUCTS.serviceRun.from} €. En personlig förare kostar ${OWN_DRIVER.hour} € per timme, minst ${OWN_DRIVER.minHours} timmar. Priserna inkluderar moms, och du får alltid ett fast pris före körningen.` },
  ],
};

export const terms = {
  slug: 'sv/villkor',
  title: 'Servicevillkor och ansvarsfördelning | DriveMe',
  description: 'DriveMes servicevillkor: ansvarsfördelning, fordonets skick, bokningens bekräftelser, avbokningsvillkor och kontaktuppgifter.',
  h1: 'Servicevillkor och ansvarsfördelning',
  lead: 'De här villkoren beskriver vad DriveMe ansvarar för och vad kunden och leverantören ansvarar för.',
  reviewNotice: 'Den här sidan är en implementeringsversion som inväntar granskning av en finländsk jurist gällande informationsskyldigheten vid distansförsäljning, ångerrätten, ansvaret och reklamationsrutinerna. Villkoren kan inte upphäva tvingande konsumenträttigheter.',
  blocks: [
    { type: 'disclaimer', title: 'Tjänstens innehåll och ansvarsfördelning' },
    { type: 'ackList', title: 'Det här bekräftas i samband med bokningen' },
    { type: 'eligibility', title: 'Fordonets skick' },
    { type: 'refusal', title: 'Rätt att neka ett uppdrag' },
    { type: 'prose', title: 'Privatchaufför med bil', body: ['I den här tjänsten ordnar DriveMe både föraren och bilen. Bokningen är bindande när du har godkänt det fasta priset och fått en skriftlig bekräftelse. I bekräftelsen står upphämtningsplats, destination, tid och pris. Väntetiderna i prislistan och avbokningsvillkoren nedan gäller också den här tjänsten. Punkterna om skick och försäkring för kundens bil gäller inte den här tjänsten.'] },
    { type: 'cancellation', title: 'Avbokningsvillkor', id: 'avbokning' },
    {
      type: 'list', title: 'Vad vi inte gör', variant: 'cross',
      items: [
        'Bogsering eller vägservice - vi hänvisar till en bogseringspartner.',
        'Felsökning, reparationsrådgivning eller garantibeslut.',
        'Att boka eller godkänna reparationer för kundens räkning.',
        'Transport av barn utan medföljande vuxen.',
        'Vårdande eller assisterande transport.',
        'Flytt av avställda, körförbjudna eller trafikfarliga bilar.',
        'Flyttar utanför Finlands gränser.',
        'Förvaring av bilen.',
        'Köp, värdering eller förhandling om bilaffärer.',
        'Att lägga ut för tredje parts kostnader utan förskottsbetalning.',
      ],
    },
    {
      type: 'prose', title: 'Reklamationer', id: 'reklamationer',
      body: [
        'Kontakta oss per e-post eller telefon så snart du upptäcker en brist i vår tjänst. Vi behandlar reklamationen och svarar skriftligt.',
        'Reklamationer som gäller tredje parts arbete riktas till den leverantören, eftersom arbetet bygger på avtalet mellan kunden och leverantören.',
        'En konsument har rätt att föra tvisten till konsumenttvistenämnden. Konsumentrådgivningen ger avgiftsfri rådgivning.',
      ],
    },
    {
      type: 'prose', title: 'Dataskydd', id: 'dataskydd',
      body: [
        'Vi behandlar personuppgifter för att genomföra tjänsten: kontaktuppgifter, adresser, fordonsuppgifter, bilder på överlämning och skick samt uppdragets status.',
        'Bilder och överlämningsanteckningar sparas som bevis på tjänsten och för att utreda eventuella skadefall.',
        'Spårningslänken fungerar utan inloggning och gäller bara under uppdraget.',
        'Vi säljer inte personuppgifter och använder dem inte till annat än att genomföra tjänsten, styrka den och uppfylla lagstadgade skyldigheter.',
      ],
    },
    { type: 'company', title: 'Tjänsteleverantör' },
  ],
};

export const contact = {
  slug: 'sv/kontakt',
  title: 'Kontakt: telefon, e-post och kontor i Esbo | DriveMe',
  description: 'Kontakta DriveMe: telefon, e-post och serviceområde i huvudstadsregionen. Begär pris för en bilflytt.',
  h1: 'Kontakt',
  lead: 'En kontaktperson sköter uppdraget från början till slut. När något kräver omdöme når du en riktig människa.',
  hoursTitle: 'Förfrågningar och kontakt',
  hours: [
    'Du kan skicka en prisförfrågan med formuläret när som helst.',
    'Vi skickar ett fast pris per e-post inom 24 timmar. Ring om det är brådskande.',
    'Bokningen bekräftas när du godkänner offerten och vi bekräftar förare och tid.',
    'Tillägget för natt, söndagar och helgdagar finns i prislistan.',
  ],
  areaTitle: 'Serviceområde',
  areaNote: 'Bilen hämtas alltid i dessa städer. En längre flytt till annan ort i Finland prissätter vi separat.',
  companyTitle: 'Företag och kontor',
};

export const about = {
  slug: 'sv/om-oss',
  title: 'Om oss: DriveMe är en tjänst från Mansio Group Oy | DriveMe',
  description: 'DriveMe är Mansio Group Oy:s förar- och bilflyttjänst i huvudstadsregionen. Vem som står bakom tjänsten, vad vi gör och vad vi inte gör.',
  h1: 'DriveMe är en tjänst från *Mansio Group Oy*',
  lead: 'Vi är en finländsk förartjänst i huvudstadsregionen. Vi kör kundens egen bil och flyttar bilar till en överenskommen adress. Vi erbjuder också en privatchaufför med premiumbil på beställning.',
  blocks: [
    {
      type: 'prose',
      title: 'Vad vi gör',
      body: [
        'DriveMe gör tre saker. Vi kör kundens egen bil till en överenskommen adress utan passagerare. Vi kör kunden i hens egen bil när hen vill åka med.',
        'Och vi sköter bilbranschensflyttar: körningar mellan verksamhetsställen, hemleveranser, hämtning av inköpta bilar och serviceflyttar. Varje uppdrag prissätts på förhand och bekräftas skriftligt.',
      ],
    },
    {
      type: 'company',
      title: 'Tjänsteleverantör',
    },
    {
      type: 'list', title: 'Så arbetar vi', variant: 'check',
      items: [
        'Vi anger priset före körningen och debiterar inte mer utan en separat överenskommen ändring.',
        'Vi dokumenterar upphämtning och överlämning med bilder, mätarställning och kvittering.',
        'Vi utser en förare för varje uppdrag och berättar vem som hämtar bilen.',
        'Vi säger rakt ut vad vi ännu inte kan lova - också när det kostar oss uppdraget.',
      ],
    },
    {
      type: 'list', title: 'Vad vi inte gör', variant: 'cross',
      items: [
        'Vi bogserar inte och flyttar inte bilar på släp.',
        'Vi är varken verkstad, besiktningsstation, däckfirma eller biltvätt.',
        'Vi tar inte ställning till reparationsbeslut och godkänner inga arbeten för din räkning.',
        'Vi kör inte en bil som inte är körduglig eller har körförbud.',
      ],
    },
  ],
};

export const blog = {
  slug: 'sv/blogg',
  title: 'Blogg: bilflyttar och logistik i bilbranschen | DriveMe',
  description: 'Artiklar om bilflyttar, serviceflyttar och logistiken i bilbranschen i huvudstadsregionen. DriveMes blogg.',
  h1: 'DriveMes *blogg*',
  lead: 'Vi skriver om bilflyttar, serviceflyttar och vardagen i bilbranschen i huvudstadsregionen - vad det innebär att beställa en flytt och vad som är värt att veta på förhand.',
  listTitle: 'Alla artiklar (på finska)',
  readArticle: 'Läs artikeln',
  published: 'Publicerad',
  back: 'Alla artiklar',
  note: 'Artiklarna publiceras på finska.',
  ctaTitle: 'Behöver du en flytt *nu*?',
  ctaBody: 'Berätta rutten, tidpunkten och bilen, så skickar vi ett fast pris inom 24 timmar.',
};

export const booking = {
  slug: 'sv/begar-offert',
  title: 'Begär offert | DriveMe',
  description: 'Skicka en offertförfrågan på ungefär en minut. Vi skickar ett fast pris inom 24 timmar.',
  h1: 'Begär offert',
  lead: 'Vi skickar ett fast pris inom 24 timmar. En offertförfrågan bekräftar ännu ingen bokning.',
};
