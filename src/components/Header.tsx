import { STORE, WHATSAPP_URL } from '../config/store'
import { selectCount, useCart } from '../store/cart'
import { useUI } from '../store/ui'
import { IconBag, IconWhatsApp } from './ui/Icons'

export function Header() {
  const count = useCart(selectCount)
  const openCart = useUI((s) => s.openCart)

  return (
    <header className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
      <a href="#inicio" className="flex min-w-0 items-center gap-3 rounded-full">
        <img
          src={STORE.logo}
          alt=""
          width={40}
          height={40}
          className="h-10 w-10 shrink-0 rounded-full object-cover ring-1 ring-gold-400/60"
        />
        <span className="truncate font-serif text-xl font-semibold text-petrol-800">
          {STORE.name}
        </span>
      </a>
      <div className="flex shrink-0 items-center gap-2">
        <a
          href={WHATSAPP_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="hidden items-center gap-2 rounded-full border border-petrol-700/20 px-4 py-2 text-sm font-semibold text-petrol-700 transition-colors hover:bg-petrol-50 sm:inline-flex"
        >
          <IconWhatsApp size={18} /> Fale conosco
        </a>
        <button
          type="button"
          onClick={() => openCart()}
          className="relative inline-flex h-11 w-11 items-center justify-center rounded-full bg-petrol-700 text-white shadow-soft transition-colors hover:bg-petrol-800"
          aria-label={`Abrir sacola${count ? ` (${count} ${count === 1 ? 'item' : 'itens'})` : ''}`}
        >
          <IconBag size={20} />
          {count > 0 && (
            <span className="absolute -top-1 -right-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-gold-400 px-1 text-[11px] font-bold text-ink">
              {count}
            </span>
          )}
        </button>
      </div>
    </header>
  )
}
