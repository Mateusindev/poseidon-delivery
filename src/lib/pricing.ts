import type { OptionGroup, Product } from '../types/menu'

/** Seleção de um grupo: id da opção → quantidade escolhida. */
export type GroupSelection = Record<string, number>
export type Selections = Record<string, GroupSelection>

export function countSelected(selection: GroupSelection | undefined): number {
  return Object.values(selection ?? {}).reduce((a, b) => a + b, 0)
}

export function isGroupSatisfied(group: OptionGroup, selection: GroupSelection | undefined) {
  const count = countSelected(selection)
  return count >= group.min && count <= group.max
}

export function missingRequiredGroups(product: Product, selections: Selections): OptionGroup[] {
  return product.groups.filter((g) => !isGroupSatisfied(g, selections[g.id]))
}

/**
 * Preço unitário:
 *  - opção de tamanho (`price`) define o preço final do item;
 *  - adicionais (`extra`) somam ao preço, multiplicados pela quantidade escolhida.
 */
export function computeUnitPrice(product: Product, selections: Selections): number {
  let base = product.basePrice
  let extras = 0
  for (const group of product.groups) {
    const sel = selections[group.id] ?? {}
    for (const choice of group.choices) {
      const qty = sel[choice.id] ?? 0
      if (!qty) continue
      if (choice.price !== undefined) base = choice.price
      if (choice.extra) extras += choice.extra * qty
    }
  }
  return base + extras
}

/** Exibe o preço do card ("a partir de" quando há tamanhos). */
export function displayPrice(product: Product): number {
  const sizePrices = product.groups
    .filter((g) => g.isPriceGroup)
    .flatMap((g) => g.choices.map((c) => c.price ?? Infinity))
  return sizePrices.length ? Math.min(...sizePrices) : product.basePrice
}
