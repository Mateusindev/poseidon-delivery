import { useMemo, useState } from 'react'
import { productsById } from '../data/menu'
import {
  computeUnitPrice,
  countSelected,
  displayPrice,
  isGroupSatisfied,
  missingRequiredGroups,
  type Selections,
} from '../lib/pricing'
import { formatPrice } from '../lib/text'
import { useCart, type CartChosenGroup } from '../store/cart'
import { useUI } from '../store/ui'
import type { OptionChoice, OptionGroup, Product } from '../types/menu'
import { TagList } from './ui/Badge'
import { IconCheck, IconClose, IconMinus, IconPlus } from './ui/Icons'
import { QuantityStepper } from './ui/QuantityStepper'
import { Sheet } from './ui/Sheet'
import { SmartImage } from './ui/SmartImage'

/** Pré-seleciona grupos obrigatórios que só têm uma opção. */
function initialSelections(product: Product): Selections {
  const sel: Selections = {}
  for (const g of product.groups) {
    if (g.required && g.choices.length === 1) sel[g.id] = { [g.choices[0].id]: 1 }
  }
  return sel
}

function choicePriceLabel(choice: OptionChoice): string | undefined {
  if (choice.price !== undefined) return formatPrice(choice.price)
  if (choice.extra) return `+ ${formatPrice(choice.extra)}`
  return undefined
}

function groupHint(group: OptionGroup) {
  if (!group.multiple) return 'Escolha 1 opção'
  if (group.min === group.max) return `Escolha ${group.max} opções`
  if (group.min > 0) return `Escolha de ${group.min} a ${group.max} opções`
  return `Escolha até ${group.max} opções`
}

export function ProductModal() {
  const productId = useUI((s) => s.productId)
  const closeProduct = useUI((s) => s.closeProduct)
  const product = productId ? productsById.get(productId) : undefined
  if (!product) return null
  // `key` garante estado limpo a cada produto aberto.
  return <ProductDialog key={product.id} product={product} onClose={closeProduct} />
}

function ProductDialog({ product, onClose }: { product: Product; onClose: () => void }) {
  const addItem = useCart((s) => s.addItem)
  const [selections, setSelections] = useState<Selections>(() => initialSelections(product))
  const [quantity, setQuantity] = useState(1)
  const [note, setNote] = useState('')
  const [triedSubmit, setTriedSubmit] = useState(false)

  const unitPrice = computeUnitPrice(product, selections)
  const missing = missingRequiredGroups(product, selections)
  const canAdd = missing.length === 0
  const titleId = `product-title-${product.id}`

  const chosenGroups = useMemo<CartChosenGroup[]>(
    () =>
      product.groups
        .map((g) => ({
          group: g.name,
          options: g.choices
            .filter((c) => (selections[g.id]?.[c.id] ?? 0) > 0)
            .map((c) => ({
              name: c.name,
              quantity: selections[g.id][c.id],
              priceLabel: choicePriceLabel(c),
            })),
        }))
        .filter((g) => g.options.length > 0),
    [product, selections],
  )

  function selectSingle(group: OptionGroup, choiceId: string) {
    setSelections((s) => ({ ...s, [group.id]: { [choiceId]: 1 } }))
  }

  function changeMulti(group: OptionGroup, choiceId: string, delta: number) {
    setSelections((s) => {
      const current = { ...(s[group.id] ?? {}) }
      const total = countSelected(current)
      const next = (current[choiceId] ?? 0) + delta
      if (next < 0 || (delta > 0 && total >= group.max)) return s
      if (next === 0) delete current[choiceId]
      else current[choiceId] = next
      return { ...s, [group.id]: current }
    })
  }

  function handleAdd(requestClose: () => void) {
    if (!canAdd) {
      setTriedSubmit(true)
      document.getElementById(`group-${missing[0].id}`)?.scrollIntoView({ block: 'center', behavior: 'smooth' })
      return
    }
    const signature = JSON.stringify([
      product.id,
      product.groups.map((g) => Object.entries(selections[g.id] ?? {}).sort()),
      note.trim().toLowerCase(),
    ])
    addItem({
      productId: product.id,
      name: product.name,
      image: product.image,
      unitPrice,
      quantity,
      groups: chosenGroups,
      note: note.trim(),
      isAdult: product.isAdult,
      signature,
    })
    requestClose()
  }

  return (
    <Sheet variant="modal" labelledBy={titleId} onClose={onClose}>
      {(requestClose) => (
        <>
          <div className="flex-1 overflow-y-auto overscroll-contain">
            <div className="relative">
              <SmartImage
                src={product.image}
                alt={product.name}
                priority
                className="aspect-[16/11] md:aspect-[16/9]"
              />
              <button
                type="button"
                onClick={requestClose}
                aria-label="Fechar"
                className="absolute top-3 right-3 inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-ink shadow-soft backdrop-blur transition hover:bg-white"
              >
                <IconClose />
              </button>
            </div>

            <div className="px-5 pt-5 pb-6 sm:px-7">
              <TagList tags={product.tags} className="mb-2" />
              <h2 id={titleId} className="text-3xl leading-tight font-semibold text-petrol-800 sm:text-4xl">
                {product.name}
              </h2>
              <p className="mt-2 text-[15px] leading-relaxed text-muted">{product.description}</p>
              <p className="mt-3 text-lg font-bold text-petrol-700 tabular-nums">
                {product.hasVariablePrice && <span className="mr-1 text-sm font-semibold text-muted">A partir de</span>}
                {formatPrice(displayPrice(product))}
              </p>
              {product.isAdult && (
                <p className="mt-3 rounded-xl bg-sand-200 px-3 py-2 text-sm text-ink">
                  🔞 Venda proibida para menores de 18 anos.
                </p>
              )}

              {product.groups.map((group) => {
                const sel = selections[group.id]
                const satisfied = isGroupSatisfied(group, sel)
                const total = countSelected(sel)
                const showError = triedSubmit && group.required && !satisfied
                return (
                  <fieldset key={group.id} id={`group-${group.id}`} className="mt-7 scroll-mt-4">
                    <legend className="contents">
                      <span
                        className={`flex w-full items-center justify-between gap-3 rounded-2xl px-4 py-3 ${
                          showError ? 'bg-red-50 ring-1 ring-red-300' : 'bg-sand-200/70'
                        }`}
                      >
                        <span>
                          <span className="block font-semibold text-ink">{group.name}</span>
                          <span className="block text-sm text-muted">
                            {groupHint(group)}
                            {group.multiple && ` · ${total}/${group.max}`}
                          </span>
                        </span>
                        {group.required &&
                          (satisfied ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-petrol-700 px-2.5 py-1 text-xs font-semibold text-white">
                              <IconCheck size={14} /> OK
                            </span>
                          ) : (
                            <span className="rounded-full bg-ink px-2.5 py-1 text-xs font-semibold text-white">
                              Obrigatório
                            </span>
                          ))}
                      </span>
                    </legend>

                    <ul className="mt-2 divide-y divide-sand-300/70">
                      {group.choices.map((choice) => {
                        const priceLabel = choicePriceLabel(choice)
                        if (!group.multiple) {
                          const checked = (sel?.[choice.id] ?? 0) > 0
                          return (
                            <li key={choice.id}>
                              <label className="flex min-h-14 items-center gap-3 px-1 py-2">
                                <input
                                  type="radio"
                                  name={group.id}
                                  checked={checked}
                                  onChange={() => selectSingle(group, choice.id)}
                                  className="peer sr-only"
                                />
                                <span
                                  aria-hidden
                                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-petrol-500 peer-focus-visible:ring-offset-2 ${
                                    checked ? 'border-petrol-700' : 'border-sand-400'
                                  }`}
                                >
                                  {checked && <span className="h-2.5 w-2.5 rounded-full bg-petrol-700" />}
                                </span>
                                <span className="flex-1 text-[15px]">{choice.name}</span>
                                {priceLabel && (
                                  <span className="text-sm font-semibold text-petrol-700 tabular-nums">{priceLabel}</span>
                                )}
                              </label>
                            </li>
                          )
                        }
                        const qty = sel?.[choice.id] ?? 0
                        return (
                          <li key={choice.id} className="flex min-h-14 items-center gap-3 px-1 py-2">
                            <span className="flex-1 text-[15px]">
                              {choice.name}
                              {priceLabel && (
                                <span className="ml-2 text-sm font-semibold text-petrol-700">{priceLabel}</span>
                              )}
                            </span>
                            <div role="group" aria-label={`Quantidade de ${choice.name}`} className="flex items-center gap-1">
                              {qty > 0 && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => changeMulti(group, choice.id, -1)}
                                    aria-label={`Remover um ${choice.name}`}
                                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-sand-300 bg-white text-petrol-700 hover:bg-petrol-50"
                                  >
                                    <IconMinus size={16} />
                                  </button>
                                  <span aria-live="polite" className="w-6 text-center font-semibold tabular-nums">
                                    {qty}
                                  </span>
                                </>
                              )}
                              <button
                                type="button"
                                onClick={() => changeMulti(group, choice.id, 1)}
                                disabled={total >= group.max}
                                aria-label={`Adicionar ${choice.name}`}
                                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-sand-300 bg-white text-petrol-700 hover:bg-petrol-50 disabled:text-sand-400 disabled:hover:bg-white"
                              >
                                <IconPlus size={16} />
                              </button>
                            </div>
                          </li>
                        )
                      })}
                    </ul>
                  </fieldset>
                )
              })}

              <div className="mt-7">
                <label htmlFor={`note-${product.id}`} className="font-semibold text-ink">
                  Alguma observação?
                </label>
                <textarea
                  id={`note-${product.id}`}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  maxLength={140}
                  rows={2}
                  placeholder="Ex.: sem cebola, molho à parte…"
                  className="mt-2 w-full resize-none rounded-2xl border border-sand-300 bg-white px-4 py-3 text-[15px] placeholder:text-muted/80 focus:border-petrol-500 focus:ring-4 focus:ring-petrol-100 focus:outline-none"
                />
                <p className="mt-1 text-right text-xs text-muted">{note.length}/140</p>
              </div>
            </div>
          </div>

          <div className="pb-safe flex items-center gap-3 border-t border-sand-300/70 bg-white px-4 pt-3 sm:px-6">
            <QuantityStepper value={quantity} onChange={setQuantity} label="Quantidade" />
            <button
              type="button"
              onClick={() => handleAdd(requestClose)}
              aria-disabled={!canAdd}
              aria-describedby={!canAdd ? `missing-${product.id}` : undefined}
              className={`flex h-12 flex-1 items-center justify-between gap-2 rounded-full px-5 font-semibold transition-colors ${
                canAdd
                  ? 'bg-petrol-700 text-white shadow-soft hover:bg-petrol-800'
                  : 'cursor-not-allowed bg-sand-300 text-muted'
              }`}
            >
              <span className="w-full text-center tabular-nums">
                Adicionar • {formatPrice(unitPrice * quantity)}
              </span>
            </button>
          </div>
          {!canAdd && (
            <p id={`missing-${product.id}`} className="sr-only">
              Escolha: {missing.map((g) => g.name).join(', ')}
            </p>
          )}
        </>
      )}
    </Sheet>
  )
}
