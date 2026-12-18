const PLACEHOLDER = '/images/placeholder.svg'

// Product photo that falls back to the placeholder if the file is missing
export default function ProductImage({ src, alt, className = '', ...props }) {
  return (
    <img
      src={src || PLACEHOLDER}
      alt={alt}
      width="800"
      height="800"
      onError={(e) => {
        if (!e.currentTarget.src.endsWith(PLACEHOLDER)) e.currentTarget.src = PLACEHOLDER
      }}
      className={`aspect-square object-cover ${className}`}
      {...props}
    />
  )
}
