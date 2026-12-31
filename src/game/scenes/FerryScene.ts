import { drawFerryScenery } from './scenery'
import { addChibi } from './chibi'
import Phaser from 'phaser'
import { readJourneyState, updateJourneyState } from '../systems/journeyStore'

const rideDialogue = [
  "Come on, our ferry is here! Let's sit together for a while.",
  "It's so peaceful here. I wish we could take a real ride like this someday.",
  "Just imagine us sitting here, watching everything around us.",
  "For now, let's enjoy our little ride.",
]

export class FerryScene extends Phaser.Scene {
  private dialogueIndex = -1
  private dialogueText?: Phaser.GameObjects.Text
  private rideStarted = false
  private touchState = { up: false, down: false, left: false, right: false }

  constructor() {
    super('FerryScene')
  }

  create(): void {
    const savedIndex = readJourneyState().ferry.dialogueIndex
    this.dialogueIndex = savedIndex
    this.rideStarted = savedIndex >= 0
    window.dispatchEvent(new CustomEvent('game-scene-change', {
      detail: { scene: 'FerryScene' },
    }))
    this.cameras.main.fadeIn(700)
    this.drawSkyAndWater()
    drawFerryScenery(this)
    this.drawDock()
    this.drawFerry()
    this.drawWaterReflections()
    this.add.rectangle(480, 170, 960, 150, 0xe9798f, 0.22)
    this.createDialogue()
    this.add.text(480, 507, 'Press E, Space, or Interact to share the ride', {
      fontFamily: 'monospace',
      fontSize: '11px',
      color: '#fff4d6',
      backgroundColor: '#4b3428',
      padding: { x: 8, y: 5 },
    }).setOrigin(0.5).setScrollFactor(0).setDepth(50)

    this.input.keyboard?.on('keydown-E', this.advanceDialogue)
    this.input.keyboard?.on('keydown-SPACE', this.advanceDialogue)
    window.addEventListener('game-interact', this.advanceDialogue)
    window.addEventListener('game-control', this.onTouchControl)
    const cleanup = () => {
      this.input.keyboard?.off('keydown-E', this.advanceDialogue)
      this.input.keyboard?.off('keydown-SPACE', this.advanceDialogue)
      window.removeEventListener('game-interact', this.advanceDialogue)
      window.removeEventListener('game-control', this.onTouchControl)
    }
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, cleanup)
    this.events.once(Phaser.Scenes.Events.DESTROY, cleanup)
  }

  update(): void {
    if (this.touchState.left || this.touchState.right || this.touchState.up || this.touchState.down) {
      this.advanceDialogue()
      this.touchState = { up: false, down: false, left: false, right: false }
    }
  }

  private drawSkyAndWater(): void {
    this.add.rectangle(480, 145, 960, 290, 0x6f91aa)
    this.add.rectangle(480, 190, 960, 190, 0xe7a16d, 0.24)
    this.add.rectangle(480, 375, 960, 260, 0x355d78)
    this.add.rectangle(480, 498, 960, 84, 0x294a63)

    const sun = this.add.circle(730, 165, 52, 0xf8cd82)
    this.tweens.add({
      targets: sun,
      y: 205,
      alpha: 0.78,
      duration: 18000,
      ease: 'Sine.easeInOut',
    })

    for (let index = 0; index < 18; index += 1) {
      const x = (index * 67) % 960
      const y = 310 + ((index * 31) % 150)
      const width = 26 + ((index * 13) % 52)
      const wave = this.add.rectangle(x, y, width, 3, index % 2 ? 0x7fa7b4 : 0xe7c58c, 0.62)
      this.tweens.add({
        targets: wave,
        x: x + 24,
        alpha: 0.18,
        duration: 1800 + (index % 4) * 400,
        yoyo: true,
        repeat: -1,
        delay: index * 75,
      })
    }

    this.add.rectangle(98, 250, 12, 132, 0x4b3428)
    this.add.rectangle(130, 232, 10, 102, 0x704634)
    this.add.rectangle(862, 250, 12, 132, 0x4b3428)
    this.add.rectangle(830, 230, 10, 102, 0x704634)
  }

  private drawDock(): void {
    this.add.rectangle(480, 300, 240, 26, 0x704634).setDepth(8)
    for (const x of [380, 440, 500, 560]) {
      this.add.rectangle(x, 281, 54, 6, 0xb18157).setDepth(9)
    }
    for (const x of [395, 565]) {
      this.add.rectangle(x, 330, 14, 72, 0x4b3428).setDepth(2)
    }
    this.add.text(480, 266, 'FERRY DOCK', {
      fontFamily: 'monospace',
      fontSize: '11px',
      color: '#fff4d6',
      backgroundColor: '#4b3428',
      padding: { x: 7, y: 4 },
    }).setOrigin(0.5).setDepth(10)
  }

  private drawFerry(): void {
    const ferry = this.add.container(480, 384).setDepth(20)
    const hull = this.add.rectangle(0, 12, 210, 34, 0x704634)
    const deck = this.add.rectangle(0, -7, 182, 16, 0xb98c65)
    const cabin = this.add.rectangle(0, -33, 72, 38, 0xf1dab1)
    const roof = this.add.rectangle(0, -55, 88, 8, 0x4b3428)
    const window = this.add.rectangle(0, -34, 42, 16, 0x719cb2)
    ferry.add([hull, deck, cabin, roof, window])

    this.drawPassengers(ferry)
    this.tweens.add({
      targets: ferry,
      x: { from: 420, to: 540 },
      y: { from: 384, to: 379 },
      duration: 5000,
      ease: 'Sine.easeInOut',
      yoyo: true,
      repeat: -1,
    })
  }

  private drawPassengers(ferry: Phaser.GameObjects.Container): void {
    // Shoulder to shoulder on the deck.
    addChibi(this, 'palak', -13, 8, 92, (palak) => {
      ferry.add(palak.setAngle(5))
      addChibi(this, 'abhyam', 13, 8, 92, (abhyam) => {
        ferry.add(abhyam.setAngle(-5))
        const heart = this.add.text(0, -88, '\u2665', { fontSize: '22px', color: '#ff8fa8' }).setOrigin(0.5)
        ferry.add(heart)
        this.tweens.add({ targets: heart, y: -110, alpha: 0.1, duration: 1600, repeat: -1 })
      })
    })
  }

  private drawWaterReflections(): void {
    for (let index = 0; index < 12; index += 1) {
      const line = this.add.rectangle(730, 326 + index * 16, 70 + (index % 3) * 24, 3, 0xf0c781, 0.42)
      this.tweens.add({
        targets: line,
        scaleX: { from: 0.5, to: 1.4 },
        alpha: { from: 0.12, to: 0.48 },
        duration: 1100 + index * 90,
        yoyo: true,
        repeat: -1,
        delay: index * 120,
      })
    }
  }

  private createDialogue(): void {
    this.dialogueText = this.add.text(480, 72, '', {
      fontFamily: 'Georgia, serif',
      fontSize: '20px',
      color: '#fff4d6',
      align: 'center',
      stroke: '#4b3428',
      strokeThickness: 5,
      wordWrap: { width: 720 },
    }).setOrigin(0.5).setScrollFactor(0).setDepth(50)
    if (this.dialogueIndex >= 0) {
      this.dialogueText.setText(rideDialogue[this.dialogueIndex])
    }
  }

  private advanceDialogue = (): void => {
    const nextIndex = this.rideStarted ? this.dialogueIndex + 1 : 0
    this.rideStarted = true
    if (nextIndex >= rideDialogue.length) {
      window.dispatchEvent(new CustomEvent('ferry-lanterns'))
      this.dialogueText?.setText('The ferry returns to the little city. Take your time exploring.')
      return
    }

    this.dialogueIndex = nextIndex
    this.dialogueText?.setText(rideDialogue[this.dialogueIndex])
    if (nextIndex === rideDialogue.length - 1) window.dispatchEvent(new CustomEvent('ferry-lanterns'))
    updateJourneyState((journey) => ({
      ...journey,
      ferry: { dialogueIndex: this.dialogueIndex },
    }))
  }

  private onTouchControl = (event: Event): void => {
    const detail = (event as CustomEvent<{ direction: 'up' | 'down' | 'left' | 'right'; pressed: boolean }>).detail
    if (detail?.pressed) this.touchState[detail.direction] = true
  }
}
