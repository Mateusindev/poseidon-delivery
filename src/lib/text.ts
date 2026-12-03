/** Remove acentos e normaliza para comparação (busca). */
export function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim()
}

export function slugify(text: string): string {
  return normalize(text)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

export function formatPrice(value: number): string {
  // Intl usa espaço não-separável; mantemos um espaço normal para o WhatsApp.
  return currency.format(value).replace(/\u00a0/g, ' ')
}
