import { useEffect, useState } from 'react'

const walkLines = [
  'Today was beautiful.',
  'But you know what my favourite part was?',
  'Not the cake. Not the shopping. Not even the ferry ride.',
  'It was spending every moment with you.',
]

export function HomewardWalk() {
  const [lineIndex, setLineIndex] = useState(0)

  useEffect(() => {
    const handleNextLine = () => {
      setLineIndex((index) => Math.min(index + 1, walkLines.length - 1))
    }
    window.addEventListener('homeward-dialogue-next', handleNextLine)
    return () => window.removeEventListener('homeward-dialogue-next', handleNextLine)
  }, [])

  const showReveal = () => {
    window.dispatchEvent(new CustomEvent('birthday-reveal'))
  }

  return (
    <aside className="homeward-panel" aria-label="Walk home conversation">
      <span className="bakery-kicker">A QUIET WALK HOME</span>
      <p className="homeward-line" role="status">{walkLines[lineIndex]}</p>
      {lineIndex < walkLines.length - 1 ? (
        <button type="button" className="fun-primary" onClick={() => setLineIndex((index) => index + 1)}>
          Continue
        </button>
      ) : (
        <>
          <p>There is one last little surprise waiting at home.</p>
          <button type="button" className="fun-primary" onClick={showReveal}>See your birthday surprise</button>
        </>
      )}
    </aside>
  )
}
