import { useEffect, useState } from 'react'
import { audioManager } from '../../game/systems/audioManager'

const danceLines = [
  'The fairy lights sway softly above you both.',
  'The whole little garden feels like it is dancing along.',
]

export function DanceGarden() {
  const [started, setStarted] = useState(false)
  const [lineIndex, setLineIndex] = useState(-1)
  const [musicEnabled, setMusicEnabled] = useState(false)
  const [muted, setMuted] = useState(false)
  const [volume, setVolume] = useState(0.14)

  useEffect(() => {
    const handleNextLine = () => {
      if (started) setLineIndex((index) => Math.min(index + 1, danceLines.length - 1))
    }
    window.addEventListener('dance-dialogue-next', handleNextLine)
    return () => {
      window.removeEventListener('dance-dialogue-next', handleNextLine)
      audioManager.stopDanceMusic()
    }
  }, [started])

  const beginDance = () => {
    setStarted(true)
    setLineIndex(-1)
    window.dispatchEvent(new CustomEvent('game-dance-start'))
    audioManager.setMuted(false)
    audioManager.startDanceMusic()
    setMusicEnabled(true)
  }

  const toggleMusic = () => {
    if (!musicEnabled) {
      audioManager.startDanceMusic()
      setMusicEnabled(true)
      setMuted(false)
      return
    }

    const nextMuted = !muted
    audioManager.setMuted(nextMuted)
    setMuted(nextMuted)
  }

  const updateVolume = (nextVolume: number) => {
    setVolume(nextVolume)
    audioManager.setVolume(nextVolume)
  }

  const continueDance = () => {
    setLineIndex((index) => Math.min(index + 1, danceLines.length - 1))
  }

  return (
    <aside className="dance-panel" aria-label="Dance garden">
      <span className="bakery-kicker">A QUIET MOMENT TOGETHER</span>
      <h2>{started ? 'Under the fairy lights' : 'The Dance Garden'}</h2>
      {!started ? (
        <>
          <p>May I have this dance, birthday girl?</p>
          <button type="button" className="fun-primary" onClick={beginDance}>Dance with Abhyam</button>
        </>
      ) : (
        <>
          <p className="dance-dialogue" role="status">
            {lineIndex < 0 ? 'May I have this dance, birthday girl?' : danceLines[lineIndex]}
          </p>
          <button type="button" className="fun-primary" onClick={continueDance}>Keep dancing</button>
        </>
      )}

      <div className="dance-audio">
        <button type="button" className="bakery-secondary" onClick={toggleMusic}>
          {musicEnabled && !muted ? 'Mute music' : 'Play dance music'}
        </button>
        <label>
          Music volume
          <input
            type="range"
            min="0"
            max="0.35"
            step="0.01"
            value={volume}
            onChange={(event) => updateVolume(Number(event.currentTarget.value))}
          />
        </label>
      </div>
    </aside>
  )
}
