import { drawMallScenery } from './scenery'
import { drawStall, walkTogether } from './chibi'
import Phaser from 'phaser'
import { completeStopIfReady, readJourneyState, savePlayerPosition } from '../systems/journeyStore'

export class MallScene extends Phaser.Scene {
  private player?: Phaser.Physics.Arcade.Sprite
  private cursors?: Phaser.Types.Input.Keyboard.CursorKeys
  private movementKeys?: Record<'W' | 'A' | 'S' | 'D', Phaser.Input.Keyboard.Key>
  private touchState = { up: false, down: false, left: false, right: false }
  private isExiting = false
  private lastPositionSaveAt = 0

  constructor() {
    super('MallScene')
  }

  create(): void {
    window.dispatchEvent(new CustomEvent('game-scene-change', {
      detail: { scene: 'MallScene' },
    }))
    this.cameras.main.fadeIn(450)
    this.add.rectangle(480, 270, 960, 540, 0x9bb0ba)
    this.add.rectangle(480, 36, 960, 72, 0x4b3428)
    this.add.text(480, 36, 'SKYLINE SHOPPING MALL', {
      fontFamily: 'monospace',
      fontSize: '22px',
      color: '#fff4d6',
      padding: { x: 12, y: 7 },
    }).setOrigin(0.5)
    this.drawShop(170, 190, 'FASHION', 0x668fab)
    this.drawShop(480, 190, 'JEWELLERY', 0xb79a63)
    this.drawShop(790, 190, 'SHOES', 0x704634)
    this.drawKiosk(480, 390)
    this.drawExit()

    if (!this.textures.exists('palak-down-idle')) {
      const graphics = this.make.graphics({ x: 0, y: 0, add: false })
      graphics.fillStyle(0xe4b88a)
      graphics.fillRect(5, 5, 6, 5)
      graphics.fillStyle(0x668fab)
      graphics.fillRect(3, 9, 10, 8)
      graphics.fillStyle(0x30241f)
      graphics.fillRect(3, 2, 10, 4)
      graphics.fillStyle(0x40556a)
      graphics.fillRect(4, 16, 3, 7)
      graphics.fillRect(9, 16, 3, 7)
      graphics.generateTexture('palak-down-idle', 16, 24)
      graphics.destroy()
    }

    const savedPosition = readJourneyState().positions.MallScene
    this.player = this.physics.add.sprite(savedPosition?.x ?? 480, savedPosition?.y ?? 470, 'palak-down-idle')
    this.player.setScale(2).setCollideWorldBounds(true).setDepth(20)
    this.player.setSize(12, 18).setOffset(2, 6)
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
      if (this.player) savePlayerPosition('MallScene', { x: this.player.x, y: this.player.y })
      window.removeEventListener('game-control', this.onTouchControl)
      window.removeEventListener('game-interact', this.onInteract)
      window.removeEventListener('game-exit', this.exitToNeighbourhood)
    }
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, cleanup)
    this.events.once(Phaser.Scenes.Events.DESTROY, cleanup)
    if (this.player) walkTogether(this, this.player)
    drawMallScenery(this)
    drawStall(this, 170, 380, 'FOOD STALL', '🥟 🍵 🍔 🍕')
    for (const [x, goods] of [[170, '👗 🧥 👚'], [480, '💍 📿 ✨'], [790, '👟 👠 🥿']] as const) {
      this.add.text(x, 190, goods, { fontSize: '30px' }).setOrigin(0.5).setDepth(5)
    }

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
      savePlayerPosition('MallScene', { x: this.player.x, y: this.player.y })
      this.lastPositionSaveAt = this.time.now
    }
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
    if (this.player) savePlayerPosition('MallScene', { x: this.player.x, y: this.player.y })
    completeStopIfReady('mall')
    this.cameras.main.fadeOut(350)
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      this.scene.start('OpeningScene')
    })
  }

  private drawShop(x: number, y: number, name: string, color: number): void {
    this.add.rectangle(x, y, 220, 140, 0xf3efe3).setDepth(2)
    this.add.rectangle(x, y - 45, 220, 50, color).setDepth(3)
    this.add.text(x, y - 45, name, {
      fontFamily: 'monospace',
      fontSize: '13px',
      color: '#fff4d6',
    }).setOrigin(0.5).setDepth(4)
  }

  private drawKiosk(x: number, y: number): void {
    this.add.rectangle(x, y, 210, 70, 0xf1dab1).setDepth(3)
    this.add.rectangle(x, y - 45, 210, 28, 0x704634).setDepth(4)
    this.add.text(x, y - 45, 'ICE CREAM', {
      fontFamily: 'monospace',
      fontSize: '12px',
      color: '#fff4d6',
    }).setOrigin(0.5).setDepth(5)
  }

  private drawExit(): void {
    const exit = this.add.rectangle(480, 508, 160, 44, 0xffdf8a).setDepth(10)
      .setInteractive({ useHandCursor: true })
    exit.on('pointerdown', this.exitToNeighbourhood)
    this.add.text(480, 480, 'EXIT TO CITY', {
      fontFamily: 'monospace',
      fontSize: '11px',
      color: '#fff4d6',
      backgroundColor: '#4b3428',
      padding: { x: 8, y: 5 },
    }).setOrigin(0.5).setDepth(11)
  }

}
