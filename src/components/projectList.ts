import gymLog from '../assets/projects/seventyfive/gym-log.webp'
import home from '../assets/projects/seventyfive/home.webp'
import runMap from '../assets/projects/seventyfive/run-map.webp'

export type ProjectLink = { label: string; href: string }

/** Ett projekt i en av de mindre rutorna. */
export type Project = {
  name: string
  /** Vad det är för sorts projekt, med ett par ord. */
  kind: string
  /** Det som sticker ut med projektet, som en stor siffra eller ett par ord överst i rutan. */
  key: string
  /** Vad jag byggde och hur, med två–tre meningar. */
  text: string
  /** Står på en bricka under namnet när jag inte har byggt projektet ensam. */
  team?: string
  /** Teknikerna jag använde. */
  stack: string[]
  links: ProjectLink[]
}

/** Det som står på brickan i de projekt som jag har byggt tillsammans med en annan person. */
const TWO_PEOPLE = 'Byggd av två personer'

/**
 * Projektet som visas stort, med skärmbilder. Bilderna kommer från SeventyFives egen webbplats
 * och visas i den här ordningen: vänster, mitten, höger.
 * Utkast – skriv om texterna så att de stämmer med hur du har arbetat.
 */
export const FEATURED = {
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
  link: { label: 'seventyfive.se', href: 'https://seventyfive.se' },
  screens: [
    { image: runMap, alt: 'Ett intervallpass ritat på kartan i SeventyFive' },
    { image: home, alt: 'SeventyFives hemskärm dag 42, med utmaningens ring och dagens uppgifter' },
    { image: gymLog, alt: 'Ett gympass som loggas i SeventyFive, med vilotimer' },
  ],
}

/** Skärmbildernas mått i bildpunkter, så att sidan kan lämna rätt plats åt dem innan de har laddats. */
export const SCREEN_SIZE = { width: 780, height: 1691 }

/** De mindre projekten, i den ordning de visas. Utkast – lägg till, ta bort och skriv om. */
export const PROJECTS: Project[] = [
  {
    name: 'Zero',
    kind: 'Röstassistent i Python',
    key: '”Hey Zero”',
    text: 'En röstassistent som körs på min egen dator. Talet blir text lokalt med Whisper, Claude svarar och kan använda verktyg som kalender, mejl och påminnelser, och svaret läses upp medan det skrivs.',
    stack: ['Python', 'faster-whisper', 'Claude API', 'Kokoro'],
    links: [],
  },
  {
    name: 'Filmbläddraren',
    kind: 'Webbapp med eget API',
    key: '15 000+',
    text: 'Så många filmer går att söka, filtrera och se i diagram över genrer och utgivningsår. Sidan hämtar allt ur ett GraphQL-API som jag också har byggt, med inloggning via OAuth.',
    stack: ['JavaScript', 'GraphQL', 'OAuth 2.0'],
    links: [
      { label: 'Öppna sidan', href: 'https://netflix-frontend-production.up.railway.app' },
      { label: 'Kod', href: 'https://github.com/WretenbergAnton/netflix-frontend' },
    ],
  },
  {
    name: 'Tipsly',
    kind: 'Webbplats i Next.js',
    key: '25 städer',
    team: TWO_PEOPLE,
    text: 'En katalog över lokala företag, byggd i Next.js från en designprototyp. Vi är två som har tagit fram den tillsammans. Sök, filter och kartvy ligger i adressen, så att varje vy går att dela med en länk.',
    stack: ['Next.js', 'React', 'TypeScript', 'Leaflet'],
    links: [],
  },
]
