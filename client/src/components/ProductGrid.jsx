import * as m from 'motion/react-m'
import ProductCard from './ProductCard.jsx'
import ProductRow from './product/ProductRow.jsx'

// Shared by the shop, its loading skeleton and other product grids: 2 columns even on phones
// eslint-disable-next-line react-refresh/only-export-components
export const GRID_CLASS = 'grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-6 sm:gap-y-10 lg:grid-cols-3 xl:grid-cols-4'
// eslint-disable-next-line react-refresh/only-export-components
export const LIST_CLASS = 'divide-y divide-line border-b border-line [&>li:first-child>article]:pt-0'

// view: "grid" (cards) or "list" (rows with the photo beside the details)
export default function ProductGrid({ products, view = 'grid' }) {
  const Item = view === 'list' ? ProductRow : ProductCard
  return (
    <ul className={view === 'list' ? LIST_CLASS : GRID_CLASS}>
      {products.map((product, index) => (
        <m.li
          key={product._id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          // Small stagger, capped so long lists don't feel slow
          transition={{ duration: 0.35, ease: 'easeOut', delay: Math.min(index, 8) * 0.04 }}
        >
          <Item product={product} />
        </m.li>
      ))}
    </ul>
  )
}
