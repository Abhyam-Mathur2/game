import { useState } from 'react'
import { birthdaySurprise } from '../../data/birthdaySurprise'

interface BirthdayRevealProps {
  onReturn: () => void
}

export function BirthdayReveal({ onReturn }: BirthdayRevealProps) {
  const [showMessage, setShowMessage] = useState(false)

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
            <button type="button" className="start-button" onClick={() => setShowMessage(true)}>
              OPEN YOUR SURPRISE
            </button>
          </>
        ) : (
          <>
            <p className="eyebrow">Made with love by Abhyam</p>
            <h1>{birthdaySurprise.title}</h1>
            <div className="reveal-media">
              <div className="reveal-photo">
                {birthdaySurprise.photoSrc ? (
                  <img src={birthdaySurprise.photoSrc} alt="Abhyam and Palak" />
                ) : (
                  <span>{birthdaySurprise.photoPlaceholder}</span>
                )}
              </div>
              <div className="reveal-video">
                {birthdaySurprise.videoSrc ? (
                  <video controls preload="metadata" src={birthdaySurprise.videoSrc}>
                    Your browser does not support video playback.
                  </video>
                ) : (
                  <span>{birthdaySurprise.videoPlaceholder}</span>
                )}
              </div>
            </div>
            <div className="reveal-letter">
              {birthdaySurprise.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            </div>
            <button type="button" className="bakery-secondary" onClick={onReturn}>Return to our little world</button>
          </>
        )}
      </section>
    </main>
  )
}
