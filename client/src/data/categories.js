// Category ids must match the enum in server/models/Product.js
export const CATEGORIES = [
  { id: 'masks', label: 'Masks' },
  { id: 'batik-handloom', label: 'Batik & Handloom' },
  { id: 'brassware', label: 'Brassware' },
  { id: 'wood-lacquer', label: 'Wood & Lacquer' },
  { id: 'pottery-clay', label: 'Pottery & Clay' },
  { id: 'gifts-spices', label: 'Gifts & Spices' },
]

export function categoryLabel(id) {
  return CATEGORIES.find((c) => c.id === id)?.label ?? id
}
