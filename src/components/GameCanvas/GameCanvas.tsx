import { HowToPlay } from '../HowToPlay/HowToPlay'
import { seenMoment } from '../../game/systems/moments'
import { FerryLanterns } from '../FerryLanterns/FerryLanterns'
import { FriendTalk } from '../FriendTalk/FriendTalk'
import { MusicToggle } from './MusicToggle'
import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import Phaser from 'phaser'
import { BakeryCounter } from '../BakeryCounter/BakeryCounter'
import { MallShopping } from '../MallShopping/MallShopping'
import { FunZone } from '../FunZone/FunZone'
import { DanceGarden } from '../DanceGarden/DanceGarden'
import { MemoryGallery } from '../MemoryGallery/MemoryGallery'
import { HomewardWalk } from '../HomewardWalk/HomewardWalk'
import { BirthdayReveal } from '../BirthdayReveal/BirthdayReveal'
import { createPhaserConfig } from '../../game/config/phaserConfig'
import {
  completeStopIfReady,
  gameSceneKeys,
  journeyStops,
  nextIncompleteStop,
  isStopReady,
  readJourneyState,
  updateJourneyState,
  type GameSceneKey,
  type JourneyState,
  type JourneyStop,
} from '../../game/systems/journeyStore'

const stopLabels: Record<JourneyStop, string> = {
  bakery: 'Bakery',
  mall: 'Mall',
  ferry: 'Ferry',
  funZone: 'Fun Zone',
  danceGarden: 'Dance Garden',
  homeward: 'Walk Home',
  surprise: 'Birthday Surprise',
}

const sceneStops: Partial<Record<GameSceneKey, JourneyStop>> = {
  BakeryScene: 'bakery',
  MallScene: 'mall',
  FerryScene: 'ferry',
  FunZoneScene: 'funZone',
  DanceGardenScene: 'danceGarden',
  HomewardScene: 'homeward',
  BirthdayRevealScene: 'surprise',
}

function getJourneyGuidance(scene: GameSceneKey, journey: JourneyState): string {
  const stop = sceneStops[scene]
  if (!stop) {
    const next = nextIncompleteStop(journey)
    if (next === 'surprise') {
      return 'Next: revisit Walk Home to open your birthday surprise.'
    }
    return next
      ? `Next stop: ${stopLabels[next]}. Completed places can be revisited.`
      : 'Every stop is complete. Revisit anywhere or enjoy your surprise.'
  }
  if (stop === 'surprise') return 'Your birthday surprise is here whenever you are ready.'

  const nextStop = journey.completed[stop]
    ? nextIncompleteStop(journey)
    : journeyStops.slice(journeyStops.indexOf(stop) + 1)
      .find((candidate) => !journey.completed[candidate])
  const nextLabel = nextStop ? stopLabels[nextStop] : 'the birthday surprise'
  if (journey.completed[stop]) return `This stop is complete. Next: ${nextLabel}.`
  if (isStopReady(stop, journey)) return `Main moment complete. Leave to unlock ${nextLabel}.`

  if (stop === 'bakery') {
    return journey.bakery.cakePurchased
      ? `To do here: blow out ${journey.bakery.candlesRemaining} candles. Next: ${nextLabel}.`
      : `To do here: buy a cake, then blow out the candles. Next: ${nextLabel}.`
  }
  if (stop === 'mall') return `To do here: pick one gift. Next: ${nextLabel}.`
  if (stop === 'ferry') return `To do here: reach the last line of the ride. Next: ${nextLabel}.`
  if (stop === 'funZone') return `To do here: try any one activity; no score is needed. Next: ${nextLabel}.`
  if (stop === 'danceGarden') return `To do here: finish one dance. Next: ${nextLabel}.`
  return 'To do here: finish the walk home to open your surprise.'
}

export function GameCanvas({ initialScene }: { initialScene: GameSceneKey }) {
  const containerRef = useRef<HTMLDivElement>(null)
  const gameRef = useRef<Phaser.Game | null>(null)
  const [activeScene, setActiveScene] = useState<GameSceneKey>(initialScene)
  const [journey, setJourney] = useState(readJourneyState)
  const [saveError, setSaveError] = useState(false)
  const [ferryNotice, setFerryNotice] = useState(false)

  // Mark a stop as soon as it qualifies, however she leaves it afterwards.
  useEffect(() => {
    const stop = sceneStops[activeScene]
    if (stop && stop !== 'surprise' && stop !== 'homeward' && !journey.completed[stop] && isStopReady(stop, journey)) {
      completeStopIfReady(stop)
    }
  }, [activeScene, journey])

  const returnToNeighbourhood = useCallback(() => {
    const game = gameRef.current
    if (!game) return

    // She stays on the ferry until the lanterns are in the sky.
    if (activeScene === 'FerryScene' && !seenMoment('lanterns')) {
      setFerryNotice(true)
      window.setTimeout(() => setFerryNotice(false), 4000)
      return
    }

    const stop = sceneStops[activeScene]
    if (stop) {
      const updated = completeStopIfReady(stop)
      if (updated) setJourney(updated)
    }

    for (const sceneKey of gameSceneKeys) {
      if (sceneKey === 'OpeningScene') continue
      if (game.scene.isActive(sceneKey)) {
        game.scene.getScene(sceneKey).scene.start('OpeningScene')
        return
      }
    }
  }, [activeScene])

  useEffect(() => {
    if (!containerRef.current || gameRef.current) {
      return
    }

    const handleSceneChange = (event: Event) => {
      const detail = (event as CustomEvent<{ scene: string }>).detail
      const scene = gameSceneKeys.find((sceneKey) => sceneKey === detail?.scene)
      if (!scene) return
      setActiveScene(scene)
      const updated = updateJourneyState((current) => ({ ...current, currentScene: scene }))
      if (updated) setJourney(updated)
    }
    const handleJourneyChange = () => setJourney(readJourneyState())
    const handleSaveError = () => setSaveError(true)
    window.addEventListener('game-scene-change', handleSceneChange)
    window.addEventListener('journey-state-change', handleJourneyChange)
    window.addEventListener('journey-save-error', handleSaveError)
    gameRef.current = new Phaser.Game(createPhaserConfig(containerRef.current.id, initialScene))

    return () => {
      window.removeEventListener('game-scene-change', handleSceneChange)
      window.removeEventListener('journey-state-change', handleJourneyChange)
      window.removeEventListener('journey-save-error', handleSaveError)
      gameRef.current?.destroy(true)
      gameRef.current = null
    }
  }, [initialScene])

  useEffect(() => {
    const handleInteriorExit = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== 'e' && event.code !== 'Space' && event.key !== 'Escape') {
        return
      }

      const game = gameRef.current
      const isInInterior = game
        && (game.scene.isActive('BakeryScene') || game.scene.isActive('MallScene'))
      if (!isInInterior) return

      event.preventDefault()
      returnToNeighbourhood()
    }

    window.addEventListener('keydown', handleInteriorExit, true)
    return () => window.removeEventListener('keydown', handleInteriorExit, true)
  }, [returnToNeighbourhood])

  const setControl = (
    direction: 'up' | 'down' | 'left' | 'right',
    pressed: boolean,
  ) => {
    window.dispatchEvent(new CustomEvent('game-control', {
      detail: { direction, pressed },
    }))
  }

  const controlProps = (direction: 'up' | 'down' | 'left' | 'right') => ({
    onPointerDown: (event: ReactPointerEvent<HTMLButtonElement>) => {
      event.preventDefault()
      event.currentTarget.setPointerCapture(event.pointerId)
      setControl(direction, true)
    },
    onPointerUp: () => setControl(direction, false),
    onPointerCancel: () => setControl(direction, false),
    onPointerLeave: () => setControl(direction, false),
  })
  const sceneTitles: Record<string, string> = {
    OpeningScene: 'Explore the neighbourhood',
    BakeryScene: 'The bakery',
    MallScene: 'The mall',
    FerryScene: 'The ferry',
    FunZoneScene: 'The Fun Zone',
    DanceGardenScene: 'The Dance Garden',
    HomewardScene: 'Walk Home',
    BirthdayRevealScene: 'Birthday Surprise',
  }

  const currentStop = sceneStops[activeScene]
  const stopNumber = currentStop
    ? `STOP ${journeyStops.indexOf(currentStop) + 1} / ${journeyStops.length}`
    : 'OUR LITTLE WORLD'

  return (
    <main className="game-shell">
      {ferryNotice && (
        <p role="alert" style={{ position: 'fixed', top: '45%', left: '50%', transform: 'translateX(-50%)', width: 'min(90vw, 420px)', zIndex: 60, padding: 14, textAlign: 'center', background: '#fff4d6', color: '#4b3428', border: '3px solid #4b3428', borderRadius: 10 }}>
          Stay a little longer. Tap E to hear me out, and the lanterns will follow.
        </p>
      )}
      <div className="hud-stack">
      <div className="game-hud">
        <span>{stopNumber}</span>
        <strong>{sceneTitles[activeScene] ?? 'Our Little World'}</strong>
        <small className="journey-guidance" aria-live="polite">
          {getJourneyGuidance(activeScene, journey)}
        </small>
        {saveError && (
          <small className="journey-save-error" role="alert">
            Progress could not be saved. Check browser storage and try again.
          </small>
        )}
      </div>
      <div className="hud-buttons">
        {activeScene === 'OpeningScene' && <MemoryGallery />}
        <MusicToggle />
        <HowToPlay />
      </div>
      </div>
      {activeScene !== 'OpeningScene' && (
        <button
          type="button"
          className="return-city-button"
          onClick={returnToNeighbourhood}
        >
          ← BACK TO NEIGHBOURHOOD
        </button>
      )}
      {activeScene === 'BakeryScene' && <BakeryCounter />}
      {activeScene === 'MallScene' && <MallShopping />}
      {activeScene === 'FunZoneScene' && <FunZone />}
      {activeScene === 'DanceGardenScene' && <DanceGarden />}
      {activeScene === 'OpeningScene' && <FriendTalk />}
      {activeScene === 'FerryScene' && <FerryLanterns />}
      {activeScene === 'HomewardScene' && <HomewardWalk />}
      {activeScene === 'BirthdayRevealScene' && (
        <BirthdayReveal onReturn={returnToNeighbourhood} />
      )}
      <div
        id="phaser-game"
        ref={containerRef}
        className="phaser-game"
        aria-label="Our Little World game"
      />
      <div className="mobile-controls" aria-label="Touch movement controls">
        <button type="button" className="control-up" aria-label="Move up" {...controlProps('up')}>▲</button>
        <button type="button" className="control-left" aria-label="Move left" {...controlProps('left')}>◀</button>
        <button type="button" className="control-down" aria-label="Move down" {...controlProps('down')}>▼</button>
        <button type="button" className="control-right" aria-label="Move right" {...controlProps('right')}>▶</button>
      </div>
      <button
        type="button"
        className="interaction-button"
        onClick={() => window.dispatchEvent(new CustomEvent('game-interact'))}
        aria-label="Interact"
      >
        E
      </button>
    </main>
  )
}
