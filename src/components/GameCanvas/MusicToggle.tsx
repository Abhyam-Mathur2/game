import { useEffect, useState } from 'react'
import { startAmbient, stopAmbient } from '../../game/systems/ambientMusic'

export function MusicToggle() {
  const [on, setOn] = useState(true)

  useEffect(() => {
    // Browsers only allow sound after a tap or key press. The dance has its own music.
    let dancing = false
    const begin = () => { if (on && !dancing) startAmbient() }
    const leave = () => { dancing = false; begin() }
    const dance = () => { dancing = true; stopAmbient() }
    window.addEventListener('pointerdown', begin)
    window.addEventListener('keydown', begin)
    window.addEventListener('game-scene-change', leave)
    window.addEventListener('game-dance-start', dance)
    return () => {
      window.removeEventListener('pointerdown', begin)
      window.removeEventListener('keydown', begin)
      window.removeEventListener('game-scene-change', leave)
      window.removeEventListener('game-dance-start', dance)
      stopAmbient()
    }
  }, [on])

  return (
    <button
      type="button"
      onPointerDown={(event) => event.stopPropagation()}
      onClick={() => {
        if (on) stopAmbient()
        else startAmbient()
        setOn(!on)
      }}
      style={{ minHeight: 42, padding: '6px 10px', border: '2px solid #4b3428', borderRadius: 6, background: '#fff4d6', color: '#4b3428', cursor: 'pointer' }}
    >
      {on ? '♫ Music on' : '♫ Music off'}
    </button>
  )
}
