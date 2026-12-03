import { IconMinus, IconPlus, IconTrash } from './Icons'

interface QuantityStepperProps {
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  label: string
  size?: 'sm' | 'md'
  /** Mostra lixeira quando o valor está no mínimo (carrinho) */
  removable?: boolean
}

export function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = 99,
  label,
  size = 'md',
  removable = false,
}: QuantityStepperProps) {
  const btn =
    size === 'sm'
      ? 'h-8 w-8'
      : 'h-11 w-11'
  const showTrash = removable && value <= 1
  return (
    <div
      role="group"
      aria-label={label}
      className="inline-flex items-center rounded-full border border-sand-300 bg-white"
    >
      <button
        type="button"
        onClick={() => onChange(value - 1)}
        disabled={!removable && value <= min}
        aria-label={showTrash ? 'Remover item' : 'Diminuir quantidade'}
        className={`${btn} inline-flex items-center justify-center rounded-full text-petrol-700 transition-colors hover:bg-petrol-50 disabled:text-sand-400 disabled:hover:bg-transparent`}
      >
        {showTrash ? <IconTrash size={size === 'sm' ? 16 : 18} /> : <IconMinus size={size === 'sm' ? 16 : 18} />}
      </button>
      <span
        aria-live="polite"
        className={`min-w-7 text-center font-semibold tabular-nums ${size === 'sm' ? 'text-sm' : 'text-base'}`}
      >
        {value}
      </span>
      <button
        type="button"
        onClick={() => onChange(value + 1)}
        disabled={value >= max}
        aria-label="Aumentar quantidade"
        className={`${btn} inline-flex items-center justify-center rounded-full text-petrol-700 transition-colors hover:bg-petrol-50 disabled:text-sand-400 disabled:hover:bg-transparent`}
      >
        <IconPlus size={size === 'sm' ? 16 : 18} />
      </button>
    </div>
  )
}
