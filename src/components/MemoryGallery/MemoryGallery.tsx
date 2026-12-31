import { useEffect, useState } from 'react'
import { loveLetters } from '../../data/loveLetters'
import { personalMemories } from '../../data/memories'
import { readUnlockedLetters } from '../../game/systems/memoryStore'

export function MemoryGallery() {
  const [open, setOpen] = useState(false)
  const [unlockedIds, setUnlockedIds] = useState<string[]>(readUnlockedLetters)
  const unlockedLetters = loveLetters.filter((letter) => unlockedIds.includes(letter.id))

  useEffect(() => {
    const handleUnlock = (event: Event) => {
      const detail = (event as CustomEvent<{ ids: string[] }>).detail
      if (detail) setUnlockedIds(detail.ids)
    }

    window.addEventListener('love-letter-unlocked', handleUnlock)
    return () => window.removeEventListener('love-letter-unlocked', handleUnlock)
  }, [])

  return (
    <div className="memory-journal">
      <button
        type="button"
        className="memory-journal-toggle"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
      >
        Journal · Letters found: {unlockedLetters.length}/{loveLetters.length}
      </button>
      {open && (
        <section className="memory-journal-panel" aria-label="Memory gallery and love letters">
          <header>
            <span className="bakery-kicker">KEEPSAKES FROM YOUR LITTLE WORLD</span>
            <h2>Memory journal</h2>
          </header>
          <div className="memory-gallery-grid">
            {personalMemories.map((memory) => (
              <article className="memory-card" key={memory.id}>
                <img src={memory.photoSrc} alt={memory.title} style={{ width: '100%', height: 220, objectFit: 'contain' }} />
                <h3>{memory.title}</h3>
              </article>
            ))}
          </div>
          <section className="love-letter-list">
            <h3>Hidden love letters</h3>
            {unlockedLetters.length === 0 ? (
              <p>Explore the neighbourhood and look for tiny golden glimmers.</p>
            ) : (
              unlockedLetters.map((letter) => (
                <article className="love-letter" key={letter.id}>
                  <h4>{letter.title}</h4>
                  <p>{letter.text}</p>
                </article>
              ))
            )}
          </section>
        </section>
      )}
    </div>
  )
}
