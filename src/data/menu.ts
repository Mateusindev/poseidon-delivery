import rawMenu from '../../cardapio-poseidon.json'
import type {
  Category,
  ItemTag,
  OptionGroup,
  Product,
  RawItem,
  RawMenu,
} from '../types/menu'
import { slugify } from '../lib/text'

/** Garante em tempo de compilação que o JSON segue o formato esperado. */
const menu = rawMenu satisfies RawMenu

/** Categoria usada apenas para alimentar o carrossel de destaques. */
export const HIGHLIGHTS_CATEGORY_NAME = 'Mais pedidos no Poseidon'

const KNOWN_TAGS: ItemTag[] = ['mais_vendido', 'novidade', '+18']

function toProduct(item: RawItem, categoryId: string): Product {
  const id = `${categoryId}--${slugify(item.nome)}`
  const groups: OptionGroup[] = item.opcoes.map((g, gi) => {
    const isPriceGroup = g.opcoes.some((o) => 'preco' in o)
    return {
      id: `${id}--g${gi}`,
      name: g.nome,
      min: g.min,
      max: g.max,
      required: g.min >= 1,
      multiple: g.max > 1,
      isPriceGroup,
      choices: g.opcoes.map((o, oi) => ({
        id: `${id}--g${gi}--o${oi}`,
        name: o.nome,
        ...('preco' in o ? { price: o.preco } : { extra: o.adicional }),
      })),
    }
  })

  const sizePrices = groups
    .filter((g) => g.isPriceGroup)
    .flatMap((g) => g.choices.map((c) => c.price ?? 0))
  const tags = item.tags.filter((t): t is ItemTag => KNOWN_TAGS.includes(t as ItemTag))

  return {
    id,
    name: item.nome,
    description: item.descricao,
    basePrice: item.preco,
    image: item.imagem,
    tags,
    groups,
    hasVariablePrice: new Set(sizePrices).size > 1,
    isAdult: tags.includes('+18'),
    categoryId,
  }
}

const allCategories: Category[] = menu.categorias.map((c) => {
  const id = slugify(c.nome)
  return {
    id,
    name: c.nome,
    description: c.descricao,
    image: c.imagem,
    products: c.itens.map((i) => toProduct(i, id)),
  }
})

/** Seções do cardápio (sem a categoria de destaques, para não duplicar). */
export const categories: Category[] = allCategories.filter(
  (c) => c.name !== HIGHLIGHTS_CATEGORY_NAME,
)

/**
 * Itens do carrossel "Mais pedidos": todos com tag `mais_vendido`, sem repetir nome.
 * Prioriza a ordem da categoria de destaques e reaproveita o produto da seção
 * "de verdade" quando existir (mesmo id que o card do cardápio).
 */
export const highlights: Product[] = (() => {
  const seen = new Set<string>()
  const result: Product[] = []
  const byName = new Map<string, Product>()
  for (const c of categories) for (const p of c.products) if (!byName.has(p.name)) byName.set(p.name, p)

  const highlightCategory = allCategories.find((c) => c.name === HIGHLIGHTS_CATEGORY_NAME)
  const candidates = [
    ...(highlightCategory?.products ?? []),
    ...categories.flatMap((c) => c.products.filter((p) => p.tags.includes('mais_vendido'))),
  ]
  for (const p of candidates) {
    if (seen.has(p.name)) continue
    seen.add(p.name)
    const canonical = byName.get(p.name) ?? p
    // A tag `mais_vendido` vale para o card mesmo que a seção original não a tenha.
    result.push(
      canonical.tags.includes('mais_vendido')
        ? canonical
        : { ...canonical, tags: ['mais_vendido', ...canonical.tags] },
    )
  }
  return result
})()

export const productsById: Map<string, Product> = new Map(
  [...categories.flatMap((c) => c.products), ...highlights].map((p) => [p.id, p]),
)

export const store = menu.loja
