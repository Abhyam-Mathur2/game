import { useEffect, useState } from 'react'
import { FerrisRide } from './FerrisRide'
import { PhotoBooth } from './PhotoBooth'
import './romance.css'
import { addInventoryItem, readInventory, type InventoryItem } from '../../game/systems/inventory'
import { readJourneyState, updateJourneyState, type FunZoneTab } from '../../game/systems/journeyStore'

type FunTab = FunZoneTab

function saveFunZoneTab(tab: FunTab): void {
  updateJourneyState((journey) => ({
    ...journey,
    funZone: { ...journey.funZone, selectedTab: tab },
  }))
}

function recordFunZoneActivity(tab: FunTab): void {
  updateJourneyState((journey) => ({
    ...journey,
    funZone: {
      ...journey.funZone,
      selectedTab: tab,
      activity: journey.funZone.activity ?? tab,
    },
  }))
}

export function FunZone() {
  const [tab, setTab] = useState<FunTab>(() => readJourneyState().funZone.selectedTab)
  const [playing, setPlaying] = useState(false)
  const [seconds, setSeconds] = useState(20)
  const [score, setScore] = useState(0)
  const [target, setTarget] = useState(0)
  const [inventory, setInventory] = useState<InventoryItem[]>(readInventory)
  const [message, setMessage] = useState('')
  const [photoTaken, setPhotoTaken] = useState(
    () => readInventory().some((item) => item.id.startsWith('fun-zone-photo-')),
  )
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

    return () => {
      window.clearInterval(timer)
    }
  }, [playing])

  const startArcade = () => {
    setScore(0)
    setSeconds(20)
    setTarget((current) => current + 1)
    setMessage('')
    setPlaying(true)
    recordFunZoneActivity('arcade')
  }

  const catchPrize = () => {
    if (!playing) return
    if (score + 1 >= 5) setPlaying(false)
    setScore((current) => current + 1)
    setTarget((current) => current + 1)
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
    recordFunZoneActivity('photo')
    if (!photoTaken && saveSouvenir('fun-zone-photo', 'Photo-booth strip', 'memory')) {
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
        <button type="button" className={tab === 'arcade' ? 'active' : ''} onClick={() => {
          setMessage('')
          setTab('arcade')
          saveFunZoneTab('arcade')
        }}>Arcade</button>
        <button type="button" className={tab === 'photo' ? 'active' : ''} onClick={() => {
          setMessage('')
          setTab('photo')
          saveFunZoneTab('photo')
        }}>Photo booth</button>
        <button type="button" className={tab === 'ferris' ? 'active' : ''} onClick={() => {
          setMessage('')
          setTab('ferris')
          saveFunZoneTab('ferris')
        }}>Ferris wheel</button>
      </nav>

      {tab === 'arcade' && (
        <section className="fun-activity">
          <h3>Catch the falling stars!</h3>
          <p>Catch five glowing prizes before the timer runs out.</p>
          <div className="sky" aria-label="Night sky">
            {playing ? (
              <button key={target} type="button" className="falling-star" style={{ left: `${10 + ((target * 37) % 75)}%` }}
                onClick={catchPrize} onAnimationEnd={() => setTarget((current) => current + 1)} aria-label="Catch the falling star">★</button>
            ) : score >= 5 ? <span className="sky-hearts">♥ ♥ ♥</span> : <span className="sky-hearts">✧ ✦ ✧</span>}
          </div>
          {playing ? (
            <>
              <p className="arcade-score">Caught {score} / 5 <span>{seconds}s</span></p>
            </>
          ) : score >= 5 ? (
            <>
              <p className="arcade-score">You caught five prizes!</p>
              {hasTeddy ? (
                <p className="fun-status" role="status">The teddy bear prize is already in your bag.</p>
              ) : (
                <button type="button" className="fun-primary" onClick={claimTeddy}>Give Palak the teddy bear</button>
              )}
              <button type="button" className="fun-primary" onClick={startArcade}>Play again</button>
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
          <p>Squeeze in close. Three photos, just us.</p>
          <PhotoBooth onDone={takePhoto} />
        </section>
      )}

      {tab === 'ferris' && (
        <section className="fun-activity">
          <h3>Above the little city</h3>
          <p>The wheel turns slowly beneath the evening lights.</p>
          <FerrisRide onStart={() => recordFunZoneActivity('ferris')} />
        </section>
      )}

      {message && <p className="fun-status" role="status">{message}</p>}
    </aside>
  )
}
