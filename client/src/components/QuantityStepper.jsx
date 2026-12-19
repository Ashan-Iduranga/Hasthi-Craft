import { MinusIcon, PlusIcon } from './Icons.jsx'

// − 2 + control. The number in the middle can also be typed.
export default function QuantityStepper({ value, onChange, min = 1, max = 99, label = 'Quantity', size = 'md' }) {
  const clamp = (n) => Math.max(min, Math.min(max, n))
  const box = size === 'sm' ? 'size-10' : 'size-11'

  const buttonClass = `flex ${box} shrink-0 cursor-pointer items-center justify-center text-ink-soft transition-colors hover:bg-sand hover:text-ink disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent`

  return (
    <div className="inline-flex items-center rounded-full border border-line bg-paper">
      <button
        type="button"
        className={`${buttonClass} rounded-l-full`}
        onClick={() => onChange(clamp(value - 1))}
        disabled={value <= min}
        aria-label={`Decrease ${label.toLowerCase()}`}
      >
        <MinusIcon />
      </button>
      <input
        type="number"
        inputMode="numeric"
        min={min}
        max={max}
        value={value}
        aria-label={label}
        onChange={(e) => {
          const n = parseInt(e.target.value, 10)
          if (!Number.isNaN(n)) onChange(clamp(n))
        }}
        className={`h-10 w-12 border-x border-line bg-transparent text-center text-base tabular-nums [appearance:textfield] focus-visible:bg-sand [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none`}
      />
      <button
        type="button"
        className={`${buttonClass} rounded-r-full`}
        onClick={() => onChange(clamp(value + 1))}
        disabled={value >= max}
        aria-label={`Increase ${label.toLowerCase()}`}
      >
        <PlusIcon />
      </button>
    </div>
  )
}
