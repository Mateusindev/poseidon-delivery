/**
 * Gera, em tempo de build, as meta tags de SEO/Open Graph e o JSON-LD
 * (schema.org/Restaurant com Menu) a partir do cardapio-poseidon.json.
 * Assim o HTML estático já sai com os dados certos para Google e WhatsApp.
 */
import type { Plugin } from 'vite'
import menu from './cardapio-poseidon.json' with { type: 'json' }

// TODO: troque pela URL final do site após o deploy (usada em og:url / canonical).
export const SITE_URL = 'https://poseidon-bistro.vercel.app'

const HIGHLIGHTS_CATEGORY = 'Mais pedidos no Poseidon'

function escapeAttr(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
}

function buildJsonLd() {
  const { loja } = menu
  const [street, rest] = loja.endereco.split(' - ')
  const [district, cityUf] = (rest ?? '').split(', ')
  const [city, uf] = (cityUf ?? '').split('/')

  return {
    '@context': 'https://schema.org',
    '@type': 'Restaurant',
    name: loja.nome,
    slogan: loja.slogan,
    image: [loja.banner, loja.logo],
    logo: loja.logo,
    url: SITE_URL,
    telephone: `+${loja.whatsapp}`,
    servesCuisine: ['Frutos do mar', 'Bistrô', 'Café', 'Brasileira'],
    priceRange: 'R$$',
    acceptsReservations: false,
    paymentAccepted: 'Dinheiro, PIX, Cartão de Débito, Cartão de Crédito',
    currenciesAccepted: 'BRL',
    address: {
      '@type': 'PostalAddress',
      streetAddress: street,
      addressLocality: city ?? 'Fortaleza',
      addressRegion: uf ?? 'CE',
      addressCountry: 'BR',
      ...(district ? { areaServed: district } : {}),
    },
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: loja.avaliacao,
      bestRating: 5,
      ratingCount: 1,
    },
    hasMenu: {
      '@type': 'Menu',
      name: `Cardápio ${loja.nome}`,
      inLanguage: 'pt-BR',
      hasMenuSection: menu.categorias
        .filter((c) => c.nome !== HIGHLIGHTS_CATEGORY)
        .map((c) => ({
          '@type': 'MenuSection',
          name: c.nome,
          description: c.descricao,
          hasMenuItem: c.itens.map((i) => ({
            '@type': 'MenuItem',
            name: i.nome,
            description: i.descricao,
            image: i.imagem,
            offers: {
              '@type': 'Offer',
              price: i.preco.toFixed(2),
              priceCurrency: 'BRL',
            },
          })),
        })),
    },
  }
}

export function seoPlugin(): Plugin {
  const { loja } = menu
  const ogImage =
    menu.categorias.find((c) => c.nome === HIGHLIGHTS_CATEGORY)?.itens[0]?.imagem ?? loja.banner
  const title = `${loja.nome} · Delivery em Messejana, Fortaleza`
  const description = `${loja.slogan} Frutos do mar, massas, carnes, cafés e doces com entrega em Messejana e região. Peça online pelo WhatsApp.`

  return {
    name: 'poseidon-seo',
    transformIndexHtml(html) {
      const tags = `
    <title>${escapeAttr(title)}</title>
    <meta name="description" content="${escapeAttr(description)}" />
    <link rel="canonical" href="${SITE_URL}/" />
    <link rel="icon" type="image/jpeg" href="${loja.logo}" />
    <link rel="apple-touch-icon" href="${loja.logo}" />
    <meta property="og:type" content="restaurant.restaurant" />
    <meta property="og:locale" content="pt_BR" />
    <meta property="og:site_name" content="${escapeAttr(loja.nome)}" />
    <meta property="og:title" content="${escapeAttr(title)}" />
    <meta property="og:description" content="${escapeAttr(description)}" />
    <meta property="og:url" content="${SITE_URL}/" />
    <meta property="og:image" content="${ogImage}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeAttr(title)}" />
    <meta name="twitter:description" content="${escapeAttr(description)}" />
    <meta name="twitter:image" content="${ogImage}" />
    <script type="application/ld+json">${JSON.stringify(buildJsonLd()).replace(/</g, '\\u003c')}</script>`
      return html.replace('<!-- seo -->', tags)
    },
  }
}
