import { useEffect, useRef } from 'react'
import { prefersReducedMotion } from '../hooks/useReducedMotion'
import { IconSearch } from './ui/Icons'

interface CategoryNavProps {
  items: { id: string; name: string }[]
  activeId: string | null
  onSearchClick: () => void
}

export function CategoryNav({ items, activeId, onSearchClick }: CategoryNavProps) {
  const listRef = useRef<HTMLUListElement>(null)

  // Mantém a categoria ativa visível na barra horizontal.
  useEffect(() => {
    const list = listRef.current
    if (!list || !activeId) return
    const el = list.querySelector<HTMLElement>(`[data-id="${activeId}"]`)
    if (!el) return
    const left = el.offsetLeft - list.clientWidth / 2 + el.clientWidth / 2
    list.scrollTo({ left, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
  }, [activeId])

  function goTo(id: string) {
    document.getElementById(id)?.scrollIntoView({
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      block: 'start',
    })
  }

  return (
    <nav
      aria-label="Categorias do cardápio"
      className="sticky top-0 z-30 border-b border-sand-300/70 bg-sand-100/90 backdrop-blur-md supports-[backdrop-filter]:bg-sand-100/75"
    >
      <div className="mx-auto flex max-w-6xl items-center gap-2 px-4 sm:px-6">
        <button
          type="button"
          onClick={onSearchClick}
          aria-label="Buscar no cardápio"
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-petrol-700 transition-colors hover:bg-petrol-50"
        >
          <IconSearch size={20} />
        </button>
        <ul ref={listRef} className="no-scrollbar flex flex-1 gap-1.5 overflow-x-auto py-3 [mask-image:linear-gradient(to_right,black_calc(100%-3rem),transparent)]">
          {items.map((c) => {
            const active = c.id === activeId
            return (
              <li key={c.id} data-id={c.id} className="shrink-0">
                <a
                  href={`#${c.id}`}
                  onClick={(e) => {
                    e.preventDefault()
                    goTo(c.id)
                  }}
                  aria-current={active ? 'true' : undefined}
                  className={`inline-flex h-9 items-center rounded-full px-4 text-sm font-semibold whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-petrol-700 text-white shadow-soft'
                      : 'text-muted hover:bg-white hover:text-petrol-700'
                  }`}
                >
                  {c.name}
                </a>
              </li>
            )
          })}
          <li aria-hidden className="w-10 shrink-0" />
        </ul>
      </div>
    </nav>
  )
}
