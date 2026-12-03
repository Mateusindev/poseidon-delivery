import { useState, type ImgHTMLAttributes } from 'react'
import { IconWave } from './Icons'

interface SmartImageProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'> {
  src: string
  alt: string
  /** Classe do contêiner — defina o aspect-ratio aqui (ex.: "aspect-[4/3]") */
  className?: string
  imgClassName?: string
  priority?: boolean
}

/** Imagem com lazy-load, aspect-ratio fixo (via contêiner), fade-in e fallback elegante. */
export function SmartImage({
  src,
  alt,
  className = '',
  imgClassName = '',
  priority = false,
  ...rest
}: SmartImageProps) {
  const [state, setState] = useState<'loading' | 'loaded' | 'error'>(src ? 'loading' : 'error')

  return (
    <div className={`relative overflow-hidden bg-sand-200 ${className}`}>
      {state !== 'error' && (
        <img
          src={src}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          fetchPriority={priority ? 'high' : 'auto'}
          onLoad={() => setState('loaded')}
          onError={() => setState('error')}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
            state === 'loaded' ? 'opacity-100' : 'opacity-0'
          } ${imgClassName}`}
          {...rest}
        />
      )}
      {state !== 'loaded' && (
        <div
          className={`absolute inset-0 flex items-center justify-center bg-gradient-to-br from-sand-200 to-petrol-50 text-petrol-300 ${
            state === 'loading' ? 'animate-pulse' : ''
          }`}
          role={state === 'error' ? 'img' : undefined}
          aria-label={state === 'error' ? alt : undefined}
        >
          <IconWave size={36} />
        </div>
      )}
    </div>
  )
}
