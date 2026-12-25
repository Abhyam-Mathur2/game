import { useState } from 'react'
import { cakeChoices } from '../../data/cakes'
import { addInventoryItem, readInventory, type InventoryItem } from '../../game/systems/inventory'

type BakeryStage = 'choose' | 'candles' | 'wish'

export function BakeryCounter() {
  const [stage, setStage] = useState<BakeryStage>('choose')
  const [selectedCakeId, setSelectedCakeId] = useState(cakeChoices[0].id)
  const [inventory, setInventory] = useState<InventoryItem[]>(readInventory)
  const [candles, setCandles] = useState([true, true, true, true, true])
  const [message, setMessage] = useState('')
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
      setMessage(`${selectedCake.name} added to your bag!`)
    } catch (error) {
      console.error('Could not save the cake purchase.', error)
      setMessage('Your cake could not be saved. Please try again.')
    }
  }

  const blowOutCandle = (index: number) => {
    const remaining = candles.map((isLit, candleIndex) => candleIndex === index ? false : isLit)
    setCandles(remaining)
    if (remaining.every((isLit) => !isLit)) setStage('wish')
  }

  const blowOutAllCandles = () => {
    setCandles([false, false, false, false, false])
    setStage('wish')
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
          <p className="bakery-description">Pick whichever one feels right. There are no wrong choices.</p>
          <div className="cake-options">
            {cakeChoices.map((cake) => (
              <button
                type="button"
                key={cake.id}
                className={`cake-option${selectedCakeId === cake.id ? ' selected' : ''}`}
                onClick={() => {
                  setSelectedCakeId(cake.id)
                  setMessage('')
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
          <span aria-hidden="true">✦</span>
          <h3>Make a wish, birthday girl!</h3>
          <p>All the candles are out. Your birthday adventure is just beginning.</p>
          <button
            type="button"
            className="bakery-secondary"
            onClick={() => {
              setCandles([true, true, true, true, true])
              setStage('choose')
            }}
          >
            Back to the cake counter
          </button>
        </section>
      )}
    </aside>
  )
}
