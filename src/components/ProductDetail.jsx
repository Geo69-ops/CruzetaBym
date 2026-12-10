import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useUI } from '../store/ui'
import { useCart } from '../store/cart'
import { formatCOP } from '../utils/format'
import { hasWebGL } from '../utils/webgl'
import { Badge } from './ProductCard'
import SafeImg from './SafeImg'
import { CloseIcon, CubeIcon, MinusIcon, PlusIcon } from './icons'

const ModelViewer = lazy(() => import('./three/ModelViewer'))
const EASE = [0.23, 1, 0.32, 1]

export default function ProductDetail({ products }) {
  const detailId = useUI((s) => s.detailId)
  const close = useUI((s) => s.closeDetail)
  const showToast = useUI((s) => s.showToast)
  const add = useCart((s) => s.add)
  const product = useMemo(() => products.find((p) => p.id === detailId), [products, detailId])
  const webgl = useMemo(hasWebGL, [])
  const has3D = webgl && !!product?.model
  const [mode, setMode] = useState('3d')
  const [qty, setQty] = useState(1)

  useEffect(() => { setMode(has3D ? '3d' : 'foto'); setQty(1) }, [detailId, has3D])
  useEffect(() => {
    if (!product) return
    const onKey = (e) => e.key === 'Escape' && close()
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = '' }
  }, [product, close])

  const maxQty = product?.stock ?? 99
  const onAdd = () => {
    const ok = add(product, qty)
    showToast(ok ? `${product.nombre} agregado al carrito` : 'Sin más unidades disponibles')
    if (ok) close()
  }

  return (
    <AnimatePresence>
      {product && (
        <div className="fixed inset-0 z-[55] flex items-end justify-center md:items-center md:p-6">
          <motion.div
            className="absolute inset-0 bg-black/60"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: EASE }}
            onClick={close}
          />
          <motion.div
            role="dialog" aria-modal="true" aria-label={product.nombre}
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: 8 }}
            transition={{ duration: 0.32, ease: EASE }}
            className="relative grid max-h-[92dvh] w-full max-w-[1040px] overflow-y-auto rounded-t-panel border border-white/10 bg-surface shadow-[inset_0_1px_0_rgba(255,255,255,.08),0_40px_120px_-40px_rgba(0,0,0,.9)] md:grid-cols-[1.1fr_1fr] md:rounded-panel"
          >
            <button onClick={close} aria-label="Cerrar" className="glass icon-btn absolute right-3 top-3 z-10 h-9 w-9"><CloseIcon /></button>

            <div className="relative aspect-[4/5] bg-raised md:aspect-auto md:min-h-[580px]">
              {mode === '3d' && has3D ? (
                <Suspense fallback={<div className="flex h-full items-center justify-center font-display italic text-zinc-500">Cargando 3D…</div>}>
                  <ModelViewer product={product} />
                </Suspense>
              ) : (
                <SafeImg src={product.imagen} alt={product.nombre} label={product.categoria} className="absolute inset-0 h-full w-full object-cover text-2xl" />
              )}
              {has3D && product.imagen && (
                <div className="glass absolute bottom-3 left-3 flex rounded-full p-0.5 text-[12px]" role="group" aria-label="Modo de vista">
                  {['3d', 'foto'].map((m) => (
                    <button
                      key={m}
                      onClick={() => setMode(m)}
                      aria-pressed={mode === m}
                      className={`flex items-center gap-1 rounded-full px-3 py-1.5 transition-colors ${mode === m ? 'bg-white/15 text-bone' : 'text-zinc-400 link-hover'}`}
                    >
                      {m === '3d' ? <><CubeIcon width="13" height="13" /> 3D</> : 'Foto'}
                    </button>
                  ))}
                </div>
              )}
              {mode === '3d' && has3D && (
                <p className="pointer-events-none absolute bottom-4 right-4 font-mono text-[10.5px] uppercase tracking-[.16em] text-zinc-500">Arrastra para girar</p>
              )}
            </div>

            <div className="flex flex-col p-6 md:p-10">
              <div className="flex items-center gap-2">
                <span className="eyebrow">{product.categoria}</span>
                <Badge product={product} />
              </div>
              <h2 className="mt-3 text-[clamp(30px,3.6vw,44px)]">{product.nombre}</h2>
              <div className="mt-3 flex items-baseline gap-4">
                <p className="num text-[20px] text-bone">{formatCOP(product.precio)}</p>
                <p className="num text-[11px] uppercase text-zinc-500">Ref {product.id}</p>
              </div>
              {product.descripcion && <p className="mt-5 max-w-[60ch] text-[15px] leading-[1.75] text-zinc-400">{product.descripcion}</p>}
              {product.stock != null && !product.agotado && product.stock <= 5 && (
                <p className="mt-4 font-mono text-[12px] text-brass-light">
                  Quedan {product.stock} {product.stock === 1 ? 'unidad' : 'unidades'}.
                </p>
              )}
              <div className="mt-auto flex items-center gap-3 pt-8">
                <div className="flex items-center rounded-full border border-line">
                  <button onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Restar" className="icon-btn h-12 w-11"><MinusIcon /></button>
                  <span className="num w-7 text-center">{qty}</span>
                  <button onClick={() => setQty((q) => Math.min(maxQty, q + 1))} aria-label="Sumar" className="icon-btn h-12 w-11"><PlusIcon /></button>
                </div>
                <button onClick={onAdd} disabled={product.agotado} className="btn btn-solid h-12 flex-1">
                  {product.agotado ? 'Agotado' : 'Agregar al carrito'}
                </button>
              </div>
              <p className="mt-4 text-[12px] text-zinc-500">Pieza hecha a mano: pueden existir leves variaciones que la hacen única.</p>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
