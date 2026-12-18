// Skeleton cards shown while products load (keeps the layout from jumping)
export default function Loader({ count = 8 }) {
  return (
    <div role="status" aria-label="Loading products">
      <ul className="grid grid-cols-1 gap-x-6 gap-y-10 min-[420px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: count }, (_, i) => (
          <li key={i} className="animate-pulse motion-reduce:animate-none">
            <div className="aspect-square rounded-xl bg-sand" />
            <div className="mt-3 h-3 w-1/3 rounded bg-sand" />
            <div className="mt-2 h-5 w-3/4 rounded bg-sand" />
            <div className="mt-4 h-10 w-full rounded-lg bg-sand" />
          </li>
        ))}
      </ul>
    </div>
  )
}
