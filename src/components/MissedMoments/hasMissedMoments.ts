import { loveLetters } from '../../data/loveLetters'
import { readUnlockedLetters } from '../../game/systems/memoryStore'
import { seenMoment } from '../../game/systems/moments'

export function hasMissedMoments(): boolean {
  const found = readUnlockedLetters()
  return loveLetters.some((letter) => !found.includes(letter.id)) || !seenMoment('bouquet') || !seenMoment('lanterns')
}
