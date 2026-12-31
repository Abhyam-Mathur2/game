import Phaser from 'phaser'

export class FunZoneScene extends Phaser.Scene {
  constructor() {
    super('FunZoneScene')
  }

  create(): void {
    window.dispatchEvent(new CustomEvent('game-scene-change', {
      detail: { scene: 'FunZoneScene' },
    }))

    this.add.rectangle(480, 270, 960, 540, 0x526581)
    this.add.rectangle(480, 372, 960, 336, 0x698456)
    this.add.rectangle(480, 458, 960, 90, 0xcbb58a)
    this.add.rectangle(480, 76, 960, 8, 0xffd88a, 0.75)
    this.drawFerrisWheel()
    this.drawArcadeCabinets()
    this.drawPhotoBooth()
    this.drawLights()
    this.add.circle(110, 80, 26, 0xfff1c9).setDepth(2)
    for (let i = 0; i < 9; i += 1) {
      const heart = this.add.text(80 + i * 100, 470, '\u2665', { fontSize: '16px', color: '#ffb0c0' }).setDepth(20).setAlpha(0)
      this.tweens.add({ targets: heart, y: 150, alpha: { from: 0.9, to: 0 }, duration: 6000, delay: i * 700, repeat: -1 })
    }

    this.add.text(480, 38, 'THE LITTLE FUN ZONE', {
      fontFamily: 'monospace',
      fontSize: '22px',
      color: '#fff4d6',
      stroke: '#4b3428',
      strokeThickness: 5,
    }).setOrigin(0.5).setScrollFactor(0).setDepth(30)

    this.add.text(480, 510, 'Try the arcade, visit the photo booth, or take a Ferris wheel ride', {
      fontFamily: 'monospace',
      fontSize: '10px',
      color: '#fff4d6',
      backgroundColor: '#4b3428',
      padding: { x: 8, y: 5 },
    }).setOrigin(0.5).setScrollFactor(0).setDepth(30)

    this.input.keyboard?.on('keydown-E', this.showInteraction)
    this.input.keyboard?.on('keydown-SPACE', this.showInteraction)
    window.addEventListener('game-interact', this.showInteraction)
    const cleanup = () => {
      this.input.keyboard?.off('keydown-E', this.showInteraction)
      this.input.keyboard?.off('keydown-SPACE', this.showInteraction)
      window.removeEventListener('game-interact', this.showInteraction)
    }
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, cleanup)
    this.events.once(Phaser.Scenes.Events.DESTROY, cleanup)
  }

  private drawFerrisWheel(): void {
    const spokes = this.add.graphics()
    spokes.lineStyle(5, 0xead6ae, 1)
    spokes.strokeCircle(0, 0, 96)
    for (let index = 0; index < 8; index += 1) {
      const angle = (Math.PI * 2 * index) / 8
      const x = Math.cos(angle) * 96
      const y = Math.sin(angle) * 96
      spokes.lineBetween(0, 0, x, y)
      spokes.fillStyle(index % 2 ? 0x83a9b5 : 0xe9a879, 1)
      spokes.fillCircle(x, y, 10)
    }

    const wheel = this.add.container(730, 228, [spokes]).setDepth(6)
    this.add.circle(730, 228, 10, 0xffdf8a).setDepth(7)
    this.add.line(730, 329, -75, 0, 0, 132, 0x704634, 1).setLineWidth(8)
    this.add.line(730, 329, 75, 0, 0, 132, 0x704634, 1).setLineWidth(8)
    this.add.rectangle(730, 394, 190, 18, 0x704634).setDepth(8)

    this.tweens.add({
      targets: wheel,
      angle: 360,
      duration: 18000,
      repeat: -1,
      ease: 'Linear',
    })
  }

  private drawArcadeCabinets(): void {
    for (const [x, color] of [[180, 0x668fab], [290, 0x9a7356], [400, 0x8c779f]] as const) {
      this.add.rectangle(x, 310, 72, 112, 0x4b3428).setDepth(8)
      this.add.rectangle(x, 286, 62, 54, color).setDepth(9)
      this.add.rectangle(x, 280, 42, 28, 0x263e50).setDepth(10)
      this.add.circle(x, 329, 5, 0xffdf8a).setDepth(10)
      this.add.circle(x + 16, 329, 5, 0xd98072).setDepth(10)
    }
    this.add.text(290, 384, 'ARCADE', {
      fontFamily: 'monospace',
      fontSize: '10px',
      color: '#fff4d6',
      backgroundColor: '#4b3428',
      padding: { x: 6, y: 4 },
    }).setOrigin(0.5).setDepth(12)
  }

  private drawPhotoBooth(): void {
    this.add.rectangle(520, 298, 104, 138, 0x704634).setDepth(8)
    this.add.rectangle(520, 284, 78, 82, 0xf1dab1).setDepth(9)
    this.add.rectangle(520, 278, 48, 34, 0x668fab).setDepth(10)
    this.add.circle(520, 276, 6, 0xffdf8a).setDepth(11)
    this.add.text(520, 386, 'PHOTO BOOTH', {
      fontFamily: 'monospace',
      fontSize: '9px',
      color: '#fff4d6',
      backgroundColor: '#4b3428',
      padding: { x: 6, y: 4 },
    }).setOrigin(0.5).setDepth(12)
  }

  private drawLights(): void {
    for (let index = 0; index < 12; index += 1) {
      const light = this.add.circle(90 + index * 70, 132 + Math.sin(index) * 24, 4, 0xffdf8a)
      this.tweens.add({
        targets: light,
        alpha: 0.25,
        duration: 700 + index * 90,
        yoyo: true,
        repeat: -1,
        delay: index * 100,
      })
    }
  }

  private showInteraction = (): void => {
    const old = this.children.getByName('fun-zone-interaction')
    if (old) old.destroy()
    const text = this.add.text(480, 438, 'The lights are lovely from up here.', {
      fontFamily: 'Georgia, serif',
      fontSize: '18px',
      color: '#fff4d6',
      stroke: '#4b3428',
      strokeThickness: 5,
    }).setOrigin(0.5).setName('fun-zone-interaction').setDepth(40)
    this.time.delayedCall(2200, () => text.destroy())
  }
}
