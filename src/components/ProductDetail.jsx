import { waUrl } from '../config/oficial'
import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useUI } from '../store/ui'
import { useCart } from '../store/cart'
import { priceLabel } from '../utils/format'
import { Badge, thumb } from './ProductCard'
import SafeImg from './SafeImg'
import ColorChips from './ColorChips'
import Lightbox from './Lightbox'
import { CloseIcon, CubeIcon, MinusIcon, PlusIcon, WhatsAppIcon } from './icons'
import { NOTA_MURANO, esMurano } from '../config/store'

const EASE = [0.23, 1, 0.32, 1]

// Clips del producto (Instagram): silenciados, en bucle, sin controles intrusivos
function ProductVideo({ product }) {
  const [k, setK] = useState(0)
  useEffect(() => setK(0), [product.id])
  const src = product.videos[k % product.videos.length]
  return (
    <div className="absolute inset-0 bg-ink">
      <video
        key={src}
        src={src}
        poster={src.replace(/\.mp4$/, '.webp')}
        className="absolute inset-0 h-full w-full object-cover"
        autoPlay muted loop playsInline preload="auto"
        aria-label={`Video de ${product.nombre}`}
      />
      {product.videos.length > 1 && (
        <button onClick={() => setK((v) => v + 1)} className="glass btn-sm absolute bottom-3 right-3 rounded-full px-3 py-1.5 text-[12px]">
          Video {(k % product.videos.length) + 1}/{product.videos.length}
        </button>
      )}
    </div>
  )
}

// Fila de piezas relacionadas (similares / complementos), al estilo de Zihara
const COMPLEMENTS = ['Straps', 'Accesorios', 'Casquettes']
function Related({ title, items }) {
  const openDetail = useUI((s) => s.openDetail)
  if (!items.length) return null
  return (
    <div className="mt-8 border-t border-line pt-6">
      <p className="eyebrow">{title}</p>
      <div className="no-scrollbar -mx-1 mt-4 flex gap-3 overflow-x-auto px-1 pb-1">
        {items.map((p) => (
          <button
            key={p.id}
            onClick={(e) => { openDetail(p.id); e.currentTarget.closest('[role="dialog"]')?.scrollTo({ top: 0, behavior: 'smooth' }) }}
            className="group w-[118px] flex-none text-left"
          >
            <span className="relative block aspect-[4/5] overflow-hidden rounded-[12px] bg-raised">
              <SafeImg src={thumb(p.imagen, 400)} alt={p.nombre} label={p.categoria} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 [@media(hover:hover)]:group-hover:scale-[1.04]" />
            </span>
            <span className="mt-2 block truncate text-[13px] text-ink">{p.nombre}</span>
            <span className="num block text-[11.5px] text-ink-50">{priceLabel(p.precio)}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

// Galería: deslizable con snap (móvil) + miniaturas (desktop)
function Gallery({ product }) {
  const imgs = product.imagenes?.length ? product.imagenes : [product.imagen]
  const row = useRef()
  const [i, setI] = useState(0)
  const [zoom, setZoom] = useState(false)
  useEffect(() => { setI(0); setZoom(false); if (row.current) row.current.scrollLeft = 0 }, [product.id])
  // Al cerrar el visor, el carrusel queda en la foto que se estaba viendo
  const fromZoom = (k) => { setI(k); if (row.current) row.current.scrollLeft = k * row.current.clientWidth }
  // Pellizcar el carrusel abre el visor con zoom (en vez de ampliar toda la página)
  const onTouchStart = (e) => { if (e.touches.length === 2) setZoom(true) }
  const go = (k) => {
    const el = row.current
    if (!el) return
    const n = Math.max(0, Math.min(imgs.length - 1, k))
    el.scrollTo({ left: n * el.clientWidth, behavior: 'smooth' })
  }
  // Flechas del teclado para recorrer las fotos
  useEffect(() => {
    if (imgs.length < 2) return
    const onKey = (e) => {
      if (zoom) return
      if (e.key === 'ArrowRight') go(i + 1)
      if (e.key === 'ArrowLeft') go(i - 1)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  })
  return (
    <div className="absolute inset-0">
      <div
        ref={row}
        onScroll={(e) => setI(Math.round(e.currentTarget.scrollLeft / Math.max(1, e.currentTarget.clientWidth)))}
        onTouchStart={onTouchStart}
        className="snap-row no-scrollbar flex h-full w-full touch-pan-x touch-pan-y overflow-x-auto overscroll-x-contain"
        aria-label={`Fotos de ${product.nombre}`}
      >
        {imgs.map((u, k) => (
          <div key={u + k} className="relative h-full w-full flex-none cursor-zoom-in" onClick={() => setZoom(true)}>
            <SafeImg src={thumb(u, 1400)} alt={`${product.nombre}, foto ${k + 1}`} label={product.imagen ? product.categoria : 'Foto pronto'} loading={k ? 'lazy' : 'eager'} className="absolute inset-0 h-full w-full object-cover text-2xl" />
          </div>
        ))}
      </div>
      <button onClick={() => setZoom(true)} aria-label="Ampliar foto"
        className="glass icon-btn absolute bottom-3 left-3 z-[1] h-9 w-9 md:bottom-auto md:left-auto md:right-3 md:top-14">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4 4M11 8.5v5M8.5 11h5" /></svg>
      </button>
      {zoom && (
        <Lightbox images={imgs.map((u) => thumb(u, 1600))} index={i} alt={product.nombre} onIndex={fromZoom} onClose={() => setZoom(false)} />
      )}
      {imgs.length > 1 && (
        <>
          <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center gap-1.5 md:hidden" aria-hidden="true">
            {imgs.map((_, k) => (
              <span key={k} className={`h-1.5 rounded-full transition-[width,background-color] duration-300 ${k === i ? 'w-5 bg-gold' : 'w-1.5 bg-surface/90'}`} />
            ))}
          </div>
          <span className="num glass absolute bottom-3 right-3 hidden rounded-full px-2.5 py-1 text-[11px] text-ink md:block">{i + 1} / {imgs.length}</span>
          <button onClick={() => go(i - 1)} disabled={i === 0} aria-label="Foto anterior"
            className="glass icon-btn absolute left-3 top-1/2 hidden -translate-y-1/2 disabled:opacity-0 md:flex">‹</button>
          <button onClick={() => go(i + 1)} disabled={i === imgs.length - 1} aria-label="Foto siguiente"
            className="glass icon-btn absolute right-3 top-1/2 hidden -translate-y-1/2 disabled:opacity-0 md:flex">›</button>
          <div className="absolute bottom-3 left-3 hidden gap-2 md:flex">
            {imgs.map((u, k) => (
              <button key={u + k} onClick={() => go(k)} aria-label={`Ver foto ${k + 1}`}
                className={`h-16 w-14 overflow-hidden rounded-ui ring-2 transition-[box-shadow,opacity] ${k === i ? 'ring-gold' : 'ring-surface/80 opacity-80'}`}>
                <SafeImg src={thumb(u, 160)} alt="" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

export default function ProductDetail({ products }) {
  const detailId = useUI((s) => s.detailId)
  const close = useUI((s) => s.closeDetail)
  const showToast = useUI((s) => s.showToast)
  const add = useCart((s) => s.add)
  const product = useMemo(() => products.find((p) => p.id === detailId), [products, detailId])
  const related = useMemo(() => {
    if (!product) return { similar: [], extra: [] }
    const rest = products.filter((p) => p.id !== product.id)
    const similar = rest.filter((p) => p.categoria === product.categoria).sort((a, b) => Number(!!b.destacado) - Number(!!a.destacado)).slice(0, 6)
    const extra = COMPLEMENTS.includes(product.categoria) ? [] : rest.filter((p) => COMPLEMENTS.includes(p.categoria)).slice(0, 6)
    return { similar, extra }
  }, [products, product])
  // El 3D se reserva para la pieza del inicio; la ficha muestra fotos y videos
  const has3D = false
  const hasVideo = !!product?.videos?.length
  // Con video: se abre en el video; las fotos quedan a un toque para explorar más
  const modes = [has3D && '3d', hasVideo && 'video', 'foto'].filter(Boolean)
  const [mode, setMode] = useState(modes[0])
  const nFotos = product?.imagenes?.length || (product?.imagen ? 1 : 0)
  const [qty, setQty] = useState(1)
  const [color, setColor] = useState('')

  useEffect(() => { setMode(has3D ? '3d' : hasVideo ? 'video' : 'foto'); setQty(1); setColor('') }, [detailId, has3D, hasVideo])
  useEffect(() => {
    if (!product) return
    const onKey = (e) => e.key === 'Escape' && close()
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = '' }
  }, [product, close])

  const maxQty = product?.stock ?? 99
  const onAdd = () => {
    if (product.colores?.length && !color) { showToast('Elige un color para continuar'); return }
    const ok = add(product, qty, { color })
    showToast(ok ? `${product.nombre}${color ? ` (${color})` : ''} agregado al carrito` : 'Sin más unidades disponibles')
    if (ok) close()
  }

  return (
    <AnimatePresence>
      {product && (
        <div className="fixed inset-0 z-[55] flex items-end justify-center md:items-center md:p-6">
          <motion.div
            className="absolute inset-0 bg-ink/30"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: EASE }}
            onClick={close}
          />
          <motion.div
            role="dialog" aria-modal="true" aria-label={product.nombre}
            data-lenis-prevent
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: 8 }}
            transition={{ duration: 0.32, ease: EASE }}
            className="relative grid max-h-[92dvh] w-full max-w-[1040px] overflow-y-auto overscroll-contain rounded-t-panel border border-gold/25 bg-surface shadow-[inset_0_1px_0_#fff,0_40px_120px_-40px_rgba(90,68,24,.45)] md:grid-cols-[1.1fr_1fr] md:rounded-panel"
          >
            <button onClick={close} aria-label="Cerrar" className="glass icon-btn absolute right-3 top-3 z-10 h-9 w-9"><CloseIcon /></button>

            <div className="relative aspect-[4/5] bg-raised md:sticky md:top-0 md:aspect-auto md:h-[calc(92dvh-2px)] md:min-h-[520px] md:self-start">
              {mode === 'video' && hasVideo ? (
                <ProductVideo product={product} />
              ) : (
                <Gallery product={product} />
              )}
              {modes.length > 1 && (
                <div className="glass absolute left-3 top-3 z-10 flex rounded-full p-0.5 text-[12px]" role="group" aria-label="Modo de vista">
                  {modes.map((m) => (
                    <button
                      key={m}
                      onClick={() => setMode(m)}
                      aria-pressed={mode === m}
                      className={`flex items-center gap-1 rounded-full px-3 py-1.5 transition-colors ${mode === m ? 'bg-gold-pale text-ink' : 'text-ink-60 link-hover'}`}
                    >
                      {m === '3d' ? <><CubeIcon width="13" height="13" /> 3D</> : m === 'video' ? 'Video' : `Fotos${nFotos > 1 ? ` · ${nFotos}` : ''}`}
                    </button>
                  ))}
                </div>
              )}
              {mode === '3d' && has3D && (
                <p className="pointer-events-none absolute bottom-4 right-4 font-mono text-[10.5px] uppercase tracking-[.16em] text-ink-50">Arrastra para girar</p>
              )}
            </div>

            <div className="flex min-w-0 flex-col p-6 md:p-10">
              <div className="flex items-center gap-2">
                <span className="eyebrow">{product.categoria}</span>
                <Badge product={product} />
              </div>
              <h2 className="mt-3 text-[clamp(30px,3.6vw,44px)]">{product.nombre}</h2>
              <div className="mt-3 flex items-baseline gap-4">
                <p className="num text-[20px] text-ink">{priceLabel(product.precio)}</p>
                <p className="num text-[11px] uppercase text-ink-50">Ref {product.id}</p>
              </div>
              {product.descripcion && <p className="mt-5 max-w-[60ch] text-[15px] leading-[1.75] text-ink-60">{product.descripcion}</p>}
              {(product.material || product.detalles?.length > 0) && (
                <dl className="mt-6 grid gap-2.5 border-t border-line pt-5 text-[13.5px]">
                  {product.material && (
                    <div className="flex gap-3"><dt className="eyebrow w-20 flex-none pt-[2px]">Material</dt><dd className="text-ink">{product.material}{esMurano(product.material) && <span className="block text-[13px] text-ink-60">{NOTA_MURANO}</span>}</dd></div>
                  )}
                  {product.detalles?.length > 0 && (
                    <div className="flex gap-3">
                      <dt className="eyebrow w-20 flex-none pt-[2px]">Detalles</dt>
                      <dd><ul className="grid gap-1 text-ink-70">{product.detalles.map((t) => <li key={t} className="flex gap-2"><span className="text-gold">◆</span>{t}</li>)}</ul></dd>
                    </div>
                  )}
                </dl>
              )}
              {product.colores?.length > 0 && (
                <div className="mt-6"><ColorChips colores={product.colores} value={color} onChange={setColor} /></div>
              )}
              {product.letras && (
                <p className="mt-6 rounded-ui border border-gold/30 bg-gold-pale/40 px-4 py-3 text-[13px] leading-relaxed text-ink-70">
                  Cada unidad es una letra. Al agregarlo, escribe en el carrito qué letras quieres que elaboremos (por ejemplo: <span className="font-mono">A, M, J</span>).
                </p>
              )}
              {product.stock != null && !product.agotado && product.stock <= 5 && (
                <p className="mt-4 font-mono text-[12px] text-gold-dark">
                  Quedan {product.stock} {product.stock === 1 ? 'unidad' : 'unidades'}.
                </p>
              )}
              <div className="sticky bottom-0 z-10 -mx-6 mt-auto flex items-center gap-3 border-t border-line bg-surface/95 px-6 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 backdrop-blur-md md:static md:mx-0 md:border-0 md:bg-transparent md:p-0 md:pt-8 md:backdrop-blur-none">
                <div className="flex items-center rounded-full border border-line">
                  <button onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Restar" className="icon-btn h-12 w-11"><MinusIcon /></button>
                  <span className="num w-7 text-center">{qty}</span>
                  <button onClick={() => setQty((q) => Math.min(maxQty, q + 1))} aria-label="Sumar" className="icon-btn h-12 w-11"><PlusIcon /></button>
                </div>
                <button onClick={onAdd} disabled={product.agotado} className="btn btn-solid h-12 flex-1">
                  {product.agotado ? 'Agotado' : 'Agregar al carrito'}
                </button>
              </div>
              <a
                href={waUrl(`Hola Cruzeta by M ✨ Me interesa ${product.nombre} (Ref ${product.id}). ¿Me cuentas precio, colores y tiempos de entrega?`)}
                target="_blank" rel="noopener noreferrer"
                className="btn btn-ghost mt-2 w-full"
              >
                <WhatsAppIcon /> Consultar o personalizar por WhatsApp
              </a>
              <p className="mt-4 text-[12px] leading-[1.6] text-ink-50">Reserva con el 50% · Elaboración de alrededor de 5 días hábiles, según fecha y disponibilidad · Hecha a mano: su valor está en el tiempo que toma tejerla.</p>
              <Related title="Productos similares" items={related.similar} />
              <Related title="Complétalo con" items={related.extra} />
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
