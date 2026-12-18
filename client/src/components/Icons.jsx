// Small inline SVG icons (Heroicons-style outlines, 1.5 stroke).
// They are decorative (aria-hidden); the button or link around them carries the label.

const base = {
  'aria-hidden': true,
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.5,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  viewBox: '0 0 24 24',
}

export function CartIcon({ className = 'size-6' }) {
  return (
    <svg {...base} className={className}>
      <path d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 0 0-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 0 0-16.536-1.84M7.5 14.25 5.106 5.272M6 20.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Zm12.75 0a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z" />
    </svg>
  )
}

export function UserIcon({ className = 'size-6' }) {
  return (
    <svg {...base} className={className}>
      <path d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
    </svg>
  )
}

export function MenuIcon({ className = 'size-6' }) {
  return (
    <svg {...base} className={className}>
      <path d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
    </svg>
  )
}

export function CloseIcon({ className = 'size-6' }) {
  return (
    <svg {...base} className={className}>
      <path d="M6 18 18 6M6 6l12 12" />
    </svg>
  )
}

export function StarIcon({ className = 'size-4' }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor" className={className}>
      <path d="M10.868 2.884c-.321-.772-1.415-.772-1.736 0l-1.83 4.401-4.753.381c-.833.067-1.171 1.107-.536 1.651l3.62 3.102-1.106 4.637c-.194.813.691 1.456 1.405 1.02L10 15.591l4.069 2.485c.713.436 1.598-.207 1.404-1.02l-1.106-4.637 3.62-3.102c.635-.544.297-1.584-.536-1.65l-4.752-.382-1.831-4.401Z" />
    </svg>
  )
}

export function LampIcon({ className = 'size-6' }) {
  // Simple pahana (oil lamp) mark used as the logo
  return (
    <svg {...base} className={className}>
      <path d="M12 3c-1 2-2.75 3-2.75 5a2.75 2.75 0 0 0 5.5 0C14.75 6 13 5 12 3Z" />
      <path d="M5 13h14l-1.5 4.5h-11L5 13ZM9 17.5 8 21h8l-1-3.5" />
    </svg>
  )
}
