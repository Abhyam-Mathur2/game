import { useState } from 'react'
import { controls, route } from '../../data/howToPlay'

export function HowToPlay() {
  const [open, setOpen] = useState(false)
  return (
    <div style={{ position: 'relative' }}>
      <button type="button" onClick={() => setOpen(!open)} style={{ minHeight: 42, padding: '6px 10px', border: '2px solid #4b3428', borderRadius: 6, background: '#fff4d6', color: '#4b3428', cursor: 'pointer' }}>
        {open ? 'Close help' : '? How to play'}
      </button>
      {open && (
        <div style={{ position: 'absolute', top: 48, left: 0, width: 'min(280px, 70vw)', zIndex: 5, padding: 12, border: '2px solid #4b3428', borderRadius: 8, background: '#fff4d6', color: '#4b3428' }}>
          <p>{route}</p>
          <p>{controls}</p>
        </div>
      )}
    </div>
  )
}
