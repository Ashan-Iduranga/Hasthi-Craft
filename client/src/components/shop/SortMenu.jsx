import { useEffect, useId, useRef, useState } from 'react'
import * as m from 'motion/react-m'
import { AnimatePresence } from 'motion/react'
import { CheckIcon, ChevronDownIcon } from '../Icons.jsx'

// "Sort: Featured" button that opens a list of choices (select-only combobox pattern).
// Keyboard: Enter, Space or ↓ opens; ↑ ↓ Home End move; Enter or Space picks;
// Escape or Tab closes. A click outside closes it too.
export default function SortMenu({ options, value, onChange }) {
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)
  const buttonRef = useRef(null)
  const wrapRef = useRef(null)
  const listId = useId()
  const selectedIndex = Math.max(
    options.findIndex((o) => o.id === value),
    0,
  )
  const selected = options[selectedIndex]

  useEffect(() => {
    if (!open) return
    function onPointer(e) {
      if (!wrapRef.current?.contains(e.target)) setOpen(false)
    }
    document.addEventListener('pointerdown', onPointer)
    return () => document.removeEventListener('pointerdown', onPointer)
  }, [open])

  function openMenu(index = selectedIndex) {
    setActiveIndex(index)
    setOpen(true)
  }

  function pick(index) {
    setOpen(false)
    buttonRef.current?.focus()
    if (options[index].id !== value) onChange(options[index].id)
  }

  function onKeyDown(e) {
    const last = options.length - 1
    if (!open) {
      if (['Enter', ' ', 'ArrowDown', 'ArrowUp'].includes(e.key)) {
        e.preventDefault()
        openMenu()
      }
      return
    }
    // Functional updates, so fast repeated presses each count
    const moves = {
      ArrowDown: (i) => Math.min(i + 1, last),
      ArrowUp: (i) => Math.max(i - 1, 0),
      Home: () => 0,
      End: () => last,
    }
    if (e.key in moves) {
      e.preventDefault()
      setActiveIndex(moves[e.key])
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      pick(activeIndex)
    } else if (e.key === 'Escape') {
      e.preventDefault()
      setOpen(false)
    } else if (e.key === 'Tab') {
      setOpen(false)
    }
  }

  return (
    <div ref={wrapRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={`Sort by: ${selected.label}`}
        aria-activedescendant={open ? `${listId}-${activeIndex}` : undefined}
        onClick={() => (open ? setOpen(false) : openMenu())}
        onKeyDown={onKeyDown}
        className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-full border bg-paper pr-3 pl-4 text-sm transition-colors ${
          open ? 'border-ink text-ink' : 'border-line text-ink hover:border-ink-soft'
        }`}
      >
        <span className="text-ink-soft">Sort:</span>
        <span className="font-medium whitespace-nowrap">{selected.label}</span>
        <ChevronDownIcon className={`size-4 shrink-0 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence>
        {open && (
          <m.ul
            id={listId}
            role="listbox"
            aria-label="Sort by"
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, transition: { duration: 0.1 } }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="absolute top-full right-0 z-30 mt-2 w-56 origin-top-right rounded-2xl border border-line bg-paper p-1.5 shadow-[0_16px_40px_-16px_rgb(42_31_23/0.35)]"
          >
            {options.map((option, index) => {
              const isSelected = index === selectedIndex
              return (
                <li
                  key={option.id || 'featured'}
                  id={`${listId}-${index}`}
                  role="option"
                  aria-selected={isSelected}
                  // Keep focus on the button while choosing with the pointer
                  onPointerDown={(e) => e.preventDefault()}
                  onPointerMove={() => setActiveIndex(index)}
                  onClick={() => pick(index)}
                  className={`flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-xl px-3 text-sm ${
                    index === activeIndex ? 'bg-sand text-ink' : 'text-ink-soft'
                  } ${isSelected ? 'font-medium text-ink' : ''}`}
                >
                  {option.label}
                  {isSelected && <CheckIcon className="size-4 shrink-0 text-clay" />}
                </li>
              )
            })}
          </m.ul>
        )}
      </AnimatePresence>
    </div>
  )
}
