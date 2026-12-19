import { GRID_CLASS, LIST_CLASS } from './ProductGrid.jsx'

// Skeleton cards (or rows) shown while products load, so the layout doesn't jump
export default function Loader({ count = 8, view = 'grid' }) {
  return (
    <div role="status" aria-label="Loading products">
      {view === 'list' ? (
        <ul className={LIST_CLASS}>
          {Array.from({ length: Math.min(count, 5) }, (_, i) => (
            <li key={i} className="flex animate-pulse gap-4 py-5 motion-reduce:animate-none sm:gap-6">
              <div className="aspect-square w-28 shrink-0 rounded-2xl bg-sand sm:w-40" />
              <div className="flex-1">
                <div className="h-3 w-1/4 rounded bg-sand" />
                <div className="mt-2 h-5 w-2/3 rounded bg-sand" />
                <div className="mt-3 h-3 w-1/3 rounded bg-sand" />
                <div className="mt-6 flex justify-between">
                  <div className="h-5 w-20 rounded bg-sand" />
                  <div className="h-10 w-20 rounded-full bg-sand" />
                </div>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <ul className={GRID_CLASS}>
          {Array.from({ length: count }, (_, i) => (
            <li key={i} className="animate-pulse motion-reduce:animate-none">
              <div className="aspect-[4/5] rounded-2xl bg-sand" />
              <div className="mt-3 h-3 w-1/3 rounded bg-sand" />
              <div className="mt-2 h-5 w-3/4 rounded bg-sand" />
              <div className="mt-4 flex justify-between">
                <div className="h-5 w-20 rounded bg-sand" />
                <div className="size-11 rounded-full bg-sand sm:h-10 sm:w-20" />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
