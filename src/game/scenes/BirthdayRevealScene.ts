import Phaser from 'phaser'

export class BirthdayRevealScene extends Phaser.Scene {
  constructor() {
    super('BirthdayRevealScene')
  }

  create(): void {
    window.dispatchEvent(new CustomEvent('game-scene-change', {
      detail: { scene: 'BirthdayRevealScene' },
    }))
    this.add.rectangle(480, 270, 960, 540, 0x263750)
    this.add.rectangle(480, 418, 960, 244, 0x354b5d)

    for (let index = 0; index < 46; index += 1) {
      const x = (index * 113) % 960
      const y = (index * 71) % 500
      const sparkle = this.add.star(x, y, 4, 3, 8, index % 2 ? 0xffdf8a : 0xe9a879)
      sparkle.setAlpha(0)
      this.time.delayedCall(index * 70, () => {
        this.tweens.add({
          targets: sparkle,
          alpha: { from: 0, to: 0.95 },
          scale: { from: 0.2, to: 1.15 },
          duration: 850,
          yoyo: true,
          repeat: -1,
          delay: index * 45,
        })
      })
    }

    this.add.rectangle(480, 460, 960, 4, 0xffdf8a, 0.6)
    this.add.circle(480, 450, 4, 0xffdf8a)
  }
}
