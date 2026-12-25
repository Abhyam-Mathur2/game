import { lazy, Suspense, useState } from 'react'
import { TitleScreen } from './components/TitleScreen/TitleScreen'
import './App.css'

const GameCanvas = lazy(() =>
  import('./components/GameCanvas/GameCanvas').then((module) => ({
    default: module.GameCanvas,
  })),
)

function App() {
  const [started, setStarted] = useState(false)

  return started
    ? (
      <Suspense fallback={<main className="game-loading" role="status">Opening your little world…</main>}>
        <GameCanvas />
      </Suspense>
    )
    : <TitleScreen onStart={() => setStarted(true)} />
}

export default App
