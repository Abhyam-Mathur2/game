import { Treats } from '../Treats/Treats'
import { snacks } from '../Treats/menus'
import { useState } from 'react'
import { shopCategories, shopItems, type ShopCategory } from '../../data/shopItems'
import { addInventoryItem, readInventory, type InventoryItem } from '../../game/systems/inventory'
import { readJourneyState, updateJourneyState } from '../../game/systems/journeyStore'

function findOwnedGiftId(inventory: InventoryItem[]): string | null {
  const gifts = shopItems.filter((item) => item.category === 'gifts')
  const ownedGift = gifts.find((gift) => inventory.some((item) =>
    item.id === gift.id || item.id.startsWith(`${gift.id}-`),
  ))
  if (ownedGift) return ownedGift.id
  return inventory.some((item) => item.category === 'gifts') ? gifts[0]?.id ?? null : null
}

export function MallShopping() {
  const [inventory, setInventory] = useState(readInventory)
  const [giftId, setGiftId] = useState(
    () => readJourneyState().mall.giftId ?? findOwnedGiftId(inventory),
  )
  const [category, setCategory] = useState<ShopCategory>(() => giftId ? 'gifts' : 'clothes')
  const [showBag, setShowBag] = useState(false)
  const [message, setMessage] = useState('')
  const [mallComplete] = useState(() => readJourneyState().completed.mall)
  const visibleItems = shopItems.filter((item) => item.category === category)

  const purchase = (itemId: string, acquiredAt: number) => {
    const item = shopItems.find((shopItem) => shopItem.id === itemId)
    if (!item) return
    if (item.category === 'gifts' && giftId) return

    try {
      const updatedInventory = addInventoryItem({
        id: `${item.id}-${acquiredAt}`,
        name: item.name,
        category: item.category,
        acquiredAt,
      })
      setInventory(updatedInventory)
      if (item.category === 'gifts') {
        const saved = updateJourneyState((journey) => ({
          ...journey,
          mall: { ...journey.mall, giftId: item.id },
        }))
        if (!saved) {
          setMessage('The gift was added, but your progress could not be saved.')
          return
        }
        setGiftId(item.id)
      }
      setMessage(`${item.name} added to your bag.`)
    } catch (error) {
      console.error('Could not save the shopping purchase.', error)
      setMessage('This item could not be saved. Please try again.')
    }
  }

  return (
    <aside className="mall-panel" aria-label="Shopping mall">
      <header className="mall-panel-heading">
        <div>
          <span className="bakery-kicker">SKYLINE SHOPPING MALL</span>
          <h2>{showBag ? 'Your shopping bag' : 'Take a look around'}</h2>
        </div>
        <button
          type="button"
          className="bag-count bag-toggle"
          onClick={() => {
            setShowBag(!showBag)
            setMessage('')
          }}
          aria-pressed={showBag}
        >
          BAG {inventory.length}
        </button>
      </header>

      <p className={giftId ? 'bakery-status' : 'bakery-description'} role={giftId ? 'status' : undefined}>
        {!giftId
          ? "Look around, and don't say you don't need anything! Today I'm not accepting that answer."
          : mallComplete
            ? 'Mall stop complete. Ferry is unlocked.'
            : 'Your gift is saved.'}
      </p>
      {showBag ? (
        <section className="shopping-bag">
          {inventory.length === 0 ? (
            <p>Your bag is empty. Browse around and choose anything you like.</p>
          ) : (
            <ul>
              {inventory.map((item) => (
                <li key={item.id}>
                  <span>{item.name}</span>
                  <small>{item.category}</small>
                </li>
              ))}
            </ul>
          )}
        </section>
      ) : (
        <>
          <nav className="shop-categories" aria-label="Mall store categories">
            {shopCategories.map((store) => (
              <button
                type="button"
                key={store.id}
                className={category === store.id ? 'active' : ''}
                onClick={() => {
                  setCategory(store.id)
                  setMessage('')
                }}
                aria-pressed={category === store.id}
              >
                {store.label}
              </button>
            ))}
          </nav>
          <div className="shop-item-list">
            {visibleItems.map((item) => (
              <article className="shop-item" key={item.id}>
                <div>
                  <strong>{item.name}</strong>
                  <small>{item.description}</small>
                </div>
                <button
                  type="button"
                  onClick={() => purchase(item.id, Date.now())}
                  disabled={item.category === 'gifts' && Boolean(giftId)}
                >
                  {item.category === 'gifts' && giftId === item.id ? 'Chosen' : 'Add'}
                </button>
              </article>
            ))}
          </div>
          {message && <p className="bakery-status" role="status">{message}</p>}
        </>
      )}
      <Treats title="Food stall" items={snacks} />
    </aside>
  )
}
