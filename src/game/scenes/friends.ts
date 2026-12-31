import Phaser from 'phaser'

export type FriendName = 'Jia' | 'Janvi' | 'Shadan'

export const friends: { name: FriendName; x: number; y: number; hair: number; top: number }[] = [
  { name: 'Jia', x: 650, y: 700, hair: 0x3a2a24, top: 0xd9a03f },
  { name: 'Janvi', x: 1180, y: 450, hair: 0x5a3424, top: 0x8a6fb0 },
  { name: 'Shadan', x: 850, y: 800, hair: 0x241c1a, top: 0x3f8f7a },
]

/** Draws one friend in the town's pixel style, with a name tag. */
export function drawFriend(scene: Phaser.Scene, friend: (typeof friends)[number], scale: number): void {
  const key = `friend-${friend.name}`
  if (!scene.textures.exists(key)) {
    const g = scene.add.graphics()
    g.fillStyle(friend.hair).fillRect(4, 1, 8, 4).fillRect(3, 3, 10, 6)
    g.fillStyle(0xe4b88a).fillRect(5, 5, 6, 6)
    g.fillStyle(0x2b1d17).fillRect(6, 7, 1, 1).fillRect(9, 7, 1, 1)
    g.fillStyle(friend.top).fillRect(4, 11, 8, 7).fillRect(2, 11, 2, 6).fillRect(12, 11, 2, 6)
    g.fillStyle(0x3b4a5a).fillRect(5, 18, 2, 5).fillRect(9, 18, 2, 5)
    g.generateTexture(key, 16, 24)
    g.destroy()
  }
  scene.add.ellipse(friend.x, friend.y + 12 * scale, 14 * scale, 4 * scale, 0x1f2d1c, 0.35).setDepth(17)
  const body = scene.add.image(friend.x, friend.y, key).setScale(scale).setDepth(18)
  scene.tweens.add({ targets: body, y: friend.y - 3, duration: 900, yoyo: true, repeat: -1 })
  scene.add.text(friend.x, friend.y - 12 * scale - 12, friend.name, {
    fontFamily: 'monospace', fontSize: '11px', color: '#fff4d6', backgroundColor: '#4b3428', padding: { x: 5, y: 2 },
  }).setOrigin(0.5).setDepth(35)
}
