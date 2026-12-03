import { formatPrice } from '../lib/text'
import { selectCount, selectSubtotal, useCart } from '../store/cart'
import { useUI } from '../store/ui'
import { IconBag } from './ui/Icons'

/** Botão flutuante da sacola (barra inferior no mobile, pílula no desktop). */
export function CartButton() {
  const count = useCart(selectCount)
  const subtotal = useCart(selectSubtotal)
  const openCart = useUI((s) => s.openCart)
  const hidden = useUI((s) => s.cartOpen || s.productId !== null)

  if (!count || hidden) return null

  return (
    <div className="pb-safe pointer-events-none fixed inset-x-0 bottom-0 z-40 px-4 md:inset-x-auto md:right-6 md:bottom-6 md:px-0 md:pb-0">
      <button
        type="button"
        onClick={() => openCart()}
        className="animate-sheet-in pointer-events-auto flex h-14 w-full items-center gap-3 rounded-full bg-petrol-700 pr-5 pl-2 text-white shadow-lift transition-colors hover:bg-petrol-800 md:w-auto md:min-w-80"
      >
        <span key={count} className="animate-bump relative inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/15">
          <IconBag size={20} />
          <span className="absolute -top-1 -right-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-gold-400 px-1 text-[11px] font-bold text-ink">
            {count}
          </span>
        </span>
        <span className="flex-1 text-left font-semibold">Ver sacola</span>
        <span className="font-bold tabular-nums">{formatPrice(subtotal)}</span>
      </button>
    </div>
  )
}
