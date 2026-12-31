import { controls, route } from '../../data/howToPlay'
import { useEffect, useState } from 'react'
import type { FriendName } from '../../game/scenes/friends'
import { friendLines } from '../../data/friendLines'

export function FriendTalk() {
  const [name, setName] = useState<FriendName | 'Abhyam' | null>(() => {
    // Greet her once; "Start over" clears this.
    try {
      return localStorage.getItem('our-little-world:welcomed') ? null : 'Abhyam'
    } catch {
      return null
    }
  })
  const [index, setIndex] = useState(0)

  useEffect(() => {
    const talk = (event: Event) => {
      setName((event as CustomEvent<FriendName>).detail)
      setIndex(0)
    }
    window.addEventListener('friend-talk', talk)
    return () => window.removeEventListener('friend-talk', talk)
  }, [])

  if (!name) return null
  const lines = name === 'Abhyam' ? [...friendLines.Abhyam, route, controls] : friendLines[name]
  const last = index === lines.length - 1

  return (
    <div
      role="dialog"
      aria-label={`${name} says`}
      style={{ position: 'fixed', left: '50%', bottom: 90, transform: 'translateX(-50%)', width: 'min(92vw, 480px)', zIndex: 50, padding: 16, border: '3px solid #4b3428', borderRadius: 10, background: '#fff4d6', color: '#4b3428', fontFamily: 'Georgia, serif' }}
    >
      <strong>{name}</strong>
      <p role="status">{lines[index]}</p>
      <button type="button" className="fun-primary" onClick={() => {
        if (!last) return setIndex(index + 1)
        if (name === 'Abhyam') {
          try {
            localStorage.setItem('our-little-world:welcomed', 'yes')
          } catch {
            // She may simply be greeted again.
          }
        }
        setName(null)
      }}>
        {last ? (name === 'Abhyam' ? "Let's go!" : 'Bye!') : 'Next'}
      </button>
    </div>
  )
}
