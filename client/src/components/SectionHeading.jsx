// Eyebrow + big serif title + optional line of text, used to open each home page section.
// Put one word of the title in <em> to get the italic clay accent, e.g. "Made by <em>hand</em>".
export default function SectionHeading({ eyebrow, title, children, id, align = 'left', tone = 'dark', className = '' }) {
  const centered = align === 'center'
  const light = tone === 'light'
  return (
    <div className={`${centered ? 'mx-auto text-center' : ''} max-w-2xl ${className}`}>
      {eyebrow && <p className={`eyebrow ${light ? 'text-sand' : ''}`}>{eyebrow}</p>}
      <h2
        id={id}
        className={`mt-3 font-display text-title font-medium ${
          light ? 'text-cream [&_em]:text-sand' : 'text-ink [&_em]:text-clay'
        } [&_em]:italic`}
      >
        {title}
      </h2>
      {children && (
        <p className={`mt-4 text-lg leading-relaxed ${light ? 'text-cream/85' : 'text-ink-soft'}`}>{children}</p>
      )}
    </div>
  )
}
