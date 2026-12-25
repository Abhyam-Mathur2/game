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
    this.drawMoonlight()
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
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.input.keyboard?.off('keydown-E', this.onInteract)
      this.input.keyboard?.off('keydown-SPACE', this.onInteract)
      window.removeEventListener('game-interact', this.onInteract)
      window.removeEventListener('game-dance-start', this.startDance)
    })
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

  private drawDancers(): void {
    const palak = this.createDancer('palak-down-idle', 440, 355, 0x668fab)
    const abhyam = this.createDancer('abhyam-down-idle', 520, 355, 0x8f6047)
    this.dancers = this.add.container(480, 355, [palak, abhyam]).setDepth(20)

    this.tweens.add({
      targets: this.dancers,
      y: 349,
      duration: 760,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    })
    this.tweens.add({
      targets: [palak, abhyam],
      angle: { from: -4, to: 4 },
      duration: 1100,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    })
  }

  private createDancer(texture: string, x: number, y: number, color: number): Phaser.GameObjects.Container {
    const dancer = this.add.container(x - 480, y - 355)
    if (this.textures.exists(texture)) {
      dancer.add(this.add.image(0, 0, texture).setScale(3))
    } else {
      dancer.add([
        this.add.rectangle(0, 8, 24, 34, color),
        this.add.circle(0, -18, 12, 0xe4b88a),
      ])
    }
    return dancer
  }

  private onInteract = (): void => {
    window.dispatchEvent(new CustomEvent('dance-dialogue-next'))
  }

  private startDance = (): void => {
    if (!this.dancers) return
    this.tweens.add({
      targets: this.dancers.list,
      angle: { from: -12, to: 12 },
      duration: 520,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    })
  }
}
