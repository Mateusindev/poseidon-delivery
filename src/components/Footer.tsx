import { MAPS_URL, STORE, WHATSAPP_URL } from '../config/store'
import { getHoursSummary } from '../lib/hours'
import { IconClock, IconInstagram, IconPin, IconWhatsApp } from './ui/Icons'

function formatWhatsApp(number: string) {
  const d = number.replace(/^55/, '')
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`
}

export function Footer() {
  const hours = getHoursSummary()
  return (
    <footer className="mt-20 bg-petrol-900 text-petrol-50">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-3">
        <div>
          <div className="flex items-center gap-3">
            <img src={STORE.logo} alt="" width={48} height={48} loading="lazy" className="h-12 w-12 rounded-full object-cover ring-1 ring-gold-400" />
            <p className="font-serif text-2xl font-semibold text-white">{STORE.name}</p>
          </div>
          <p className="mt-3 font-serif text-lg text-gold-200 italic">{STORE.slogan}</p>
        </div>

        <div>
          <h2 className="font-sans text-xs font-bold tracking-[0.2em] text-gold-200 uppercase">Visite-nos</h2>
          <a
            href={MAPS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 flex gap-2 text-sm leading-relaxed underline-offset-4 hover:underline"
          >
            <IconPin size={18} className="mt-0.5 shrink-0 text-gold-400" />
            <span>
              {STORE.address}
              <span className="block text-petrol-100/80">Ver no Google Maps</span>
            </span>
          </a>
          <div className="mt-5 flex gap-2 text-sm">
            <IconClock size={18} className="mt-0.5 shrink-0 text-gold-400" />
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
              {hours.map((h) => (
                <div key={h.days} className="contents">
                  <dt>{h.days}</dt>
                  <dd className="tabular-nums text-petrol-100/90">{h.hours}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <div>
          <h2 className="font-sans text-xs font-bold tracking-[0.2em] text-gold-200 uppercase">Contato</h2>
          <ul className="mt-3 space-y-3 text-sm">
            <li>
              <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 underline-offset-4 hover:underline">
                <IconWhatsApp size={18} className="text-gold-400" /> {formatWhatsApp(STORE.whatsapp)}
              </a>
            </li>
            {STORE.instagramUrl && (
              <li>
                <a href={STORE.instagramUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 underline-offset-4 hover:underline">
                  <IconInstagram size={18} className="text-gold-400" /> {STORE.instagramHandle || 'Instagram'}
                </a>
              </li>
            )}
          </ul>
          <p className="mt-6 text-xs leading-relaxed text-petrol-100/75">
            Pedidos finalizados pelo WhatsApp. Pagamento na entrega ou na retirada.
          </p>
        </div>
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto max-w-6xl px-4 py-5 pb-28 text-xs text-petrol-100/70 sm:px-6 md:pb-5">
          © {new Date().getFullYear()} {STORE.name} · Messejana, Fortaleza/CE
        </p>
      </div>
    </footer>
  )
}
