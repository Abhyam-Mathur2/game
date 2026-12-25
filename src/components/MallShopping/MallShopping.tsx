import { useState } from 'react'
import { shopCategories, shopItems, type ShopCategory } from '../../data/shopItems'
import { addInventoryItem, readInventory, type InventoryItem } from '../../game/systems/inventory'

export function MallShopping() {
  const [category, setCategory] = useState<ShopCategory>('clothes')
  const [showBag, setShowBag] = useState(false)
  const [inventory, setInventory] = useState<InventoryItem[]>(readInventory)
  const [message, setMessage] = useState('')
  const visibleItems = shopItems.filter((item) => item.category === category)

  const purchase = (itemId: string, acquiredAt: number) => {
    const item = shopItems.find((shopItem) => shopItem.id === itemId)
    if (!item) return

    try {
      const updatedInventory = addInventoryItem({
        id: `${item.id}-${acquiredAt}`,
        name: item.name,
        category: item.category,
        acquiredAt,
      })
      setInventory(updatedInventory)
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
          <p className="bakery-description">Browse at your own pace. Choose anything you like, or just enjoy looking.</p>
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
                <button type="button" onClick={() => purchase(item.id, Date.now())}>Add</button>
              </article>
            ))}
          </div>
          {message && <p className="bakery-status" role="status">{message}</p>}
        </>
      )}
    </aside>
  )
}
