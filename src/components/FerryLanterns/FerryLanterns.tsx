import { markMoment } from '../../game/systems/moments'
import { useEffect, useState } from 'react'
import { LanternSky } from '../DanceGarden/LanternSky'
import '../DanceGarden/danceStage.css'

/** Opens after the last line of the ferry ride. */
export function FerryLanterns() {
  const [open, setOpen] = useState(false)
  const [released, setReleased] = useState(false)

  useEffect(() => {
    let timer: number | undefined
    const show = () => {
      window.clearTimeout(timer)
      // Leave time to read the last line first.
      timer = window.setTimeout(() => {
        setReleased(false)
        setOpen(true)
      }, 3000)
    }
    window.addEventListener('ferry-lanterns', show)
    return () => {
      window.removeEventListener('ferry-lanterns', show)
      window.clearTimeout(timer)
    }
  }, [])

  if (!open) return null

  return (
    <div className="dance-stage" role="dialog" aria-label="Wish lanterns">
      <LanternSky released={released} />
      <p role="status">{released ? "Look at them! I hope we see a sky full of real lanterns together one day, and have a thousand more moments like this." : "Okay... I have something special planned here. Let's release these lanterns together. Make a wish, and I'll make one too."}</p>
      {!released && <button type="button" className="fun-primary" onClick={() => { markMoment('lanterns'); setReleased(true) }}>Let it go</button>}
      {released && <button type="button" className="bakery-secondary" onClick={() => setOpen(false)}>Head back together</button>}
    </div>
  )
}
