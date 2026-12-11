import { useEffect, useRef } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import { readGlobePalette, watchGlobePalette } from './globePalette'
import { BASEMAP, MAP_STYLE } from './mapLook'
import { PLACES } from './route'
import type { Coordinates } from './route'
import './AppScreens.css'

/**
 * Så ser Toli ut: en telefon med tre av appens vyer som sidor på skärmen, återskapade i HTML och
 * CSS efter appens design. De är bilder att titta på och inte appen själv, så inget i dem går att
 * trycka på. Resan, namnen och meddelandena är påhittade exempel, och fotona är ritade motiv i
 * stället för appens foton.
 *
 * Alla mått i vyerna är i appens punkter, räknade mot en skärm som är 390 punkter bred, så att de
 * kan visas i vilken storlek som helst (se --pt i AppScreens.css).
 */

type AppScreenId = 'rutten' | 'dagsprogrammet' | 'chatten'

/** Vyerna i den ordning de ligger som sidor på telefonens skärm. */
const APP_SCREENS: AppScreenId[] = ['rutten', 'dagsprogrammet', 'chatten']

const SCREEN = { width: 390, height: 844 }

/* Ritade motiv i stället för foton */

type SceneKind = 'sea' | 'hills' | 'city' | 'sand'

/**
 * Ett litet landskap: himmel, sol och två åsar. Färgerna hör till motivet (AppScreens.css).
 * `wide` är utsnittet för en liggande bild, där åsarna annars hamnar utanför.
 */
function Scene({ kind, wide = false }: { kind: SceneKind; wide?: boolean }) {
  return (
    <svg
      className={`scene scene--${kind}`}
      viewBox={wide ? '0 34 120 70' : '0 0 120 120'}
      preserveAspectRatio="xMidYMid slice"
    >
      <circle className="scene__sun" cx="88" cy={wide ? 50 : 40} r={wide ? 5 : 9} />
      <path className="scene__far" d="M0 80C22 62 40 68 58 76S96 60 120 72V120H0Z" />
      <path className="scene__near" d="M0 98C26 84 52 94 76 90S106 84 120 92V120H0Z" />
    </svg>
  )
}

/* Symboler */

function Icon({ children, filled = false }: { children: ReactNode; filled?: boolean }) {
  return (
    <svg
      className="app-icon"
      viewBox="0 0 24 24"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  )
}

const chevronLeft = <path d="M14.5 5.5 8 12l6.5 6.5" />
const chevronRight = <path d="M9.5 5.5 16 12l-6.5 6.5" />
const house = <path d="M4 11.2 12 4l8 7.2V20h-5.4v-5.2H9.4V20H4Z" />
const map = <path d="M9 4.5 3.5 6.5v13L9 17.5l6 2 5.5-2v-13L15 6.5Zm0 0v13m6-11v13" />
const bubbles = (
  <>
    <path d="M3.5 6.6a2.6 2.6 0 0 1 2.6-2.6h6.8a2.6 2.6 0 0 1 2.6 2.6v3.8a2.6 2.6 0 0 1-2.6 2.6H8.6L5.5 15.5V13a2.6 2.6 0 0 1-2-2.6Z" />
    <path d="M18.2 9.2a2.6 2.6 0 0 1 2.3 2.6v3.4a2.6 2.6 0 0 1-2 2.5v2.3L15.8 18h-3" />
  </>
)
const person = (
  <>
    <circle cx="12" cy="12" r="8.6" />
    <circle cx="12" cy="9.8" r="2.9" />
    <path d="M6.4 18.3a6.2 6.2 0 0 1 11.2 0" />
  </>
)
const photos = (
  <>
    <rect x="3.5" y="7.5" width="13.5" height="11" rx="2.4" />
    <path d="M7.5 4.5h10.6a2.4 2.4 0 0 1 2.4 2.4v8.6M6.5 16l3-3 2.4 2.2 1.8-1.6" />
  </>
)
const arrowUp = <path d="M12 19V5.5M6.5 11 12 5.5 17.5 11" />
const check = <path d="m5 12.5 4.4 4.4L19 7.4" />

/* Det som är gemensamt för vyerna */

/** Raden överst på en telefon: klockan, nätet och batteriet. */
function StatusBar() {
  return (
    <div className="app-status">
      <span>9:41</span>
      <svg viewBox="0 0 46 14" fill="currentColor">
        <path d="M8 3.2a8.6 8.6 0 0 1 6 2.5l-1.3 1.4a6.7 6.7 0 0 0-9.4 0L2 5.7a8.6 8.6 0 0 1 6-2.5Zm0 3.7a5 5 0 0 1 3.5 1.4l-1.4 1.4a3 3 0 0 0-4.2 0L4.5 8.3A5 5 0 0 1 8 6.9Zm0 3.5 1.4 1.5L8 13.3l-1.4-1.4Z" />
        <rect x="20.6" y="1.6" width="21" height="10.8" rx="3.2" fill="none" stroke="currentColor" opacity="0.4" />
        <rect x="22.2" y="3.2" width="17.8" height="7.6" rx="1.8" />
        <rect x="42.8" y="5" width="1.6" height="4" rx="0.8" opacity="0.45" />
      </svg>
    </div>
  )
}

/** Växeln mellan resans två vyer, som svävar över foten av skärmen. */
function ViewSwitch({ selected }: { selected: 'Dagar' | 'Karta' }) {
  return (
    <div className="app-switch">
      {(['Dagar', 'Karta'] as const).map((view) => (
        <span key={view} className={view === selected ? 'app-switch__half app-switch__half--selected' : 'app-switch__half'}>
          {view}
        </span>
      ))}
    </div>
  )
}

function TabBar({ selected }: { selected: string }) {
  const tabs = [
    { name: 'Hem', icon: house },
    { name: 'Resan', icon: map },
    { name: 'Chatt', icon: bubbles, unread: 3 },
    { name: 'Profil', icon: person },
  ]
  return (
    <div className="app-tabs">
      {tabs.map((tab) => (
        <span key={tab.name} className={tab.name === selected ? 'app-tabs__tab app-tabs__tab--selected' : 'app-tabs__tab'}>
          <Icon>{tab.icon}</Icon>
          {tab.unread ? <i>{tab.unread}</i> : null}
          {tab.name}
        </span>
      ))}
    </div>
  )
}

/* Rutten: resan på en karta, med stoppen som en rad kort under */

/** Exempelresans stopp i appen: fyra av resmålen på jordgloben. */
const TOUR: { name: string; at: Coordinates; scene: SceneKind }[] = (
  [
    ['Bangkok', 'city'],
    ['Bali', 'sea'],
    ['Sydney', 'sand'],
    ['Tokyo', 'hills'],
  ] as const
).map(([name, scene]) => ({ name, scene, at: PLACES.find((place) => place.name === name)!.at }))

/** Stoppet där gruppen är nu. Sträckorna fram till det är resta. */
const HERE = 1

/** Kartans utsnitt: mittpunkt och zoom på en skärm som är 390 punkter bred, valda så att rutten ligger över korten. */
const MAP = { longitude: 125.9, latitude: -21.2, zoom: 1.5 }

const token = import.meta.env.VITE_MAPBOX_TOKEN

/** Var på skärmen en plats ligger, i punkter. Samma projektion som kartan: Mercator, där världen är 512 punkter bred vid zoom 0. */
const worldSize = 512 * 2 ** MAP.zoom
const mercator = (latitude: number) => Math.log(Math.tan(Math.PI / 4 + (latitude * Math.PI) / 360))
function onMap([longitude, latitude]: Coordinates) {
  return {
    x: SCREEN.width / 2 + ((longitude - MAP.longitude) / 360) * worldSize,
    y: SCREEN.height / 2 - ((mercator(latitude) - mercator(MAP.latitude)) / (2 * Math.PI)) * worldSize,
  }
}

/**
 * Kartan bakom rutten: Mapbox, med samma utseende och ljus som jordgloben. Den står stilla och
 * går inte att röra. Linjen och nålarna ritas ovanpå av RouteScreen, på de platser som onMap ger,
 * så kartan hålls på samma utsnitt hur stor skärmen än visas. Utan token, eller om kartan inte
 * går att visa, syns bara havets färg.
 */
function RouteMap() {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container || !token) return

    let disposed = false
    let dispose = () => {}

    const start = async () => {
      const [{ default: mapboxgl }] = await Promise.all([
        import('mapbox-gl'),
        import('mapbox-gl/dist/mapbox-gl.css'),
      ])
      if (disposed || !mapboxgl.supported()) return

      // Utsnittet är valt för en skärm på 390 punkter. På en annan bredd zoomas kartan lika mycket.
      const zoom = () => MAP.zoom + Math.log2(Math.max(container.clientWidth, 1) / SCREEN.width)
      let light = readGlobePalette().light

      const map = new mapboxgl.Map({
        container,
        accessToken: token,
        style: MAP_STYLE,
        config: { basemap: { ...BASEMAP, lightPreset: light } },
        projection: 'mercator',
        center: [MAP.longitude, MAP.latitude],
        zoom: zoom(),
        interactive: false,
        attributionControl: false,
        fadeDuration: 0,
      })
      map.addControl(new mapboxgl.AttributionControl({ compact: true }), 'bottom-right')

      const resizeObserver = new ResizeObserver(() => {
        map.resize()
        map.jumpTo({ zoom: zoom() })
      })
      resizeObserver.observe(container)

      const stopWatchingPalette = watchGlobePalette((palette) => {
        if (palette.light === light) return
        light = palette.light
        map.setConfigProperty('basemap', 'lightPreset', light)
      })

      dispose = () => {
        stopWatchingPalette()
        resizeObserver.disconnect()
        map.remove()
      }
    }

    start().catch(() => {})

    return () => {
      disposed = true
      dispose()
    }
  }, [])

  return <div ref={containerRef} className="app-route__gl" />
}

const PINS = TOUR.map((stop) => ({ ...stop, ...onMap(stop.at) }))

/** Varje sträcka som en mjuk båge mellan två stopp. */
const LEGS = PINS.slice(1).map((to, index) => {
  const from = PINS[index]
  const bend = 0.16
  const middleX = (from.x + to.x) / 2 + (to.y - from.y) * bend
  const middleY = (from.y + to.y) / 2 - (to.x - from.x) * bend
  return {
    travelled: index < HERE,
    path: `M${from.x.toFixed(1)} ${from.y.toFixed(1)}Q${middleX.toFixed(1)} ${middleY.toFixed(1)} ${to.x.toFixed(1)} ${to.y.toFixed(1)}`,
  }
})

function RouteScreen({ withMap }: { withMap: boolean }) {
  const here = TOUR[HERE]
  return (
    <div className="app__ui app-route">
      <div className="app-route__map">
        {withMap ? <RouteMap /> : null}
        <svg viewBox={`0 0 ${SCREEN.width} ${SCREEN.height}`} preserveAspectRatio="none">
          {LEGS.map((leg) => (
            <path key={leg.path} d={leg.path} className={leg.travelled ? 'app-route__leg' : 'app-route__leg app-route__leg--ahead'} />
          ))}
        </svg>
        {PINS.map((pin, index) => (
          <div
            key={pin.name}
            className={index === HERE ? 'app-pin app-pin--here' : 'app-pin'}
            style={{ left: `${(pin.x / SCREEN.width) * 100}%`, top: `${(pin.y / SCREEN.height) * 100}%` }}
          >
            <span className="app-pin__photo">
              <Scene kind={pin.scene} />
            </span>
            <span className="app-pin__name">{pin.name}</span>
          </div>
        ))}
      </div>
      <StatusBar />

      <div className="app-stops">
        <div className="app-stops__card" />
        <div className="app-stops__card">
          <span className="app-stops__thumb">
            <Scene kind={here.scene} />
          </span>
          <span className="app-stops__text">
            <span className="app-eyebrow">Ni är här</span>
            <b>{here.name}</b>
            <span>14 till 18 mars</span>
            <span>Flyg från {TOUR[HERE - 1].name}</span>
          </span>
          <Icon>{chevronRight}</Icon>
        </div>
        <div className="app-stops__card">
          <span className="app-stops__thumb">
            <Scene kind={TOUR[HERE + 1].scene} />
          </span>
        </div>
      </div>

      <ViewSwitch selected="Karta" />
      <span className="app-home" />
    </div>
  )
}

/* Dagsprogrammet: resans vecka, och den valda dagen under den */

const WEEK = [
  { letter: 'M', date: 15 },
  { letter: 'T', date: 16 },
  { letter: 'O', date: 17 },
  { letter: 'T', date: 18 },
  { letter: 'F', date: 19 },
  { letter: 'L', date: 20 },
  { letter: 'S', date: 21 },
]
const TODAY = 16

const PLAN = ['Frukost på hotellet', 'Vandring bland risfälten kl 09:30', 'Lunch i Ubud', 'Middag tillsammans kl 19:00']

function DaysScreen() {
  return (
    <div className="app__ui app-days">
      <div className="app-week">
        <StatusBar />
        <div className="app-week__top">
          <b>Resan</b>
          <span className="app-face">
            <Scene kind="sea" />
          </span>
        </div>
        <div className="app-week__days">
          {WEEK.map((day) => (
            <span key={day.date} className={day.date === TODAY ? 'app-week__day app-week__day--selected' : 'app-week__day'}>
              <i>{day.letter}</i>
              <b>{day.date}</b>
            </span>
          ))}
        </div>
        <span className="app-week__grabber" />
      </div>

      <div className="app-days__day">
        <Scene kind="hills" wide />
        <span className="app-days__today">Idag</span>
        <span className="app-eyebrow">Dag 6 · tisdag 16 mars</span>
        <b>Ubud och risfälten</b>
      </div>

      <div className="app-plan">
        {PLAN.map((thing) => (
          <span key={thing}>{thing}</span>
        ))}
      </div>
      <span className="app-days__note">Tiderna är lokal tid på Bali.</span>

      <ViewSwitch selected="Dagar" />
      <TabBar selected="Resan" />
      <span className="app-home" />
    </div>
  )
}

/* Chatten: gruppens chatt */

/** Meddelanden från en person i rad, med ansiktet bredvid det sista. */
function Received({ initials, tone, children }: { initials: string; tone: string; children: ReactNode }) {
  return (
    <div className={`app-chat__group app-chat__group--${tone}`}>
      <span className="app-chat__face">{initials}</span>
      <div>{children}</div>
    </div>
  )
}

function Bubble({ name, time, children }: { name?: string; time: string; children: ReactNode }) {
  return (
    <span className="app-bubble">
      {name ? <b>{name}</b> : null}
      {children}
      <time>{time}</time>
    </span>
  )
}

function ChatScreen() {
  return (
    <div className="app__ui app-chat">
      <span className="app-chat__pattern" />
      <StatusBar />
      <div className="app-chat__bar">
        <span className="app-round">
          <Icon>{chevronLeft}</Icon>
        </span>
        <span className="app-chat__title">
          <b>Jorden runt</b>
          <span>Gruppen</span>
        </span>
        <span className="app-face">
          <Scene kind="sea" />
        </span>
      </div>

      <div className="app-chat__messages">
        <span className="app-chat__day">Idag</span>
        <Received initials="T" tone="brand">
          <Bubble name="tolitravels" time="08:12">
            Samling i lobbyn kl 9. Ta med badkläder!
          </Bubble>
        </Received>
        <Received initials="ML" tone="pink">
          <Bubble name="Maja Lind" time="08:20">
            Vilken soluppgång i morse!
          </Bubble>
          <Bubble time="08:21">Någon som vill äta lunch i Ubud?</Bubble>
        </Received>
        <span className="app-bubble app-bubble--sent">
          Jag hänger med!
          <time>
            08:24 <Icon>{check}</Icon>
          </time>
        </span>
        <Received initials="EB" tone="orange">
          <Bubble name="Elias Berg" time="08:26">
            Jag också. Ses i lobbyn!
          </Bubble>
        </Received>
      </div>

      <div className="app-chat__composer">
        <span className="app-round">
          <Icon>{photos}</Icon>
        </span>
        <span className="app-chat__field">Meddelande</span>
        <span className="app-round app-round--send">
          <Icon>{arrowUp}</Icon>
        </span>
      </div>
      <span className="app-home" />
    </div>
  )
}

const DESCRIPTIONS: Record<AppScreenId, string> = {
  rutten: 'Rutten i Toli: en karta där resans stopp är fotonålar med en linje emellan, och under den ett kort om stoppet där gruppen är nu.',
  dagsprogrammet: 'Dagsprogrammet i Toli: resans vecka överst, och under den dagens foto, namn och plan.',
  chatten: 'Chatten i Toli: gruppens meddelanden som pratbubblor mot en ljus bakgrund, med ett fält för att skriva längst ner.',
}

type Props = {
  /** Om kartan i ruttvyn ska hämtas. Sätts först när man är på väg in till telefonen. */
  withMap: boolean
}

/**
 * Telefonen med appens vyer som sidor bredvid varandra på skärmen. Vilken sida som syns följer
 * scrollningen (--step, se Inside.css): sidorna glider i sidled, som när man byter sida i en app.
 */
export function AppPhone({ withMap }: Props) {
  return (
    <div className="device">
      <div className="device__body">
        <div className="device__screen">
          {APP_SCREENS.map((id, index) => (
            <div
              key={id}
              className="app"
              role="img"
              aria-label={DESCRIPTIONS[id]}
              style={{ '--at': index + 1 } as CSSProperties}
            >
              {id === 'rutten' ? <RouteScreen withMap={withMap} /> : id === 'dagsprogrammet' ? <DaysScreen /> : <ChatScreen />}
            </div>
          ))}
        </div>
        <div className="device__island" />
      </div>
    </div>
  )
}
