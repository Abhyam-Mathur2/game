export type ShopCategory = 'clothes' | 'jewellery' | 'accessories' | 'shoes' | 'gifts' | 'treats'

export interface ShopItem {
  id: string
  name: string
  category: ShopCategory
  description: string
}

export const shopCategories: Array<{ id: ShopCategory; label: string }> = [
  { id: 'clothes', label: 'Clothes' },
  { id: 'jewellery', label: 'Jewellery' },
  { id: 'accessories', label: 'Accessories' },
  { id: 'shoes', label: 'Shoes' },
  { id: 'gifts', label: 'Gifts' },
  { id: 'treats', label: 'Ice cream & treats' },
]

export const shopItems: ShopItem[] = [
  { id: 'blue-knit', name: 'Sky-blue knit cardigan', category: 'clothes', description: 'Soft, cozy, and easy to layer.' },
  { id: 'cream-dress', name: 'Cream day dress', category: 'clothes', description: 'A light outfit for a sunny walk.' },
  { id: 'brown-jacket', name: 'Cocoa-brown jacket', category: 'clothes', description: 'Warm little pockets included.' },
  { id: 'star-pendant', name: 'Tiny star pendant', category: 'jewellery', description: 'A small golden star on a fine chain.' },
  { id: 'blue-stone-ring', name: 'Blue-stone ring', category: 'jewellery', description: 'A blue glass stone, set by hand.' },
  { id: 'pearl-earrings', name: 'Pearl drop earrings', category: 'jewellery', description: 'Simple, bright little drops.' },
  { id: 'ribbon-clip', name: 'Satin ribbon clip', category: 'accessories', description: 'A soft ribbon in a sky-blue shade.' },
  { id: 'flower-pin', name: 'Pressed-flower pin', category: 'accessories', description: 'A tiny flower sealed in a keepsake.' },
  { id: 'woven-tote', name: 'Woven day tote', category: 'accessories', description: 'Room for all the little finds.' },
  { id: 'blue-sneakers', name: 'Blue canvas sneakers', category: 'shoes', description: 'Comfy for wandering around town.' },
  { id: 'brown-boots', name: 'Cocoa ankle boots', category: 'shoes', description: 'A sturdy pair for evening walks.' },
  { id: 'cream-flats', name: 'Cream garden flats', category: 'shoes', description: 'Light shoes with a tiny bow.' },
  { id: 'storybook', name: 'Pocket storybook', category: 'gifts', description: 'A little collection of city tales.' },
  { id: 'keepsake-box', name: 'Wooden keepsake box', category: 'gifts', description: 'A safe place for small treasures.' },
  { id: 'plush-cloud', name: 'Cloud-soft plush', category: 'gifts', description: 'A cuddly companion for the journey.' },
  { id: 'blueberry-cone', name: 'Blueberry ice-cream cone', category: 'treats', description: 'A scoop from the little counter.' },
  { id: 'malai-kulfi', name: 'Malai kulfi', category: 'treats', description: 'Classic creamy kulfi on a little stick.' },
  { id: 'pistachio-kulfi', name: 'Pistachio kulfi', category: 'treats', description: 'Cool kulfi with a gentle pistachio crunch.' },
  { id: 'saffron-kulfi', name: 'Saffron kulfi', category: 'treats', description: 'Fragrant saffron kulfi with a golden glow.' },
  { id: 'caramel-cookie', name: 'Caramel cookie', category: 'treats', description: 'Fresh from the mall bakery.' },
  { id: 'berry-lemonade', name: 'Berry lemonade', category: 'treats', description: 'A cold, fizzy drink for the walk.' },
]
