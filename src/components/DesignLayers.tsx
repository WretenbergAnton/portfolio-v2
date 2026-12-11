/**
 * Lagren som ett gränssnitt byggs av, uppifrån och ner, med färgen från index.css som bär upp
 * vart och ett. Utkast – byt mot dina egna ord.
 */
const layers = [
  { name: 'Accent', use: 'knappar och det som ska synas', color: 'linear-gradient(135deg, var(--accent), var(--accent-deep))' },
  { name: 'Text', use: 'rubrik, brödtext och bildtext', color: 'var(--text)' },
  { name: 'Yta', use: 'rutor och blad', color: 'var(--surface)' },
  { name: 'Bakgrund', use: 'sidans botten', color: 'var(--background)' },
]

/**
 * Ett litet gränssnitt isärdraget i sina lager, sett snett uppifrån: botten, ytorna, texten och
 * accentfärgen överst. Lagren har sidans egna färger, så de byts när sidan byter mellan ljust och mörkt. De glider isär när
 * rutan kommer in i fönstret och vrider sig efter pekaren (Skills.css).
 */
export function DesignLayers() {
  return (
    <div className="layers">
      <div className="layers__scene" aria-hidden="true">
        <div className="layers__stack">
          <span className="layers__plate layers__plate--background" />
          <span className="layers__plate layers__plate--surface">
            <i />
            <i />
          </span>
          <span className="layers__plate layers__plate--text">
            <i />
            <i />
            <i />
            <i />
          </span>
          <span className="layers__plate layers__plate--accent">
            <i />
            <i />
          </span>
        </div>
      </div>

      <ul className="layers__legend">
        {layers.map((layer) => (
          <li key={layer.name}>
            <span className="layers__dot" style={{ background: layer.color }} />
            <strong>{layer.name}</strong>
            <span>{layer.use}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
