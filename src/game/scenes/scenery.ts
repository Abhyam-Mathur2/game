import Phaser from 'phaser'

export function drawBakeryScenery(scene: Phaser.Scene): void {
  scene.cameras.main.fadeIn(600, 40, 24, 20)
  const g = scene.add.graphics().setDepth(6)
  for (const [x, main, icing] of [[260, 0xf3b6c0, 0xfff4d6], [480, 0x8a5a44, 0xf6dfb8], [700, 0xf6e7c8, 0xd9536f]]) {
    // Arched display niche, then a three-tier cake on a shelf.
    g.fillStyle(0xf1dab1).fillRect(x - 100, 150, 200, 100)
    g.fillStyle(0xe4c497).fillRoundedRect(x - 82, 120, 164, 135, { tl: 80, tr: 80, bl: 0, br: 0 })
    g.fillStyle(0x704634).fillRoundedRect(x - 92, 240, 184, 14, 4)
    for (const [w, top, h] of [[108, 208, 30], [80, 182, 26], [52, 160, 22]]) {
      g.fillStyle(main).fillRoundedRect(x - w / 2, top, w, h, 6)
      g.fillStyle(icing).fillRoundedRect(x - w / 2, top, w, 8, 4)
      for (let dx = -w / 2 + 8; dx < w / 2; dx += 16) g.fillCircle(x + dx, top + 8, 4)
    }
    g.fillStyle(0x668fab).fillRect(x - 2, 144, 4, 16)
    const flame = scene.add.ellipse(x, 139, 7, 11, 0xffc14d).setDepth(7)
    scene.tweens.add({ targets: flame, scaleY: 1.4, alpha: 0.7, duration: 260, yoyo: true, repeat: -1 })
    // Hanging lamp.
    g.lineStyle(2, 0x4b3428).lineBetween(x + 105, 70, x + 105, 130)
    g.fillStyle(0x4b3428).fillTriangle(x + 89, 146, x + 121, 146, x + 105, 126)
    scene.add.circle(x + 105, 150, 24, 0xffd88a, 0.35).setDepth(7).setBlendMode(Phaser.BlendModes.ADD)
  }
}

export function drawMallScenery(scene: Phaser.Scene): void {
  scene.cameras.main.fadeIn(600, 24, 30, 44)
  const g = scene.add.graphics().setDepth(4)
  for (const [x, colour] of [[170, 0x668fab], [480, 0xb79a63], [790, 0x704634]]) {
    g.fillStyle(0x2f4358).fillRect(x - 98, 170, 196, 84)
    g.fillStyle(0xbfe0ee, 0.9).fillRect(x - 92, 176, 184, 72)
    g.fillStyle(0xffffff, 0.35).fillTriangle(x - 80, 176, x - 50, 176, x - 92, 232)
    g.lineStyle(3, 0x2f4358).lineBetween(x, 176, x, 248)
    for (let i = 0; i < 10; i += 1) g.fillStyle(i % 2 ? 0xfff4d6 : colour).fillCircle(x - 99 + i * 22, 168, 11)
  }
  // Polished floor tiles.
  const floor = scene.add.graphics().setDepth(1)
  floor.lineStyle(1, 0xffffff, 0.3)
  for (let y = 280; y < 540; y += 40) floor.lineBetween(0, y, 960, y)
  for (let x = 0; x <= 960; x += 80) floor.lineBetween(480 + (x - 480) * 0.7, 280, x, 540)
}

/** Sunset over the water. Draw before the dock and boat. */
export function drawFerryScenery(scene: Phaser.Scene): void {
  const sky = scene.add.graphics()
  sky.fillGradientStyle(0x3b3b72, 0x3b3b72, 0xf4a06a, 0xf4a06a).fillRect(0, 0, 960, 245)
  sky.fillGradientStyle(0x8a5a7c, 0x8a5a7c, 0x1d3557, 0x1d3557).fillRect(0, 245, 960, 295)
  scene.add.circle(730, 200, 78, 0xffd59a, 0.25)
  scene.add.circle(730, 205, 48, 0xffdf8a)
  for (let x = 0, i = 0; x < 960; x += 46, i += 1) {
    const height = 20 + ((i * 29) % 50)
    scene.add.rectangle(x, 245, 40, height, 0x3a2b52).setOrigin(0, 1)
    scene.add.rectangle(x + 12, 250 - height, 5, 6, 0xffdf8a).setOrigin(0)
  }
  for (let i = 0; i < 14; i += 1) {
    const glint = scene.add.rectangle(730, 254 + i * 19, 90 - i * 3, 4, 0xffd59a, 0.7 - i * 0.03)
    scene.tweens.add({ targets: glint, scaleX: 0.4, duration: 900 + (i % 4) * 250, yoyo: true, repeat: -1 })
  }
  for (let i = 0; i < 34; i += 1) {
    const wave = scene.add.ellipse((i * 137) % 960, 270 + ((i * 53) % 260), 34, 3, 0xbfd9e8, 0.3)
    scene.tweens.add({ targets: wave, x: wave.x + 40, alpha: 0.05, duration: 1600 + (i % 5) * 300, yoyo: true, repeat: -1 })
  }
  for (let i = 0; i < 4; i += 1) {
    const bird = scene.add.text(-40 - i * 90, 90 + (i % 2) * 35, 'v', { fontSize: '16px', color: '#2b2140' })
    scene.tweens.add({ targets: bird, x: 1000, duration: 22000 + i * 2000, repeat: -1 })
  }
}
