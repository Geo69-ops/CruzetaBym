import { useCallback, useEffect, useRef } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useUI } from '../store/ui'
import { useCart } from '../store/cart'
import { formatCOP } from '../utils/format'
import { SHOWROOM } from '../config/store'
import { measureStage, scrollState } from './three/journey'
import { useShowroomPieces } from '../hooks/useShowroomPieces'
import { useIsMobile } from '../hooks/useMedia'
import EditorialHero from './EditorialHero'
import ProductSheet from './ProductSheet'
import { ArrowDown, ArrowLeft, ArrowRight, DragIcon } from './icons'

const EASE = [0.23, 1, 0.32, 1]
const pad = (n) => String(n).padStart(2, '0')
const reveal = (on) =>
  `transition-[opacity,transform] duration-300 ease-out-quart ${on ? 'opacity-100 translate-y-0' : 'pointer-events-none translate-y-2 opacity-0'}`

/* -------------------- HUD de la hélice: pieza al frente -------------------- */
function HelixHUD({ pieces }) {
  const phase = useUI((s) => s.phase)
  const activeId = useUI((s) => s.activeId)
  const openDetail = useUI((s) => s.openDetail)
  const showToast = useUI((s) => s.showToast)
  const add = useCart((s) => s.add)
  const last = useRef(null)

  const current = pieces.find((p) => p.id === activeId)
  if (current) last.current = current
  const product = current || (pieces.includes(last.current) ? last.current : null)
  const show = phase === 'helix' && !!product
  const idx = product ? pieces.indexOf(product) : -1

  return (
    <div className={`absolute inset-x-0 bottom-0 z-10 pb-[max(22px,env(safe-area-inset-bottom))] ${reveal(show)}`}>
      <div className="wrap">
        <AnimatePresence mode="popLayout" initial={false}>
          {product && (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 10, filter: 'blur(2px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -8, filter: 'blur(2px)' }}
              transition={{ duration: 0.24, ease: EASE }}
              className={`glass w-full max-w-[420px] rounded-panel p-4 md:p-5 ${show ? 'pointer-events-auto' : ''}`}
              aria-live="polite"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="eyebrow">{product.categoria}</span>
                <span className="num text-[11px] text-zinc-400">N°{pad(idx + 1)}/{pad(pieces.length)} · {product.id}</span>
              </div>
              <h2 className="mt-2 text-[26px] md:text-[30px]">{product.nombre}</h2>
              <div className="mt-4 flex items-center justify-between gap-3">
                <p className="num text-[15px] text-bone">{formatCOP(product.precio)}</p>
                <div className="flex gap-2">
                  <button onClick={() => openDetail(product.id)} className="btn btn-ghost btn-sm">Ver pieza</button>
                  <button
                    disabled={product.agotado}
                    onClick={() => showToast(add(product) ? `${product.nombre} agregado al carrito` : 'Sin más unidades disponibles')}
                    className="btn btn-solid btn-sm"
                  >
                    {product.agotado ? 'Agotado' : 'Agregar'}
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

/* -------------------- Rotonda: titular, selector y ficha -------------------- */
function RotundaUI({ pieces }) {
  const phase = useUI((s) => s.phase)
  const category = useUI((s) => s.category)
  const focusedId = useUI((s) => s.focusedId)
  const setFocused = useUI((s) => s.setFocused)
  const mobile = useIsMobile()
  const show = phase === 'rotunda'
  const focused = show ? pieces.find((p) => p.id === focusedId) || null : null
  const idx = focused ? pieces.indexOf(focused) : -1

  useEffect(() => { if (focusedId && !pieces.some((p) => p.id === focusedId)) setFocused(null) }, [focusedId, pieces, setFocused])

  const go = useCallback(
    (d) => pieces.length && setFocused(pieces[((idx < 0 ? 0 : idx + d) + pieces.length) % pieces.length].id),
    [pieces, idx, setFocused],
  )

  useEffect(() => {
    if (!show) return
    const onKey = (e) => {
      if (!pieces.length || document.querySelector('[role="dialog"][aria-modal="true"]')) return
      if (e.key === 'Escape') setFocused(null)
      if (e.key === 'ArrowRight') go(1)
      if (e.key === 'ArrowLeft') go(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [show, pieces, go, setFocused])

  return (
    <>
      <div className={`absolute inset-x-0 top-0 z-10 pt-[132px] md:pt-[116px] ${reveal(show && !focused)}`}>
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[300px] bg-[linear-gradient(180deg,rgba(9,9,11,.92)_0%,rgba(9,9,11,.6)_55%,transparent_100%)]" aria-hidden="true" />
        <div className="wrap relative">
          <span className="eyebrow">Showroom · {category === 'Todos' ? 'Colección' : category}</span>
          <h2 className="mt-3 max-w-[14ch] text-[clamp(32px,4.4vw,60px)]">
            Hecho a mano, <em className="accent pr-[.06em]">en edición limitada</em>
          </h2>
          <p className="mt-3 hidden items-center gap-2 text-[13px] text-zinc-400 md:flex">
            <DragIcon /> Toca una pieza para acercarte. Arrastra para girarla.
          </p>
        </div>
      </div>

      {pieces.length === 0 && show && (
        <div className="absolute inset-0 z-10 flex items-center justify-center font-display text-xl italic text-zinc-400">
          Pronto nuevas piezas en {category}.
        </div>
      )}

      <div className={`absolute inset-x-0 bottom-0 z-10 pb-[max(18px,env(safe-area-inset-bottom))] ${reveal(show && !(focused && mobile))}`}>
        <div className="wrap flex flex-col items-center gap-3">
          <div className="pointer-events-auto flex w-full max-w-[760px] items-center gap-2">
            <button onClick={() => go(-1)} aria-label="Pieza anterior" className="glass icon-btn"><ArrowLeft /></button>
            <div className="no-scrollbar glass flex flex-1 gap-1 overflow-x-auto rounded-full p-1" role="tablist" aria-label="Piezas del showroom">
              {pieces.map((p) => (
                <button
                  key={p.id}
                  role="tab"
                  aria-selected={p.id === focusedId}
                  onClick={() => setFocused(p.id)}
                  className={`chip ${p.id === focusedId ? 'chip-active' : ''}`}
                >
                  {p.nombre}
                </button>
              ))}
            </div>
            <button onClick={() => go(1)} aria-label="Pieza siguiente" className="glass icon-btn"><ArrowRight /></button>
          </div>
          {!focused && (
            <a href="#catalogo" className="link-hover pointer-events-auto flex items-center gap-2 font-mono text-[11px] uppercase tracking-[.2em] text-zinc-400 transition-colors">
              Ver catálogo completo <ArrowDown />
            </a>
          )}
        </div>
      </div>

      <div className="pointer-events-auto">
        <ProductSheet product={focused} onClose={() => setFocused(null)} onPrev={() => go(-1)} onNext={() => go(1)} total={pieces.length} index={idx} />
      </div>
    </>
  )
}

/* -------------------- Lectura técnica de scroll -------------------- */
function ScrollReadout() {
  const phase = useUI((s) => s.phase)
  const act = phase === 'hero' ? 'I' : phase === 'helix' ? 'II' : 'III'
  return (
    <>
      <div className="absolute bottom-6 right-6 z-10 hidden flex-col items-end gap-2 font-mono text-[10.5px] uppercase tracking-[.2em] text-zinc-500 lg:flex" aria-hidden="true">
        <span>Acto {act}</span>
        <span><span ref={(el) => { scrollState.readoutEl = el }} className="text-bone-70">000</span>%</span>
      </div>
      <div className="absolute inset-x-0 bottom-0 z-10 h-px bg-white/[.06]" aria-hidden="true">
        <div className="progress-bar h-px bg-brass-light/70" />
      </div>
    </>
  )
}

/**
 * Escenario del viaje 3D: sección alta que define el recorrido de scroll
 * y overlay sticky con el hero, el HUD de la hélice y los controles de la rotonda.
 */
export default function Stage({ products }) {
  const pieces = useShowroomPieces(products)

  const stageRef = useCallback((el) => {
    scrollState.stageEl = el
    if (el) measureStage()
  }, [])
  const frameRef = useCallback((el) => { scrollState.frameEl = el }, [])

  useEffect(() => {
    const el = scrollState.stageEl
    measureStage()
    window.addEventListener('resize', measureStage)
    const ro = 'ResizeObserver' in window ? new ResizeObserver(measureStage) : null
    if (el && ro) ro.observe(el)
    return () => { window.removeEventListener('resize', measureStage); ro?.disconnect() }
  }, [])

  return (
    <section
      ref={stageRef}
      id="showroom"
      aria-label="Showroom 3D interactivo"
      className="pointer-events-none relative z-10"
      style={{ height: `${SHOWROOM.stageScreens * 100}svh` }}
    >
      <div ref={frameRef} className="sticky top-0 h-[100dvh] w-full overflow-hidden">
        <EditorialHero products={products} immersive />
        <HelixHUD pieces={pieces} />
        <RotundaUI pieces={pieces} />
        <ScrollReadout />
      </div>
    </section>
  )
}
