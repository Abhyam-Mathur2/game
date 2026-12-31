import Phaser from 'phaser'

const houses: [number, number][] = [[170, 230], [610, 210], [1080, 260], [1420, 220]]
const trees: [number, number][] = [[420, 180], [520, 420], [820, 150], [940, 520], [1270, 500], [1500, 430]]

/** Pixel details layered over the simple town shapes. Purely visual, no colliders. */
export function drawTownScenery(scene: Phaser.Scene): void {
  const ground = scene.add.graphics().setDepth(-25)
  for (let i = 0; i < 520; i += 1) {
    const x = (i * 193) % 1600
    const y = 150 + ((i * 89) % 750)
    if ((y > 686 && y < 784) || (x > 750 && x < 850)) {
      ground.fillStyle(i % 2 ? 0xb99f74 : 0xe0cb9d).fillRect(x, y, 6, 4)
      continue
    }
    ground.fillStyle(i % 2 ? 0x8fae66 : 0x658447).fillRect(x, y, 3, 7).fillRect(x + 4, y + 2, 3, 5)
    if (i % 6 === 0) ground.fillStyle([0xf3b6c0, 0xfff4d6, 0xffd36e][i % 3]).fillCircle(x + 3, y - 2, 4)
  }

  const shade = scene.add.graphics().setDepth(0)
  shade.fillStyle(0x1f2d1c, 0.28)
  for (const [x, y] of houses) shade.fillEllipse(x + 12, y + 118, 230, 34)
  for (const [x, y] of trees) shade.fillEllipse(x + 8, y + 76, 100, 24)

  const roof = scene.add.graphics().setDepth(4.5)
  const trim = scene.add.graphics().setDepth(7)
  for (const [x, y] of houses) {
    roof.fillStyle(0x7a5242)
    for (let row = 0; row < 3; row += 1) {
      for (let dx = -92 + (row % 2) * 10; dx < 80; dx += 20) roof.fillRect(x + dx, y - 40 + row * 15, 16, 10)
    }
    trim.fillStyle(0x6b3f2e).fillRect(x + 50, y - 80, 18, 24)
    trim.fillStyle(0xf4e3bd).fillRect(x - 88, y + 2, 176, 5)
    trim.lineStyle(4, 0x4b3428).strokeRect(x + 28, y + 18, 40, 40)
    trim.fillStyle(0x704634).fillRect(x + 24, y + 60, 48, 10)
    for (let i = 0; i < 5; i += 1) trim.fillStyle(i % 2 ? 0xf3b6c0 : 0xd9536f).fillCircle(x + 28 + i * 10, y + 59, 5)
    trim.fillStyle(0xffd36e).fillCircle(x - 38, y + 60, 3)
    scene.add.rectangle(x + 48, y + 38, 36, 36, 0xffd88a, 0.3).setDepth(6)
  }

  const leaves = scene.add.graphics().setDepth(5.5)
  for (const [x, y] of trees) {
    for (let i = 0; i < 26; i += 1) {
      const dx = ((i * 37) % 90) - 45
      const dy = ((i * 23) % 60) - 36
      leaves.fillStyle(i % 7 === 0 ? 0xf3b6c0 : i % 2 ? 0x7fa85e : 0x45693a).fillRect(x + dx, y + dy, 7, 7)
    }
  }
}
