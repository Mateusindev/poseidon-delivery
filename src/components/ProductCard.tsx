import { memo } from 'react'
import { displayPrice } from '../lib/pricing'
import { formatPrice } from '../lib/text'
import { useUI } from '../store/ui'
import type { Product } from '../types/menu'
import { TagList } from './ui/Badge'
import { IconPlus } from './ui/Icons'
import { SmartImage } from './ui/SmartImage'

export const ProductCard = memo(function ProductCard({ product }: { product: Product }) {
  const openProduct = useUI((s) => s.openProduct)
  const price = displayPrice(product)

  return (
    <article className="group relative flex h-full flex-row-reverse gap-4 rounded-3xl bg-white p-3 shadow-soft transition duration-300 hover:-translate-y-0.5 hover:shadow-lift sm:p-3.5 md:flex-col md:gap-0 md:p-0">
      <div className="relative w-28 shrink-0 sm:w-32 md:w-full">
        <SmartImage
          src={product.image}
          alt={product.name}
          className="aspect-square rounded-2xl md:aspect-[4/3] md:rounded-none md:rounded-t-3xl"
          imgClassName="transition-transform duration-700 group-hover:scale-[1.04]"
        />
        <TagList tags={product.tags} className="absolute top-2 left-2 hidden md:flex" />
      </div>

      <div className="flex min-w-0 flex-1 flex-col md:p-5">
        <TagList tags={product.tags} className="mb-1.5 md:hidden" />
        <h3 className="text-xl leading-tight font-semibold text-ink md:text-2xl">
          <button
            type="button"
            onClick={() => openProduct(product.id)}
            className="text-left after:absolute after:inset-0 after:rounded-3xl after:content-[''] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-petrol-500"
          >
            {product.name}
          </button>
        </h3>
        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted">{product.description}</p>
        <div className="mt-auto flex items-end justify-between gap-2 pt-3">
          <p className="text-petrol-700">
            {product.hasVariablePrice && (
              <span className="block text-[11px] font-semibold tracking-wider text-muted uppercase">
                A partir de
              </span>
            )}
            <span className="text-lg font-bold tabular-nums">{formatPrice(price)}</span>
          </p>
          <span
            aria-hidden
            className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-petrol-50 text-petrol-700 transition-colors group-hover:bg-petrol-700 group-hover:text-white"
          >
            <IconPlus size={18} />
          </span>
        </div>
      </div>
    </article>
  )
})
