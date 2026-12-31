import Phaser from 'phaser'

function svg(who: 'palak' | 'abhyam'): string {
  const her = who === 'palak'
  const leg = her ? '#e4b88a' : '#2f3550'
  return `<svg xmlns="http://www.w3.org/2000/svg" width="140" height="280" viewBox="-35 -130 70 140">
<rect x="-13" y="-34" width="9" height="34" rx="4" fill="${leg}"/><rect x="4" y="-34" width="9" height="34" rx="4" fill="${leg}"/>
<ellipse cx="-9" cy="0" rx="9" ry="5" fill="#3a2a24"/><ellipse cx="9" cy="0" rx="9" ry="5" fill="#3a2a24"/>
${her ? '<path d="M-25-108Q-34-60-18-55H18Q34-60 25-108Z" fill="#7a4a2a"/>' : ''}
<path d="${her ? 'M-13-74H13L30-24Q0-14-30-24Z' : 'M-18-74Q0-80 18-74L16-30H-16Z'}" fill="${her ? '#d9536f' : '#4f7799'}"/>
<circle cy="-96" r="24" fill="#f0c49a"/>
<path d="${her ? 'M-25-96Q-24-126 2-122Q27-120 25-96Q10-99 4-112Q-8-97-25-96Z' : 'M-25-99Q-27-125 0-123Q28-124 25-99Q18-112 6-110Q-10-107-25-99Z'}" fill="${her ? '#7a4a2a' : '#30241f'}"/>
${her ? '<circle cx="-9" cy="-95" r="3.8" fill="#7a4a2a"/><circle cx="9" cy="-95" r="3.8" fill="#7a4a2a"/>' : '<path d="M-13-95q4-5 8 0M5-95q4-5 8 0" fill="none" stroke="#3a2a24" stroke-width="2.2"/>'}
<path d="M-6-84q6 6 12 0" fill="none" stroke="#3a2a24" stroke-width="2.2" stroke-linecap="round"/>
<circle cx="-15" cy="-87" r="4" fill="#f08b8b" opacity=".6"/><circle cx="15" cy="-87" r="4" fill="#f08b8b" opacity=".6"/></svg>`
}

/** Calls ready with a drawn character (feet at x,y), loading its texture on first use. */
export function addChibi(scene: Phaser.Scene, who: 'palak' | 'abhyam', x: number, y: number, height: number,
  ready: (image: Phaser.GameObjects.Image) => void): void {
  const key = `chibi-${who}`
  const place = () => {
    if (scene.sys.isActive() || scene.sys.settings.status === Phaser.Scenes.CREATING) {
      ready(scene.add.image(x, y, key).setOrigin(0.5, 0.93).setDisplaySize(height / 2, height).setDepth(20))
    }
  }
  if (scene.textures.exists(key)) return place()
  scene.textures.once(`addtexture-${key}`, place)
  scene.textures.addBase64(key, `data:image/svg+xml;base64,${btoa(svg(who))}`)
}

/** Hides the block sprite and shows the two of them walking side by side in its place. */
export function walkTogether(scene: Phaser.Scene, player: Phaser.Physics.Arcade.Sprite, height = 80, gap = 30): void {
  player.setAlpha(0)
  for (const [who, offset] of [['palak', 0], ['abhyam', gap]] as const) {
    addChibi(scene, who, player.x + offset, player.y + 14, height, (image) => {
      const follow = () => {
        const bob = player.body && player.body.velocity.length() > 1 ? Math.abs(Math.sin(scene.time.now / 110 + offset)) * 4 : 0
        image.setPosition(player.x + offset, player.y + 14 - bob)
      }
      scene.events.on('update', follow)
      scene.events.once('shutdown', () => scene.events.off('update', follow))
    })
  }
}

/** A striped awning with a sign and a row of food. */
export function drawStall(scene: Phaser.Scene, x: number, y: number, name: string, food: string): void {
  scene.add.rectangle(x, y + 30, 170, 70, 0xf1dab1).setStrokeStyle(4, 0x704634)
  for (let i = 0; i < 8; i += 1) {
    scene.add.rectangle(x - 77 + i * 22, y - 14, 22, 24, i % 2 ? 0xfff4d6 : 0xd9536f)
    scene.add.circle(x - 77 + i * 22, y - 2, 11, i % 2 ? 0xfff4d6 : 0xd9536f)
  }
  scene.add.text(x, y - 40, name, { fontFamily: 'monospace', fontSize: '12px', color: '#fff4d6', backgroundColor: '#4b3428', padding: { x: 6, y: 3 } }).setOrigin(0.5)
  scene.add.text(x, y + 34, food, { fontSize: '24px' }).setOrigin(0.5)
}
