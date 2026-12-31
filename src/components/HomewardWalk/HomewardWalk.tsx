import { hasMissedMoments } from '../MissedMoments/hasMissedMoments'
import { MissedMoments } from '../MissedMoments/MissedMoments'
import { useCallback, useEffect, useRef, useState } from 'react'
import { readJourneyState, updateJourneyState } from '../../game/systems/journeyStore'

const walkLines = [
  "It's getting late already. I wish we had a little more time.",
  "I really enjoyed today. I hope you did too.",
  "I don't always know how to express everything, but I really love these little moments with you.",
  "Even doing absolutely nothing feels nice when you're around.",
  "Come on, let's head home. I still have one last thing for you.",
]

// An extra, playful line under some steps of the walk.
const asides: Record<number, string> = {
  0: "I don't really want this day to end.",
  2: "I think I'm falling for you all over again.",
  4: 'Come here, I think you owe me a hug.',
}

export function HomewardWalk() {
  const [lineIndex, setLineIndex] = useState(() => readJourneyState().homeward.dialogueIndex)
  const lineIndexRef = useRef(lineIndex)
  const [showMissed, setShowMissed] = useState(false)

  const advanceLine = useCallback(() => {
    const nextIndex = Math.min(lineIndexRef.current + 1, walkLines.length - 1)
    lineIndexRef.current = nextIndex
    setLineIndex(nextIndex)
    updateJourneyState((journey) => ({
      ...journey,
      homeward: { dialogueIndex: nextIndex },
    }))
  }, [])

  useEffect(() => {
    const handleNextLine = () => {
      advanceLine()
    }
    window.addEventListener('homeward-dialogue-next', handleNextLine)
    return () => window.removeEventListener('homeward-dialogue-next', handleNextLine)
  }, [advanceLine])

  const showReveal = () => {
    updateJourneyState((journey) => ({
      ...journey,
      completed: { ...journey.completed, homeward: true },
      currentScene: 'BirthdayRevealScene',
    }))
    window.dispatchEvent(new CustomEvent('birthday-reveal'))
  }

  return (
    <aside className="homeward-panel" aria-label="Walk home conversation">
      <span className="bakery-kicker">A QUIET WALK HOME</span>
      <p className="homeward-line" role="status">{walkLines[lineIndex]}</p>
      {asides[lineIndex] && <p style={{ fontStyle: 'italic', color: '#b0466a' }}>{asides[lineIndex]} ❤️</p>}
      {lineIndex < walkLines.length - 1 ? (
        <button type="button" className="fun-primary" onClick={advanceLine}>
          Continue
        </button>
      ) : (
        <>
          <button type="button" className="fun-primary" onClick={() => (hasMissedMoments() ? setShowMissed(true) : showReveal())}>See your birthday surprise</button>
        </>
      )}
      {showMissed && <MissedMoments onDone={() => { setShowMissed(false); showReveal() }} />}
    </aside>
  )
}
