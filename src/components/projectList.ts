import movieHome from '../assets/projects/reelbase/home.webp'
import moviePhone from '../assets/projects/reelbase/phone.webp'
import movieStats from '../assets/projects/reelbase/stats.webp'
import gymLog from '../assets/projects/seventyfive/gym-log.webp'
import home from '../assets/projects/seventyfive/home.webp'
import runMap from '../assets/projects/seventyfive/run-map.webp'
import earth from '../assets/projects/zero/earth.webp'
import orb from '../assets/projects/zero/orb.webp'
import saturn from '../assets/projects/zero/saturn.webp'
import nightSky from '../assets/projects/zero/sky.webp'

export type ProjectLink = { label: string; href: string }

/** En skärmbild ur en app eller en webbsida, som visas i en telefon eller i ett fönster. */
export type Screen = { image: string; alt: string }

/** Bilder av en webbsida: två webbläsarfönster som står bakom varandra, och sidan i en telefon framför dem. */
export type Shots = { back: Screen; front: Screen; phone: Screen }

/** En bild ur projektet på bladet, med vad den visar som rubrik och en rad om hur det är gjort. */
export type View = Screen & { name: string; caption: string }

/** Det som står på bladet som glider upp när man trycker på ett projekt. */
export type ProjectDetail = {
  /**
   * Bilden av projektet. Den är kvadratisk och har svart botten, och står både i rutan och på bladet.
   * Med orb ritas Zeros orb levande över bilden (Orb.tsx), och bilden är då en stillbild av den.
   */
  picture: { image: string; alt: string; caption: string; orb?: boolean }
  /** Vad projektet är, i ett stycke. */
  intro: string
  /** Siffror ur projektet, och vad de räknar. */
  facts: { value: string; label: string }[]
  /** Vägen genom programmet, steg för steg, och rubriken över den. */
  stepsTitle: string
  steps: { name: string; text: string }[]
  /** Bilder av det projektet visar, med en rubrik och en ingress över. Den första är stor, de andra står i en rad under. */
  views?: { title: string; lead: string; shots: View[] }
  /** Hur det är byggt: en sak per ruta, med vad det gäller och hur jag har löst det. */
  build: { name: string; text: string }[]
  /** En rad sist, till exempel var koden ligger. */
  note?: string
}

/**
 * Ett projekt: en stor ruta i högen, med texten till vänster och något att titta på till höger.
 * Det till höger är skärmbilderna om det finns några, i telefoner eller i fönster, annars
 * bladets bild, annars det som sticker ut med projektet (key) skrivet stort.
 */
export type Project = {
  name: string
  /** Vad det är för sorts projekt, med ett par ord. */
  kind: string
  /** Vad jag byggde och hur, med två–tre meningar. */
  text: string
  /** Står på en bricka under namnet när jag inte har byggt projektet ensam. */
  team?: string
  /** Vad jag har byggt, en rad per sak. */
  points?: string[]
  /** Teknikerna jag använde, som små brickor. */
  stack?: string[]
  /** Länkar ut från sidan. Den första blir en knapp, om rutan inte har ett blad att öppna. */
  links: ProjectLink[]
  /** Tre skärmbilder, i ordningen vänster, mitten, höger. */
  screens?: Screen[]
  /** Bilder av en webbsida, i två fönster och en telefon. */
  shots?: Shots
  /** Det som sticker ut med projektet, som en stor siffra eller ett par ord, och vad det räknar. */
  key?: string
  keyNote?: string
  /** Finns det, går rutan att trycka på, och då glider ett blad med det här upp. */
  detail?: ProjectDetail
}

/** Ett projekt som har ett blad med mer om sig. */
export type DetailedProject = Project & { detail: ProjectDetail }

export const hasDetail = (project: Project): project is DetailedProject => project.detail !== undefined

/** Det som står på brickan i de projekt som jag har byggt tillsammans med en annan person. */
const TWO_PEOPLE = 'Byggd av två personer'

/** Skärmbildernas mått i bildpunkter, så att sidan kan lämna rätt plats åt dem innan de har laddats. */
export const SCREEN_SIZE = { width: 780, height: 1691 }

/** Måtten på bilderna av en webbsida: den i ett fönster och den i telefonen. */
export const WINDOW_SIZE = { width: 1280, height: 800 }
export const PHONE_SIZE = { width: 480, height: 1041 }

/** Måtten på ett blads bild. */
export const PICTURE_SIZE = { width: 840, height: 840 }

/** Storleken på en bild ur ett projekt på bladet, i bildpunkter. */
export const VIEW_SIZE = { width: 1600, height: 1000 }

/**
 * Projekten, i den ordning de läggs på hög. SeventyFives skärmbilder kommer från appens egen webbplats,
 * och Reelbases är tagna ur sidan själv.
 * Utkast – lägg till, ta bort och skriv om så att texterna stämmer med hur du har arbetat.
 */
export const PROJECTS: Project[] = [
  {
    name: 'SeventyFive',
    kind: 'App för iPhone, Apple Watch och Garmin',
    team: TWO_PEOPLE,
    text: 'En träningsapp för 75-dagarsutmaningen, med löppass på karta, gymloggning och träningsplaner. Vi är två som har tagit fram den tillsammans: appen, klockapparna, backenden och webbplatsen.',
    points: [
      'Appen i Expo och React Native, med animationer i Reanimated',
      'Egna appar för Apple Watch i SwiftUI och för Garmin i Monkey C',
      'Backend i Supabase, med radnivåsäkerhet på varje tabell',
      'Typer, ESLint och tester i Jest körs i GitHub Actions vid varje ändring',
    ],
    links: [{ label: 'seventyfive.se', href: 'https://seventyfive.se' }],
    screens: [
      { image: runMap, alt: 'Ett intervallpass ritat på kartan i SeventyFive' },
      { image: home, alt: 'SeventyFives hemskärm dag 42, med utmaningens ring och dagens uppgifter' },
      { image: gymLog, alt: 'Ett gympass som loggas i SeventyFive, med vilotimer' },
    ],
  },
  {
    name: 'Zero',
    kind: 'Röstassistent i Python',
    key: '”Hey Zero”',
    text: 'En röstassistent som körs på min egen dator. Talet blir text lokalt med Whisper, Claude svarar och kan använda verktyg som kalender, mejl och påminnelser, och svaret läses upp medan det skrivs.',
    stack: ['Python', 'faster-whisper', 'Claude API', 'Kokoro', 'three.js'],
    links: [],
    // Siffrorna är räknade i Zeros repo. Orben ritas av sidan själv (Orb.tsx), och de andra bilderna är tagna ur Zeros sida.
    detail: {
      picture: {
        image: orb,
        alt: 'Zeros orb: ett klot av lysande kulor i orange, rött och rosa mot svart',
        orb: true,
        caption:
          'Orben är Zeros ansikte: ett klot av partiklar, ritat i en shader. Den andas när han vilar, snurrar fortare när han tänker och pulserar när han pratar. Här har den färre och större kulor än i Zero, så att var och en syns.',
      },
      intro:
        'Zero är en röstassistent som jag har byggt i Python och som körs på min egen dator. Jag säger ”Hey Zero”, ställer en fråga och får svaret uppläst. Han har också en egen sida i webbläsaren, med orben, chatten och fönster för det som är lättare att se än att höra.',
      facts: [
        { value: '120', label: 'egna verktyg att välja bland' },
        { value: '552', label: 'tester i pytest' },
        { value: '32', label: 'lager att lägga på kartan' },
        { value: '319', label: 'commits' },
      ],
      stepsTitle: 'Från röst till svar',
      steps: [
        { name: 'Väcks', text: 'Datorn lyssnar själv efter ”Hey Zero”. Inget ljud skickas iväg.' },
        {
          name: 'Lyssnar',
          text: 'faster-whisper gör om talet till text på datorn, och hör själv när jag har pratat klart.',
        },
        {
          name: 'Tänker',
          text: 'Claude får texten och samtalets historik, strömmar svaret tillbaka och använder verktyg på vägen.',
        },
        {
          name: 'Svarar',
          text: 'Kokoro läser upp svaret på datorn, en mening i taget, så att rösten börjar innan svaret är färdigskrivet.',
        },
        {
          name: 'Lyssnar vidare',
          text: 'Efter svaret lyssnar han några sekunder till, så att en följdfråga inte behöver börja med ”Hey Zero”.',
        },
      ],
      views: {
        title: 'Det han visar',
        lead: 'När ett svar är lättare att se än att höra öppnar Zero ett fönster på sin sida. Bilderna är tagna ur programmet.',
        shots: [
          {
            image: earth,
            alt: 'Zeros jordglob mot en stjärnhimmel, med dag och natt, jordbävningar som röda prickar, flygplan över Europa, rymdstationen över Atlanten och en stor klocka nere till vänster',
            name: 'Jorden just nu',
            caption:
              'När ingen har pratat med honom på en stund blir hela skärmen en jordglob som vrider sig långsamt. På den ligger det som händer nu: dag och natt, jordbävningar, flygplan och rymdstationen i sin bana. Kartan är Mapbox i globprojektion. Varje lager hämtas av servern från en öppen källa och sparas en stund, och rymdstationens bana räknas ut på datorn.',
          },
          {
            image: saturn,
            alt: 'Saturnus med sina ringar i Zeros solsystem, med en lista att bläddra i till vänster och fakta om planeten till höger',
            name: 'Solsystemet i 3D',
            caption:
              'Planeterna ligger där de är just nu, efter banelement från NASA JPL, och ritas med three.js. Det går att flyga till en planet, en måne eller en rymdsond och fråga Zero om den.',
          },
          {
            image: nightSky,
            alt: 'Zeros stjärnkarta: en rund himmel med stjärnbilder, Vintergatan, Saturnus och månen, och en lista över kvällens planeter och satelliter till vänster',
            name: 'Kvällens stjärnhimmel',
            caption:
              'Himlen över en plats, timme för timme genom natten: stjärnbilderna, Vintergatan, planeterna, månen och satelliterna som passerar.',
          },
        ],
      },
      build: [
        {
          name: 'Verktyg',
          text: 'Ett verktyg är en funktion och en beskrivning i samma fil, en fil per område. Loopen som pratar med Claude behöver inte ändras när ett nytt kommer till.',
        },
        {
          name: 'Det som ändrar något',
          text: 'Verktyg som ändrar något har strikta scheman. Ett mejl skickas först när jag har hört utkastet uppläst och sagt ja.',
        },
        {
          name: 'Text från andra',
          text: 'Mejl och webbsidor kan innehålla text som försöker styra honom. Sådant behandlas som information och inte som order, och koden sätter gränser oavsett: han öppnar bara program han känner till och kör aldrig en fil.',
        },
        {
          name: 'Samtalet',
          text: 'Börjar jag prata medan han svarar tystnar han och lyssnar. Det han skriver mellan två verktyg, när han tänker högt, läses inte upp.',
        },
        {
          name: 'Sidan',
          text: 'Sidan är skriven i HTML, CSS och JavaScript utan ramverk, och servern är Pythons egen http.server. Den frågar varje sekund efter det som ändras fort och en gång i minuten efter resten.',
        },
        {
          name: 'Bara min dator',
          text: 'Servern lyssnar bara på den egna datorn. Frågor måste ha ett eget huvud, som webbläsaren inte låter andra webbsidor skicka.',
        },
        {
          name: 'Från telefonen',
          text: 'Samma assistent svarar i Telegram, låst till mitt konto, så att jag når honom när jag inte sitter vid datorn.',
        },
        {
          name: 'Tester',
          text: 'Testerna täcker de rena funktionerna, som meningsuppdelning, uttal och kostnadsräkning, och att varje verktygs beskrivning hänger ihop med sin funktion. De pratar inte med några tjänster.',
        },
      ],
      note: 'Koden ligger i ett privat repo på GitHub.',
    },
  },
  {
    name: 'Reelbase',
    kind: 'Webbapp med eget API',
    text: 'Över 15 000 filmer går att söka, filtrera och se i diagram över genrer och utgivningsår. Sidan hämtar allt ur ett GraphQL-API som jag också har byggt, med inloggning via OAuth.',
    stack: ['JavaScript', 'GraphQL', 'OAuth 2.0'],
    links: [
      { label: 'Öppna sidan', href: 'https://netflix-frontend-production.up.railway.app' },
      { label: 'Kod', href: 'https://github.com/WretenbergAnton/netflix-frontend' },
    ],
    shots: {
      back: {
        image: movieStats,
        alt: 'Reelbases statistiksida, med ett linjediagram över filmer per år och stapeldiagram över genrer',
      },
      front: {
        image: movieHome,
        alt: 'Reelbases startsida, med en utvald film överst och en rad med populära filmer',
      },
      phone: {
        image: moviePhone,
        alt: 'En film i Reelbase på en telefon, med trailer, betyg, handling och skådespelare',
      },
    },
  },
  {
    name: 'Tipsly',
    kind: 'Webbplats i Next.js',
    key: '25 städer',
    keyNote: 'i katalogen',
    team: TWO_PEOPLE,
    text: 'En katalog över lokala företag, byggd i Next.js från en designprototyp. Vi är två som har tagit fram den tillsammans. Sök, filter och kartvy ligger i adressen, så att varje vy går att dela med en länk.',
    stack: ['Next.js', 'React', 'TypeScript', 'Leaflet'],
    links: [],
  },
]
