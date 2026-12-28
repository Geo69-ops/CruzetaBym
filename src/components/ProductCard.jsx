import { motion } from 'framer-motion'
import { useUI } from '../store/ui'
import { addLabel, useAddToCart } from '../hooks/useAddToCart'
import { scrollToTop } from './ScrollFx'
import { ProjectIcon } from './icons'
import { priceLabel } from '../utils/format'
import { srcSet, toDirectImageUrl } from '../utils/drive'
import SafeImg from './SafeImg'
import { swatchFor } from './ColorChips'

export function Badge({ product, className = '' }) {
  if (!product.etiqueta) return null
  const sold = product.agotado
  return (
    <span
      className={`rounded-full px-2.5 py-1 font-mono text-[10px] uppercase tracking-[.14em] ${
        sold ? 'bg-ink text-ivory' : 'border border-gold/40 bg-surface/90 text-gold-dark backdrop-blur-sm'
      } ${className}`}
    >
      {product.etiqueta}
    </span>
  )
}

// Miniatura ligera desde Drive (lh3 acepta =wNNN)
export const thumb = (url, w = 700) => toDirectImageUrl(url, w)

const SIZES = '(min-width: 1024px) 290px, (min-width: 640px) 31vw, 45vw'

export default function ProductCard({ product, index = 0 }) {
  const openDetail = useUI((s) => s.openDetail)
  const askProject = useUI((s) => s.askProject)
  const canProject = useUI((s) => s.view === 'showroom')
  const onAdd = useAddToCart(product)
  const second = product.imagenes?.[1]

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.55, delay: (index % 4) * 0.05, ease: [0.23, 1, 0.32, 1] }}
      data-product={product.id}
      className="group relative flex flex-col rounded-panel border border-gold/20 bg-surface p-2 shadow-[0_18px_40px_-28px_rgba(90,68,24,.45)] md:p-2.5"
    >
      {/* Enlace real a la página de la pieza (Google y "abrir en otra pestaña"); el toque normal abre la ficha */}
      <a
        href={`${import.meta.env.BASE_URL}${product.ruta}`}
        onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; e.preventDefault(); openDetail(product.id) }}
        draggable={false}
        className="bevel relative block aspect-[4/5] overflow-hidden rounded-panel p-[3px] text-left"
        aria-label={`Ver ${product.nombre}`}
      >
        <span className="relative block h-full w-full overflow-hidden rounded-[15px] bg-raised">
          <SafeImg
            src={thumb(product.imagen)} srcSet={srcSet(product.imagen)} sizes={SIZES} width="640" height="800" alt={product.material ? `${product.nombre}, ${product.categoria.toLowerCase()} en ${product.material.toLowerCase()}` : product.nombre} label={product.imagen ? product.categoria : 'Foto pronto'} loading="lazy" decoding="async"
            className={`absolute inset-0 h-full w-full object-cover transition-[transform,opacity] duration-700 ease-out-quart [@media(hover:hover)]:group-hover:scale-[1.04] ${second ? '[@media(hover:hover)]:group-hover:opacity-0' : ''} ${product.agotado ? 'grayscale-[.6]' : ''}`}
          />
          {second && (
            <SafeImg
              src={thumb(second)} srcSet={srcSet(second)} sizes={SIZES} width="640" height="800" alt="" loading="lazy" decoding="async"
              className="absolute inset-0 h-full w-full scale-[1.04] object-cover opacity-0 transition-[transform,opacity] duration-700 ease-out-quart [@media(hover:hover)]:group-hover:scale-100 [@media(hover:hover)]:group-hover:opacity-100"
            />
          )}
          <span className="absolute left-2.5 top-2.5 flex gap-1.5"><Badge product={product} /></span>
          {product.imagenes?.length > 1 && (
            <span className="num absolute bottom-2.5 right-2.5 rounded-full bg-surface/85 px-2 py-0.5 text-[10px] text-ink-60 backdrop-blur-sm">
              {product.imagenes.length} fotos
            </span>
          )}
        </span>
      </a>
      {canProject && (
        <button
          onClick={() => { askProject(product.id); scrollToTop() }}
          aria-label={`Proyectar ${product.nombre} en grande`}
          title="Proyectar en grande"
          className="absolute right-3 top-3 z-[1] flex h-11 w-11 items-center justify-center md:right-3.5 md:top-3.5"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-ink/70 text-gold-light"><ProjectIcon /></span>
        </button>
      )}
      <div className="mt-3.5 min-w-0 px-0.5">
        <p className="truncate font-mono text-[10px] uppercase tracking-[.16em] text-ink-50">{product.categoria}{product.material ? ` · ${product.material}` : ''}</p>
        <h3 className="mt-1 text-[19px] leading-tight md:text-[21px]">{product.nombre}</h3>
        <p className="num mt-1.5 text-[12.5px] text-gold-dark">{priceLabel(product.precio)}</p>
        {product.colores?.length > 0 && (
          <p className="mt-1.5 flex items-center gap-1.5 text-[11px] text-ink-50" title="Colores sujetos a disponibilidad">
            <span className="flex -space-x-0.5">
              {product.colores.map((c) => (
                <span key={c} aria-hidden className="h-3 w-3 rounded-full ring-1 ring-ink/15 ring-offset-1 ring-offset-surface" style={{ background: swatchFor(c) || '#E8E1D3' }} />
              ))}
            </span>
            <span className="truncate">{product.colores.join(' · ')}</span>
          </p>
        )}
      </div>
      <div className="mt-auto grid grid-cols-1 gap-2 pt-3 sm:grid-cols-2">
        <button onClick={onAdd} disabled={product.agotado} className="btn btn-solid btn-sm">{addLabel(product)}</button>
        <button onClick={() => openDetail(product.id)} className="btn btn-ghost btn-sm hidden sm:inline-flex">Ver detalle</button>
      </div>
    </motion.article>
  )
}
