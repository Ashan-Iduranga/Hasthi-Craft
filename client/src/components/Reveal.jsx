import * as m from 'motion/react-m'

// Fades and lifts its content in once, when it scrolls into view.
// Use below the fold only: content above the fold should show at once.
// People who ask their system for less motion get a plain fade (MotionConfig in main.jsx).
export default function Reveal({ children, delay = 0, y = 24, as = 'div', className, ...rest }) {
  const Tag = m[as] ?? m.div
  return (
    <Tag
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay }}
      className={className}
      {...rest}
    >
      {children}
    </Tag>
  )
}
