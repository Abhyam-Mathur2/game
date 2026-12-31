import { useCallback, useEffect, useState } from 'react'
import { DanceStage } from './DanceStage'
import { audioManager } from '../../game/systems/audioManager'
import { readJourneyState, updateJourneyState } from '../../game/systems/journeyStore'

export function DanceGarden() {
  const [started, setStarted] = useState(() => readJourneyState().danceGarden.started)
  const [dancing, setDancing] = useState(false)
  const [musicEnabled, setMusicEnabled] = useState(false)
  const [muted, setMuted] = useState(false)
  const [volume, setVolume] = useState(0.14)

  const finishDance = useCallback(() => {
    updateJourneyState((journey) => ({
      ...journey,
      danceGarden: { ...journey.danceGarden, dialogueIndex: 1, completed: true },
    }))
  }, [])

  useEffect(() => () => audioManager.stopDanceMusic(), [])

  const beginDance = useCallback(() => {
    setStarted(true)
    setDancing(true)
    updateJourneyState((journey) => ({
      ...journey,
      danceGarden: { ...journey.danceGarden, started: true, dialogueIndex: -1 },
    }))
    window.dispatchEvent(new CustomEvent('game-dance-start'))
    audioManager.setMuted(false)
    audioManager.startDanceMusic()
    setMusicEnabled(true)
  }, [])

  // The dance begins on entering. The short wait lets the garden scene load first.
  useEffect(() => {
    const timer = window.setTimeout(beginDance, 350)
    return () => window.clearTimeout(timer)
  }, [beginDance])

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
          <p>One more song?</p>
          <button type="button" className="fun-primary" onClick={beginDance}>Dance again</button>
        </>
      )}
      {dancing && <DanceStage onFinish={finishDance} onClose={() => setDancing(false)} />}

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
