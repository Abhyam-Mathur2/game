import { walkTogether } from './chibi'
import Phaser from 'phaser'
import { completeStopIfReady, readJourneyState, savePlayerPosition } from '../systems/journeyStore'

export class BakeryScene extends Phaser.Scene {
  private player?: Phaser.Physics.Arcade.Sprite
  private cursors?: Phaser.Types.Input.Keyboard.CursorKeys
  private movementKeys?: Record<'W' | 'A' | 'S' | 'D', Phaser.Input.Keyboard.Key>
  private touchState = { up: false, down: false, left: false, right: false }
  private isExiting = false
  private lastPositionSaveAt = 0

  constructor() {
    super('BakeryScene')
  }

  create(): void {
    window.dispatchEvent(new CustomEvent('game-scene-change', {
      detail: { scene: 'BakeryScene' },
    }))
    this.cameras.main.setBackgroundColor('#b98c65')
    this.cameras.main.fadeIn(450)
    this.add.rectangle(480, 270, 960, 540, 0xf1dab1)
    this.add.rectangle(480, 35, 960, 70, 0x704634)
    this.add.rectangle(480, 505, 960, 70, 0x8f6a50)
    this.add.text(480, 36, 'THE LITTLE CREAMERY', {
      fontFamily: 'monospace',
      fontSize: '22px',
      color: '#fff4d6',
      backgroundColor: '#704634',
      padding: { x: 12, y: 7 },
    }).setOrigin(0.5)

    this.drawCounter()
    this.drawCakeDisplay(260, 210)
    this.drawCakeDisplay(480, 210)
    this.drawCakeDisplay(700, 210)
    this.drawBaker(780, 355)
    this.drawExit()

    this.ensureCharacterTextures()
    const savedPosition = readJourneyState().positions.BakeryScene
    this.player = this.physics.add.sprite(savedPosition?.x ?? 480, savedPosition?.y ?? 430, 'palak-down-idle')
    this.player.setScale(2).setCollideWorldBounds(true).setDepth(20)
    this.player.setSize(12, 18).setOffset(2, 6)
    this.createControls()
    if (this.textures.exists('bakery-art')) this.showBakeryArt()
    if (this.player) walkTogether(this, this.player, 130, 55)
  }

  preload(): void {
    this.load.image('bakery-art', '/bakery.jpg')
  }

  /** The painted room covers the older drawn shapes; she walks on its tiled floor. */
  private showBakeryArt(): void {
    this.add.image(480, 270, 'bakery-art').setDisplaySize(960, 540).setDepth(15)
    for (const [x, y] of [[448, 84], [656, 84], [829, 96]]) {
      const glow = this.add.circle(x, y, 34, 0xffd88a, 0.18).setDepth(16).setBlendMode(Phaser.BlendModes.ADD)
      this.tweens.add({ targets: glow, alpha: 0.06, duration: 1400, yoyo: true, repeat: -1 })
    }
    this.drawExit(17)
    this.physics.world.setBounds(0, 380, 960, 155)
    if (this.player && this.player.y < 400) this.player.setY(430)
  }

  update(): void {
    if (!this.player) return
    const left = this.cursors?.left.isDown || this.movementKeys?.A.isDown || this.touchState.left
    const right = this.cursors?.right.isDown || this.movementKeys?.D.isDown || this.touchState.right
    const up = this.cursors?.up.isDown || this.movementKeys?.W.isDown || this.touchState.up
    const down = this.cursors?.down.isDown || this.movementKeys?.S.isDown || this.touchState.down

    let vx = 0
    let vy = 0
    if (left) vx -= 1
    if (right) vx += 1
    if (up) vy -= 1
    if (down) vy += 1
    this.player.setVelocity(vx * 145, vy * 145)
    if (this.time.now - this.lastPositionSaveAt >= 500) {
      savePlayerPosition('BakeryScene', { x: this.player.x, y: this.player.y })
      this.lastPositionSaveAt = this.time.now
    }
  }

  private createControls(): void {
    this.cursors = this.input.keyboard?.createCursorKeys()
    this.movementKeys = this.input.keyboard?.addKeys({
      W: Phaser.Input.Keyboard.KeyCodes.W,
      A: Phaser.Input.Keyboard.KeyCodes.A,
      S: Phaser.Input.Keyboard.KeyCodes.S,
      D: Phaser.Input.Keyboard.KeyCodes.D,
    }) as Record<'W' | 'A' | 'S' | 'D', Phaser.Input.Keyboard.Key>
    window.addEventListener('game-control', this.onTouchControl)
    window.addEventListener('game-interact', this.onInteract)
    window.addEventListener('game-exit', this.exitToNeighbourhood)
    const cleanup = () => {
      if (this.player) savePlayerPosition('BakeryScene', { x: this.player.x, y: this.player.y })
      window.removeEventListener('game-control', this.onTouchControl)
      window.removeEventListener('game-interact', this.onInteract)
      window.removeEventListener('game-exit', this.exitToNeighbourhood)
    }
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, cleanup)
    this.events.once(Phaser.Scenes.Events.DESTROY, cleanup)
  }

  private onTouchControl = (event: Event): void => {
    const detail = (event as CustomEvent<{ direction: 'up' | 'down' | 'left' | 'right'; pressed: boolean }>).detail
    if (detail) this.touchState[detail.direction] = detail.pressed
  }

  private onInteract = (): void => {
    this.exitToNeighbourhood()
  }

  private exitToNeighbourhood = (): void => {
    if (this.isExiting) return
    this.isExiting = true
    if (this.player) savePlayerPosition('BakeryScene', { x: this.player.x, y: this.player.y })
    completeStopIfReady('bakery')
    this.cameras.main.fadeOut(350)
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      this.scene.start('OpeningScene')
    })
  }

  private drawCounter(): void {
    this.add.rectangle(480, 390, 620, 54, 0x704634).setDepth(4)
    this.add.rectangle(480, 390, 610, 42, 0x9a7356).setDepth(5)
  }

  private drawCakeDisplay(x: number, y: number): void {
    this.add.rectangle(x, y + 18, 170, 30, 0x704634).setDepth(3)
    this.add.circle(x - 38, y - 12, 34, 0xdca5a0).setDepth(4)
    this.add.circle(x, y - 12, 34, 0xb9c9df).setDepth(4)
    this.add.circle(x + 38, y - 12, 34, 0xe4c88b).setDepth(4)
  }

  private drawBaker(x: number, y: number): void {
    this.add.rectangle(x, y + 10, 14, 24, 0x5a7e93).setDepth(10)
    this.add.rectangle(x, y - 10, 12, 12, 0xe4b88a).setDepth(11)
    this.add.rectangle(x, y - 18, 16, 8, 0xf3f0df).setDepth(12)
  }

  private drawExit(depth = 10): void {
    const exit = this.add.rectangle(480, 508, 160, 44, 0xffdf8a).setDepth(depth)
      .setInteractive({ useHandCursor: true })
    exit.on('pointerdown', this.exitToNeighbourhood)
    this.add.text(480, 480, 'EXIT TO CITY', {
      fontFamily: 'monospace',
      fontSize: '11px',
      color: '#fff4d6',
      backgroundColor: '#4b3428',
      padding: { x: 8, y: 5 },
    }).setOrigin(0.5).setDepth(depth + 1)
  }

  private ensureCharacterTextures(): void {
    if (this.textures.exists('palak-down-idle')) return
    for (const character of ['palak', 'abhyam'] as const) {
      for (const direction of ['down', 'up', 'left', 'right'] as const) {
        for (const phase of ['idle', 'walk-0', 'walk-1']) {
          const key = `${character}-${direction}-${phase}`
          const graphics = this.make.graphics({ x: 0, y: 0, add: false })
          const shirt = character === 'palak' ? 0x668fab : 0x8f6047
          graphics.fillStyle(0xe4b88a)
          graphics.fillRect(5, 5, 6, 5)
          graphics.fillStyle(shirt)
          graphics.fillRect(3, 9, 10, 8)
          graphics.fillStyle(0x30241f)
          graphics.fillRect(3, 2, 10, 4)
          graphics.fillStyle(0x40556a)
          graphics.fillRect(4, 16, 3, 7)
          graphics.fillRect(9, 16, 3, 7)
          graphics.generateTexture(key, 16, 24)
          graphics.destroy()
        }
      }
    }
  }
}
