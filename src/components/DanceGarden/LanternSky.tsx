import { Person } from '../shared'

const lanterns = Array.from({ length: 70 }, (_, i) => ({
  x: (i * 83) % 360,
  y: 14 + ((i * 47) % 150),
  size: 0.35 + ((i * 7) % 10) / 14,
  delay: 1.5 + ((i * 29) % 70) / 10,
}))

function Lantern() {
  return (
    <g>
      <circle r="17" fill="url(#lantern-glow)" />
      <path d="M-6 -9 Q0 -12 6 -9 L8 8 H-8Z" fill="#ffc56b" />
      <path d="M-8 8 H8" stroke="#e0782f" strokeWidth="2" />
      <ellipse cy="5" rx="4" ry="3" fill="#fff3b0" />
    </g>
  )
}

/** A night lake. When released, theirs rises first and the whole sky follows. */
export function LanternSky({ released }: { released: boolean }) {
  return (
    <svg viewBox="0 0 360 260" className="couple sky-scene" aria-hidden="true">
      <defs>
        <linearGradient id="night" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0b0f33" /><stop offset=".65" stopColor="#3a2b6b" /><stop offset="1" stopColor="#8a4f7d" />
        </linearGradient>
        <radialGradient id="lantern-glow">
          <stop offset="0" stopColor="#ffd27a" stopOpacity=".75" /><stop offset="1" stopColor="#ffb347" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="360" height="190" fill="url(#night)" />
      {Array.from({ length: 40 }, (_, i) => <circle key={i} className="lamp" cx={(i * 97) % 360} cy={(i * 31) % 150} r="1" fill="#fff" style={{ animationDelay: `${(i % 6) * 0.3}s` }} />)}
      <path d="M0 190 L0 168 Q50 150 95 172 T200 170 T290 166 T360 172 V190Z" fill="#171a3d" />
      <rect y="190" width="360" height="70" fill="#141a42" />
      {released && lanterns.map((l, i) => (
        <g key={i} transform={`translate(${l.x} ${l.y}) scale(${l.size})`}>
          <g className="float-up" style={{ animationDelay: `${l.delay}s` }}><Lantern /></g>
        </g>
      ))}
      {released && lanterns.slice(0, 30).map((l, i) => (
        <ellipse key={i} className="shine" cx={l.x} cy={196 + (l.y % 60)} rx={9 * l.size} ry="1.6" fill="#ffc56b" style={{ animationDelay: `${l.delay}s` }} />
      ))}
      <g className="boat">
        <g transform="translate(157 232) scale(.6)"><Person who="palak" /></g>
        <g transform="translate(203 232) scale(.6)"><Person who="abhyam" /></g>
        <path d="M96 208 Q180 228 264 208 Q248 244 214 244 H146 Q112 244 96 208Z" fill="#6b3f2a" stroke="#a96f45" strokeWidth="3" />
        {!released && <g transform="translate(180 185) scale(1.5)"><Lantern /></g>}
      </g>
      {released && <g transform="translate(180 185) scale(1.5)"><g className="ours"><Lantern /></g></g>}
    </svg>
  )
}
