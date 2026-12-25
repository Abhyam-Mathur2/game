export interface InventoryItem {
  id: string
  name: string
  category: string
  acquiredAt: number
}

const STORAGE_KEY = 'our-little-world:inventory'

function isInventoryItem(value: unknown): value is InventoryItem {
  if (typeof value !== 'object' || value === null) return false
  const item = value as Record<string, unknown>
  return typeof item.id === 'string'
    && typeof item.name === 'string'
    && typeof item.category === 'string'
    && typeof item.acquiredAt === 'number'
}

export function readInventory(): InventoryItem[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (!stored) return []

    const parsed: unknown = JSON.parse(stored)
    if (!Array.isArray(parsed)) {
      console.error('Saved inventory is not a list.')
      return []
    }

    return parsed.filter(isInventoryItem)
  } catch (error) {
    console.error('Could not read the saved inventory.', error)
    return []
  }
}

export function addInventoryItem(item: InventoryItem): InventoryItem[] {
  const updatedInventory = [...readInventory(), item]
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedInventory))
  return updatedInventory
}
