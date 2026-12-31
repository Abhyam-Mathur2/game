import { Treats } from '../Treats/Treats'
import { waffles } from '../Treats/menus'
import { useEffect, useRef, useState } from 'react'
import './celebration.css'
import { cakeChoices } from '../../data/cakes'
import { addInventoryItem, readInventory, type InventoryItem } from '../../game/systems/inventory'
import { readJourneyState, updateJourneyState } from '../../game/systems/journeyStore'

type BakeryStage = 'choose' | 'candles' | 'wish'

export function BakeryCounter() {
  const [stage, setStage] = useState<BakeryStage>(() => {
    const bakery = readJourneyState().bakery
    if (!bakery.cakePurchased) return 'choose'
    return bakery.candlesRemaining === 0 ? 'wish' : 'candles'
  })
  const [selectedCakeId, setSelectedCakeId] = useState(() => {
    const savedCakeId = readJourneyState().bakery.cakeId
    return cakeChoices.find((cake) => cake.id === savedCakeId)?.id ?? cakeChoices[0].id
  })
  const [inventory, setInventory] = useState<InventoryItem[]>(readInventory)
  const [candles, setCandles] = useState(() => {
    const remaining = readJourneyState().bakery.candlesRemaining
    return Array.from({ length: 5 }, (_, index) => index < remaining)
  })
  const [message, setMessage] = useState('')
  const [shared, setShared] = useState(false)
  const timers = useRef<number[]>([])
  useEffect(() => () => timers.current.forEach(window.clearTimeout), [])
  const selectedCake = cakeChoices.find((cake) => cake.id === selectedCakeId) ?? cakeChoices[0]
  const cakeCount = inventory.filter((item) => item.category === 'cake').length

  const purchaseCake = () => {
    try {
      const updatedInventory = addInventoryItem({
        id: `${selectedCake.id}-${Date.now()}`,
        name: selectedCake.name,
        category: 'cake',
        acquiredAt: Date.now(),
      })
      setInventory(updatedInventory)
      const saved = updateJourneyState((journey) => ({
        ...journey,
        bakery: {
          ...journey.bakery,
          cakeId: selectedCake.id,
          cakePurchased: true,
          candlesRemaining: 5,
        },
      }))
      if (!saved) {
        setMessage('The cake was added, but your progress could not be saved.')
        return
      }
      setCandles([true, true, true, true, true])
      setShared(false)
      setStage('candles')
      setMessage(`${selectedCake.name} added to your bag!`)
    } catch (error) {
      console.error('Could not save the cake purchase.', error)
      setMessage('Your cake could not be saved. Please try again.')
    }
  }

  const blowOutCandle = (index: number) => {
    const remaining = candles.map((isLit, candleIndex) => candleIndex === index ? false : isLit)
    setCandles(remaining)
    const candlesRemaining = remaining.filter(Boolean).length
    updateJourneyState((journey) => ({
      ...journey,
      bakery: { ...journey.bakery, candlesRemaining },
    }))
    // Wait so the last puff of smoke is visible.
    if (candlesRemaining === 0) timers.current.push(window.setTimeout(() => setStage('wish'), 900))
  }

  const blowOutAllCandles = () => {
    // Progress is saved at once; the flames then go out one by one.
    candles.forEach((_, index) => {
      timers.current.push(window.setTimeout(() => {
        setCandles((current) => current.map((lit, i) => (i === index ? false : lit)))
      }, index * 250))
    })
    updateJourneyState((journey) => ({
      ...journey,
      bakery: { ...journey.bakery, candlesRemaining: 0 },
    }))
    timers.current.push(window.setTimeout(() => setStage('wish'), 2100))
  }

  return (
    <aside className="bakery-panel" aria-label="Cake shop">
      <header className="bakery-panel-heading">
        <div>
          <span className="bakery-kicker">THE LITTLE CREAMERY</span>
          <h2>{stage === 'choose' ? 'Choose a cake' : 'Birthday candles'}</h2>
        </div>
        <span className="bag-count" aria-label={`${cakeCount} cakes in bag`}>BAG {cakeCount}</span>
      </header>

      {stage === 'choose' && (
        <>
          <p className="bakery-description">First stop, cake! Pick one, birthday girl. Today you're allowed to be as picky as you want. I'm getting a piece too.</p>
          <div className="cake-options">
            {cakeChoices.map((cake) => (
              <button
                type="button"
                key={cake.id}
                className={`cake-option${selectedCakeId === cake.id ? ' selected' : ''}`}
                onClick={() => {
                  setSelectedCakeId(cake.id)
                  setMessage('')
                  updateJourneyState((journey) => ({
                    ...journey,
                    bakery: { ...journey.bakery, cakeId: cake.id },
                  }))
                }}
                aria-pressed={selectedCakeId === cake.id}
              >
                <span
                  className="cake-swatch"
                  style={{ backgroundColor: cake.frosting, borderColor: cake.decoration }}
                  aria-hidden="true"
                >
                  <i style={{ backgroundColor: cake.decoration }} />
                </span>
                <span className="cake-copy">
                  <strong>{cake.name}</strong>
                  <small>{cake.description}</small>
                </span>
              </button>
            ))}
          </div>
          {message && <p className="bakery-status" role="status">{message}</p>}
          <div className="bakery-actions">
            <button type="button" className="bakery-primary" onClick={purchaseCake}>Buy this cake</button>
            {cakeCount > 0 && (
              <button type="button" className="bakery-secondary" onClick={() => setStage('candles')}>
                Celebrate
              </button>
            )}
          </div>
        </>
      )}

      {stage === 'candles' && (
        <section className="candle-game">
          <p>Here's your cake, birthday girl. Close your eyes and make a wish. Don't tell me, or it won't come true!</p>
          <p>Click each candle to blow it out.</p>
          <div className="birthday-cake" aria-label={`${candles.filter(Boolean).length} candles still lit`}>
            {candles.map((isLit, index) => (
              <button
                type="button"
                key={index}
                className={`birthday-candle${isLit ? ' lit' : ' extinguished'}`}
                onClick={() => blowOutCandle(index)}
                disabled={!isLit}
                aria-label={`Blow out candle ${index + 1}${isLit ? '' : ', extinguished'}`}
              >
                {isLit ? '✦' : ''}
              </button>
            ))}
            <div className="cake-top" />
            <div className="cake-layer" />
          </div>
          <p className="candle-count">{candles.filter(Boolean).length} candles left</p>
          <button type="button" className="bakery-primary" onClick={blowOutAllCandles}>
            Blow out the candles
          </button>
        </section>
      )}

      {stage === 'wish' && (
        <section className="wish-message" role="status">
          <div className="confetti" aria-hidden="true">
            {Array.from({ length: 24 }, (_, i) => (
              <i key={i} style={{ left: `${(i * 37) % 100}%`, animationDelay: `${(i % 8) * 0.12}s`, background: ['#ffd88a', '#e98f9f', '#83a9b5'][i % 3] }} />
            ))}
          </div>
          <span aria-hidden="true">✦</span>
          <h3>Make a wish, birthday girl!</h3>
          <p>Happy birthday, Palak! Now cut the cake, and save me a big piece.</p>
          {shared ? (
            <p className="slice-line">“Here, first bite is yours. Actually, I think I’ll steal a little too. We have to share, right?”</p>
          ) : (
            <button type="button" className="bakery-primary" onClick={() => setShared(true)}>Share a slice</button>
          )}
          <button
            type="button"
            className="bakery-secondary"
            onClick={() => {
              setStage('choose')
            }}
          >
            Back to the cake counter
          </button>
        </section>
      )}
      {stage === 'choose' && <Treats title="Waffle counter" items={waffles} />}
    </aside>
  )
}
