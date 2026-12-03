import { MAPS_URL, STORE, WHATSAPP_URL } from '../config/store'
import { useStoreStatus } from '../hooks/useStoreStatus'
import { formatPrice } from '../lib/text'
import { IconClock, IconPin, IconStar, IconWhatsApp } from './ui/Icons'
import { SmartImage } from './ui/SmartImage'

export function Hero() {
  const status = useStoreStatus()

  return (
    <section id="inicio" aria-labelledby="store-name" className="mx-auto max-w-6xl px-4 sm:px-6">
      <div className="relative">
        <SmartImage
          src={STORE.banner}
          alt={`Ambiente e pratos do ${STORE.name}`}
          priority
          className="aspect-[16/10] rounded-3xl shadow-soft sm:aspect-[21/9]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-3xl bg-gradient-to-b from-petrol-900/65 via-petrol-900/5 to-transparent"
        />
        <p className="absolute top-5 left-5 max-w-[16rem] font-serif text-2xl leading-tight text-white italic drop-shadow sm:top-8 sm:left-8 sm:max-w-md sm:text-4xl">
          {STORE.tagline}
        </p>
      </div>

      <div className="relative -mt-10 rounded-3xl bg-white px-5 pt-14 pb-6 shadow-soft sm:mx-8 sm:-mt-16 sm:px-10 sm:pt-16 sm:pb-8">
        <img
          src={STORE.logo}
          alt={`Logo ${STORE.name}`}
          width={96}
          height={96}
          className="absolute -top-10 left-5 h-20 w-20 rounded-full border-4 border-white object-cover shadow-soft ring-1 ring-gold-400 sm:-top-12 sm:left-10 sm:h-24 sm:w-24"
        />
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="min-w-0">
            <h1 id="store-name" className="text-4xl leading-none font-semibold text-petrol-800 sm:text-5xl">
              {STORE.name}
            </h1>
            <p className="mt-2 font-serif text-xl text-gold-700 italic">{STORE.slogan}</p>
            <ul className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted">
              <li className="flex items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold tracking-wide uppercase ${
                    status.isOpen ? 'bg-emerald-50 text-emerald-800' : 'bg-red-50 text-red-800'
                  }`}
                >
                  <span
                    aria-hidden
                    className={`h-2 w-2 rounded-full ${status.isOpen ? 'bg-emerald-600' : 'bg-red-600'}`}
                  />
                  {status.isOpen ? 'Aberto' : 'Fechado'}
                </span>
                <span>{status.detail}</span>
              </li>
              <li className="flex items-center gap-1.5">
                <IconStar size={16} className="text-gold-400" />
                <span>
                  <strong className="text-ink">{STORE.rating.toFixed(1)}</strong>
                  <span className="sr-only"> de 5 estrelas</span>
                </span>
              </li>
              <li className="flex items-center gap-1.5">
                <IconClock size={16} className="text-petrol-500" />
                Pedido mínimo {formatPrice(STORE.minOrder)}
              </li>
              <li>
                <a
                  href={MAPS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 underline-offset-4 hover:text-petrol-700 hover:underline"
                >
                  <IconPin size={16} className="shrink-0 text-petrol-500" />
                  {STORE.address}
                </a>
              </li>
            </ul>
          </div>
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#1f7a4d] px-5 py-3 text-sm font-semibold text-white shadow-soft transition hover:bg-[#186540]"
          >
            <IconWhatsApp size={18} /> Falar no WhatsApp
          </a>
        </div>
        {!status.isOpen && (
          <p className="mt-5 rounded-2xl bg-sand-100 px-4 py-3 text-sm text-muted">
            Estamos fechados agora, mas você já pode montar seu pedido e <strong className="text-ink">agendar</strong> para quando abrirmos.
          </p>
        )}
      </div>
    </section>
  )
}
