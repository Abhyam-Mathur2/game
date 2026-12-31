import Phaser from 'phaser'

const walking = [
  'Can you walk a little slower? I was busy looking at you.',
  "I think I found my favourite view, and it's not the city.",
  "Stop looking so cute. We're supposed to be exploring.",
  "I could get lost here, as long as I'm lost with you.",
  "You know you're distracting me, right?",
]
const nearHome = [
  'Can we take the long way? I want a little more time with you.',
  "You know what's unfair? You get to look this cute without even trying.",
  'Come here, I think you owe me a hug.',
]
// Her home's door in the town.
const HOME = { x: 170, y: 360 }

/** Now and then he says something sweet above his head while they walk. */
export function addFlirtyLines(
  scene: Phaser.Scene,
  palak: Phaser.Physics.Arcade.Sprite,
  abhyam: Phaser.Physics.Arcade.Sprite,
): void {
  const bubble = scene.add.text(0, 0, '', {
    fontFamily: 'Georgia, serif', fontSize: '14px', color: '#4b3428', backgroundColor: '#fff4d6',
    align: 'center', padding: { x: 9, y: 6 }, wordWrap: { width: 210 },
  }).setOrigin(0.5, 1).setDepth(40).setVisible(false)
  let walked = 0
  let walkIndex = 0
  let homeIndex = 0
  let hideAt = 0
  let wasNearHome = false

  const say = (line: string) => {
    bubble.setText(line).setVisible(true)
    hideAt = scene.time.now + 5000
  }

  const update = (_time: number, delta: number) => {
    const near = Phaser.Math.Distance.Between(palak.x, palak.y, HOME.x, HOME.y) < 190
    if (near && !wasNearHome) {
      say(nearHome[homeIndex % nearHome.length])
      homeIndex += 1
    }
    wasNearHome = near

    // Only time spent walking counts, so he stays quiet while she reads or stands.
    if (palak.body && palak.body.velocity.length() > 1) walked += delta
    if (!near && walked > 9000 && scene.time.now > hideAt) {
      say(walking[walkIndex % walking.length])
      walkIndex += 1
      walked = 0
    }
    if (scene.time.now > hideAt) bubble.setVisible(false)
    else bubble.setPosition(Phaser.Math.Clamp(abhyam.x, 120, 1480), abhyam.y - 42)
  }

  scene.events.on('update', update)
  scene.events.once('shutdown', () => scene.events.off('update', update))
}
