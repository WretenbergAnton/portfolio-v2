# Portfolio v2

Anton Wretenbergs portfolio, byggd med [Vite](https://vite.dev/), [React](https://react.dev/) och TypeScript.

## Kom igång

```bash
npm install
npm run dev
```

Sidan körs sedan på http://localhost:5173.

### Mapbox

Jordgloben i telefonen är en karta från [Mapbox](https://www.mapbox.com/). Kopiera `.env.example` till `.env.local` och fyll i en publik token (börjar med `pk.`). `.env.local` checkas inte in. Utan token visas en ritad jordglob i stället.

När sidan publiceras ska `VITE_MAPBOX_TOKEN` sättas där den byggs. Använd då en egen token som är begränsad till sidans adress, inte kontots standardtoken.

## Kommandon

| Kommando          | Vad det gör                                   |
| ----------------- | --------------------------------------------- |
| `npm run dev`     | Startar utvecklingsservern med hot reload     |
| `npm run build`   | Typkollar och bygger sidan till `dist/`       |
| `npm run preview` | Förhandsvisar den byggda sidan lokalt         |
| `npm run lint`    | Kör Oxlint på koden                           |

## Struktur

- `index.html` – sidans skal, titel och metadata. Läser också in det sparade ljusläget före första bilden
- `src/App.tsx` – sidan: headern, första vyn, det jag kan och fler projekt
- `src/theme.ts` – ljuslägena (Gryning, Dag, Skymning, Natt) och vilket som är valt
- `src/index.css` – typsnitt, och varje ljusläges färger för sidan, rutorna och jordgloben
- `src/components/Header.tsx` – headern som svävar i överkanten och glider upp ur bild när man scrollar nedåt
- `src/components/ThemeMenu.tsx` – menyn i headern där man väljer ljusläge
- `src/components/Hero.tsx` – första vyn: texten om mig, och telefonen som zoomas in när man scrollar
- `src/components/scrollZoom.ts` – inzoomningen: var telefonen, skärmen och globen är för en viss scrollning
- `src/components/Inside.tsx` – det man ser inne i telefonen när man har zoomat in: hur Toli är byggt, i steg som följer scrollningen
- `src/components/AppScreens.tsx` – en telefon med tre av Tolis vyer, återskapade i HTML och CSS som bilder
- `src/components/mapLook.ts` – kartans utseende, gemensamt för jordgloben och kartan i appens ruttvy
- `src/components/Skills.tsx` – det jag är bra på, under första vyn: sju rutor som var och en visar sin sak och lutar sig mot pekaren
- `src/components/DesignLayers.tsx`, `ContrastDemo.tsx`, `MiniMap.tsx`, `CardFlow.tsx`, `Pipeline.tsx`, `Reflow.tsx` och `CodeSample.tsx` – det som rutorna visar: ett gränssnitt isärdraget i sina lager, textens kontrast uträknad på plats, resan på en karta som ligger som en platta i rummet, en rad kort som bläddrar, en pipeline som kör, en sida som läggs om efter bredden och ett utdrag ur sidans egen kod
- `src/components/TechBanner.tsx`, `techs.ts` och `techLogos.ts` – banderollen längst ner där teknikerna rullar förbi med sina loggor, och bladet med alla som glider upp när man trycker på den. Brickorna på bladet vänder sig när man trycker på dem och visar vad jag kan i tekniken
- `src/components/Projects.tsx` och `projectList.ts` – fler projekt, under det jag kan: ett stort med tre skärmbilder som står i en solfjäder, och tre mindre i rad. Texterna, länkarna och bilderna står i `projectList.ts`
- `src/components/Section.css` och `cardMotion.ts` – det som delarna under första vyn har gemensamt: rubriken, rutnätet, rutornas utseende, och hur rutorna tonar in och lutar sig mot pekaren
- `src/assets/projects/` – skärmbilderna till projekten
- `src/components/Phone.tsx` – telefonens ram. Skärmen är ett hål mot himlen bakom
- `src/components/ContactMenu.tsx` – knappen "Kontakta mig" och menyn med sätten att mejla
- `src/components/Menu.css` och `useMenu.ts` – det som de två menyerna har gemensamt
- `src/components/Globe.tsx` – väljer jordglob: kartan från Mapbox, eller den ritade som reserv
- `src/components/MapGlobe.tsx` och `DrawnGlobe.tsx` – de två jordgloberna
- `src/components/globePalette.ts` – jordglobens utseende i det valda ljusläget
- `src/components/route.ts` – resan på globen: resmålen och hur den rör sig
- `src/components/JourneyLeg.tsx` – bildtexten som visar sträckan som ritas just nu
- `public/` – statiska filer som favicon
