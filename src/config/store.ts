/**
 * ============================================================
 *  CONFIGURAÇÃO DA LOJA — edite aqui horários, contato e regras
 * ============================================================
 * Itens, preços e fotos ficam em `cardapio-poseidon.json` (raiz do projeto).
 * Os valores abaixo marcados com "do JSON" são lidos de lá automaticamente;
 * se quiser sobrescrever, troque pelo valor fixo.
 */
import { store } from '../data/menu'

/** Fuso usado para status Aberto/Fechado e agendamentos. */
export const TIMEZONE = 'America/Fortaleza'

/** 0 = domingo … 6 = sábado */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6

/** Turno no formato 24h "HH:MM". `close` pode ser "24:00". */
export interface Shift {
  open: string
  close: string
}

/**
 * Horários de funcionamento (um ou mais turnos por dia; lista vazia = fechado).
 *
 * TODO: confirmar com o dono. No sistema antigo os horários estão inconsistentes:
 * terça só tinha o turno 2 (18:00–22:00) e os turnos se sobrepunham
 * (ver `loja.horarios_cadastrados.obs` no JSON). Padrão adotado:
 * seg–sáb 06:30–23:00, dom 06:30–18:00.
 */
export const OPENING_HOURS: Record<Weekday, Shift[]> = {
  0: [{ open: '06:30', close: '18:00' }], // domingo
  1: [{ open: '06:30', close: '23:00' }], // segunda
  2: [{ open: '06:30', close: '23:00' }], // terça
  3: [{ open: '06:30', close: '23:00' }], // quarta
  4: [{ open: '06:30', close: '23:00' }], // quinta
  5: [{ open: '06:30', close: '23:00' }], // sexta
  6: [{ open: '06:30', close: '23:00' }], // sábado
}

export const WEEKDAY_LABELS: Record<Weekday, string> = {
  0: 'Domingo',
  1: 'Segunda',
  2: 'Terça',
  3: 'Quarta',
  4: 'Quinta',
  5: 'Sexta',
  6: 'Sábado',
}

export const STORE = {
  name: store.nome,
  slogan: 'Do frescor do mar ao aroma do café',
  tagline: store.mensagem_topo,
  address: store.endereco,
  logo: store.logo,
  banner: store.banner,
  rating: store.avaliacao,
  /** WhatsApp que recebe os pedidos (só dígitos, com DDI 55) — do JSON */
  whatsapp: store.whatsapp,
  /** Pedido mínimo em R$ (sem contar taxa de entrega) — do JSON */
  minOrder: store.pedido_minimo,
  /** Permite "Retirada no local" — do JSON */
  pickupEnabled: store.retirada_no_local,
  /** Até quantos dias à frente o cliente pode agendar — do JSON */
  maxScheduleDays: store.agendamento_max_dias,
  /** Antecedência mínima (min) para um horário agendado hoje */
  scheduleLeadMinutes: 40,
  /** Intervalo entre horários oferecidos no agendamento (min) */
  scheduleStepMinutes: 30,
  /** TODO: preencher com o perfil real, ex.: "https://www.instagram.com/poseidonbistro". Vazio = oculto. */
  instagramUrl: '',
  instagramHandle: '',
} as const

export interface DeliveryBand {
  /** Distância máxima em km */
  km: number
  fee: number
}

/** Taxa de entrega por faixa de distância — do JSON (`taxa_entrega_por_km`). */
export const DELIVERY_BANDS: DeliveryBand[] = Object.entries(store.taxa_entrega_por_km)
  .filter((entry): entry is [string, number] => typeof entry[1] === 'number')
  .map(([km, fee]) => ({ km: Number(km), fee }))
  .sort((a, b) => a.km - b.km)

export const MAX_DELIVERY_KM = DELIVERY_BANDS.at(-1)?.km ?? 0

export type PaymentMethodId = 'dinheiro' | 'pix' | 'debito' | 'credito'

export interface PaymentMethod {
  id: PaymentMethodId
  label: string
  hint: string
}

/** Formas de pagamento oferecidas no checkout (pagamento na entrega/retirada). */
export const PAYMENT_METHODS: PaymentMethod[] = [
  { id: 'pix', label: 'PIX', hint: 'Enviamos a chave pelo WhatsApp' },
  { id: 'credito', label: 'Cartão de Crédito', hint: 'Maquininha · Visa, MasterCard, Elo' },
  { id: 'debito', label: 'Cartão de Débito', hint: 'Maquininha · Visa, MasterCard, Elo' },
  { id: 'dinheiro', label: 'Dinheiro', hint: 'Informe se precisa de troco' },
]

export const WHATSAPP_URL = `https://wa.me/${STORE.whatsapp}`
export const MAPS_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  `${STORE.name}, ${STORE.address}`,
)}`
