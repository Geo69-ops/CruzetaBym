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
          <motion.div className="absolute inset-0 bg-ink/35" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={close} />
          <motion.div role="dialog" aria-modal="true" aria-label={product.nombre}
            initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 30 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="relative grid max-h-[92dvh] w-full max-w-[1020px] overflow-y-auto rounded-t-[14px] bg-cream md:grid-cols-[1.1fr_1fr] md:rounded-sub">
            <button onClick={close} aria-label="Cerrar" className="glass absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full"><CloseIcon /></button>

            <div className="relative aspect-[4/5] bg-cream2 md:aspect-auto md:min-h-[560px]">
              {mode === '3d' && has3D ? (
                <Suspense fallback={<div className="flex h-full items-center justify-center font-serif italic text-ink-40">Cargando 3D…</div>}>
                  <ModelViewer product={product} />
                </Suspense>
              ) : (
                <SafeImg src={product.imagen} alt={product.nombre} label={product.categoria} className="absolute inset-0 h-full w-full object-cover text-2xl" />
              )}
              {has3D && product.imagen && (
                <div className="glass absolute bottom-3 left-3 flex rounded-full p-0.5 text-[12px]">
                  {['3d', 'foto'].map((m) => (
                    <button key={m} onClick={() => setMode(m)} className={`flex items-center gap-1 rounded-full px-3 py-1.5 ${mode === m ? 'bg-ink text-cream' : 'text-ink-70'}`}>
                      {m === '3d' ? <><CubeIcon width="13" height="13" /> 3D</> : 'Foto'}
                    </button>
                  ))}
                </div>
              )}
              {mode === '3d' && has3D && <p className="pointer-events-none absolute bottom-4 right-4 text-[11px] uppercase tracking-[.14em] text-ink-40">Arrastra para girar</p>}
            </div>

            <div className="flex flex-col p-6 md:p-10">
              <div className="flex items-center gap-2">
                <span className="eyebrow">{product.categoria}</span>
                <Badge product={product} className="border border-line" />
              </div>
              <h2 className="mt-3 text-[clamp(28px,3.4vw,40px)] leading-[1.08]">{product.nombre}</h2>
              <p className="mt-3 font-sans text-[20px] font-medium">{formatCOP(product.precio)}</p>
              {product.descripcion && <p className="mt-5 text-[15px] leading-[1.75] text-ink-70">{product.descripcion}</p>}
              {product.stock != null && !product.agotado && product.stock <= 5 && (
                <p className="mt-4 text-[13px] text-brass-dark">Quedan {product.stock} {product.stock === 1 ? 'unidad' : 'unidades'}.</p>
              )}
              <div className="mt-auto flex items-center gap-3 pt-8">
                <div className="flex items-center rounded-sub border border-line">
                  <button onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Restar" className="flex h-12 w-11 items-center justify-center hover:bg-cream2"><MinusIcon /></button>
                  <span className="w-8 text-center tabular-nums">{qty}</span>
                  <button onClick={() => setQty((q) => Math.min(maxQty, q + 1))} aria-label="Sumar" className="flex h-12 w-11 items-center justify-center hover:bg-cream2"><PlusIcon /></button>
                </div>
                <button onClick={onAdd} disabled={product.agotado} className="btn btn-solid flex-1"><span>{product.agotado ? 'Agotado' : 'Agregar al carrito'}</span></button>
              </div>
              <p className="mt-4 text-[12px] text-ink-40">Pieza hecha a mano: pueden existir leves variaciones que la hacen única.</p>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
