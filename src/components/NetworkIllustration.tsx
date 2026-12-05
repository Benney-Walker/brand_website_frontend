import whiteLogoUrl from '../assets/bynex-logo-white.png'
import styles from './NetworkIllustration.module.css'

const VIEW_BOX_WIDTH = 440
const VIEW_BOX_HEIGHT = 520
const HUB_X = 220
const HUB_Y = 250
const HUB_RADIUS = 54
const HUB_HALO_RADIUS = 86
const LOGO_HEIGHT = 50
// The logo image is taller than it is wide (267 x 318).
const LOGO_WIDTH = Math.round((LOGO_HEIGHT * 267) / 318)
const NODE_RADIUS = 24
const NODE_DOT_RADIUS = 7
const GRADIENT_ID = 'bynex-hub-gradient'

// Each node stands for one credit union tied to the Bynex Labs hub.
const CREDIT_UNION_NODES = [
  { x: 86, y: 96 },
  { x: 356, y: 110 },
  { x: 392, y: 300 },
  { x: 330, y: 446 },
  { x: 108, y: 432 },
  { x: 44, y: 262 },
] as const

export function NetworkIllustration() {
  return (
    <svg
      className={styles.illustration}
      viewBox={`0 0 ${VIEW_BOX_WIDTH} ${VIEW_BOX_HEIGHT}`}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={GRADIENT_ID} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#0840F3" />
          <stop offset="0.45" stopColor="#0256F5" />
          <stop offset="1" stopColor="#008FF8" />
        </linearGradient>
      </defs>

      {CREDIT_UNION_NODES.map((node) => (
        <line key={`link-${node.x}`} x1={HUB_X} y1={HUB_Y} x2={node.x} y2={node.y} className={styles.link} />
      ))}

      <circle cx={HUB_X} cy={HUB_Y} r={HUB_HALO_RADIUS} className={styles.halo} />
      <circle cx={HUB_X} cy={HUB_Y} r={HUB_RADIUS} fill={`url(#${GRADIENT_ID})`} />
      <image
        href={whiteLogoUrl}
        x={HUB_X - LOGO_WIDTH / 2}
        y={HUB_Y - LOGO_HEIGHT / 2}
        width={LOGO_WIDTH}
        height={LOGO_HEIGHT}
      />

      {CREDIT_UNION_NODES.map((node, index) => (
        <g key={`node-${node.x}`}>
          <circle cx={node.x} cy={node.y} r={NODE_RADIUS} className={styles.node} />
          <circle
            cx={node.x}
            cy={node.y}
            r={NODE_DOT_RADIUS}
            className={index % 2 === 0 ? styles.dotRoyal : styles.dotAzure}
          />
        </g>
      ))}
    </svg>
  )
}
