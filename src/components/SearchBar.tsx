import { forwardRef } from 'react'
import { IconClose, IconSearch } from './ui/Icons'

interface SearchBarProps {
  value: string
  onChange: (value: string) => void
  resultCount: number
}

export const SearchBar = forwardRef<HTMLInputElement, SearchBarProps>(function SearchBar(
  { value, onChange, resultCount },
  ref,
) {
  return (
    <div role="search" className="relative">
      <label htmlFor="menu-search" className="sr-only">
        Buscar no cardápio
      </label>
      <IconSearch
        size={20}
        className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-petrol-500"
      />
      <input
        ref={ref}
        id="menu-search"
        type="search"
        inputMode="search"
        autoComplete="off"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Buscar pratos, cafés, bebidas…"
        className="h-13 w-full rounded-full border border-sand-300 bg-white pr-12 pl-12 text-base shadow-soft transition placeholder:text-muted/80 focus:border-petrol-500 focus:ring-4 focus:ring-petrol-100 focus:outline-none [&::-webkit-search-cancel-button]:appearance-none"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Limpar busca"
          className="absolute top-1/2 right-2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-muted hover:bg-sand-200"
        >
          <IconClose size={18} />
        </button>
      )}
      <p className="sr-only" aria-live="polite">
        {value ? `${resultCount} ${resultCount === 1 ? 'resultado' : 'resultados'}` : ''}
      </p>
    </div>
  )
})
