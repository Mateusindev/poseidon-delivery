import { useId, useRef, useState, type InputHTMLAttributes, type ReactNode } from 'react'
import { DELIVERY_BANDS, MAX_DELIVERY_KM, PAYMENT_METHODS, STORE } from '../config/store'
import { useStoreNow } from '../hooks/useStoreStatus'
import {
  formatDateLabel,
  fromISODate,
  getScheduleDates,
  getStoreStatus,
  getTimeSlots,
  toISODate,
} from '../lib/hours'
import { formatPrice } from '../lib/text'
import { formatCep, formatPhone, lookupCep } from '../lib/viacep'
import { buildOrderMessage, buildWhatsAppLink, type CheckoutData } from '../lib/whatsapp'
import { selectHasAdult, selectSubtotal, useCart } from '../store/cart'
import { useCheckout } from '../store/checkout'
import { IconCheck, IconWhatsApp } from './ui/Icons'

const STEPS = ['Seus dados', 'Quando', 'Pagamento'] as const
type Errors = Partial<Record<keyof CheckoutData, string>>

const inputClass =
  'h-12 w-full rounded-xl border bg-white px-4 text-base placeholder:text-muted/70 focus:ring-4 focus:ring-petrol-100 focus:outline-none'

function Field({
  label,
  error,
  hint,
  optional,
  className = '',
  ...input
}: InputHTMLAttributes<HTMLInputElement> & {
  label: string
  error?: string
  hint?: ReactNode
  optional?: boolean
}) {
  const id = useId()
  const describedBy = [error && `${id}-err`, hint && `${id}-hint`].filter(Boolean).join(' ') || undefined
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-ink">
        {label} {optional && <span className="font-normal text-muted">(opcional)</span>}
      </label>
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={`${inputClass} ${error ? 'border-red-400 focus:border-red-500' : 'border-sand-300 focus:border-petrol-500'}`}
        {...input}
      />
      {hint && (
        <p id={`${id}-hint`} className="mt-1 text-xs text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-err`} className="mt-1 text-xs font-medium text-red-700">
          {error}
        </p>
      )}
    </div>
  )
}

function Choice({
  name,
  checked,
  onChange,
  title,
  subtitle,
  disabled,
}: {
  name: string
  checked: boolean
  onChange: () => void
  title: ReactNode
  subtitle?: ReactNode
  disabled?: boolean
}) {
  return (
    <label
      className={`relative flex items-center gap-3 rounded-2xl border px-4 py-3 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-petrol-500 has-[:focus-visible]:ring-offset-2 ${
        disabled
          ? 'cursor-not-allowed border-sand-300 bg-sand-100 opacity-60'
          : checked
            ? 'border-petrol-700 bg-petrol-50'
            : 'border-sand-300 bg-white hover:border-petrol-300'
      }`}
    >
      <input type="radio" name={name} checked={checked} onChange={onChange} disabled={disabled} className="sr-only" />
      <span
        aria-hidden
        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
          checked ? 'border-petrol-700' : 'border-sand-400'
        }`}
      >
        {checked && <span className="h-2.5 w-2.5 rounded-full bg-petrol-700" />}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">{title}</span>
        {subtitle && <span className="block text-xs text-muted">{subtitle}</span>}
      </span>
    </label>
  )
}

export function CheckoutForm({ onDone }: { onDone: () => void }) {
  const data = useCheckout((s) => s.data)
  const update = useCheckout((s) => s.update)
  const items = useCart((s) => s.items)
  const subtotal = useCart(selectSubtotal)
  const hasAdult = useCart(selectHasAdult)
  const clearCart = useCart((s) => s.clear)
  const now = useStoreNow()
  const status = getStoreStatus(now)

  const [step, setStep] = useState(0)
  const [errors, setErrors] = useState<Errors>({})
  const [cepState, setCepState] = useState<'idle' | 'loading' | 'notfound' | 'error'>('idle')
  const [sentLink, setSentLink] = useState<string | null>(null)
  const cepAbort = useRef<AbortController | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)

  const isDelivery = data.fulfillment === 'entrega' || !STORE.pickupEnabled
  const band = DELIVERY_BANDS.find((b) => b.km === data.distanceKm)
  const outOfArea = isDelivery && data.distanceKm === 0
  const deliveryFee = isDelivery && band ? band.fee : 0
  const total = subtotal + deliveryFee

  // Agendamento: valores efetivos derivados (sem estado duplicado).
  const timing = status.isOpen ? data.timing : 'agendado'
  const dates = getScheduleDates(now)
  const dateIsValid = dates.some((d) => toISODate(d) === data.scheduleDate)
  const scheduleDate = dateIsValid ? data.scheduleDate : dates[0] ? toISODate(dates[0]) : ''
  const slots = scheduleDate ? getTimeSlots(fromISODate(scheduleDate), now) : []
  const scheduleTime = slots.includes(data.scheduleTime) ? data.scheduleTime : (slots[0] ?? '')
  const effective: CheckoutData = {
    ...data,
    fulfillment: isDelivery ? 'entrega' : 'retirada',
    timing,
    scheduleDate,
    scheduleTime,
  }

  function set<K extends keyof CheckoutData>(key: K, value: CheckoutData[K]) {
    update({ [key]: value } as Partial<CheckoutData>)
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }))
  }

  async function handleCep(value: string) {
    const cep = formatCep(value)
    set('cep', cep)
    cepAbort.current?.abort()
    if (cep.replace(/\D/g, '').length !== 8) {
      setCepState('idle')
      return
    }
    const controller = new AbortController()
    cepAbort.current = controller
    setCepState('loading')
    try {
      const address = await lookupCep(cep, controller.signal)
      if (!address) {
        setCepState('notfound')
        return
      }
      update({
        street: address.street || useCheckout.getState().data.street,
        district: address.district || useCheckout.getState().data.district,
        city: address.city,
      })
      setErrors((e) => ({ ...e, cep: undefined, street: undefined, district: undefined }))
      setCepState('idle')
    } catch (err) {
      if ((err as Error).name !== 'AbortError') setCepState('error')
    }
  }

  function validate(s: number): Errors {
    const e: Errors = {}
    if (s === 0) {
      if (data.name.trim().length < 2) e.name = 'Informe seu nome.'
      if (data.phone.replace(/\D/g, '').length < 10) e.phone = 'Informe um telefone com DDD.'
      if (isDelivery) {
        if (data.cep.replace(/\D/g, '').length !== 8) e.cep = 'Informe um CEP válido.'
        if (!data.street.trim()) e.street = 'Informe a rua.'
        if (!data.number.trim()) e.number = 'Informe o número (ou "s/n").'
        if (!data.district.trim()) e.district = 'Informe o bairro.'
        if (data.distanceKm === null) e.distanceKm = 'Escolha a distância aproximada.'
        else if (data.distanceKm === 0) e.distanceKm = 'Fora da área de entrega.'
      }
    }
    if (s === 1 && timing === 'agendado' && (!scheduleDate || !scheduleTime)) {
      e.scheduleDate = 'Escolha data e horário.'
    }
    if (s === 2) {
      if (!data.payment) e.payment = 'Escolha a forma de pagamento.'
      if (data.payment === 'dinheiro' && data.changeFor.trim()) {
        const change = Number(data.changeFor.replace(',', '.'))
        if (!Number.isFinite(change) || change < total) e.changeFor = `O valor deve ser maior que ${formatPrice(total)}.`
      }
      if (hasAdult && !data.adultConfirmed) e.adultConfirmed = 'Confirme que você tem 18 anos ou mais.'
    }
    return e
  }

  function goTo(next: number) {
    setStep(next)
    scrollRef.current?.scrollTo({ top: 0 })
  }

  function handleNext() {
    const e = validate(step)
    setErrors(e)
    if (Object.keys(e).length) {
      // Leva o foco ao primeiro campo com erro.
      requestAnimationFrame(() => {
        scrollRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
      })
      return
    }
    if (step < STEPS.length - 1) {
      goTo(step + 1)
      return
    }
    const message = buildOrderMessage({ items, subtotal, deliveryFee, total, data: effective })
    const link = buildWhatsAppLink(message)
    // Obs.: com "noopener" o window.open sempre retorna null, então zeramos o opener manualmente.
    const win = window.open(link, '_blank')
    if (win) win.opener = null
    else window.location.assign(link)
    setSentLink(link)
  }

  function newOrder() {
    clearCart()
    update({ timing: 'agora', scheduleDate: '', scheduleTime: '', payment: null, changeFor: '', adultConfirmed: false })
    onDone()
  }

  if (sentLink) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-12 text-center" role="status">
        <span className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
          <IconCheck size={30} />
        </span>
        <p className="font-serif text-3xl text-petrol-800">Quase lá!</p>
        <p className="max-w-xs text-sm text-muted">
          Seu pedido foi montado no WhatsApp. É só <strong className="text-ink">enviar a mensagem</strong> para confirmarmos.
        </p>
        <a
          href={sentLink}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-full bg-[#1f7a4d] px-6 py-3 font-semibold text-white hover:bg-[#186540]"
        >
          <IconWhatsApp /> Abrir WhatsApp novamente
        </a>
        <button type="button" onClick={newOrder} className="text-sm font-semibold text-petrol-700 underline underline-offset-4">
          Já enviei · fazer novo pedido
        </button>
      </div>
    )
  }

  return (
    <>
      <div ref={scrollRef} className="flex-1 overflow-y-auto overscroll-contain px-4 py-5 sm:px-6">
        <ol className="mb-6 flex items-center gap-2" aria-label="Etapas do pedido">
          {STEPS.map((label, i) => (
            <li key={label} className="flex flex-1 flex-col gap-1.5" aria-current={i === step ? 'step' : undefined}>
              <span className={`h-1 rounded-full ${i <= step ? 'bg-petrol-700' : 'bg-sand-300'}`} />
              <span className={`text-xs font-semibold ${i === step ? 'text-petrol-700' : 'text-muted'}`}>
                {i + 1}. {label}
              </span>
            </li>
          ))}
        </ol>

        {step === 0 && (
          <div className="space-y-5">
            {STORE.pickupEnabled && (
              <fieldset>
                <legend className="mb-2 text-sm font-semibold">Como prefere receber?</legend>
                <div className="grid grid-cols-2 gap-2">
                  <Choice name="fulfillment" checked={isDelivery} onChange={() => set('fulfillment', 'entrega')} title="Entrega" subtitle="No seu endereço" />
                  <Choice name="fulfillment" checked={!isDelivery} onChange={() => set('fulfillment', 'retirada')} title="Retirada" subtitle="Sem taxa" />
                </div>
              </fieldset>
            )}

            <Field label="Nome" autoComplete="name" value={data.name} onChange={(e) => set('name', e.target.value)} error={errors.name} />
            <Field
              label="Telefone / WhatsApp"
              type="tel"
              inputMode="tel"
              autoComplete="tel-national"
              placeholder="(85) 99999-9999"
              value={data.phone}
              onChange={(e) => set('phone', formatPhone(e.target.value))}
              error={errors.phone}
            />

            {isDelivery ? (
              <>
                <Field
                  label="CEP"
                  inputMode="numeric"
                  autoComplete="postal-code"
                  placeholder="00000-000"
                  value={data.cep}
                  onChange={(e) => handleCep(e.target.value)}
                  error={errors.cep}
                  hint={
                    cepState === 'loading'
                      ? 'Buscando endereço…'
                      : cepState === 'notfound'
                        ? 'CEP não encontrado — preencha o endereço manualmente.'
                        : cepState === 'error'
                          ? 'Não foi possível consultar o CEP agora — preencha manualmente.'
                          : (
                              <a href="https://buscacepinter.correios.com.br/" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
                                Não sei meu CEP
                              </a>
                            )
                  }
                />
                <Field label="Rua" autoComplete="address-line1" value={data.street} onChange={(e) => set('street', e.target.value)} error={errors.street} />
                <div className="grid grid-cols-[7rem_1fr] gap-3">
                  <Field label="Número" inputMode="numeric" value={data.number} onChange={(e) => set('number', e.target.value)} error={errors.number} />
                  <Field label="Complemento" optional autoComplete="address-line2" placeholder="Apto, bloco…" value={data.complement} onChange={(e) => set('complement', e.target.value)} />
                </div>
                <Field label="Bairro" value={data.district} onChange={(e) => set('district', e.target.value)} error={errors.district} />
                <Field label="Ponto de referência" optional value={data.reference} onChange={(e) => set('reference', e.target.value)} />

                <fieldset aria-describedby={errors.distanceKm ? 'distance-err' : undefined}>
                  <legend className="mb-1 text-sm font-semibold">Distância aproximada até o Poseidon</legend>
                  <p className="mb-2 text-xs text-muted">A taxa de entrega depende da distância (Rua Eudes Cardoso, Messejana).</p>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {DELIVERY_BANDS.map((b) => (
                      <Choice
                        key={b.km}
                        name="distance"
                        checked={data.distanceKm === b.km}
                        onChange={() => set('distanceKm', b.km)}
                        title={`Até ${b.km} km`}
                        subtitle={formatPrice(b.fee)}
                      />
                    ))}
                    <Choice
                      name="distance"
                      checked={data.distanceKm === 0}
                      onChange={() => set('distanceKm', 0)}
                      title={`Mais de ${MAX_DELIVERY_KM} km`}
                    />
                  </div>
                  {outOfArea ? (
                    <p id="distance-err" role="alert" className="mt-3 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-800">
                      <strong>Fora da área de entrega.</strong> Entregamos até {MAX_DELIVERY_KM} km.
                      {STORE.pickupEnabled && ' Você pode escolher retirar no local.'}
                    </p>
                  ) : (
                    errors.distanceKm && (
                      <p id="distance-err" className="mt-1 text-xs font-medium text-red-700">
                        {errors.distanceKm}
                      </p>
                    )
                  )}
                </fieldset>
              </>
            ) : (
              <p className="rounded-2xl bg-sand-200 px-4 py-3 text-sm">
                Retire em: <strong>{STORE.address}</strong>
              </p>
            )}
          </div>
        )}

        {step === 1 && (
          <div className="space-y-5">
            <fieldset>
              <legend className="mb-2 text-sm font-semibold">Quando você quer receber?</legend>
              <div className="grid grid-cols-2 gap-2">
                <Choice
                  name="timing"
                  checked={timing === 'agora'}
                  onChange={() => set('timing', 'agora')}
                  disabled={!status.isOpen}
                  title="Agora"
                  subtitle={status.isOpen ? 'O quanto antes' : 'Estamos fechados'}
                />
                <Choice name="timing" checked={timing === 'agendado'} onChange={() => set('timing', 'agendado')} title="Agendar" subtitle={`Até ${STORE.maxScheduleDays} dias`} />
              </div>
              {!status.isOpen && <p className="mt-2 text-xs text-muted">{status.detail}. Escolha um horário abaixo.</p>}
            </fieldset>

            {timing === 'agendado' && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="schedule-date" className="mb-1.5 block text-sm font-semibold">Data</label>
                  <select
                    id="schedule-date"
                    value={scheduleDate}
                    onChange={(e) => update({ scheduleDate: e.target.value, scheduleTime: '' })}
                    aria-invalid={errors.scheduleDate ? true : undefined}
                    className={`${inputClass} border-sand-300 focus:border-petrol-500`}
                  >
                    {dates.map((d) => (
                      <option key={toISODate(d)} value={toISODate(d)}>
                        {formatDateLabel(d, now)}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="schedule-time" className="mb-1.5 block text-sm font-semibold">Horário</label>
                  <select
                    id="schedule-time"
                    value={scheduleTime}
                    onChange={(e) => set('scheduleTime', e.target.value)}
                    className={`${inputClass} border-sand-300 focus:border-petrol-500`}
                  >
                    {slots.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
                {errors.scheduleDate && <p className="col-span-2 text-xs font-medium text-red-700">{errors.scheduleDate}</p>}
              </div>
            )}
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <fieldset aria-describedby={errors.payment ? 'payment-err' : undefined}>
              <legend className="mb-2 text-sm font-semibold">Forma de pagamento</legend>
              <p className="mb-2 text-xs text-muted">Pagamento na {isDelivery ? 'entrega' : 'retirada'}.</p>
              <div className="grid gap-2">
                {PAYMENT_METHODS.map((m) => (
                  <Choice key={m.id} name="payment" checked={data.payment === m.id} onChange={() => set('payment', m.id)} title={m.label} subtitle={m.hint} />
                ))}
              </div>
              {errors.payment && <p id="payment-err" className="mt-1 text-xs font-medium text-red-700">{errors.payment}</p>}
            </fieldset>

            {data.payment === 'dinheiro' && (
              <Field
                label="Troco para"
                optional
                inputMode="decimal"
                placeholder="Ex.: 100"
                value={data.changeFor}
                onChange={(e) => set('changeFor', e.target.value.replace(/[^\d,.]/g, ''))}
                error={errors.changeFor}
                hint="Deixe em branco se não precisar de troco."
              />
            )}

            {hasAdult && (
              <div>
                <label className="flex items-start gap-3 rounded-2xl border border-sand-300 bg-white px-4 py-3">
                  <input
                    type="checkbox"
                    checked={data.adultConfirmed}
                    onChange={(e) => set('adultConfirmed', e.target.checked)}
                    aria-invalid={errors.adultConfirmed ? true : undefined}
                    className="mt-0.5 h-5 w-5 shrink-0 accent-petrol-700"
                  />
                  <span className="text-sm">
                    🔞 Seu pedido tem bebida alcoólica. <strong>Confirmo que tenho 18 anos ou mais.</strong>
                  </span>
                </label>
                {errors.adultConfirmed && <p className="mt-1 text-xs font-medium text-red-700">{errors.adultConfirmed}</p>}
              </div>
            )}

            <dl className="space-y-1.5 rounded-2xl bg-white p-4 text-sm shadow-soft">
              <div className="flex justify-between">
                <dt className="text-muted">Subtotal</dt>
                <dd className="tabular-nums">{formatPrice(subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">{isDelivery ? `Entrega (até ${data.distanceKm} km)` : 'Retirada no local'}</dt>
                <dd className="tabular-nums">{isDelivery ? formatPrice(deliveryFee) : 'Grátis'}</dd>
              </div>
              <div className="flex justify-between border-t border-sand-300/70 pt-2 text-base font-bold">
                <dt>Total</dt>
                <dd className="tabular-nums">{formatPrice(total)}</dd>
              </div>
              <div className="pt-1 text-xs text-muted">
                {timing === 'agora' ? 'Para agora' : `Agendado: ${formatDateLabel(fromISODate(scheduleDate), now)} às ${scheduleTime}`}
              </div>
            </dl>
          </div>
        )}
      </div>

      <div className="pb-safe flex gap-3 border-t border-sand-300/70 bg-white px-4 pt-4 sm:px-6">
        {step > 0 && (
          <button
            type="button"
            onClick={() => goTo(step - 1)}
            className="h-13 rounded-full border border-sand-300 px-5 font-semibold text-petrol-700 hover:bg-petrol-50"
          >
            Voltar
          </button>
        )}
        <button
          type="button"
          onClick={handleNext}
          disabled={step === 0 && outOfArea}
          className={`flex h-13 flex-1 items-center justify-center gap-2 rounded-full font-semibold text-white shadow-soft transition-colors disabled:cursor-not-allowed disabled:bg-sand-300 disabled:text-muted disabled:shadow-none ${
            step === STEPS.length - 1 ? 'bg-[#1f7a4d] hover:bg-[#186540]' : 'bg-petrol-700 hover:bg-petrol-800'
          }`}
        >
          {step === STEPS.length - 1 ? (
            <>
              <IconWhatsApp /> Enviar pedido · {formatPrice(total)}
            </>
          ) : (
            'Continuar'
          )}
        </button>
      </div>
    </>
  )
}
