import { useEffect, useState } from 'react'

/**
 * Retorna o id da seção visível logo abaixo da barra sticky.
 * Usa IntersectionObserver com uma "linha" próxima ao topo da viewport.
 */
export function useScrollSpy(ids: string[], offset = 120): string | null {
  const [active, setActive] = useState<string | null>(null)
  const key = ids.join('|')

  useEffect(() => {
    const sectionIds = key ? key.split('|') : []
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => !!el)
    if (!elements.length) return

    const visible = new Map<string, boolean>()
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) visible.set(e.target.id, e.isIntersecting)
        const first = sectionIds.find((id) => visible.get(id))
        if (first) setActive(first)
      },
      // Faixa fina logo abaixo da barra sticky: a seção que a cruza é a "ativa".
      { rootMargin: `-${offset}px 0px -${Math.max(0, window.innerHeight - offset - 40)}px 0px` },
    )
    elements.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [key, offset])

  return active
}
