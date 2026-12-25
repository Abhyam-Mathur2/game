import { useEffect, useState } from 'react'
import { addInventoryItem, readInventory, type InventoryItem } from '../../game/systems/inventory'

type FunTab = 'arcade' | 'photo' | 'ferris'

export function FunZone() {
  const [tab, setTab] = useState<FunTab>('arcade')
  const [playing, setPlaying] = useState(false)
  const [seconds, setSeconds] = useState(20)
  const [score, setScore] = useState(0)
  const [target, setTarget] = useState(0)
  const [targetAvailable, setTargetAvailable] = useState(false)
  const [inventory, setInventory] = useState<InventoryItem[]>(readInventory)
  const [message, setMessage] = useState('')
  const [photoTaken, setPhotoTaken] = useState(false)
  const [ferrisDialogue, setFerrisDialogue] = useState('')
  const hasTeddy = inventory.some((item) => item.id.startsWith('teddy-prize-'))

  useEffect(() => {
    if (!playing) return

    const timer = window.setInterval(() => {
      setSeconds((remaining) => {
        if (remaining <= 1) {
          setPlaying(false)
          return 0
        }
        return remaining - 1
      })
    }, 1000)
    const spawn = window.setInterval(() => {
      setTarget((current) => current + 1)
      setTargetAvailable(true)
    }, 900)

    return () => {
      window.clearInterval(timer)
      window.clearInterval(spawn)
    }
  }, [playing])

  const startArcade = () => {
    setScore(0)
    setSeconds(20)
    setTarget((current) => current + 1)
    setTargetAvailable(true)
    setMessage('')
    setPlaying(true)
  }

  const catchPrize = () => {
    if (!playing || !targetAvailable) return
    if (score + 1 >= 5) setPlaying(false)
    setScore((current) => current + 1)
    setTarget((current) => current + 1)
    setTargetAvailable(false)
  }

  const saveSouvenir = (id: string, name: string, category: string) => {
    try {
      const updated = addInventoryItem({
        id: `${id}-${Date.now()}`,
        name,
        category,
        acquiredAt: Date.now(),
      })
      setInventory(updated)
      return true
    } catch (error) {
      console.error(`Could not save ${name}.`, error)
      setMessage('That souvenir could not be saved. Please try again.')
      return false
    }
  }

  const claimTeddy = () => {
    if (saveSouvenir('teddy-prize', 'Teddy bear prize from Abhyam', 'prize')) {
      setMessage('Abhyam gives Palak the teddy bear prize!')
    }
  }

  const takePhoto = () => {
    if (saveSouvenir('fun-zone-photo', 'Photo-booth strip', 'memory')) {
      setPhotoTaken(true)
      setMessage('A little photo-booth keepsake was added to your bag.')
    }
  }

  return (
    <aside className="fun-zone-panel" aria-label="Amusement park activities">
      <header className="fun-zone-heading">
        <div>
          <span className="bakery-kicker">THE LITTLE FUN ZONE</span>
          <h2>Pick a little adventure</h2>
        </div>
        <span className="bag-count">BAG {inventory.length}</span>
      </header>

      <nav className="fun-zone-tabs" aria-label="Park activities">
        <button type="button" className={tab === 'arcade' ? 'active' : ''} onClick={() => setTab('arcade')}>Arcade</button>
        <button type="button" className={tab === 'photo' ? 'active' : ''} onClick={() => setTab('photo')}>Photo booth</button>
        <button type="button" className={tab === 'ferris' ? 'active' : ''} onClick={() => setTab('ferris')}>Ferris wheel</button>
      </nav>

      {tab === 'arcade' && (
        <section className="fun-activity">
          <h3>Catch the falling stars!</h3>
          <p>Catch five glowing prizes before the timer runs out.</p>
          <div className={`arcade-target${target % 2 ? ' alternate' : ''}`} aria-hidden="true">
            {playing ? (target % 2 ? '✦' : '★') : '✧'}
          </div>
          {playing ? (
            <>
              <p className="arcade-score">Caught {score} / 5 <span>{seconds}s</span></p>
              <button
                type="button"
                className="fun-primary"
                onClick={catchPrize}
                disabled={!targetAvailable}
                aria-label="Catch the falling star"
              >
                {targetAvailable ? 'Catch it!' : 'Wait for the next prize…'}
              </button>
            </>
          ) : score >= 5 ? (
            <>
              <p className="arcade-score">You caught five prizes!</p>
              {hasTeddy ? (
                <p className="fun-status" role="status">The teddy bear prize is already in your bag.</p>
              ) : (
                <button type="button" className="fun-primary" onClick={claimTeddy}>Give Palak the teddy bear</button>
              )}
            </>
          ) : (
            <>
              {seconds === 0 && <p className="fun-status" role="status">Time's up! Want another try?</p>}
              <button type="button" className="fun-primary" onClick={startArcade}>Start arcade game</button>
            </>
          )}
        </section>
      )}

      {tab === 'photo' && (
        <section className="fun-activity">
          <h3>A keepsake from today</h3>
          <p>Step into the booth for a little souvenir strip.</p>
          <div className="photo-strip" aria-label="Illustrated photo booth souvenir">
            <span className="photo-sun">✦</span>
            <span className="photo-figure palak-figure" />
            <span className="photo-figure abhyam-figure" />
            <strong>OUR LITTLE WORLD</strong>
          </div>
          <button type="button" className="fun-primary" onClick={takePhoto} disabled={photoTaken}>
            {photoTaken ? 'Keepsake saved' : 'Take a photo'}
          </button>
        </section>
      )}

      {tab === 'ferris' && (
        <section className="fun-activity">
          <h3>Above the little city</h3>
          <p>The wheel turns slowly beneath the evening lights.</p>
          <div className="ferris-view" aria-hidden="true">✦</div>
          <button
            type="button"
            className="fun-primary"
            onClick={() => setFerrisDialogue('The city looks like a tiny little world from up here.')}
          >
            Take a ride together
          </button>
          {ferrisDialogue && <p className="fun-status" role="status">{ferrisDialogue}</p>}
        </section>
      )}

      {message && <p className="fun-status" role="status">{message}</p>}
    </aside>
  )
}
