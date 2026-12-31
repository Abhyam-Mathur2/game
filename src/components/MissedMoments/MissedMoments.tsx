import { useState } from 'react'
import { createPortal } from 'react-dom'
import { loveLetters } from '../../data/loveLetters'
import { readUnlockedLetters, unlockLetter } from '../../game/systems/memoryStore'
import { markMoment, seenMoment } from '../../game/systems/moments'
import { Gifts } from '../DanceGarden/Gifts'
import { LanternSky } from '../DanceGarden/LanternSky'
import '../DanceGarden/danceStage.css'

/** On the way home, shows every letter and moment she has not seen yet. */
export function MissedMoments({ onDone }: { onDone: () => void }) {
  const [queue] = useState(() => {
    const found = readUnlockedLetters()
    return [
      ...loveLetters.filter((letter) => !found.includes(letter.id)).map((letter) => letter.id),
      ...(['bouquet', 'lanterns'] as const).filter((moment) => !seenMoment(moment)),
    ]
  })
  const [index, setIndex] = useState(0)
  const [released, setReleased] = useState(false)
  const current = queue[index]
  const letter = loveLetters.find((item) => item.id === current)

  const next = () => {
    if (letter) {
      const ids = unlockLetter(letter.id)
      window.dispatchEvent(new CustomEvent('love-letter-unlocked', { detail: { ids } }))
    }
    if (index + 1 >= queue.length) onDone()
    else setIndex(index + 1)
  }

  return createPortal(
    <div className="dance-stage" role="dialog" aria-label="Before we get home">
      <h2>Before we get home…</h2>
      {letter && (
        <>
          <h3>💌 {letter.title}</h3>
          <p style={{ maxWidth: 520 }}>{letter.text}</p>
          <button type="button" className="fun-primary" onClick={next}>Keep it and walk on</button>
        </>
      )}
      {current === 'bouquet' && <Gifts required onClose={next} />}
      {current === 'lanterns' && (
        <>
          <LanternSky released={released} />
          <p role="status">{released ? "Look at them! I hope we see a sky full of real lanterns together one day, and have a thousand more moments like this." : "Okay... I have something special planned here. Let's release these lanterns together. Make a wish, and I'll make one too."}</p>
          <button type="button" className="fun-primary" onClick={() => {
            if (released) return next()
            markMoment('lanterns')
            setReleased(true)
          }}>{released ? 'Let’s go home' : 'Let it go'}</button>
        </>
      )}
    </div>,
    document.body,
  )
}
