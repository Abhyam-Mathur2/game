import { addChibi } from './chibi'
import Phaser from 'phaser'

export class DanceGardenScene extends Phaser.Scene {
  private dancers?: Phaser.GameObjects.Container

  constructor() {
    super('DanceGardenScene')
  }

  create(): void {
    window.dispatchEvent(new CustomEvent('game-scene-change', {
      detail: { scene: 'DanceGardenScene' },
    }))

    this.add.rectangle(480, 270, 960, 540, 0x263b58)
    this.add.rectangle(480, 380, 960, 320, 0x3f634f)
    this.add.rectangle(480, 449, 960, 88, 0x61513f)
    this.cameras.main.fadeIn(600, 20, 16, 40)
    this.drawMoonlight()
    this.drawGarden()
    this.drawFairyLights()
    this.drawFlowers()
    this.drawDancers()

    this.add.text(480, 40, 'THE DANCE GARDEN', {
      fontFamily: 'monospace',
      fontSize: '22px',
      color: '#fff4d6',
      stroke: '#4b3428',
      strokeThickness: 5,
    }).setOrigin(0.5).setScrollFactor(0).setDepth(30)

    this.add.text(480, 506, 'The garden is quiet beneath the evening sky', {
      fontFamily: 'monospace',
      fontSize: '11px',
      color: '#fff4d6',
      backgroundColor: '#4b3428',
      padding: { x: 8, y: 5 },
    }).setOrigin(0.5).setScrollFactor(0).setDepth(30)

    this.input.keyboard?.on('keydown-E', this.onInteract)
    this.input.keyboard?.on('keydown-SPACE', this.onInteract)
    window.addEventListener('game-interact', this.onInteract)
    window.addEventListener('game-dance-start', this.startDance)
    const cleanup = () => {
      this.input.keyboard?.off('keydown-E', this.onInteract)
      this.input.keyboard?.off('keydown-SPACE', this.onInteract)
      window.removeEventListener('game-interact', this.onInteract)
      window.removeEventListener('game-dance-start', this.startDance)
    }
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, cleanup)
    this.events.once(Phaser.Scenes.Events.DESTROY, cleanup)
  }

  private drawMoonlight(): void {
    this.add.circle(785, 124, 44, 0xf3dfac).setAlpha(0.94)
    for (let index = 0; index < 36; index += 1) {
      const x = (index * 131) % 950 + 5
      const y = (index * 71) % 250 + 15
      const star = this.add.circle(x, y, index % 4 === 0 ? 2 : 1, 0xfff0c4)
      this.tweens.add({
        targets: star,
        alpha: 0.25,
        duration: 800 + (index % 5) * 260,
        yoyo: true,
        repeat: -1,
        delay: index * 45,
      })
    }
  }

  private drawFairyLights(): void {
    const string = this.add.graphics()
    string.lineStyle(2, 0xb98c65, 1)
    string.lineBetween(100, 145, 850, 170)

    for (let index = 0; index < 14; index += 1) {
      const x = 120 + index * 55
      const y = 146 + index * 1.8
      const bulb = this.add.circle(x, y + 9, 5, index % 2 ? 0xffdf8a : 0xe9a879)
      this.add.line(x, y + 3, 0, 0, 0, 6, 0xb98c65, 1)
      this.tweens.add({
        targets: bulb,
        alpha: 0.35,
        scale: 0.78,
        duration: 650 + (index % 4) * 180,
        yoyo: true,
        repeat: -1,
        delay: index * 70,
      })
    }
  }

  private drawFlowers(): void {
    for (let index = 0; index < 18; index += 1) {
      const x = (index * 109) % 930 + 15
      const y = 408 + ((index * 37) % 82)
      this.add.rectangle(x, y, 3, 12, 0x527345)
      this.add.circle(x, y - 6, 4, index % 2 ? 0xe9a879 : 0xe2d2ac)
    }
  }

  private drawGarden(): void {
    const g = this.add.graphics()
    for (const x of [70, 190, 700, 890]) {
      g.fillStyle(0x4b3428).fillRect(x - 7, 230, 14, 90)
      g.fillStyle(0x2f5543).fillCircle(x, 215, 48).fillCircle(x - 34, 240, 32).fillCircle(x + 34, 240, 32)
    }
    // A rose arch behind the dancers.
    g.lineStyle(10, 0x8a6a55).beginPath().arc(480, 310, 110, Math.PI, 0).strokePath()
    g.lineBetween(370, 310, 370, 400).lineBetween(590, 310, 590, 400)
    for (let i = 0; i <= 24; i += 1) {
      const angle = Math.PI + (i / 24) * Math.PI
      g.fillStyle(0x527345).fillCircle(480 + Math.cos(angle) * 110, 310 + Math.sin(angle) * 110, 11)
      g.fillStyle(i % 2 ? 0xd9536f : 0xf3b6c0).fillCircle(480 + Math.cos(angle) * 112, 308 + Math.sin(angle) * 112, 6)
    }
    g.fillStyle(0xcdb58c).fillEllipse(480, 400, 300, 60)
    g.lineStyle(3, 0xa88c66).strokeEllipse(480, 400, 250, 46)
    this.add.ellipse(480, 395, 340, 90, 0xffd88a, 0.14)
  }

  private drawDancers(): void {
    this.dancers = this.add.container(480, 405).setDepth(20)
    for (const [who, x, tilt] of [['palak', -20, 6], ['abhyam', 20, -6]] as const) {
      addChibi(this, who, 0, 0, 110, (image) => {
        this.dancers?.add(image.setPosition(x, 0).setAngle(tilt))
      })
    }
    this.tweens.add({ targets: this.dancers, x: 505, angle: 4, duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' })
  }

  private onInteract = (): void => {
    window.dispatchEvent(new CustomEvent('dance-dialogue-next'))
  }

  private startDance = (): void => {
    if (!this.dancers) return
    this.tweens.add({ targets: this.dancers, y: 395, duration: 450, yoyo: true, repeat: -1 })
  }
}
