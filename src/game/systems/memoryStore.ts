const STORAGE_KEY = 'our-little-world:unlocked-letters'

export function readUnlockedLetters(): string[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (!stored) return []

    const parsed: unknown = JSON.parse(stored)
    if (!Array.isArray(parsed) || !parsed.every((id) => typeof id === 'string')) {
      console.error('Saved love-letter progress is invalid.')
      return []
    }

    return parsed
  } catch (error) {
    console.error('Could not read saved love-letter progress.', error)
    return []
  }
}

export function unlockLetter(id: string): string[] {
  const unlocked = readUnlockedLetters()
  if (unlocked.includes(id)) return unlocked

  const updated = [...unlocked, id]
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
  return updated
}
