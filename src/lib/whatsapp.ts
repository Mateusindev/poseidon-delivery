import { PAYMENT_METHODS, STORE, type PaymentMethodId } from '../config/store'
import type { CartItem } from '../store/cart'
import { formatDateLong, fromISODate } from './hours'
import { formatPrice } from './text'

export type FulfillmentType = 'entrega' | 'retirada'
export type TimingType = 'agora' | 'agendado'

export interface CheckoutData {
  fulfillment: FulfillmentType
  name: string
  phone: string
  cep: string
  street: string
  number: string
  district: string
  city: string
  complement: string
  reference: string
  /** km da faixa escolhida (null = não escolhida, 0 = acima da área) */
  distanceKm: number | null
  timing: TimingType
  scheduleDate: string
  scheduleTime: string
  payment: PaymentMethodId | null
  changeFor: string
  adultConfirmed: boolean
}

interface OrderSummary {
  items: CartItem[]
  subtotal: number
  deliveryFee: number
  total: number
  data: CheckoutData
}

/**
 * Sem emojis de propósito: o redirecionamento do wa.me corrompe caracteres fora do BMP.
 * Monta a mensagem do pedido com a formatação do WhatsApp (*negrito*, _itálico_). */
export function buildOrderMessage({ items, subtotal, deliveryFee, total, data }: OrderSummary) {
  const lines: string[] = []
  const isDelivery = data.fulfillment === 'entrega'

  lines.push(`*Novo pedido · ${STORE.name}*`)
  lines.push('')
  lines.push('*ITENS*')
  for (const item of items) {
    lines.push(`*${item.quantity}x ${item.name}* — ${formatPrice(item.unitPrice * item.quantity)}`)
    for (const g of item.groups) {
      const opts = g.options
        .map((o) => (o.quantity > 1 ? `${o.quantity}x ${o.name}` : o.name))
        .join(', ')
      lines.push(`   • ${g.group}: ${opts}`)
    }
    if (item.note.trim()) lines.push(`   _Obs.: ${item.note.trim()}_`)
    if (item.quantity > 1) lines.push(`   _(${formatPrice(item.unitPrice)} cada)_`)
  }

  lines.push('')
  lines.push(`Subtotal: ${formatPrice(subtotal)}`)
  if (isDelivery) lines.push(`Taxa de entrega (até ${data.distanceKm} km): ${formatPrice(deliveryFee)}`)
  lines.push(`*Total: ${formatPrice(total)}*`)

  lines.push('')
  lines.push(isDelivery ? '*ENTREGA*' : '*RETIRADA NO LOCAL*')
  lines.push(`Nome: ${data.name.trim()}`)
  lines.push(`Telefone: ${data.phone}`)
  if (isDelivery) {
    const street = [data.street.trim(), data.number.trim()].filter(Boolean).join(', ')
    lines.push(`Endereço: ${street}`)
    if (data.complement.trim()) lines.push(`Complemento: ${data.complement.trim()}`)
    const place = [data.district.trim(), [data.city.trim(), 'CE'].filter(Boolean).join('/')]
    lines.push(`Bairro/Cidade: ${place.filter(Boolean).join(' · ')}`)
    lines.push(`CEP: ${data.cep}`)
    if (data.reference.trim()) lines.push(`Referência: ${data.reference.trim()}`)
  } else {
    lines.push(`Local: ${STORE.address}`)
  }

  lines.push('')
  lines.push('*QUANDO*')
  lines.push(
    data.timing === 'agora'
      ? 'Agora (o quanto antes)'
      : `Agendado para ${formatDateLong(fromISODate(data.scheduleDate))} às ${data.scheduleTime}`,
  )

  lines.push('')
  lines.push('*PAGAMENTO*')
  const method = PAYMENT_METHODS.find((p) => p.id === data.payment)
  lines.push(method?.label ?? '-')
  if (data.payment === 'dinheiro') {
    const change = Number(data.changeFor.replace(',', '.'))
    lines.push(change > total ? `Troco para ${formatPrice(change)}` : 'Não precisa de troco')
  }
  if (data.payment === 'pix') lines.push('_Aguardo a chave PIX._')

  if (items.some((i) => i.isAdult)) {
    lines.push('')
    lines.push('(+18) Cliente confirmou ser maior de 18 anos.')
  }

  return lines.join('\n')
}

export function buildWhatsAppLink(message: string) {
  return `https://wa.me/${STORE.whatsapp}?text=${encodeURIComponent(message)}`
}
