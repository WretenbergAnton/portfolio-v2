# Anton Wretenberg – portfolio

[![CI](https://github.com/WretenbergAnton/portfolio-v2/actions/workflows/ci.yml/badge.svg)](https://github.com/WretenbergAnton/portfolio-v2/actions/workflows/ci.yml)
![React 19](https://img.shields.io/badge/React-19-58c4dc?logo=react&logoColor=white)
![TypeScript 7](https://img.shields.io/badge/TypeScript-7-3178c6?logo=typescript&logoColor=white)
![Vite 8](https://img.shields.io/badge/Vite-8-9135ff?logo=vite&logoColor=white)
![Mapbox GL JS 3](https://img.shields.io/badge/Mapbox_GL_JS-3-4264fb?logo=mapbox&logoColor=white)

Jag designar och bygger appar och hemsidor. Det här är koden till min portfolio: en sida som visar hur jag arbetar i stället för att bara beskriva det.

**Sidan ligger på [antonwretenberg.vercel.app](https://antonwretenberg.vercel.app).**

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/hero-dark.webp">
  <img src="docs/hero-light.webp" alt="Sidans första vy: rubriken Jag designar och bygger appar och hemsidor, bredvid en telefon med jordgloben på skärmen">
</picture>

## Det här finns på sidan

<table>
  <tr>
    <td width="50%"><img src="docs/inside.webp" alt="Inne i telefonen: en av appens vyer bredvid en text om hur den är byggd"></td>
    <td width="50%"><img src="docs/skills.webp" alt="Rutorna med det jag kan: design, tillgänglighet, kartor och animation"></td>
  </tr>
  <tr>
    <td valign="top"><b>Första vyn.</b> En telefon med jordgloben på skärmen. När man scrollar zoomar sidan in i telefonen, och stegen där inne visar hur appen Toli är byggd. Appens vyer är återskapade i HTML och CSS.</td>
    <td valign="top"><b>Det jag kan.</b> Sju rutor som var och en är byggd med det den handlar om: kontrast som räknas ut i webbläsaren, en karta ritad i kod, kort som rör sig med en fjäderkurva och en layout som läggs om med container queries.</td>
  </tr>
  <tr>
    <td><img src="docs/projects.webp" alt="Projekten: Reelbases ruta överst i högen, med sidan i två fönster och en telefon"></td>
    <td><img src="docs/footer.webp" alt="Sidans slut: jorden vid horisonten mot en stjärnhimmel, och under den en tecknad apa som hänger i en ring"></td>
  </tr>
  <tr>
    <td valign="top"><b>Projekt.</b> Fyra stora rutor som läggs på hög när man scrollar, så att överkanten på de förra sticker fram bakom. SeventyFive står som tre telefoner i en solfjäder och Reelbase i två fönster och en telefon. I Zeros ruta ritas hans orb levande i 3D med WebGL, och rutan öppnar ett blad med bilder ur programmet och mer om hur det är byggt.</td>
    <td valign="top"><b>Kontakt och sidfot.</b> Ett visitkort som står vridet i rummet och följer pekaren. Sidan slutar i rymden, där jorden stiger upp vid horisonten. Allra längst ner hoppar en apa upp i en ring, och hela sidan åker ner under dess tyngd.</td>
  </tr>
</table>

<img src="docs/about.webp" alt="Sidan om mig: ett porträtt som står lite vridet, med en blå platta bakom, bredvid rubriken Det här är jag och en kort text">

**Om mig.** En egen sida, på `/om/`, med samma header och sidfot. Porträttet står vridet i rummet med en platta i sidans accentfärger bakom sig och en bricka framför, och när det vänder sig mot pekaren rör sig lagren mot varandra.

## Så är den byggd

- **React 19, TypeScript och Vite 8.** Inget komponentbibliotek och inget animationsbibliotek. Allt utseende och all rörelse är egen CSS och egen kod.
- **Kartan** är Mapbox Standard, med resan som egna lager. Går kartan inte att visa ritas jordgloben i stället på en canvas med d3-geo.
- **Två sidor, utan router.** Startsidan och sidan om mig är var sin ingång i bygget (`index.html` och `om/index.html`). De delar header, sidfot och färger, och sidan om mig hämtar varken kartan eller startsidans delar.
- **Headern** är en platta av frostat glas med en bild på mig, och en ljus platta som glider till länken man pekar på eller är i.
- **Inzoomningen** räknas ut på ett enda ställe, ur hur långt man har scrollat. Telefonen, skärmen och globen håller därför takten med varandra.
- **Ljust och mörkt läge.** Sidan följer enhetens inställning tills man väljer själv. Färgerna är registrerade CSS-variabler (`@property`), så de tonar mjukt mellan lägena.
- **Tillgänglighet.** Textens kontrast är uppmätt mot WCAG AA, menyer och knappar går att styra med tangentbordet, och sidan rättar sig efter `prefers-reduced-motion`. Testerna kör axe på hela sidan i ljust och mörkt.
- **Responsivt** med container queries: rutorna läggs om efter sin egen bredd, inte efter fönstrets.
- **Laddning.** Kartbiblioteket är det tyngsta på sidan och hämtas därför för sig, efter att texten har visats. Lighthouse ger startsidan 97 av 100 för prestanda med telefonprofilen och 100 med datorprofilen, och sidan om mig 100 med båda, mätt på den byggda sidan.
- **Tester.** Playwright kör den byggda sidan i Chromium, Firefox och WebKit, och i en telefons storlek: menyerna, tangentbordet, ljust och mörkt, stegen inne i telefonen och sidans slut.
- **Kontroller.** Oxlint, typkontroll, bygge och tester är uppsatta i GitHub Actions för varje ändring.

## Kom igång

```bash
npm install
npm run dev
```

Sidan körs sedan på http://localhost:5173, och sidan om mig på http://localhost:5173/om/.

### Mapbox

Jordgloben i telefonen är en karta från [Mapbox](https://www.mapbox.com/). Kopiera `.env.example` till `.env.local` och fyll i en publik token (börjar med `pk.`). `.env.local` checkas inte in. Utan token visas en ritad jordglob i stället.

Den publicerade sidan byggs hos Vercel, och där är `VITE_MAPBOX_TOKEN` satt bland projektets inställningar. Använd där en egen token som är begränsad till sidans adress, inte kontots standardtoken.

### Delningsbilden

När någon delar sidans länk visas `public/og.jpg`. Länken till bilden måste vara en fullständig adress, så sätt `VITE_SITE_URL` till sidans adress där den byggs, till exempel `https://example.com`. Utan den går sidan att bygga, men bilden följer inte med när länken delas. Hos Vercel är den satt till sidans adress.

## Kommandon

| Kommando          | Vad det gör                               |
| ----------------- | ----------------------------------------- |
| `npm run dev`     | Startar utvecklingsservern med hot reload |
| `npm run build`   | Typkollar och bygger sidan till `dist/`   |
| `npm run preview` | Förhandsvisar den byggda sidan lokalt     |
| `npm run lint`    | Kör Oxlint på koden                       |
| `npm test`        | Kör testerna i riktiga webbläsare         |

Testerna behöver webbläsarna, som hämtas en gång med `npx playwright install`. De bygger sidan själva, utan Mapbox-token, till `dist-e2e/`.

## Struktur

<details>
<summary>Var varje del av sidan finns i koden</summary>

**Sidan och det som delas**

- `index.html` och `om/index.html` – de två sidornas skal, titel och metadata
- `src/main.tsx` och `src/App.tsx` – startsidan: headern, första vyn, det jag kan, projekten, kontakten och sidfoten
- `src/about.tsx` och `src/AboutPage.tsx` – sidan om mig: headern, delen om mig och sidfoten
- `src/pages.ts` – sidornas adresser
- `src/theme.ts` och `src/earlyTheme.js` – ljust eller mörkt läge: vilket som gäller, att valet sparas, och skriptet som sätter läget före första bilden på båda sidorna
- `vite.config.ts` – bygget: de två sidorna, och att skriptet för läget läggs in i dem
- `src/index.css` – typsnitt, och färgerna i varje läge för sidan, rutorna och jordgloben
- `src/contact.ts` – namn, mejladress och länkar, på ett ställe
- `src/components/Section.css` och `cardMotion.ts` – det som delarna under första vyn har gemensamt: rubriken, rutnätet, rutornas utseende, och hur rutorna tonar in och lutar sig mot pekaren
- `src/components/Menu.css` och `useMenu.ts` – det som en utfällbar meny behöver

**Headern**

- `src/components/Header.tsx` – headern som svävar i överkanten, med bilden på mig, länkar till startsidans delar och till sidan om mig, och knappen till kontakten. Den glider upp ur bild när man scrollar nedåt
- `src/components/ThemeSwitch.tsx` – knappen som byter mellan ljust och mörkt

**Första vyn**

- `src/components/Hero.tsx` – texten om mig, och telefonen som zoomas in när man scrollar
- `src/components/scrollZoom.ts` – inzoomningen: var telefonen, skärmen och globen är för en viss scrollning
- `src/components/Phone.tsx` – telefonens ram. Skärmen är ett hål mot himlen bakom
- `src/components/Inside.tsx` – det man ser inne i telefonen: hur Toli är byggt, i steg som följer scrollningen
- `src/components/AppScreens.tsx` – en telefon med tre av Tolis vyer, återskapade i HTML och CSS
- `src/components/ContactMenu.tsx` – knappen "Kontakta mig" och menyn med sätten att mejla

**Jordgloben**

- `src/components/Globe.tsx` – väljer jordglob: kartan från Mapbox, eller den ritade som reserv
- `src/components/MapGlobe.tsx` och `DrawnGlobe.tsx` – de två jordgloberna
- `src/components/earth.ts` – jordklotet ritat på en canvas, som den ritade globen och sidfotens horisont delar
- `src/components/route.ts` – resan på globen: resmålen och hur den rör sig
- `src/components/JourneyLeg.tsx` – bildtexten som visar sträckan som ritas just nu
- `src/components/globePalette.ts` och `mapLook.ts` – globens och kartans utseende i ljust och i mörkt

**Det jag kan**

- `src/components/Skills.tsx` – sju rutor som var och en visar sin sak
- `src/components/DesignLayers.tsx`, `ContrastDemo.tsx`, `MiniMap.tsx`, `CardFlow.tsx`, `Pipeline.tsx`, `Reflow.tsx` och `CodeSample.tsx` – det som rutorna visar
- `src/components/contrast.ts` – kontrasten mellan två färger enligt WCAG. Rutan om tillgänglighet räknar med den, och rutan om TypeScript visar koden
- `src/components/TechBanner.tsx`, `techs.ts` och `techLogos.ts` – banderollen där teknikerna rullar förbi, och bladet med alla som glider upp när man trycker på den

**Om mig**

- `src/components/About.tsx` – porträttet och texten om mig
- `src/assets/portrait/` – porträttet, och en liten rund bild till headern och visitkortet

**Projekt, kontakt och sidfot**

- `src/components/Projects.tsx` och `projectList.ts` – projekten. Texterna, länkarna och bilderna står i `projectList.ts`
- `src/assets/projects/` – skärmbilderna till projekten
- `src/components/Closing.tsx` – avslutningen, med visitkortet
- `src/components/Footer.tsx` och `Horizon.tsx` – sidfoten, och jorden vid horisonten
- `src/components/Encore.tsx` – extranumret under jorden: en apa hoppar upp i en ring, och sidan åker ner med den
- `src/components/Monkey.tsx`, `MonkeyFront.tsx`, `MonkeySide.tsx` och `MonkeyParts.tsx` – apan, tecknad i SVG framifrån och från sidan
- `src/components/monkeyActs.ts`, `monkeySwing.ts` och `monkeyFlip.ts` – apans två nummer: greppet med handen och volten med svansen
- `src/components/monkeyPose.ts` och `monkeyRig.ts` – vad en hållning är, och koden som flyttar teckningens delar dit

**Runt omkring**

- `tests/` och `playwright.config.ts` – testerna som kör sidan i riktiga webbläsare
- `.github/workflows/ci.yml` – kontrollerna som körs vid varje ändring
- `docs/` – bilderna i den här filen
- `public/` – statiska filer: favicon och bilden som visas när länken delas
- `.env` – adressen där sidan ligger, som delningsbilden behöver. Tom här, eftersom den sätts där sidan byggs
- `vercel.json` – hur länge besökarens webbläsare får spara sidans filer när den ligger på Vercel

</details>

## Vad som är kvar

Sidan är publicerad. Det som återstår står som [ärenden](https://github.com/WretenbergAnton/portfolio-v2/issues), samlade under milstolpen [v1.0.0 – Launch](https://github.com/WretenbergAnton/portfolio-v2/milestone/3).
