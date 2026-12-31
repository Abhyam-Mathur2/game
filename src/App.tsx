import { lazy, Suspense, useState } from 'react'
import { TitleScreen } from './components/TitleScreen/TitleScreen'
import { clearGameData, hasSavedJourney, readJourneyState } from './game/systems/journeyStore'
import './App.css'

const GameCanvas = lazy(() =>
  import('./components/GameCanvas/GameCanvas').then((module) => ({
    default: module.GameCanvas,
  })),
)

function App() {
  const [startMode, setStartMode] = useState<'new' | 'continue' | null>(null)
  const [hasProgress, setHasProgress] = useState(hasSavedJourney)

  return startMode
    ? (
      <Suspense fallback={<main className="game-loading" role="status">Opening your little world…</main>}>
        <GameCanvas
          initialScene={startMode === 'continue' ? readJourneyState().currentScene : 'OpeningScene'}
        />
      </Suspense>
    )
    : (
      <TitleScreen
        hasSavedProgress={hasProgress}
        onStart={() => setStartMode('new')}
        onContinue={() => setStartMode('continue')}
        onStartOver={() => {
          if (!window.confirm('Start over? This clears only Our Little World saved data.')) return
          if (!clearGameData()) {
            window.alert('Could not clear the saved game. Please try again.')
            return
          }
          setHasProgress(false)
          setStartMode('new')
        }}
      />
    )
}

export default App
