import { useEffect, useRef } from 'react'
import { CloseIcon } from '../Icons.jsx'

// The product photo full screen. Native <dialog>: keeps focus inside,
// closes on Escape, and gives focus back to the zoom button afterwards.
// Clicking anywhere outside the photo closes it too.
export default function PhotoLightbox({ open, src, alt, onClose }) {
  const ref = useRef(null)

  useEffect(() => {
    const dialog = ref.current
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
    document.documentElement.classList.toggle('overflow-hidden', open)
  }, [open])

  return (
    <dialog
      ref={ref}
      aria-label={`Photo: ${alt}`}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
      className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none bg-ink/95 p-0 text-cream opacity-0 transition-opacity duration-300 backdrop:bg-transparent open:opacity-100 motion-reduce:transition-none starting:open:opacity-0"
    >
      {open && (
        <div
          className="flex size-full items-center justify-center p-4 sm:p-10"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose()
          }}
        >
          <img src={src} alt={alt} className="max-h-full max-w-full rounded-xl object-contain" />
        </div>
      )}
      <button
        type="button"
        onClick={onClose}
        className="absolute top-4 right-4 flex size-12 cursor-pointer items-center justify-center rounded-full bg-cream/10 text-cream hover:bg-cream/20"
      >
        <CloseIcon />
        <span className="sr-only">Close photo</span>
      </button>
    </dialog>
  )
}
