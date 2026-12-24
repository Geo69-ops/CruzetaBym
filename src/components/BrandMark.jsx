import { LOGO, LOGO_VIEWBOX } from '../config/logo'

// Logo vectorial (sin fondo). `thin` mantiene el trazo fino a cualquier tamaño.
export default function BrandMark({ className = 'h-10 w-auto', stroke = 1.4, gold = true, title = 'Cruzeta by M' }) {
  const { cross, eye, needle, thread } = LOGO
  const id = 'cbm-gold'
  const ink = gold ? `url(#${id})` : 'currentColor'
  return (
    <svg viewBox={LOGO_VIEWBOX} className={className} fill="none" role="img" aria-label={title}>
      {gold && (
        <defs>
          {/* Coordenadas del lienzo: en una línea vertical el degradado relativo no se pinta */}
          <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="423" y1="173" x2="600" y2="848">
            <stop offset="0" stopColor="#D9BC6E" />
            <stop offset="0.5" stopColor="#A8842B" />
            <stop offset="1" stopColor="#866619" />
          </linearGradient>
        </defs>
      )}
      <g stroke={ink} strokeLinecap="round" strokeLinejoin="round" strokeWidth={stroke} vectorEffect="non-scaling-stroke">
        <path d={`M${cross.v[0]}V${cross.v[1][1]}M${cross.h[0]}H${cross.h[1][0]}`} vectorEffect="non-scaling-stroke" />
        <path d={eye} vectorEffect="non-scaling-stroke" />
        <path d={`M${needle.eyeBottom}V${needle.tip[1]}`} vectorEffect="non-scaling-stroke" />
        <path d={thread} vectorEffect="non-scaling-stroke" />
      </g>
    </svg>
  )
}
