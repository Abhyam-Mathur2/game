import Phaser from 'phaser'

export class HomewardScene extends Phaser.Scene {
  constructor() {
    super('HomewardScene')
  }

  create(): void {
    window.dispatchEvent(new CustomEvent('game-scene-change', {
      detail: { scene: 'HomewardScene' },
    }))
    this.add.rectangle(480, 270, 960, 540, 0x455b70)
    this.add.rectangle(480, 350, 960, 380, 0x59744f)
    this.add.rectangle(480, 450, 960, 100, 0xc3ac83)
    this.drawHome()
    this.drawStreetLights()
    this.drawStars()
    this.drawWalkingPair()

    this.add.text(480, 38, 'THE WALK HOME', {
      fontFamily: 'monospace',
      fontSize: '22px',
      color: '#fff4d6',
      stroke: '#4b3428',
      strokeThickness: 5,
    }).setOrigin(0.5).setScrollFactor(0).setDepth(30)

    window.addEventListener('game-interact', this.onInteract)
    window.addEventListener('birthday-reveal', this.onBirthdayReveal)
    this.input.keyboard?.on('keydown-E', this.onInteract)
    this.input.keyboard?.on('keydown-SPACE', this.onInteract)
    const cleanup = () => {
      window.removeEventListener('game-interact', this.onInteract)
      window.removeEventListener('birthday-reveal', this.onBirthdayReveal)
      this.input.keyboard?.off('keydown-E', this.onInteract)
      this.input.keyboard?.off('keydown-SPACE', this.onInteract)
    }
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, cleanup)
    this.events.once(Phaser.Scenes.Events.DESTROY, cleanup)
  }

  private drawHome(): void {
    this.add.rectangle(740, 330, 232, 150, 0x8f6047).setDepth(3)
    this.add.rectangle(740, 240, 256, 42, 0x4b3428).setDepth(4)
    this.add.rectangle(740, 206, 170, 22, 0x3f5f78).setDepth(5)
    this.add.rectangle(677, 325, 45, 50, 0xffdf8a).setDepth(6)
    this.add.rectangle(804, 325, 45, 50, 0xffdf8a).setDepth(6)
    this.add.rectangle(740, 375, 38, 60, 0x4b3428).setDepth(7)
    this.add.text(740, 171, 'PALAK\'S HOME', {
      fontFamily: 'monospace',
      fontSize: '11px',
      color: '#fff4d6',
      backgroundColor: '#4b3428',
      padding: { x: 7, y: 4 },
    }).setOrigin(0.5).setDepth(8)
  }

  private drawStreetLights(): void {
    for (const x of [150, 380, 590]) {
      this.add.rectangle(x, 355, 8, 92, 0x4b3428).setDepth(6)
      const light = this.add.circle(x, 306, 12, 0xffdf8a).setDepth(7)
      this.tweens.add({
        targets: light,
        alpha: 0.45,
        scale: 0.82,
        duration: 1100,
        yoyo: true,
        repeat: -1,
      })
    }
  }

  private drawStars(): void {
    for (let index = 0; index < 38; index += 1) {
      const star = this.add.circle((index * 127) % 950 + 5, (index * 61) % 200 + 12, index % 4 === 0 ? 2 : 1, 0xfff0c4)
      this.tweens.add({
        targets: star,
        alpha: 0.25,
        duration: 900 + (index % 5) * 200,
        yoyo: true,
        repeat: -1,
        delay: index * 35,
      })
    }
  }

  private drawWalkingPair(): void {
    const palak = this.createWalkingCharacter('palak-down-idle', -65, 0, 0x668fab)
    const abhyam = this.createWalkingCharacter('abhyam-down-idle', 15, 0, 0x8f6047)
    const pair = this.add.container(220, 414, [palak, abhyam]).setDepth(20)

    this.tweens.add({
      targets: pair,
      x: 570,
      duration: 18000,
      ease: 'Sine.easeInOut',
      yoyo: true,
      repeat: -1,
    })
    this.tweens.add({
      targets: [palak, abhyam],
      y: -3,
      duration: 380,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    })
  }

  private createWalkingCharacter(texture: string, x: number, y: number, color: number): Phaser.GameObjects.Container {
    const character = this.add.container(x, y)
    if (this.textures.exists(texture)) {
      character.add(this.add.image(0, 0, texture).setScale(2.5))
    } else {
      character.add([
        this.add.rectangle(0, 8, 20, 28, color),
        this.add.circle(0, -13, 10, 0xe4b88a),
      ])
    }
    return character
  }

  private onInteract = (): void => {
    window.dispatchEvent(new CustomEvent('homeward-dialogue-next'))
  }

  private onBirthdayReveal = (): void => {
    this.scene.start('BirthdayRevealScene')
  }
}
