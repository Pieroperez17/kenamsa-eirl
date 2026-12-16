import { DEFAULT_DRAWING, DRAWINGS } from '../lib/drawings'

const points = (list) => list.map((point) => point.join(',')).join(' ')

function Extrusion({ section, depth: [dx, dy] }) {
  // Solo las caras que miran hacia la profundidad son visibles; las más lejanas se pintan después.
  const faces = section
    .map((a, index) => {
      const b = section[(index + 1) % section.length]
      const facing = (b[1] - a[1]) * dx - (b[0] - a[0]) * dy
      return { a, b, facing, position: (a[0] + b[0]) * dx + (a[1] + b[1]) * dy }
    })
    .filter((face) => face.facing > 0)
    .sort((first, second) => first.position - second.position)
  return (
    <>
      {faces.map(({ a, b }) => (
        <polygon className="drawing-side" key={points([a, b])} points={points([a, b, [b[0] + dx, b[1] + dy], [a[0] + dx, a[1] + dy]])} />
      ))}
      <polygon className="drawing-front" points={points(section)} />
    </>
  )
}

export default function Drawing({ type }) {
  const drawing = DRAWINGS[type] ?? DRAWINGS[DEFAULT_DRAWING]
  if (drawing.path) {
    return <svg className="drawing" viewBox={drawing.viewBox} aria-hidden="true"><path className="drawing-line" d={drawing.path} /></svg>
  }
  const { depth: [dx, dy], sections } = drawing
  const all = sections.flat()
  const width = Math.max(...all.map(([x]) => x)) + dx
  const height = Math.max(...all.map(([, y]) => y)) - dy
  return (
    <svg className="drawing" viewBox={`-2 ${dy - 2} ${width + 4} ${height + 4}`} aria-hidden="true">
      {sections.map((section) => <Extrusion key={points(section)} section={section} depth={drawing.depth} />)}
    </svg>
  )
}
