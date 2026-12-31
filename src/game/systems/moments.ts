// Special moments she has actually seen. The prefix lets "Start over" clear them.
export type Moment = 'bouquet' | 'lanterns'
const key = (moment: Moment) => `our-little-world:moment-${moment}`
const thisVisit = new Set<Moment>()

export function seenMoment(moment: Moment): boolean {
  try {
    return localStorage.getItem(key(moment)) === 'yes'
  } catch {
    // Without storage, remember for this visit only.
    return thisVisit.has(moment)
  }
}

export function markMoment(moment: Moment): void {
  thisVisit.add(moment)
  try {
    localStorage.setItem(key(moment), 'yes')
  } catch (error) {
    console.error('Could not save that moment.', error)
  }
}
