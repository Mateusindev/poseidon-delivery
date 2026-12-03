/**
 * Tipos que espelham o formato do `cardapio-poseidon.json`.
 * O arquivo é validado contra estes tipos em `src/data/menu.ts` (via `satisfies`),
 * então qualquer mudança de formato no JSON quebra o build em vez de quebrar o site.
 */

export type ItemTag = 'mais_vendido' | 'novidade' | '+18'

/** Opção de tamanho: `preco` é o preço FINAL do item. */
export interface RawSizeOption {
  nome: string
  preco: number
}

/** Opção adicional: `adicional` SOMA ao preço do item. */
export interface RawAddonOption {
  nome: string
  adicional: number
}

export type RawOption = RawSizeOption | RawAddonOption

export interface RawOptionGroup {
  nome: string
  /** 1 = obrigatório */
  min: number
  /** > 1 = múltipla escolha com limite */
  max: number
  opcoes: RawOption[]
}

export interface RawItem {
  nome: string
  descricao: string
  /** Menor preço ("a partir de") */
  preco: number
  imagem: string
  tags: string[]
  opcoes: RawOptionGroup[]
}

export interface RawCategory {
  nome: string
  descricao: string
  imagem: string
  itens: RawItem[]
}

export interface RawStore {
  nome: string
  slogan: string
  mensagem_topo: string
  endereco: string
  whatsapp: string
  avaliacao: number
  logo: string
  banner: string
  pedido_minimo: number
  retirada_no_local: boolean
  agendamento_max_dias: number
  taxa_entrega_por_km: Record<string, number | string>
  pagamento_na_entrega: string[]
}

export interface RawMenu {
  loja: RawStore
  categorias: RawCategory[]
}

/* ---------- Modelo normalizado usado pela UI ---------- */

export interface OptionChoice {
  id: string
  name: string
  /** Preço final do item (opções de tamanho) */
  price?: number
  /** Valor somado ao preço (adicionais) */
  extra?: number
}

export interface OptionGroup {
  id: string
  name: string
  min: number
  max: number
  required: boolean
  multiple: boolean
  /** true quando o grupo define o preço final (tamanhos) */
  isPriceGroup: boolean
  choices: OptionChoice[]
}

export interface Product {
  id: string
  name: string
  description: string
  basePrice: number
  image: string
  tags: ItemTag[]
  groups: OptionGroup[]
  /** Mostra "A partir de" quando há tamanhos com preços diferentes */
  hasVariablePrice: boolean
  isAdult: boolean
  categoryId: string
}

export interface Category {
  id: string
  name: string
  description: string
  image: string
  products: Product[]
}
