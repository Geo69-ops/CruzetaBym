import { AnimatePresence, motion } from 'framer-motion'
import { useUI } from '../store/ui'
import { useCart } from '../store/cart'
import { formatCOP } from '../utils/format'
import { useIsMobile } from '../hooks/useMedia'
import { Badge } from './ProductCard'
import { ArrowLeft, ArrowRight, CloseIcon } from './icons'

// Ficha lateral (desktop) / bottom sheet (móvil) de la pieza enfocada en el showroom
export default function ProductSheet({ product, onClose, onPrev, onNext, total, index }) {
  const mobile = useIsMobile()
  const add = useCart((s) => s.add)
  const showToast = useUI((s) => s.showToast)
  const openDetail = useUI((s) => s.openDetail)

  const variants = mobile
    ? { initial: { y: '100%' }, animate: { y: 0 }, exit: { y: '100%' } }
    : { initial: { x: 40, opacity: 0 }, animate: { x: 0, opacity: 1 }, exit: { x: 40, opacity: 0 } }

  return (
    <AnimatePresence mode="wait">
      {product && (
        <motion.aside key={product.id} {...variants} transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          drag={mobile ? 'y' : false} dragConstraints={{ top: 0, bottom: 0 }} dragElastic={{ top: 0, bottom: 0.6 }}
          onDragEnd={(_, i) => { if (i.offset.y > 90) onClose() }}
          aria-live="polite"
          className="glass absolute z-20 flex flex-col
            inset-x-2 bottom-2 max-h-[52dvh] rounded-[14px] p-5 pb-[max(20px,env(safe-area-inset-bottom))]
            md:inset-x-auto md:bottom-auto md:right-6 md:top-1/2 md:max-h-[72vh] md:w-[380px] md:-translate-y-1/2 md:rounded-sub md:p-8">
          {mobile && <div className="mx-auto -mt-1 mb-3 h-1 w-10 rounded-full bg-ink/15" />}
          <div className="flex items-start justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="eyebrow">{product.categoria}</span>
              <Badge product={product} className="border border-line" />
            </div>
            <button onClick={onClose} aria-label="Volver a la vista general" className="-mr-1 -mt-1 flex h-8 w-8 flex-none items-center justify-center rounded-full hover:bg-ink/5"><CloseIcon /></button>
          </div>
          <h2 className="mt-2 text-[clamp(26px,3vw,34px)] leading-[1.08]">{product.nombre}</h2>
          <p className="mt-2 text-[18px] font-medium">{formatCOP(product.precio)}</p>
          {product.descripcion && (
            <p className="mt-4 line-clamp-4 overflow-y-auto text-[14.5px] leading-[1.7] text-ink-70 md:line-clamp-none">{product.descripcion}</p>
          )}
          <div className="mt-6 grid gap-2">
            <button disabled={product.agotado} className="btn btn-solid"
              onClick={() => showToast(add(product) ? `${product.nombre} agregado al carrito` : 'Sin más unidades disponibles')}>
              <span>{product.agotado ? 'Agotado' : 'Agregar al carrito'}</span>
            </button>
            <button onClick={() => openDetail(product.id)} className="btn btn-ghost btn-sm"><span>Ver detalle</span></button>
          </div>
          {total > 1 && (
            <div className="mt-5 flex items-center justify-between border-t border-line pt-4 text-[12px] text-ink-40">
              <button onClick={onPrev} className="flex items-center gap-1 hover:text-ink"><ArrowLeft width="14" /> Anterior</button>
              <span className="tabular-nums">{index + 1} / {total}</span>
              <button onClick={onNext} className="flex items-center gap-1 hover:text-ink">Siguiente <ArrowRight width="14" /></button>
            </div>
          )}
        </motion.aside>
      )}
    </AnimatePresence>
  )
}
