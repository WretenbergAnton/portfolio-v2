import movieHome from '../assets/projects/filmbladdraren/home.webp'
import moviePhone from '../assets/projects/filmbladdraren/phone.webp'
import movieStats from '../assets/projects/filmbladdraren/stats.webp'
import gymLog from '../assets/projects/seventyfive/gym-log.webp'
import home from '../assets/projects/seventyfive/home.webp'
import runMap from '../assets/projects/seventyfive/run-map.webp'
import orb from '../assets/projects/zero/orb.webp'

export type ProjectLink = { label: string; href: string }

/** En skärmbild ur en app eller en webbsida, som visas i en telefon eller i ett fönster. */
export type Screen = { image: string; alt: string }

/** Bilder av en webbsida: två webbläsarfönster som står bakom varandra, och sidan i en telefon framför dem. */
export type Shots = { back: Screen; front: Screen; phone: Screen }

/** Det som står på bladet som glider upp när man trycker på ett projekt. */
export type ProjectDetail = {
  /**
   * Bilden av projektet. Den är kvadratisk och har svart botten, och står både i rutan och på bladet.
   * Med turns vrider den sig långsamt runt sin mitt, vilket bara passar något som är runt.
   */
  picture: { image: string; alt: string; caption: string; turns?: boolean }
  /** Vad projektet är, i ett stycke. */
  intro: string
  /** Siffror ur projektet, och vad de räknar. */
  facts: { value: string; label: string }[]
  /** Vägen genom programmet, steg för steg, och rubriken över den. */
  stepsTitle: string
  steps: { name: string; text: string }[]
  /** Hur det är byggt, en rad per sak. */
  points: string[]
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

/**
 * Projekten, i den ordning de läggs på hög. SeventyFives skärmbilder kommer från appens egen webbplats,
 * och Filmbläddrarens är tagna ur sidan själv.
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
    // Siffrorna är räknade i Zeros repo och bilden är orben ritad av Zeros egen kod, med lite färre och större prickar.
    detail: {
      picture: {
        image: orb,
        alt: 'Zeros orb: ett klot av tusentals lysande prickar i orange, rött och rosa mot svart',
        turns: true,
        caption:
          'Orben är Zeros ansikte: ett klot av tusentals partiklar, ritat i en shader med three.js. Den andas i vila, snurrar fortare när han tänker och pulserar när han pratar.',
      },
      intro:
        'Zero är en röstassistent som jag har byggt i Python och som körs på min egen dator. Jag säger ”Hey Zero”, ställer en fråga och får svaret uppläst. På en egen sida i webbläsaren syns han som en orb som rör sig efter vad han gör.',
      facts: [
        { value: '119', label: 'verktyg att välja bland' },
        { value: '552', label: 'tester i pytest' },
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
      ],
      points: [
        'Ett verktyg är en funktion och en beskrivning i samma fil, en fil per område. Loopen som pratar med Claude behöver inte ändras när ett nytt kommer till.',
        'Det som ändrar något har strikta scheman, och ett mejl skickas först när jag har hört utkastet uppläst och sagt ja.',
        'Börjar jag prata medan han svarar tystnar han och lyssnar.',
        'Samma assistent svarar i Telegram, så att jag når honom från telefonen.',
        'Sidan med orben lyssnar bara på den egna datorn, och andra webbsidor kan inte skicka frågor till den.',
      ],
      note: 'Koden ligger i ett privat repo på GitHub.',
    },
  },
  {
    name: 'Filmbläddraren',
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
        alt: 'Filmbläddrarens statistiksida, med ett linjediagram över filmer per år och stapeldiagram över genrer',
      },
      front: {
        image: movieHome,
        alt: 'Filmbläddrarens startsida, med en utvald film överst och en rad med populära filmer',
      },
      phone: {
        image: moviePhone,
        alt: 'En film i Filmbläddraren på en telefon, med trailer, betyg, handling och skådespelare',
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
