import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import Phaser from 'phaser'
import { BakeryCounter } from '../BakeryCounter/BakeryCounter'
import { MallShopping } from '../MallShopping/MallShopping'
import { FunZone } from '../FunZone/FunZone'
import { DanceGarden } from '../DanceGarden/DanceGarden'
import { MemoryGallery } from '../MemoryGallery/MemoryGallery'
import { HomewardWalk } from '../HomewardWalk/HomewardWalk'
import { BirthdayReveal } from '../BirthdayReveal/BirthdayReveal'
import { createPhaserConfig } from '../../game/config/phaserConfig'

export function GameCanvas() {
  const containerRef = useRef<HTMLDivElement>(null)
  const gameRef = useRef<Phaser.Game | null>(null)
  const [activeScene, setActiveScene] = useState('OpeningScene')

  const returnToNeighbourhood = () => {
    const game = gameRef.current
    if (!game) return

    for (const sceneKey of [
      'BakeryScene',
      'MallScene',
      'FerryScene',
      'FunZoneScene',
      'DanceGardenScene',
      'HomewardScene',
      'BirthdayRevealScene',
    ]) {
      if (game.scene.isActive(sceneKey)) {
        game.scene.getScene(sceneKey).scene.start('OpeningScene')
        return
      }
    }
  }

  useEffect(() => {
    if (!containerRef.current || gameRef.current) {
      return
    }

    const handleSceneChange = (event: Event) => {
      const detail = (event as CustomEvent<{ scene: string }>).detail
      if (detail) setActiveScene(detail.scene)
    }
    window.addEventListener('game-scene-change', handleSceneChange)
    gameRef.current = new Phaser.Game(createPhaserConfig(containerRef.current.id))

    return () => {
      window.removeEventListener('game-scene-change', handleSceneChange)
      gameRef.current?.destroy(true)
      gameRef.current = null
    }
  }, [])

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
  }, [])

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
    BakeryScene: 'Choose a birthday cake',
    MallScene: 'Browse the little shops',
    FerryScene: 'A sunset ferry ride',
    FunZoneScene: 'The amusement park',
    DanceGardenScene: 'The Dance Garden',
    HomewardScene: 'The walk home',
    BirthdayRevealScene: 'One last surprise',
  }

  return (
    <main className="game-shell">
      <div className="game-hud">
        <span>CHAPTER 1</span>
        <strong>{sceneTitles[activeScene] ?? 'Our Little World'}</strong>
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
      {activeScene === 'OpeningScene' && <MemoryGallery />}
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
