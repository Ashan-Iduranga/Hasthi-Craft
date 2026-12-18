import { useId, useState } from 'react'
import { EyeIcon, EyeSlashIcon } from './Icons.jsx'

export const inputClass =
  'block min-h-11 w-full rounded-lg border bg-white px-3.5 py-2 text-base text-ink placeholder:text-ink-soft/60 transition-colors focus-visible:border-clay focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-clay/35'

// Label + input + hint + error message, wired up for screen readers.
// Password fields get a show/hide button.
export default function FormField({ label, error, hint, type = 'text', className = '', ...inputProps }) {
  const id = useId()
  const [showPassword, setShowPassword] = useState(false)
  const isPassword = type === 'password'
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined

  return (
    <div className={className}>
      <label htmlFor={id} className="block text-sm font-medium text-ink">
        {label}
        {inputProps.required && (
          <span aria-hidden="true" className="text-clay">
            {' '}*
          </span>
        )}
      </label>
      <div className="relative mt-1.5">
        <input
          id={id}
          type={isPassword && showPassword ? 'text' : type}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={`${inputClass} ${error ? 'border-red-700' : 'border-line'} ${isPassword ? 'pr-12' : ''}`}
          {...inputProps}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword((show) => !show)}
            className="absolute inset-y-0 right-0 flex w-11 cursor-pointer items-center justify-center rounded-r-lg text-ink-soft hover:text-ink"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            aria-pressed={showPassword}
          >
            {showPassword ? <EyeSlashIcon /> : <EyeIcon />}
          </button>
        )}
      </div>
      {hint && !error && (
        <p id={`${id}-hint`} className="mt-1.5 text-sm text-ink-soft">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  )
}
