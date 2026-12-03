import { useRef, type ReactNode } from 'react'
import { useDialog } from '../../hooks/useDialog'

interface SheetProps {
  /** modal: bottom sheet no mobile / centralizado no desktop. drawer: bottom sheet no mobile / lateral no desktop */
  variant: 'modal' | 'drawer'
  labelledBy: string
  onClose: () => void
  children: (requestClose: () => void) => ReactNode
}

export function Sheet({ variant, labelledBy, onClose, children }: SheetProps) {
  const panelRef = useRef<HTMLDivElement>(null)
  const { closing, requestClose } = useDialog(panelRef, onClose)

  const layout =
    variant === 'modal'
      ? 'items-end justify-center md:items-center md:p-6'
      : 'items-end justify-center md:items-stretch md:justify-end'

  const panel =
    variant === 'modal'
      ? `w-full max-h-[94dvh] rounded-t-3xl md:max-h-[90vh] md:max-w-2xl md:rounded-3xl ${
          closing ? 'animate-sheet-out md:animate-pop-out' : 'animate-sheet-in md:animate-pop-in'
        }`
      : `w-full max-h-[94dvh] rounded-t-3xl md:h-full md:max-h-none md:w-[460px] md:rounded-none md:rounded-l-3xl ${
          closing ? 'animate-sheet-out md:animate-drawer-out' : 'animate-sheet-in md:animate-drawer-in'
        }`

  return (
    <div className={`fixed inset-0 z-50 flex ${layout}`}>
      <div
        aria-hidden
        onClick={requestClose}
        className={`absolute inset-0 bg-petrol-900/45 backdrop-blur-[2px] ${
          closing ? 'animate-fade-out' : 'animate-fade-in'
        }`}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        tabIndex={-1}
        className={`relative flex flex-col overflow-hidden bg-sand-50 shadow-lift focus:outline-none ${panel}`}
      >
        <div
          aria-hidden
          className="pointer-events-none absolute top-2 left-1/2 z-20 h-1.5 w-10 -translate-x-1/2 rounded-full bg-ink/20 md:hidden"
        />
        {children(requestClose)}
      </div>
    </div>
  )
}
