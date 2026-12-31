import { useState } from 'react'
import { birthdaySurprise } from '../../data/birthdaySurprise'
import { readJourneyState, updateJourneyState } from '../../game/systems/journeyStore'

interface BirthdayRevealProps {
  onReturn: () => void
}

export function BirthdayReveal({ onReturn }: BirthdayRevealProps) {
  const [showMessage, setShowMessage] = useState(() => readJourneyState().completed.surprise)

  const openSurprise = () => {
    setShowMessage(true)
    updateJourneyState((journey) => ({
      ...journey,
      completed: { ...journey.completed, surprise: true },
    }))
  }

  return (
    <main className="birthday-reveal">
      <div className="reveal-pixel-stars" aria-hidden="true">
        {Array.from({ length: 18 }, (_, index) => <span key={index} />)}
      </div>
      <section className={`reveal-card${showMessage ? ' revealed' : ''}`}>
        {!showMessage ? (
          <>
            <p className="eyebrow">A little world, made for you</p>
            <h1>One last surprise</h1>
            <p>Whenever you're ready, birthday girl.</p>
            <button type="button" className="start-button" onClick={openSurprise}>
              OPEN YOUR SURPRISE
            </button>
          </>
        ) : (
          <>
            <p className="eyebrow">Made with love by Abhyam</p>
            <h1>{birthdaySurprise.title}</h1>
            <div className="reveal-letter">
              {birthdaySurprise.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 12, margin: '12px 0' }}>
              {birthdaySurprise.photos.map((src) => (
                <img key={src} src={src} alt="Abhyam and Palak" style={{ flex: '1 1 220px', minWidth: 0, maxWidth: '100%', maxHeight: '55dvh', objectFit: 'contain' }} />
              ))}
            </div>
            <button type="button" className="bakery-secondary" onClick={onReturn}>Return to our little world</button>
          </>
        )}
      </section>
    </main>
  )
}
