import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { CheckoutData } from '../lib/whatsapp'

export const emptyCheckout: CheckoutData = {
  fulfillment: 'entrega',
  name: '',
  phone: '',
  cep: '',
  street: '',
  number: '',
  district: '',
  city: '',
  complement: '',
  reference: '',
  distanceKm: null,
  timing: 'agora',
  scheduleDate: '',
  scheduleTime: '',
  payment: null,
  changeFor: '',
  adultConfirmed: false,
}

interface CheckoutState {
  data: CheckoutData
  update: (patch: Partial<CheckoutData>) => void
}

/** Lembra os dados do cliente (nome, telefone, endereço) para o próximo pedido. */
export const useCheckout = create<CheckoutState>()(
  persist(
    (set) => ({
      data: emptyCheckout,
      update: (patch) => set((s) => ({ data: { ...s.data, ...patch } })),
    }),
    {
      name: 'poseidon-checkout',
      version: 1,
      // Só persiste dados "do cliente"; agendamento, pagamento e maioridade são por pedido.
      partialize: (s) => ({
        data: {
          ...emptyCheckout,
          fulfillment: s.data.fulfillment,
          name: s.data.name,
          phone: s.data.phone,
          cep: s.data.cep,
          street: s.data.street,
          number: s.data.number,
          district: s.data.district,
          city: s.data.city,
          complement: s.data.complement,
          reference: s.data.reference,
          distanceKm: s.data.distanceKm,
        },
      }),
    },
  ),
)
