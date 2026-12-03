import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface CartChosenOption {
  name: string
  quantity: number
  /** Valor exibido ao lado da opção (tamanho = preço final; adicional = +valor) */
  priceLabel?: string
}

export interface CartChosenGroup {
  group: string
  options: CartChosenOption[]
}

export interface CartItem {
  /** id único da linha do carrinho */
  lineId: string
  productId: string
  name: string
  image: string
  unitPrice: number
  quantity: number
  groups: CartChosenGroup[]
  note: string
  isAdult: boolean
  /** Assinatura das escolhas, para somar itens idênticos */
  signature: string
}

interface CartState {
  items: CartItem[]
  addItem: (item: Omit<CartItem, 'lineId'>) => void
  setQuantity: (lineId: string, quantity: number) => void
  removeItem: (lineId: string) => void
  clear: () => void
}

function newId() {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`
}

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      addItem: (item) =>
        set((state) => {
          const existing = state.items.find((i) => i.signature === item.signature)
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.lineId === existing.lineId ? { ...i, quantity: i.quantity + item.quantity } : i,
              ),
            }
          }
          return { items: [...state.items, { ...item, lineId: newId() }] }
        }),
      setQuantity: (lineId, quantity) =>
        set((state) => ({
          items:
            quantity <= 0
              ? state.items.filter((i) => i.lineId !== lineId)
              : state.items.map((i) => (i.lineId === lineId ? { ...i, quantity } : i)),
        })),
      removeItem: (lineId) =>
        set((state) => ({ items: state.items.filter((i) => i.lineId !== lineId) })),
      clear: () => set({ items: [] }),
    }),
    { name: 'poseidon-cart', version: 1 },
  ),
)

export const selectCount = (s: CartState) => s.items.reduce((a, i) => a + i.quantity, 0)
export const selectSubtotal = (s: CartState) =>
  s.items.reduce((a, i) => a + i.unitPrice * i.quantity, 0)
export const selectHasAdult = (s: CartState) => s.items.some((i) => i.isAdult)
