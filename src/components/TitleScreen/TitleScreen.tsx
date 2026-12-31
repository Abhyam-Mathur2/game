interface TitleScreenProps {
  hasSavedProgress: boolean
  onStart: () => void
  onContinue: () => void
  onStartOver: () => void
}

export function TitleScreen({ hasSavedProgress, onStart, onContinue, onStartOver }: TitleScreenProps) {
  return (
    <main className="title-screen">
      <div className="title-sparkles" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      <section className="invitation-card" aria-labelledby="game-title">
        <p className="eyebrow">A birthday adventure for</p>
        <h1 id="game-title">Our Little World</h1>
        <div className="birthday-rule" aria-hidden="true">
          <span />
          <b>1 JAN</b>
          <span />
        </div>
        <p className="greeting">Hey birthday girl!</p>
        <p className="intro">
          Today is all about you.
          <br />
          I've planned a little adventure for us. Just you and me,
          exploring a world made especially for you.
        </p>
        {hasSavedProgress ? (
          <div className="title-actions">
            <button className="start-button" type="button" onClick={onContinue}>
              CONTINUE OUR ADVENTURE
            </button>
            <button className="title-reset-button" type="button" onClick={onStartOver}>
              START OVER
            </button>
          </div>
        ) : (
          <button className="start-button" type="button" onClick={onStart}>
            START OUR ADVENTURE
          </button>
        )}
      </section>
    </main>
  )
}
