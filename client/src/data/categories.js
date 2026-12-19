// Category ids must match the enum in server/models/Product.js
export const CATEGORIES = [
  { id: 'masks', label: 'Masks' },
  { id: 'batik-handloom', label: 'Batik & Handloom' },
  { id: 'brassware', label: 'Brassware' },
  { id: 'wood-lacquer', label: 'Wood & Lacquer' },
  { id: 'pottery-clay', label: 'Pottery & Clay' },
  { id: 'gifts-spices', label: 'Gifts & Spices' },
]

// One photo per category for the round "Shop by craft" links on the home page
export const CATEGORY_PHOTOS = {
  masks: '/images/products/raksha-wooden-mask.jpg',
  'batik-handloom': '/images/products/peacock-batik-wall-hanging.jpg',
  brassware: '/images/products/five-wick-pahana-oil-lamp.jpg',
  'wood-lacquer': '/images/products/kandyan-lacquerware-box.jpg',
  'pottery-clay': '/images/products/hand-painted-clay-vase.jpg',
  'gifts-spices': '/images/products/ceylon-tea-gift-pack.jpg',
}

export function categoryLabel(id) {
  return CATEGORIES.find((c) => c.id === id)?.label ?? id
}
