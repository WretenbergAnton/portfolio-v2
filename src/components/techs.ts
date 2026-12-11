import {
  siClaude,
  siCss,
  siEslint,
  siExpo,
  siGarmin,
  siGit,
  siGithub,
  siGithubactions,
  siGraphql,
  siHtml5,
  siJavascript,
  siJest,
  siLeaflet,
  siMapbox,
  siNextdotjs,
  siNodedotjs,
  siPython,
  siReact,
  siSupabase,
  siSwift,
  siTypescript,
  siVite,
} from 'simple-icons'
import type { SimpleIcon } from 'simple-icons'
import { maestroLogo, reanimatedLogo } from './techLogos'

export type Tech = {
  name: string
  /** Vad jag använder den till, med några få ord. */
  use: string
  /** Vad jag kan i den, med en mening eller två. Står på baksidan av teknikens bricka på bladet. */
  can: string
  /**
   * Teknikens egen logga som en enfärgad linje, och rutan den är ritad i (24 gånger 24 om inget
   * annat sägs). De flesta kommer från Simple Icons, resten från techLogos.ts. En teknik utan
   * logga visas med sin första bokstav.
   */
  logo?: string
  viewBox?: string
  /** Loggans egen färg, och en annan där den färgen inte syns mot mörk eller ljus botten. */
  color?: string
  colorOnDark?: string
  colorOnLight?: string
}

/** Loggan och dess färg, så som Simple Icons anger dem. */
const brand = (icon: SimpleIcon) => ({ logo: icon.path, color: `#${icon.hex}` })

/**
 * Teknikerna jag bygger med, i den ordning de rullar förbi. Utkast – lägg till, ta bort och skriv
 * om, särskilt texterna om vad jag kan (can): de är skrivna som förslag.
 */
export const TECHS: Tech[] = [
  {
    name: 'React Native',
    use: 'Appar för iOS och Android',
    can: 'Bygger hela appar: navigation, listor, formulär och egna komponenter som känns hemma på telefonen.',
    ...brand(siReact),
    colorOnLight: '#087ea4',
  },
  {
    name: 'Expo',
    use: 'Bygge och verktyg för appen',
    can: 'Sätter upp projektet, bygger appen och testar den på riktiga telefoner under tiden jag utvecklar.',
    ...brand(siExpo),
    // Expos logga är svart, och vit mot mörk botten.
    colorOnDark: '#ffffff',
  },
  {
    name: 'TypeScript',
    use: 'Språket jag skriver i',
    can: 'Skriver typad kod med tydliga namn, så att felen fångas redan innan appen körs.',
    ...brand(siTypescript),
  },
  {
    name: 'JavaScript',
    use: 'Språket under TypeScript',
    can: 'Grunden under allt jag bygger: asynkron kod, moduler och det som webbläsaren och telefonen erbjuder.',
    ...brand(siJavascript),
    // Den gula syns knappt mot ljus botten, så där används en mörkare guldgul.
    colorOnLight: '#b07d00',
  },
  {
    name: 'Reanimated',
    use: 'Animationer och gester',
    can: 'Animationer som följer fingret och fjädrar tillbaka, och som håller sig mjuka också på äldre telefoner.',
    ...reanimatedLogo,
  },
  {
    name: 'SwiftUI',
    use: 'Appar för Apple Watch',
    can: 'Klockappar för Apple Watch, med komplikationer och widgets, som pratar med appen i telefonen.',
    ...brand(siSwift),
  },
  {
    name: 'Monkey C',
    use: 'Appar för Garmin-klockor',
    can: 'Bygger appar och datafält för Garmin-klockor i Monkey C, på Garmins plattform Connect IQ.',
    ...brand(siGarmin),
    // Garmins logga är ett ord som bara fyller en remsa av sin ruta, så rutan är beskuren till ordet.
    viewBox: '0 6.5 24 11',
    // Den är svart, och vit mot mörk botten.
    colorOnDark: '#ffffff',
  },
  {
    name: 'Supabase',
    use: 'Databas och backend',
    can: 'Bygger appens backend: lägger upp tabeller, och hämtar och sparar data från appen.',
    ...brand(siSupabase),
    // Den ljusa gröna blir svag mot ljus botten, så där används en mörkare.
    colorOnLight: '#249361',
  },
  {
    name: 'GraphQL',
    use: 'API:er och datahämtning',
    can: 'Bygger API:er i GraphQL och hämtar data med Apollo Client, som sparar svaren mellan frågorna.',
    ...brand(siGraphql),
  },
  {
    name: 'Mapbox',
    use: 'Kartor och jordglober',
    can: 'Kartor och jordglober med egna lager ovanpå: rutter, stopp och en kamera som följer med.',
    ...brand(siMapbox),
    // Mapbox logga är svart, och vit mot mörk botten.
    colorOnDark: '#ffffff',
  },
  {
    name: 'Leaflet',
    use: 'Kartor på webben',
    can: 'Kartor på webben, där en lista och en karta visar samma sökning med filter och sortering.',
    ...brand(siLeaflet),
  },
  {
    name: 'Jest',
    use: 'Enhetstester',
    can: 'Enhetstester för logiken, så att en ändring inte tar sönder det som redan fungerar.',
    ...brand(siJest),
    // Den mörka röda blir svag mot mörk botten, så där används en ljusare.
    colorOnDark: '#e5484d',
  },
  {
    name: 'Maestro',
    use: 'Flöden testade i simulatorn',
    can: 'Hela flöden som körs i simulatorn, tryck för tryck, på samma sätt som en användare gör.',
    ...maestroLogo,
  },
  {
    name: 'ESLint',
    use: 'Håller koden enhetlig',
    can: 'Regler som körs på varje ändring, så att koden ser likadan ut vem som än har skrivit den.',
    ...brand(siEslint),
    // Den mörklila i ESLints logga syns inte mot mörk botten, så där är den ljusare.
    colorOnDark: '#8080f2',
  },
  {
    name: 'React',
    use: 'Gränssnitt på webben',
    can: 'Komponenter, hooks och tillstånd som är lätta att följa. Den här sidan är byggd i React.',
    ...brand(siReact),
    colorOnLight: '#087ea4',
  },
  {
    name: 'Next.js',
    use: 'Webbplatser med React',
    can: 'Sidor som renderas på servern, med sök och filter i adressen så att varje vy går att dela.',
    ...brand(siNextdotjs),
    // Next.js logga är svart, och vit mot mörk botten.
    colorOnDark: '#ffffff',
  },
  {
    name: 'Vite',
    use: 'Bygger webbsidan',
    can: 'Sätter upp bygget och delar upp koden, så att sidan laddar bara det som behövs.',
    ...brand(siVite),
  },
  {
    name: 'HTML',
    use: 'Sidans struktur',
    can: 'Struktur med rätt element på rätt plats, som fungerar med skärmläsare och tangentbord.',
    ...brand(siHtml5),
  },
  {
    name: 'CSS',
    use: 'Layout och rörelse på webben',
    can: 'Layout med grid och container queries, teman med variabler, och animationer utan extra bibliotek.',
    ...brand(siCss),
    // Den lila i CSS-loggan är för mörk för att synas mot mörk botten, så där är den ljusare.
    colorOnDark: '#9a6ad6',
  },
  {
    name: 'Node.js',
    use: 'Verktyg och skript',
    can: 'Skript och verktyg runt projekten: byggen, tester och sådant som annars görs för hand.',
    ...brand(siNodedotjs),
    // Lite mörkare grön mot ljus botten, så att loggan når 3:1.
    colorOnLight: '#3c873a',
  },
  {
    name: 'Python',
    use: 'Program utanför webben',
    can: 'Program som röstassistenten Zero: ljud in och ut, anrop till API:er och en fil per verktyg.',
    ...brand(siPython),
    // Pythons mörkare blå blir svag mot mörk botten, så där används den ljusare.
    colorOnDark: '#5a9fd4',
  },
  {
    name: 'Claude API',
    use: 'AI i egna program',
    can: 'Assistenter på Claude: svar som strömmas ut, samtalshistorik och verktyg som modellen använder.',
    ...brand(siClaude),
    // Den ljusa terrakottan syns svagt mot ljus botten, så där används den mörkare.
    colorOnLight: '#c15f3c',
  },
  {
    name: 'Git',
    use: 'Versionshantering',
    can: 'Små, tydliga commits och en gren för varje ändring, så att historiken går att läsa efteråt.',
    ...brand(siGit),
  },
  {
    name: 'GitHub',
    use: 'Där koden ligger',
    can: 'Här ligger koden. Jag arbetar med grenar och pull requests, och granskar ändringarna innan de går in.',
    ...brand(siGithub),
    // GitHubs logga är svart, och vit mot mörk botten.
    colorOnDark: '#ffffff',
  },
  {
    name: 'GitHub Actions',
    use: 'Pipelines för tester och byggen',
    can: 'Kör typkontroll, lint och tester på varje push och pull request, så att fel stoppas i tid.',
    ...brand(siGithubactions),
  },
]
