import { motion } from 'motion/react'
import ProductCard from './ProductCard.jsx'

export default function ProductGrid({ products }) {
  return (
    <ul className="grid grid-cols-1 gap-x-6 gap-y-10 min-[420px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {products.map((product, index) => (
        <motion.li
          key={product._id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          // Small stagger, capped so long lists don't feel slow
          transition={{ duration: 0.35, ease: 'easeOut', delay: Math.min(index, 8) * 0.04 }}
        >
          <ProductCard product={product} />
        </motion.li>
      ))}
    </ul>
  )
}
