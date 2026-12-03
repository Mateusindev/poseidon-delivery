import { create } from 'zustand'

type CartView = 'cart' | 'checkout'

interface UIState {
  productId: string | null
  cartOpen: boolean
  cartView: CartView
  openProduct: (id: string) => void
  closeProduct: () => void
  openCart: (view?: CartView) => void
  closeCart: () => void
  setCartView: (view: CartView) => void
}

export const useUI = create<UIState>()((set) => ({
  productId: null,
  cartOpen: false,
  cartView: 'cart',
  openProduct: (id) => set({ productId: id }),
  closeProduct: () => set({ productId: null }),
  openCart: (view = 'cart') => set({ cartOpen: true, cartView: view }),
  closeCart: () => set({ cartOpen: false }),
  setCartView: (view) => set({ cartView: view }),
}))
