import { GridIcon, ListIcon } from '../Icons.jsx'

const VIEWS = [
  { id: 'grid', label: 'Grid view', Icon: GridIcon },
  { id: 'list', label: 'List view', Icon: ListIcon },
]

// Two buttons to show products as cards or as rows
export default function ViewToggle({ value, onChange }) {
  return (
    <div role="group" aria-label="Layout" className="flex rounded-full border border-line bg-paper p-0.5">
      {VIEWS.map(({ id, label, Icon }) => (
        <button
          key={id}
          type="button"
          aria-pressed={value === id}
          title={label}
          onClick={() => onChange(id)}
          className={`flex size-10 cursor-pointer items-center justify-center rounded-full transition-colors ${
            value === id ? 'bg-ink text-cream' : 'text-ink-soft hover:text-ink'
          }`}
        >
          <Icon className="size-[1.15rem]" />
          <span className="sr-only">{label}</span>
        </button>
      ))}
    </div>
  )
}
