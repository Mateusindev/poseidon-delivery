import { STORE } from '../config/store'
import { formatPrice } from '../lib/text'
import { selectCount, selectSubtotal, useCart, type CartItem } from '../store/cart'
import { useUI } from '../store/ui'
import { CheckoutForm } from './CheckoutForm'
import { IconBag, IconChevronLeft, IconClose } from './ui/Icons'
import { QuantityStepper } from './ui/QuantityStepper'
import { Sheet } from './ui/Sheet'
import { SmartImage } from './ui/SmartImage'

export function CartDrawer() {
  const open = useUI((s) => s.cartOpen)
  const closeCart = useUI((s) => s.closeCart)
  if (!open) return null
  return <CartPanel onClose={closeCart} />
}

function CartPanel({ onClose }: { onClose: () => void }) {
  const view = useUI((s) => s.cartView)
  const setView = useUI((s) => s.setCartView)
  const items = useCart((s) => s.items)
  const count = useCart(selectCount)
  const subtotal = useCart(selectSubtotal)
  const clear = useCart((s) => s.clear)
  const belowMin = subtotal < STORE.minOrder
  const isCheckout = view === 'checkout' && items.length > 0 && !belowMin

  return (
    <Sheet variant="drawer" labelledBy="cart-title" onClose={onClose}>
      {(requestClose) => (
        <>
          <div className="flex items-center gap-2 border-b border-sand-300/70 px-4 pt-5 pb-3 sm:px-6">
            {isCheckout && (
              <button
                type="button"
                onClick={() => setView('cart')}
                aria-label="Voltar para a sacola"
                className="-ml-2 inline-flex h-10 w-10 items-center justify-center rounded-full text-petrol-700 hover:bg-petrol-50"
              >
                <IconChevronLeft />
              </button>
            )}
            <h2 id="cart-title" className="flex-1 text-3xl font-semibold text-petrol-800">
              {isCheckout ? 'Finalizar pedido' : 'Sua sacola'}
            </h2>
            <button
              type="button"
              onClick={requestClose}
              aria-label="Fechar sacola"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full text-ink hover:bg-sand-200"
            >
              <IconClose />
            </button>
          </div>

          {isCheckout ? (
            <CheckoutForm onDone={requestClose} />
          ) : items.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 py-16 text-center">
              <span className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-petrol-50 text-petrol-500">
                <IconBag size={28} />
              </span>
              <p className="font-serif text-2xl text-petrol-800">Sua sacola está vazia</p>
              <p className="max-w-xs text-sm text-muted">Explore o cardápio e escolha seus pratos favoritos.</p>
              <button
                type="button"
                onClick={requestClose}
                className="mt-3 rounded-full bg-petrol-700 px-6 py-3 font-semibold text-white hover:bg-petrol-800"
              >
                Ver cardápio
              </button>
            </div>
          ) : (
            <>
              <div className="flex-1 overflow-y-auto overscroll-contain px-4 sm:px-6">
                <ul className="divide-y divide-sand-300/70">
                  {items.map((item) => (
                    <CartLine key={item.lineId} item={item} />
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={clear}
                  className="my-4 text-sm font-semibold text-muted underline-offset-4 hover:text-red-800 hover:underline"
                >
                  Esvaziar sacola
                </button>
              </div>

              <div className="pb-safe border-t border-sand-300/70 bg-white px-4 pt-4 sm:px-6">
                <div className="flex items-baseline justify-between">
                  <span className="text-muted">
                    Subtotal · {count} {count === 1 ? 'item' : 'itens'}
                  </span>
                  <span className="text-xl font-bold tabular-nums">{formatPrice(subtotal)}</span>
                </div>
                <p className="mt-1 text-xs text-muted">Taxa de entrega calculada na próxima etapa.</p>
                {belowMin && (
                  <div className="mt-3 rounded-2xl bg-sand-200 px-4 py-3 text-sm" role="status">
                    <p>
                      Pedido mínimo de <strong>{formatPrice(STORE.minOrder)}</strong>. Faltam{' '}
                      <strong>{formatPrice(STORE.minOrder - subtotal)}</strong>.
                    </p>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white" aria-hidden>
                      <div
                        className="h-full rounded-full bg-gold-400 transition-all"
                        style={{ width: `${Math.min(100, (subtotal / STORE.minOrder) * 100)}%` }}
                      />
                    </div>
                  </div>
                )}
                <button
                  type="button"
                  disabled={belowMin}
                  onClick={() => setView('checkout')}
                  className="mt-4 flex h-13 w-full items-center justify-center rounded-full bg-petrol-700 font-semibold text-white shadow-soft transition-colors hover:bg-petrol-800 disabled:cursor-not-allowed disabled:bg-sand-300 disabled:text-muted disabled:shadow-none"
                >
                  Continuar
                </button>
              </div>
            </>
          )}
        </>
      )}
    </Sheet>
  )
}

function CartLine({ item }: { item: CartItem }) {
  const setQuantity = useCart((s) => s.setQuantity)
  const removeItem = useCart((s) => s.removeItem)
  return (
    <li className="flex gap-3 py-4">
      <SmartImage src={item.image} alt="" className="aspect-square w-16 shrink-0 rounded-xl" />
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <p className="font-semibold leading-snug">{item.name}</p>
          <p className="shrink-0 font-semibold tabular-nums">{formatPrice(item.unitPrice * item.quantity)}</p>
        </div>
        {item.groups.length > 0 && (
          <ul className="mt-1 space-y-0.5 text-xs text-muted">
            {item.groups.map((g) => (
              <li key={g.group}>
                <span className="font-medium">{g.group}:</span>{' '}
                {g.options.map((o) => (o.quantity > 1 ? `${o.quantity}x ${o.name}` : o.name)).join(', ')}
              </li>
            ))}
          </ul>
        )}
        {item.note && <p className="mt-1 text-xs text-muted italic">Obs.: {item.note}</p>}
        <div className="mt-2 flex items-center justify-between gap-2">
          <QuantityStepper
            size="sm"
            removable
            value={item.quantity}
            onChange={(q) => setQuantity(item.lineId, q)}
            label={`Quantidade de ${item.name}`}
          />
          <button
            type="button"
            onClick={() => removeItem(item.lineId)}
            className="text-xs font-semibold text-muted underline-offset-4 hover:text-red-800 hover:underline"
          >
            Remover
          </button>
        </div>
      </div>
    </li>
  )
}
