import { useState } from 'react'
import { createPortal } from 'react-dom'
import { Person } from '../shared'
import './treats.css'

export type Treat = { name: string; icon: string; line: string; favourite?: boolean; after?: string[] }

export function Treats({ title, items }: { title: string; items: Treat[] }) {
  const [chosen, setChosen] = useState<Treat | null>(null)
  const [bites, setBites] = useState(0)

  return (
    <section className="treats">
      <h3>{title}</h3>
      <div>
        {items.map((item) => (
          <button key={item.name} type="button" className={item.favourite ? 'favourite' : ''} onClick={() => { setChosen(item); setBites(0) }}>
            <span>{item.icon}</span>{item.name}{item.favourite && ' ♥'}
          </button>
        ))}
      </div>
      {chosen && createPortal(
        <div className="treat-stage" role="dialog" aria-label={`Sharing ${chosen.name}`}>
          <h2>{chosen.name}</h2>
          <svg viewBox="0 0 280 180" aria-hidden="true">
            <g transform="translate(80 160)"><Person who="palak" /></g>
            <g transform="translate(200 160)"><Person who="abhyam" /></g>
            <rect x="30" y="112" width="220" height="12" rx="6" fill="#8f6047" />
            <path d="M140 122V178" stroke="#8f6047" strokeWidth="10" />
            <text x="140" y="108" textAnchor="middle" fontSize={46 - bites * 12}>{bites < 3 ? chosen.icon : ''}</text>
            {bites > 0 && <text key={bites} className="love-pop" x="140" y="40" textAnchor="middle" fontSize="28" fill="#ff8fa8">♥</text>}
          </svg>
          <p role="status">{bites === 0 ? chosen.line : chosen.after?.[bites - 1] ?? (bites < 3 ? chosen.line : 'All gone. Same time again?')}</p>
          {bites < 3 && <button type="button" className="fun-primary" onClick={() => setBites(bites + 1)}>Take a bite together</button>}
          <button type="button" className="bakery-secondary" onClick={() => setChosen(null)}>Back</button>
        </div>,
        document.body,
      )}
    </section>
  )
}
