/**
 * Section artwork.
 *
 * One line motif per section, drawn at low opacity in the accent colour and
 * masked toward the outer edge so it never sits under body text. The layer
 * carries no semantics, so it is hidden from assistive technology.
 *
 * The drift is not set here. It comes from the ScrollRig, which writes
 * --par on the parent section and --pw as the weight in px. CSS does the
 * rest:
 *
 *   transform: translate3d(0, calc(var(--par, 0) * var(--pw, 0px)), 0)
 *
 * That keeps one number per section instead of a drift distance in both
 * the stylesheet and the component.
 */

const VIEW = '0 0 400 400'

/** Deterministic pseudo-random, so server and client markup match. */
const wobble = (seed: number) => {
  const x = Math.sin(seed * 12.9898) * 43758.5453
  return x - Math.floor(x)
}

function Constellation() {
  const rings = [64, 106, 148, 192]
  const dots: { cx: number; cy: number; r: number }[] = []
  for (let i = 0; i < 26; i++) {
    const ring = rings[i % rings.length]
    const angle = wobble(i + 1) * Math.PI * 2
    dots.push({
      cx: 200 + Math.cos(angle) * ring,
      cy: 200 + Math.sin(angle) * ring,
      r: i % 5 === 0 ? 2.4 : 1.2,
    })
  }
  return (
    <>
      <circle cx="200" cy="200" r={192} strokeDasharray="1.5 7" />
      {rings.slice(0, 3).map((r) => (
        <circle key={r} cx="200" cy="200" r={r} />
      ))}
      <circle cx="200" cy="200" r="2.6" fill="currentColor" stroke="none" />
      {dots.map((d, i) => (
        <circle key={i} {...d} fill="currentColor" stroke="none" />
      ))}
    </>
  )
}

function Network() {
  const nodes = [
    { x: 96, y: 84 },
    { x: 268, y: 66 },
    { x: 316, y: 214 },
    { x: 172, y: 196 },
    { x: 84, y: 296 },
    { x: 268, y: 330 },
  ]
  const edges: [number, number][] = [
    [0, 3], [1, 3], [2, 3], [3, 4], [3, 5], [1, 2], [4, 5], [0, 4],
  ]
  return (
    <>
      {edges.map(([a, b], i) => (
        <line key={i} x1={nodes[a].x} y1={nodes[a].y} x2={nodes[b].x} y2={nodes[b].y} />
      ))}
      {nodes.map((n, i) => (
        <circle
          key={i}
          cx={n.x}
          cy={n.y}
          r={i === 3 ? 6 : 3}
          fill="var(--bg)"
        />
      ))}
    </>
  )
}

function Grid() {
  const cells: { x: number; y: number; s: number }[] = []
  for (let row = 0; row < 7; row++) {
    for (let col = 0; col < 7; col++) {
      const v = wobble(row * 7 + col + 3)
      if (v < 0.42) continue
      cells.push({ x: 48 + col * 44, y: 48 + row * 44, s: 10 + v * 24 })
    }
  }
  return (
    <>
      {cells.map((c, i) => (
        <rect key={i} x={c.x} y={c.y} width={c.s} height={c.s} rx="2" />
      ))}
    </>
  )
}

function Matrix() {
  const cells: { cx: number; cy: number; r: number; on: boolean }[] = []
  for (let col = 0; col < 20; col++) {
    for (let row = 0; row < 14; row++) {
      const v = wobble(col * 14 + row + 7)
      cells.push({
        cx: 20 + col * 20,
        cy: 40 + row * 20,
        r: 2 + v * 3.4,
        on: v > 0.28,
      })
    }
  }
  return (
    <>
      {cells.map((c, i) =>
        c.on ? (
          <circle key={i} cx={c.cx} cy={c.cy} r={c.r} fill="currentColor" stroke="none" />
        ) : (
          <circle key={i} cx={c.cx} cy={c.cy} r={1.4} />
        )
      )}
    </>
  )
}

function Pareto() {
  const pts: { x: number; y: number }[] = []
  for (let i = 0; i < 22; i++) {
    const x = 40 + i * 15
    const y = 340 - Math.pow(i / 21, 1.6) * 260 - wobble(i + 11) * 26
    pts.push({ x, y: Math.max(48, y) })
  }
  const path = pts.map((p, i) => `${i ? 'L' : 'M'}${p.x} ${p.y}`).join(' ')
  return (
    <>
      <path d={path} />
      {pts.filter((_, i) => i % 2 === 0).map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r="2" fill="currentColor" stroke="none" />
      ))}
      <line x1="40" y1="356" x2="360" y2="356" />
    </>
  )
}

function Spark() {
  const stars: { x: number; y: number; s: number }[] = []
  for (let i = 0; i < 14; i++) {
    stars.push({
      x: 46 + wobble(i + 17) * 300,
      y: 46 + wobble(i + 41) * 300,
      s: 7 + wobble(i + 61) * 12,
    })
  }
  return (
    <>
      {stars.map((s, i) => (
        <path
          key={i}
          d={`M${s.x} ${s.y - s.s} L${s.x + s.s * 0.24} ${s.y - s.s * 0.24} L${s.x + s.s} ${s.y} L${s.x + s.s * 0.24} ${s.y + s.s * 0.24} L${s.x} ${s.y + s.s} L${s.x - s.s * 0.24} ${s.y + s.s * 0.24} L${s.x - s.s} ${s.y} L${s.x - s.s * 0.24} ${s.y - s.s * 0.24} Z`}
        />
      ))}
    </>
  )
}

function Seal() {
  const ticks: number[] = []
  for (let i = 0; i < 36; i++) ticks.push(i * 10)
  return (
    <>
      <circle cx="200" cy="200" r="168" />
      <circle cx="200" cy="200" r="150" strokeDasharray="3 6" />
      <circle cx="200" cy="200" r="112" />
      <circle cx="200" cy="200" r="96" strokeDasharray="1.5 6" />
      {ticks.map((deg) => (
        <line
          key={deg}
          x1="200"
          y1="32"
          x2="200"
          y2="48"
          transform={`rotate(${deg} 200 200)`}
        />
      ))}
    </>
  )
}

function Lines() {
  const rows: { y: number; w: number }[] = []
  for (let i = 0; i < 12; i++) {
    rows.push({ y: 48 + i * 28, w: 90 + wobble(i + 5) * 250 })
  }
  return (
    <>
      {rows.map((r, i) => (
        <line key={i} x1="48" y1={r.y} x2={48 + r.w} y2={r.y} />
      ))}
    </>
  )
}

export type ArtVariant =
  | 'constellation'
  | 'network'
  | 'grid'
  | 'matrix'
  | 'pareto'
  | 'spark'
  | 'seal'
  | 'lines'

const MOTIFS: Record<ArtVariant, () => React.JSX.Element> = {
  constellation: Constellation,
  network: Network,
  grid: Grid,
  matrix: Matrix,
  pareto: Pareto,
  spark: Spark,
  seal: Seal,
  lines: Lines,
}

export default function SectionArt({ variant }: { variant: ArtVariant }) {
  const Motif = MOTIFS[variant]
  return (
    <div className="par-art" aria-hidden="true">
      <svg viewBox={VIEW} preserveAspectRatio="xMidYMid slice" fill="none" stroke="currentColor" strokeWidth="1">
        <Motif />
      </svg>
    </div>
  )
}
