import Phaser from 'phaser'
import { OpeningScene } from '../scenes/OpeningScene'
import { BakeryScene } from '../scenes/BakeryScene'
import { MallScene } from '../scenes/MallScene'
import { FerryScene } from '../scenes/FerryScene'
import { FunZoneScene } from '../scenes/FunZoneScene'
import { DanceGardenScene } from '../scenes/DanceGardenScene'
import { HomewardScene } from '../scenes/HomewardScene'
import { BirthdayRevealScene } from '../scenes/BirthdayRevealScene'
import { gameSceneKeys, type GameSceneKey } from '../systems/journeyStore'

const scenes: Record<GameSceneKey, typeof Phaser.Scene> = {
  OpeningScene,
  BakeryScene,
  MallScene,
  FerryScene,
  FunZoneScene,
  DanceGardenScene,
  HomewardScene,
  BirthdayRevealScene,
}

export function createPhaserConfig(
  parent: string,
  initialScene: GameSceneKey = 'OpeningScene',
): Phaser.Types.Core.GameConfig {
  const sceneOrder = [
    initialScene,
    ...gameSceneKeys.filter((sceneKey) => sceneKey !== initialScene),
  ]

  return {
    type: Phaser.AUTO,
    parent,
    width: 960,
    height: 540,
    pixelArt: true,
    antialias: false,
    roundPixels: true,
    backgroundColor: '#78a8c8',
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    physics: {
      default: 'arcade',
      arcade: {
        debug: false,
      },
    },
    scene: sceneOrder.map((sceneKey) => scenes[sceneKey]),
  }
}
