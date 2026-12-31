import { markMoment } from '../../game/systems/moments'
import { useState } from 'react'
import { Person } from '../shared'

const petals = Array.from({ length: 12 }, (_, i) => i * 30)

function Bouquet() {
  return (
    <g>
      {[[-20, -12], [20, -14], [0, 6]].map(([x, y]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          {petals.map((a) => <ellipse key={a} cy="-13" rx="4.5" ry="9" fill="#ffcc33" transform={`rotate(${a})`} />)}
          <circle r="8" fill="#6b3f22" />
        </g>
      ))}
      {[[0, -28], [-32, 8], [31, 6], [-12, 18], [14, 18]].map(([x, y]) => (
        <g key={`${x}${y}`}><circle cx={x} cy={y} r="8" fill="#d9536f" /><circle cx={x} cy={y} r="4" fill="#f3b6c0" /></g>
      ))}
      <path d="M-38 16 Q0 34 38 16 L9 68 H-9Z" fill="#e8d2a6" stroke="#b9975f" strokeWidth="2" />
      <path d="M-11 48 H11 M0 48 l-14 16 M0 48 l14 16" stroke="#d9536f" strokeWidth="5" fill="none" strokeLinecap="round" />
    </g>
  )
}

/** After the dance, he gives her flowers. */
export function Gifts({ onClose, required = false }: { onClose: () => void; required?: boolean }) {
  const [taken, setTaken] = useState(false)

  return (
    <>
      <svg viewBox="0 0 360 260" className="couple" aria-hidden="true">
        {Array.from({ length: 34 }, (_, i) => <circle key={i} className="lamp" cx={(i * 97) % 360} cy={(i * 37) % 170} r="1.6" fill="#fff4d6" style={{ animationDelay: `${(i % 6) * 0.25}s` }} />)}
        <g transform="translate(135 235)"><Person who="palak" /></g>
        <g transform="translate(228 235)"><Person who="abhyam" /></g>
        {taken
          ? <g transform="translate(132 180) scale(.6)"><Bouquet /></g>
          : <g transform="translate(196 165) scale(.75)"><g className="offer"><Bouquet /></g></g>}
      </svg>
      <p role="status">{taken ? "They look pretty, don't they? Although, I think you make them look even better." : "Wait, I have something for you. I thought I'd get you some flowers. Here, these are yours."}</p>
      {!taken && <button type="button" className="fun-primary" onClick={() => { markMoment('bouquet'); setTaken(true) }}>Take the flowers</button>}
      {(taken || !required) && <button type="button" className="bakery-secondary" onClick={onClose}>{taken ? 'Stay close, then head home' : 'Close'}</button>}
    </>
  )
}
