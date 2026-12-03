import { useDeferredValue, useMemo, useRef, useState } from 'react'
import { CartButton } from './components/CartButton'
import { CartDrawer } from './components/CartDrawer'
import { CategoryNav } from './components/CategoryNav'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { HighlightsCarousel } from './components/HighlightsCarousel'
import { MenuSection } from './components/MenuSection'
import { ProductModal } from './components/ProductModal'
import { SearchBar } from './components/SearchBar'
import { categories, highlights } from './data/menu'
import { useScrollSpy } from './hooks/useScrollSpy'
import { prefersReducedMotion } from './hooks/useReducedMotion'
import { normalize } from './lib/text'

// Índice de busca pré-calculado (nome + descrição sem acentos).
const searchIndex = new Map(
  categories.flatMap((c) => c.products.map((p) => [p.id, normalize(`${p.name} ${p.description}`)])),
)

export default function App() {
  const [query, setQuery] = useState('')
  const deferredQuery = useDeferredValue(query)
  const searchRef = useRef<HTMLInputElement>(null)

  const visibleCategories = useMemo(() => {
    const terms = normalize(deferredQuery).split(/\s+/).filter(Boolean)
    if (!terms.length) return categories
    return categories
      .map((c) => ({
        ...c,
        products: c.products.filter((p) => {
          const text = searchIndex.get(p.id) ?? ''
          return terms.every((t) => text.includes(t))
        }),
      }))
      .filter((c) => c.products.length > 0)
  }, [deferredQuery])

  const resultCount = visibleCategories.reduce((a, c) => a + c.products.length, 0)
  const navItems = useMemo(() => visibleCategories.map((c) => ({ id: c.id, name: c.name })), [visibleCategories])
  const navIds = useMemo(() => navItems.map((c) => c.id), [navItems])
  const activeId = useScrollSpy(navIds)
  const searching = deferredQuery.trim().length > 0

  function focusSearch() {
    const input = searchRef.current
    if (!input) return
    input.scrollIntoView({ block: 'center', behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
    input.focus({ preventScroll: true })
  }

  return (
    <>
      <a
        href="#cardapio"
        className="sr-only z-50 rounded-full bg-petrol-700 px-4 py-2 text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Pular para o cardápio
      </a>
      <Header />
      <main>
        <Hero />
        <div className="mx-auto mt-10 max-w-6xl px-4 sm:px-6">
          <SearchBar ref={searchRef} value={query} onChange={setQuery} resultCount={resultCount} />
        </div>
        <CategoryNav items={navItems} activeId={activeId} onSearchClick={focusSearch} />
        <div id="cardapio" className="mx-auto max-w-6xl px-4 sm:px-6">
          {!searching && <HighlightsCarousel products={highlights} />}
          {searching && (
            <p className="pt-8 text-sm text-muted" aria-hidden>
              {resultCount} {resultCount === 1 ? 'resultado' : 'resultados'} para “{deferredQuery.trim()}”
            </p>
          )}
          {visibleCategories.map((c) => (
            <MenuSection key={c.id} category={c} />
          ))}
          {searching && resultCount === 0 && (
            <div className="py-16 text-center">
              <p className="font-serif text-3xl text-petrol-800">Nada encontrado</p>
              <p className="mt-2 text-muted">Tente outro termo, como “camarão”, “café” ou “suco”.</p>
              <button
                type="button"
                onClick={() => setQuery('')}
                className="mt-5 rounded-full bg-petrol-700 px-6 py-3 font-semibold text-white hover:bg-petrol-800"
              >
                Ver cardápio completo
              </button>
            </div>
          )}
        </div>
      </main>
      <Footer />
      <CartButton />
      <ProductModal />
      <CartDrawer />
    </>
  )
}
