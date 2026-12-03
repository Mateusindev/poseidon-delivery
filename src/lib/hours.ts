import { OPENING_HOURS, STORE, TIMEZONE, WEEKDAY_LABELS, type Weekday } from '../config/store'

/** Data "civil" no fuso da loja. */
export interface LocalDate {
  year: number
  month: number // 1-12
  day: number
}

export interface StoreNow extends LocalDate {
  weekday: Weekday
  /** Minutos desde 00:00 */
  minutes: number
}

const partsFormatter = new Intl.DateTimeFormat('en-US', {
  timeZone: TIMEZONE,
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
  hour: 'numeric',
  minute: 'numeric',
  hourCycle: 'h23',
})

export function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + m
}

export function fromMinutes(total: number): string {
  const h = Math.floor(total / 60)
  const m = total % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

export function weekdayOf(date: LocalDate): Weekday {
  return new Date(Date.UTC(date.year, date.month - 1, date.day)).getUTCDay() as Weekday
}

export function getStoreNow(at: Date = new Date()): StoreNow {
  const parts = Object.fromEntries(
    partsFormatter.formatToParts(at).map((p) => [p.type, p.value]),
  ) as Record<string, string>
  const date = { year: Number(parts.year), month: Number(parts.month), day: Number(parts.day) }
  return {
    ...date,
    weekday: weekdayOf(date),
    minutes: Number(parts.hour) * 60 + Number(parts.minute),
  }
}

export function addDays(date: LocalDate, days: number): LocalDate {
  const d = new Date(Date.UTC(date.year, date.month - 1, date.day + days))
  return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() }
}

export function toISODate(date: LocalDate): string {
  return `${date.year}-${String(date.month).padStart(2, '0')}-${String(date.day).padStart(2, '0')}`
}

export function fromISODate(iso: string): LocalDate {
  const [year, month, day] = iso.split('-').map(Number)
  return { year, month, day }
}

export function formatDateLabel(date: LocalDate, today: LocalDate): string {
  const iso = toISODate(date)
  if (iso === toISODate(today)) return 'Hoje'
  if (iso === toISODate(addDays(today, 1))) return 'Amanhã'
  const wd = WEEKDAY_LABELS[weekdayOf(date)].slice(0, 3).toLowerCase()
  return `${wd}, ${String(date.day).padStart(2, '0')}/${String(date.month).padStart(2, '0')}`
}

export function formatDateLong(date: LocalDate): string {
  return `${WEEKDAY_LABELS[weekdayOf(date)]}, ${String(date.day).padStart(2, '0')}/${String(
    date.month,
  ).padStart(2, '0')}/${date.year}`
}

export interface StoreStatus {
  isOpen: boolean
  /** Ex.: "Fecha às 23:00" ou "Abre amanhã às 06:30" */
  detail: string
}

export function getStoreStatus(now: StoreNow = getStoreNow()): StoreStatus {
  const today = OPENING_HOURS[now.weekday]
  const current = today.find(
    (s) => now.minutes >= toMinutes(s.open) && now.minutes < toMinutes(s.close),
  )
  if (current) return { isOpen: true, detail: `Fecha às ${current.close}` }

  const laterToday = today
    .filter((s) => toMinutes(s.open) > now.minutes)
    .sort((a, b) => toMinutes(a.open) - toMinutes(b.open))[0]
  if (laterToday) return { isOpen: false, detail: `Abre hoje às ${laterToday.open}` }

  for (let i = 1; i <= 7; i++) {
    const date = addDays(now, i)
    const shifts = OPENING_HOURS[weekdayOf(date)]
    if (shifts.length) {
      const when = i === 1 ? 'amanhã' : WEEKDAY_LABELS[weekdayOf(date)].toLowerCase()
      return { isOpen: false, detail: `Abre ${when} às ${shifts[0].open}` }
    }
  }
  return { isOpen: false, detail: 'Fechado no momento' }
}

/** Horários disponíveis para agendamento em uma data. */
export function getTimeSlots(date: LocalDate, now: StoreNow = getStoreNow()): string[] {
  const isToday = toISODate(date) === toISODate(now)
  const earliest = isToday ? now.minutes + STORE.scheduleLeadMinutes : -1
  const step = STORE.scheduleStepMinutes
  const slots: string[] = []
  for (const shift of OPENING_HOURS[weekdayOf(date)]) {
    const open = toMinutes(shift.open)
    const lastSlot = toMinutes(shift.close) - step
    for (let m = open; m <= lastSlot; m += step) {
      if (m >= earliest) slots.push(fromMinutes(m))
    }
  }
  return [...new Set(slots)].sort()
}

/** Datas (hoje … +N dias) que ainda têm algum horário disponível. */
export function getScheduleDates(now: StoreNow = getStoreNow()): LocalDate[] {
  const dates: LocalDate[] = []
  for (let i = 0; i <= STORE.maxScheduleDays; i++) {
    const date = addDays(now, i)
    if (getTimeSlots(date, now).length) dates.push(date)
  }
  return dates
}

/** Resumo legível dos horários, agrupando dias iguais (para o rodapé). */
export function getHoursSummary(): { days: string; hours: string }[] {
  const order: Weekday[] = [1, 2, 3, 4, 5, 6, 0]
  const fmt = (d: Weekday) =>
    OPENING_HOURS[d].length
      ? OPENING_HOURS[d].map((s) => `${s.open} – ${s.close}`).join(' · ')
      : 'Fechado'
  const groups: { days: Weekday[]; hours: string }[] = []
  for (const d of order) {
    const hours = fmt(d)
    const last = groups.at(-1)
    if (last && last.hours === hours) last.days.push(d)
    else groups.push({ days: [d], hours })
  }
  return groups.map((g) => ({
    days:
      g.days.length === 1
        ? WEEKDAY_LABELS[g.days[0]]
        : `${WEEKDAY_LABELS[g.days[0]]} a ${WEEKDAY_LABELS[g.days.at(-1)!].toLowerCase()}`,
    hours: g.hours,
  }))
}
