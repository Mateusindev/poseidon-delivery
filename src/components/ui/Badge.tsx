import type { ItemTag } from '../../types/menu'

const STYLES: Record<ItemTag, { label: string; className: string }> = {
  mais_vendido: { label: 'Mais vendido', className: 'bg-gold-400 text-ink' },
  novidade: { label: 'Novidade', className: 'bg-petrol-700 text-white' },
  '+18': { label: '+18', className: 'bg-ink text-white' },
}

export function TagBadge({ tag }: { tag: ItemTag }) {
  const s = STYLES[tag]
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-wide uppercase shadow-sm ${s.className}`}
    >
      {s.label}
    </span>
  )
}

export function TagList({ tags, className = '' }: { tags: ItemTag[]; className?: string }) {
  if (!tags.length) return null
  return (
    <div className={`flex flex-wrap gap-1.5 ${className}`}>
      {tags.map((t) => (
        <TagBadge key={t} tag={t} />
      ))}
    </div>
  )
}
