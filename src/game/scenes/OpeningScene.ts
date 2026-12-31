import { addFlirtyLines } from './flirtyLines'
import { drawFriend, friends } from './friends'
import { drawTownScenery } from './townScenery'
import { addCloseHearts, addTownAmbience } from './townAmbience'
import Phaser from 'phaser'
import { loveLetters } from '../../data/loveLetters'
import { readUnlockedLetters, unlockLetter } from '../systems/memoryStore'
import {
  canEnterStop,
  nextIncompleteStop,
  readJourneyState,
  savePlayerPosition,
  updateJourneyState,
  type GameSceneKey,
  type JourneyStop,
} from '../systems/journeyStore'

const stopForScene: Partial<Record<GameSceneKey, JourneyStop>> = {
  BakeryScene: 'bakery',
  MallScene: 'mall',
  FerryScene: 'ferry',
  FunZoneScene: 'funZone',
  DanceGardenScene: 'danceGarden',
  HomewardScene: 'homeward',
}

const stopLabels: Record<JourneyStop, string> = {
  bakery: 'the bakery',
  mall: 'the mall',
  ferry: 'the ferry',
  funZone: 'the fun zone',
  danceGarden: 'the dance garden',
  homeward: 'the walk home',
  surprise: 'the birthday surprise',
}

function getMissingRequirement(stop: JourneyStop, journey: ReturnType<typeof readJourneyState>): string {
  if (stop === 'bakery') {
    return journey.bakery.cakePurchased
      ? 'Blow out the candles at the bakery first'
      : 'Buy a cake at the bakery first'
  }
  if (stop === 'mall') return 'Visit the mall first'
  if (stop === 'ferry') return 'Visit the ferry first'
  if (stop === 'funZone') return 'Try one activity at the fun zone first'
  if (stop === 'danceGarden') return 'Visit the dance garden first'
  if (stop === 'homeward') return 'Finish the walk home first'
  return 'Complete the walk home first'
}

interface InteractionTarget {
  x: number
  y: number
  prompt: string
  action: () => void
}

export class OpeningScene extends Phaser.Scene {
  private palak?: Phaser.Physics.Arcade.Sprite
  private abhyam?: Phaser.Physics.Arcade.Sprite
  private cursors?: Phaser.Types.Input.Keyboard.CursorKeys
  private movementKeys?: Record<'W' | 'A' | 'S' | 'D', Phaser.Input.Keyboard.Key>
  private touchState = { up: false, down: false, left: false, right: false }
  private companionHistory: Array<{ x: number; y: number }> = []
  private colliders: Phaser.GameObjects.GameObject[] = []
  private interactionTargets: InteractionTarget[] = []
  private lastPositionSaveAt = 0

  constructor() {
    super('OpeningScene')
  }

  create(): void {
    window.dispatchEvent(new CustomEvent('game-scene-change', {
      detail: { scene: 'OpeningScene' },
    }))
    const width = 1600
    const height = 900
    this.physics.world.setBounds(0, 0, width, height)
    this.cameras.main.setBounds(0, 0, width, height)
    this.cameras.main.setZoom(1)

    this.add.rectangle(width / 2, height / 2, width, height, 0x78a8c8).setDepth(-30)
    this.add.rectangle(width / 2, 520, width, 760, 0x78945a).setDepth(-29)
    this.drawPaths(width, height)

    this.drawHouse(170, 230, 'PALAK\'S HOME', 0x8f5f42)
    this.drawHouse(610, 210, 'BAKERY', 0x9a7356)
    this.drawHouse(1080, 260, 'MARKET', 0x6f8fa0)
    this.drawHouse(1420, 220, 'HOMES', 0x9d6c50)
    this.drawEntrance(610, 346, 'Enter Bakery', 'BakeryScene')
    this.drawEntrance(1080, 396, 'Enter Mall', 'MallScene')
    this.drawEntrance(1360, 740, 'Take a ferry ride', 'FerryScene')
    this.drawEntrance(1480, 740, 'Visit the fun zone', 'FunZoneScene')
    this.drawEntrance(950, 740, 'Visit the dance garden', 'DanceGardenScene')
    this.drawEntrance(170, 360, 'Walk Palak home', 'HomewardScene')
    this.drawHiddenLetter('letter-garden', 300, 555)
    this.drawHiddenLetter('letter-lamplight', 730, 610)
    this.drawHiddenLetter('letter-city-square', 890, 600)
    this.drawHiddenLetter('letter-river-path', 1190, 815)
    this.drawHiddenLetter('letter-homeward', 1510, 580)
    this.drawTree(420, 180)
    this.drawTree(520, 420)
    this.drawTree(820, 150)
    this.drawTree(940, 520)
    this.drawTree(1270, 500)
    this.drawTree(1500, 430)

    this.drawLamp(350, 540)
    this.drawLamp(730, 610)
    this.drawLamp(1160, 560)
    this.drawBench(410, 560)
    this.drawBench(1220, 610)
    this.drawSignpost(770, 740, 'CITY CENTRE')

    this.createCharacterTextures()
    const savedPosition = readJourneyState().positions.OpeningScene
    this.palak = this.physics.add.sprite(savedPosition?.x ?? 780, savedPosition?.y ?? 720, 'palak-down-idle', 0)
    this.abhyam = this.physics.add.sprite(
      (savedPosition?.x ?? 780) - 45,
      (savedPosition?.y ?? 720) + 30,
      'abhyam-down-idle',
      0,
    )
    this.palak.setDepth(20)
    this.abhyam.setDepth(19)
    this.palak.setCollideWorldBounds(true)
    this.abhyam.setCollideWorldBounds(true)
    this.palak.setSize(12, 18).setOffset(2, 6)
    this.abhyam.setSize(12, 18).setOffset(2, 6)
    this.palak.setScale(2)
    this.abhyam.setScale(2)

    for (const collider of this.colliders) {
      this.physics.add.collider(this.palak, collider)
      this.physics.add.collider(this.abhyam, collider)
    }

    this.createAnimations()
    addTownAmbience(this)
    addCloseHearts(this, this.palak, this.abhyam)
    drawTownScenery(this)
    addFlirtyLines(this, this.palak, this.abhyam)
    for (const friend of friends) {
      drawFriend(this, friend, this.palak.scaleX)
      this.interactionTargets.push({
        x: friend.x,
        y: friend.y,
        prompt: `Talk to ${friend.name}`,
        action: () => window.dispatchEvent(new CustomEvent('friend-talk', { detail: friend.name })),
      })
    }
    this.cameras.main.startFollow(this.palak, true, 0.09, 0.09)
    this.cameras.main.setRoundPixels(true)

    this.cursors = this.input.keyboard?.createCursorKeys()
    this.movementKeys = this.input.keyboard?.addKeys({
      W: Phaser.Input.Keyboard.KeyCodes.W,
      A: Phaser.Input.Keyboard.KeyCodes.A,
      S: Phaser.Input.Keyboard.KeyCodes.S,
      D: Phaser.Input.Keyboard.KeyCodes.D,
    }) as Record<'W' | 'A' | 'S' | 'D', Phaser.Input.Keyboard.Key>

    this.input.keyboard?.on('keydown-E', () => {
      this.onInteract()
    })
    this.input.keyboard?.on('keydown-SPACE', () => {
      this.onInteract()
    })

    window.addEventListener('game-control', this.onTouchControl)
    window.addEventListener('game-interact', this.onInteract)

    const cleanup = () => {
      if (this.palak) savePlayerPosition('OpeningScene', { x: this.palak.x, y: this.palak.y })
      window.removeEventListener('game-control', this.onTouchControl)
      window.removeEventListener('game-interact', this.onInteract)
    }
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, cleanup)
    this.events.once(Phaser.Scenes.Events.DESTROY, cleanup)
  }

  update(): void {
    if (!this.palak) {
      return
    }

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

    if (vx !== 0 && vy !== 0) {
      vx *= Math.SQRT1_2
      vy *= Math.SQRT1_2
    }

    this.palak.setVelocity(vx * 145, vy * 145)
    this.updateCharacterAnimation(this.palak, 'palak', vx, vy)

    // Record only real movement, so Abhyam stops beside her and not underneath her.
    const latest = this.companionHistory[0]
    if (!latest || Math.abs(latest.x - this.palak.x) + Math.abs(latest.y - this.palak.y) > 1) {
      this.companionHistory.unshift({ x: this.palak.x, y: this.palak.y })
    }
    if (this.companionHistory.length > 24) {
      this.companionHistory.pop()
    }

    const target = this.companionHistory[18] ?? this.companionHistory[this.companionHistory.length - 1]
    if (this.abhyam && target) {
      const dx = target.x - this.abhyam.x
      const dy = target.y - this.abhyam.y
      this.abhyam.setVelocity(dx * 5.5, dy * 5.5)
      this.updateCharacterAnimation(this.abhyam, 'abhyam', dx, dy)
    }

    const nearest = this.getNearestInteraction()
    if (nearest) {
      this.showPrompt(`${nearest.prompt}  [E]`)
    } else {
      this.hidePrompt()
    }

    if (this.time.now - this.lastPositionSaveAt >= 500) {
      savePlayerPosition('OpeningScene', { x: this.palak.x, y: this.palak.y })
      this.lastPositionSaveAt = this.time.now
    }
  }

  private onTouchControl = (event: Event): void => {
    const detail = (event as CustomEvent<{ direction: 'up' | 'down' | 'left' | 'right'; pressed: boolean }>).detail
    if (!detail) return
    this.touchState[detail.direction] = detail.pressed
  }

  private onInteract = (): void => {
    const nearest = this.getNearestInteraction()
    if (nearest) {
      nearest.action()
      return
    }
    this.showInteraction('The neighbourhood is peaceful today.')
  }

  private updateCharacterAnimation(
    character: Phaser.Physics.Arcade.Sprite,
    prefix: 'palak' | 'abhyam',
    vx: number,
    vy: number,
  ): void {
    let direction = 'down'
    if (Math.abs(vx) > Math.abs(vy)) direction = vx < 0 ? 'left' : 'right'
    else if (Math.abs(vy) > 0.1) direction = vy < 0 ? 'up' : 'down'

    const moving = Math.abs(vx) > 0.1 || Math.abs(vy) > 0.1
    // Four steps: left foot, pass, right foot, pass.
    const step = Math.floor(this.time.now / 120) % 4
    const texture = moving && step % 2 === 0
      ? `${prefix}-${direction}-walk-${step / 2}`
      : `${prefix}-${direction}-idle`
    if (character.texture.key !== texture) {
      character.setTexture(texture)
    }
  }

  private getNearestInteraction(): InteractionTarget | undefined {
    if (!this.palak) return undefined
    let nearest: InteractionTarget | undefined
    let nearestDistance = 96

    for (const target of this.interactionTargets) {
      const distance = Phaser.Math.Distance.Between(this.palak.x, this.palak.y, target.x, target.y)
      if (distance < nearestDistance) {
        nearest = target
        nearestDistance = distance
      }
    }

    return nearest
  }

  private showPrompt(message: string): void {
    const prompt = this.children.getByName('nearby-prompt') as Phaser.GameObjects.Text | undefined
    if (prompt) {
      prompt.setText(message)
    } else {
      this.add.text(480, 66, message, {
        fontFamily: 'monospace',
        fontSize: '14px',
        color: '#fff4d6',
        backgroundColor: '#4b3428',
        padding: { x: 12, y: 7 },
      }).setOrigin(0.5).setName('nearby-prompt').setScrollFactor(0).setDepth(100)
    }
  }

  private hidePrompt(): void {
    const prompt = this.children.getByName('nearby-prompt')
    if (prompt) prompt.destroy()
  }

  private showInteraction(message: string): void {
    const existing = this.children.getByName('interaction-label')
    if (existing) existing.destroy()
    const label = this.add.text(this.cameras.main.scrollX + 480, this.cameras.main.scrollY + 470, message, {
      fontFamily: 'monospace',
      fontSize: '14px',
      color: '#fff4d6',
      backgroundColor: '#4b3428',
      padding: { x: 12, y: 8 },
    })
    label.setOrigin(0.5).setName('interaction-label').setDepth(100)
    this.time.delayedCall(2200, () => label.destroy())
  }

  private createCharacterTextures(): void {
    const directions = ['down', 'up', 'left', 'right'] as const

    for (const character of ['palak', 'abhyam'] as const) {
      for (const direction of directions) {
        this.drawCharacterTexture(`${character}-${direction}-idle`, character, direction, 0)
        this.drawCharacterTexture(`${character}-${direction}-walk-0`, character, direction, -1)
        this.drawCharacterTexture(`${character}-${direction}-walk-1`, character, direction, 1)
      }
    }
  }

  private drawCharacterTexture(
    key: string,
    character: 'palak' | 'abhyam',
    direction: 'down' | 'up' | 'left' | 'right',
    walkPhase: number,
  ): void {
    const graphics = this.make.graphics({ x: 0, y: 0, add: false })
    const isPalak = character === 'palak'
    const skin = 0xe4b88a
    const hair = character === 'palak' ? 0x7a4a2a : 0x30241f
    const shirt = isPalak ? 0x668fab : 0x8f6047
    const trousers = isPalak ? 0x5a3d31 : 0x40556a
    const backpack = 0x9b6848

    graphics.fillStyle(0x000000, 0.18)
    graphics.fillRect(3, 21, 10, 2)

    if (walkPhase < 0) {
      graphics.fillStyle(trousers)
      graphics.fillRect(4, 17, 3, 6)
      graphics.fillRect(9, 16, 3, 7)
    } else if (walkPhase > 0) {
      graphics.fillStyle(trousers)
      graphics.fillRect(4, 16, 3, 7)
      graphics.fillRect(9, 17, 3, 6)
    } else {
      graphics.fillStyle(trousers)
      graphics.fillRect(4, 16, 3, 7)
      graphics.fillRect(9, 16, 3, 7)
    }

    graphics.fillStyle(shirt)
    graphics.fillRect(3, 9, 10, 8)

    graphics.fillStyle(backpack)
    if (direction === 'down') {
      graphics.fillRect(1, 10, 3, 7)
    } else if (direction === 'left' || direction === 'right') {
      graphics.fillRect(direction === 'left' ? 11 : 2, 10, 3, 7)
    } else {
      graphics.fillRect(2, 9, 12, 8)
    }

    if (direction === 'down') {
      graphics.fillStyle(hair)
      graphics.fillRect(4, 2, 8, 3)
      graphics.fillRect(3, 4, 10, 4)
      graphics.fillStyle(skin)
      graphics.fillRect(5, 5, 6, 5)
      graphics.fillStyle(0x33231b)
      graphics.fillStyle(character === 'palak' ? 0x7a4a2a : 0x30241f)
      graphics.fillRect(6, 7, 1, 1)
      graphics.fillRect(9, 7, 1, 1)
      if (isPalak) {
        graphics.fillStyle(hair)
        graphics.fillRect(3, 5, 2, 8)
        graphics.fillRect(11, 5, 2, 8)
      }
    } else if (direction === 'up') {
      graphics.fillStyle(hair)
      graphics.fillRect(4, 2, 8, 7)
      if (isPalak) {
        graphics.fillRect(3, 4, 10, 10)
      }
    } else {
      const faceX = direction === 'left' ? 4 : 6
      graphics.fillStyle(hair)
      graphics.fillRect(direction === 'left' ? 3 : 5, 2, 8, 4)
      graphics.fillStyle(skin)
      graphics.fillRect(faceX, 5, 6, 5)
      graphics.fillStyle(hair)
      graphics.fillRect(direction === 'left' ? 3 : 11, 6, 2, 5)
    }

    graphics.generateTexture(key, 16, 24)
    graphics.destroy()
  }

  private createAnimations(): void {
    // Textures are switched by direction and walking phase in update().
  }

  private drawPaths(width: number, height: number): void {
    this.add.rectangle(width / 2, 735, width, 88, 0xd0b98c).setDepth(-28)
    this.add.rectangle(800, height / 2, 92, height, 0xcbb58a).setDepth(-27)
    for (let x = 18; x < width; x += 36) {
      this.add.rectangle(x, 455 + ((x * 7) % 24), 30, 4, 0x6f8e50).setAlpha(0.65).setDepth(-26)
    }
  }

  private drawHouse(x: number, y: number, label: string, wallColor: number): void {
    const wall = this.add.rectangle(x, y + 58, 176, 116, wallColor).setDepth(1)
    this.add.rectangle(x - 58, y + 58, 28, 116, 0x704634).setDepth(2)
    this.add.rectangle(x, y - 20, 190, 48, 0x5a3d31).setDepth(3)
    this.add.rectangle(x, y - 50, 128, 18, 0x3f5f78).setDepth(4)
    this.add.rectangle(x - 48, y + 58, 34, 58, 0x4b3428).setDepth(5)
    this.add.rectangle(x + 48, y + 38, 38, 38, 0x88b9c9).setDepth(5)
    this.add.rectangle(x + 48, y + 38, 32, 4, 0xf4e3bd).setDepth(6)
    this.add.rectangle(x + 48, y + 38, 4, 32, 0xf4e3bd).setDepth(6)
    this.add.text(x, y - 86, label, {
      fontFamily: 'monospace',
      fontSize: '10px',
      color: '#fff4d6',
      backgroundColor: '#4b3428',
      padding: { x: 6, y: 4 },
    }).setOrigin(0.5).setDepth(10)

    this.physics.add.existing(wall, true)
    this.colliders.push(wall)
  }

  private drawTree(x: number, y: number): void {
    const trunk = this.add.rectangle(x, y + 42, 22, 70, 0x704634).setDepth(4)
    this.add.circle(x, y - 8, 48, 0x547d46).setDepth(5)
    this.add.circle(x - 28, y + 12, 30, 0x668f50).setDepth(5)
    this.add.circle(x + 30, y + 8, 34, 0x668f50).setDepth(5)
    this.physics.add.existing(trunk, true)
    this.colliders.push(trunk)
  }

  private drawSignpost(x: number, y: number, label: string): void {
    this.add.rectangle(x, y + 26, 12, 52, 0x704634)
    this.add.rectangle(x + 22, y + 8, 64, 20, 0x8f5f42)
    this.add.text(x + 22, y + 8, label, {
      fontFamily: 'monospace',
      fontSize: '10px',
      color: '#fff4d6',
    }).setOrigin(0.5)
  }

  private drawLamp(x: number, y: number): void {
    this.add.rectangle(x, y + 24, 8, 48, 0x4b3428).setDepth(4)
    this.add.rectangle(x, y - 8, 18, 18, 0xffdf8a).setDepth(5)
  }

  private drawBench(x: number, y: number): void {
    const bench = this.add.rectangle(x, y, 74, 18, 0x704634).setDepth(4)
    this.add.rectangle(x, y - 10, 74, 8, 0x8f5f42).setDepth(5)
    this.physics.add.existing(bench, true)
    this.colliders.push(bench)
  }

  private drawEntrance(
    x: number,
    y: number,
    prompt: string,
    sceneName:
      | 'BakeryScene'
      | 'MallScene'
      | 'FerryScene'
      | 'FunZoneScene'
      | 'DanceGardenScene'
      | 'HomewardScene',
  ): void {
    this.add.rectangle(x, y + 18, 54, 8, 0xffdf8a, 0.9).setDepth(12)
    this.add.text(x, y - 10, 'ENTRANCE', {
      fontFamily: 'monospace',
      fontSize: '9px',
      color: '#fff4d6',
      backgroundColor: '#4b3428',
      padding: { x: 5, y: 3 },
    }).setOrigin(0.5).setDepth(12)

    this.interactionTargets.push({
      x,
      y: y + 20,
      prompt,
      action: () => {
        const stop = stopForScene[sceneName]
        const journey = readJourneyState()
        if (stop && !canEnterStop(stop, journey)) {
          const nextStop = nextIncompleteStop(journey)
          this.showInteraction(nextStop
            ? getMissingRequirement(nextStop, journey)
            : `Complete ${stopLabels.surprise} first`)
          return
        }
        const position = this.palak ? { x: this.palak.x, y: this.palak.y } : { x, y }
        updateJourneyState((current) => ({
          ...current,
          currentScene: sceneName,
          positions: { ...current.positions, OpeningScene: position },
        }), false)
        this.cameras.main.fadeOut(500, 75, 52, 40)
        this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
          this.scene.start(sceneName)
        })
      },
    })
  }

  private drawHiddenLetter(id: string, x: number, y: number): void {
    if (readUnlockedLetters().includes(id)) return

    const letter = loveLetters.find((entry) => entry.id === id)
    if (!letter) return

    // Drawn above the evening tint, with a halo, so she can spot it.
    const halo = this.add.circle(x, y, 26, 0xffe27a, 0.45).setDepth(35).setBlendMode(Phaser.BlendModes.ADD)
    this.tweens.add({ targets: halo, scale: 1.6, alpha: 0.1, duration: 900, yoyo: true, repeat: -1 })
    const glimmer = this.add.star(x, y, 4, 7, 18, 0xfff3a0).setStrokeStyle(2, 0xb8741f).setDepth(36)
    glimmer.once('destroy', () => halo.destroy())
    this.tweens.add({
      targets: glimmer,
      alpha: 0.75,
      scale: 0.8,
      angle: 45,
      duration: 720,
      yoyo: true,
      repeat: -1,
    })

    const target: InteractionTarget = {
      x,
      y,
      prompt: 'Read a hidden love letter',
      action: () => {
        try {
          const ids = unlockLetter(id)
          glimmer.destroy()
          this.interactionTargets = this.interactionTargets.filter((entry) => entry !== target)
          this.showInteraction(`Found: ${letter.title}`)
          window.dispatchEvent(new CustomEvent('love-letter-unlocked', { detail: { ids } }))
        } catch (error) {
          console.error('Could not save this love letter.', error)
          this.showInteraction('This letter could not be saved. Please try again.')
        }
      },
    }
    this.interactionTargets.push(target)
  }
}
