import { AnimatePresence, motion } from 'framer-motion'
import { useUI } from '../store/ui'
import { useCart } from '../store/cart'
import { formatCOP } from '../utils/format'
import { useIsMobile } from '../hooks/useMedia'
import { Badge } from './ProductCard'
import { ArrowLeft, ArrowRight, CloseIcon } from './icons'

const DRAWER = [0.32, 0.72, 0, 1]

// Ficha lateral (desktop) / bottom sheet (móvil) de la pieza centrada en la rotonda
export default function ProductSheet({ product, onClose, onPrev, onNext, total, index }) {
  const mobile = useIsMobile()
  const add = useCart((s) => s.add)
  const showToast = useUI((s) => s.showToast)
  const openDetail = useUI((s) => s.openDetail)

  const variants = mobile
    ? { initial: { y: '100%' }, animate: { y: 0 }, exit: { y: '100%' } }
    : { initial: { x: 24, opacity: 0, scale: 0.96 }, animate: { x: 0, opacity: 1, scale: 1 }, exit: { x: 16, opacity: 0, scale: 0.98 } }

  return (
    <AnimatePresence mode="wait">
      {product && (
        <motion.aside
          key={product.id}
          {...variants}
          transition={{ duration: mobile ? 0.5 : 0.36, ease: DRAWER }}
          drag={mobile ? 'y' : false}
          dragConstraints={{ top: 0, bottom: 0 }}
          dragElastic={{ top: 0, bottom: 0.6 }}
          onDragEnd={(_, i) => { if (i.offset.y > 90 || i.velocity.y > 600) onClose() }}
          aria-live="polite"
          aria-label={product.nombre}
          className="glass absolute z-20 flex flex-col
            inset-x-2 bottom-2 max-h-[54dvh] rounded-panel p-5 pb-[max(20px,env(safe-area-inset-bottom))]
            md:inset-x-auto md:bottom-auto md:right-6 md:top-[calc(50%-min(36vh,300px))] md:max-h-[72vh] md:w-[380px] md:p-7"
        >
          {mobile && <div className="mx-auto -mt-1 mb-3 h-1 w-10 rounded-full bg-white/20" aria-hidden="true" />}
          <div className="flex items-start justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="eyebrow">{product.categoria}</span>
              <Badge product={product} />
            </div>
            <button onClick={onClose} aria-label="Volver a la vista general" className="icon-btn -mr-2 -mt-2 h-9 w-9"><CloseIcon /></button>
          </div>
          <h2 className="mt-2 text-[clamp(28px,3vw,36px)]">{product.nombre}</h2>
          <div className="mt-2 flex items-baseline justify-between gap-3">
            <p className="num text-[17px] text-bone">{formatCOP(product.precio)}</p>
            <p className="num text-[11px] uppercase text-zinc-500">{product.id}</p>
          </div>
          {product.descripcion && (
            <p className="mt-4 line-clamp-4 max-w-[60ch] overflow-y-auto text-[14.5px] leading-[1.7] text-zinc-400 md:line-clamp-none">{product.descripcion}</p>
          )}
          <div className="mt-6 grid gap-2">
            <button
              disabled={product.agotado}
              className="btn btn-solid"
              onClick={() => showToast(add(product) ? `${product.nombre} agregado al carrito` : 'Sin más unidades disponibles')}
            >
              {product.agotado ? 'Agotado' : 'Agregar al carrito'}
            </button>
            <button onClick={() => openDetail(product.id)} className="btn btn-ghost btn-sm">Ver detalle</button>
          </div>
          {total > 1 && (
            <div className="mt-5 flex items-center justify-between border-t border-line pt-4 text-[12px] text-zinc-400">
              <button onClick={onPrev} className="link-hover flex items-center gap-1 transition-colors"><ArrowLeft width="14" /> Anterior</button>
              <span className="num">{String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}</span>
              <button onClick={onNext} className="link-hover flex items-center gap-1 transition-colors">Siguiente <ArrowRight width="14" /></button>
            </div>
          )}
        </motion.aside>
      )}
    </AnimatePresence>
  )
}
