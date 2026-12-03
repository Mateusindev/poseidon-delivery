import type { Category } from '../types/menu'
import { ProductCard } from './ProductCard'

export function MenuSection({ category }: { category: Category }) {
  const headingId = `${category.id}-title`
  return (
    <section id={category.id} aria-labelledby={headingId} className="scroll-mt-20 pt-12 first:pt-6">
      <header className="mb-6 max-w-2xl">
        <div aria-hidden className="mb-3 h-px w-12 bg-gold-400" />
        <h2 id={headingId} className="text-3xl font-semibold text-petrol-800 sm:text-4xl">
          {category.name}
        </h2>
        {category.description && (
          <p className="mt-2 text-[15px] leading-relaxed text-muted">{category.description}</p>
        )}
      </header>
      <ul className="grid gap-3 sm:gap-4 md:grid-cols-2 md:gap-6 lg:grid-cols-3">
        {category.products.map((p) => (
          <li key={p.id}>
            <ProductCard product={p} />
          </li>
        ))}
      </ul>
    </section>
  )
}
