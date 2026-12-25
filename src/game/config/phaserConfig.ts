import Phaser from 'phaser'
import { OpeningScene } from '../scenes/OpeningScene'
import { BakeryScene } from '../scenes/BakeryScene'
import { MallScene } from '../scenes/MallScene'
import { FerryScene } from '../scenes/FerryScene'
import { FunZoneScene } from '../scenes/FunZoneScene'
import { DanceGardenScene } from '../scenes/DanceGardenScene'
import { HomewardScene } from '../scenes/HomewardScene'
import { BirthdayRevealScene } from '../scenes/BirthdayRevealScene'

export function createPhaserConfig(parent: string): Phaser.Types.Core.GameConfig {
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
    scene: [
      OpeningScene,
      BakeryScene,
      MallScene,
      FerryScene,
      FunZoneScene,
      DanceGardenScene,
      HomewardScene,
      BirthdayRevealScene,
    ],
  }
}
