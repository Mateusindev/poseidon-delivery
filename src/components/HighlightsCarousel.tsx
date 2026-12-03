import { useRef } from 'react'
import { prefersReducedMotion } from '../hooks/useReducedMotion'
import { displayPrice } from '../lib/pricing'
import { formatPrice } from '../lib/text'
import { useUI } from '../store/ui'
import type { Product } from '../types/menu'
import { IconChevronLeft, IconChevronRight, IconStar } from './ui/Icons'
import { SmartImage } from './ui/SmartImage'

export function HighlightsCarousel({ products }: { products: Product[] }) {
  const trackRef = useRef<HTMLUListElement>(null)
  const openProduct = useUI((s) => s.openProduct)

  function scroll(dir: 1 | -1) {
    const track = trackRef.current
    if (!track) return
    track.scrollBy({
      left: dir * track.clientWidth * 0.85,
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    })
  }

  if (!products.length) return null

  return (
    <section aria-labelledby="highlights-title" className="pt-10">
      <div className="mb-5 flex items-end justify-between gap-4">
        <div>
          <p className="flex items-center gap-1.5 text-xs font-bold tracking-[0.2em] text-gold-700 uppercase">
            <IconStar size={14} className="text-gold-400" /> Favoritos da casa
          </p>
          <h2 id="highlights-title" className="mt-1 text-3xl font-semibold text-petrol-800 sm:text-4xl">
            Mais pedidos
          </h2>
        </div>
        <div className="hidden gap-2 md:flex">
          <button
            type="button"
            onClick={() => scroll(-1)}
            aria-label="Ver anteriores"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-sand-300 bg-white text-petrol-700 transition-colors hover:bg-petrol-50"
          >
            <IconChevronLeft />
          </button>
          <button
            type="button"
            onClick={() => scroll(1)}
            aria-label="Ver próximos"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-sand-300 bg-white text-petrol-700 transition-colors hover:bg-petrol-50"
          >
            <IconChevronRight />
          </button>
        </div>
      </div>

      <ul
        ref={trackRef}
        className="no-scrollbar -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 pb-4 sm:-mx-6 sm:scroll-px-6 sm:px-6"
      >
        {products.map((p) => (
          <li key={p.id} className="w-[72%] shrink-0 snap-start sm:w-[42%] md:w-[30%] lg:w-[23%]">
            <button
              type="button"
              onClick={() => openProduct(p.id)}
              className="group relative block w-full overflow-hidden rounded-3xl text-left shadow-soft transition duration-300 hover:-translate-y-0.5 hover:shadow-lift"
            >
              <SmartImage
                src={p.image}
                alt=""
                className="aspect-[4/5]"
                imgClassName="transition-transform duration-700 group-hover:scale-[1.05]"
              />
              <span
                aria-hidden
                className="absolute inset-0 bg-gradient-to-t from-petrol-900/90 via-petrol-900/20 to-transparent"
              />
              <span className="absolute top-3 left-3 rounded-full bg-gold-400 px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-ink uppercase">
                Mais vendido
              </span>
              <span className="absolute inset-x-0 bottom-0 block p-4 text-white">
                <span className="block font-serif text-2xl leading-tight font-semibold">{p.name}</span>
                <span className="mt-1 block text-sm text-white/85">
                  {p.hasVariablePrice ? 'A partir de ' : ''}
                  <strong className="font-bold text-white">{formatPrice(displayPrice(p))}</strong>
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
