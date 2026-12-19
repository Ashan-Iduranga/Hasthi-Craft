import { Toaster } from 'sonner'
import { useCartUI } from '../context/CartUIContext.jsx'
import { CheckIcon, CloseIcon, InfoIcon } from './Icons.jsx'

// Where the pop-up notes appear: bottom right (full width on phones), in the shop's style.
// Sonner pauses them on hover, lets you swipe them away and reads them to screen readers.
export default function Notes() {
  // The "Added to cart" note uses the same corner: while it shows, these sit above it
  const { added } = useCartUI()
  const lift = added ? 104 : 0
  return (
    <Toaster
      position="bottom-right"
      duration={4000}
      gap={10}
      offset={{ bottom: 24 + lift, right: 24 }}
      mobileOffset={{ bottom: 16 + lift, left: 16, right: 16 }}
      containerAriaLabel="Messages"
      icons={{
        success: <CheckIcon className="size-4" />,
        error: <CloseIcon className="size-4" />,
        info: <InfoIcon className="size-4" />,
      }}
      toastOptions={{
        unstyled: true,
        classNames: {
          toast:
            'flex w-full items-center gap-3 rounded-2xl border border-line bg-paper px-4 py-3.5 font-sans text-sm text-ink shadow-[0_12px_32px_-12px_rgb(42_31_23/0.35)] sm:w-[22rem]',
          title: 'font-medium',
          description: 'text-ink-soft',
          icon: 'flex size-7 shrink-0 items-center justify-center rounded-full bg-sand text-ink',
          success: '[&_[data-icon]]:bg-leaf [&_[data-icon]]:text-white',
          error: 'border-red-700/40 [&_[data-icon]]:bg-red-700 [&_[data-icon]]:text-white',
        },
      }}
    />
  )
}
