import Phaser from 'phaser'
import { readJourneyState, type JourneyStop } from '../systems/journeyStore'

const places: [JourneyStop, number, number][] = [
  ['bakery', 610, 346], ['mall', 1080, 396], ['ferry', 1360, 740],
  ['funZone', 1480, 740], ['danceGarden', 950, 740],
]
const lamps: [number, number][] = [[350, 540], [730, 610], [1160, 560]]

/** Decorations plus a sky that moves from morning to night as places are finished. */
export function addTownAmbience(scene: Phaser.Scene): void {
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const completed = readJourneyState().completed
  const done = places.filter(([stop]) => completed[stop]).length
  const evening = done / places.length

  // Birthday bunting across the town.
  const bunting = scene.add.graphics().setDepth(4)
  const colours = [0xffd88a, 0xe98f9f, 0x83a9b5]
  for (const [from, to, y] of [[250, 530, 150], [690, 1000, 165], [1160, 1340, 160]]) {
    bunting.lineStyle(2, 0x4b3428).lineBetween(from, y, to, y)
    for (let x = from + 8, i = 0; x < to - 12; x += 22, i += 1) {
      bunting.fillStyle(colours[i % 3]).fillTriangle(x, y, x + 14, y, x + 7, y + 16)
    }
  }

  // Evening tint sits above the world and below the prompts.
  scene.add.rectangle(800, 450, 1600, 900, 0x3a2a6a, evening * 0.2).setDepth(30)
  for (const [x, y] of lamps) {
    scene.add.circle(x, y - 24, 46, 0xffc86b, 0.08 + evening * 0.22)
      .setDepth(31).setBlendMode(Phaser.BlendModes.ADD)
  }

  // A star marks each finished place.
  for (const [stop, x, y] of places) {
    if (!completed[stop]) continue
    const star = scene.add.star(x, y - 44, 5, 6, 13, 0xffdf8a).setDepth(32)
    if (!calm) scene.tweens.add({ targets: star, scale: 1.3, duration: 700, yoyo: true, repeat: -1 })
  }

  if (calm) return
  // Petals by day, fireflies by night.
  const night = evening >= 0.6
  for (let i = 0; i < 40; i += 1) {
    const x = Phaser.Math.Between(20, 1580)
    const y = Phaser.Math.Between(150, 860)
    const mote = scene.add.ellipse(x, y, night ? 4 : 7, 4, night ? 0xfff09a : 0xf4b6c2).setDepth(33)
    scene.tweens.add({
      targets: mote,
      x: x + Phaser.Math.Between(-60, 60),
      y: y + (night ? Phaser.Math.Between(-40, 40) : 90),
      alpha: 0.1,
      angle: 180,
      duration: Phaser.Math.Between(2600, 5200),
      yoyo: night,
      repeat: -1,
    })
  }
}

/** A heart floats up every few seconds while the two stand close together. */
export function addCloseHearts(
  scene: Phaser.Scene,
  a: Phaser.Physics.Arcade.Sprite,
  b: Phaser.Physics.Arcade.Sprite,
): void {
  scene.time.addEvent({
    delay: 3000,
    loop: true,
    callback: () => {
      const still = a.body && a.body.velocity.length() < 1
      if (!still || Phaser.Math.Distance.Between(a.x, a.y, b.x, b.y) > 80) return
      const heart = scene.add.text((a.x + b.x) / 2, a.y - 30, '\u2665', { fontSize: '18px', color: '#ff8fa8' })
        .setOrigin(0.5).setDepth(34)
      scene.tweens.add({ targets: heart, y: heart.y - 28, alpha: 0, duration: 1400, onComplete: () => heart.destroy() })
    },
  })
}
