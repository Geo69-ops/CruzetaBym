import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useUI } from '../store/ui'
import { useShowroomPieces } from '../hooks/useShowroomPieces'
import { useReducedMotion } from '../hooks/useMedia'
import { addLabel, useAddToCart } from '../hooks/useAddToCart'
import { priceLabel } from '../utils/format'
import { stageLayout, WIDE } from '../utils/stageLayout'
import { ArrowLeft, ArrowRight, PauseIcon, PlayIcon } from './icons'

// three.js va en un archivo aparte: no bloquea el primer pintado
const Showroom = lazy(() => import('./three/Showroom'))

const EASE = [0.23, 1, 0.32, 1]
const HOLD = 5500 // ms que dura cada pieza en pantalla
const pad = (n) => String(n).padStart(2, '0')

/* Ficha de la pieza proyectada: es lo que se compra, no un adorno */
function PieceCard({ product, live }) {
  const openDetail = useUI((s) => s.openDetail)
  const onAdd = useAddToCart(product)
  return (
    <div aria-live={live ? 'polite' : 'off'}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={product.id}
          initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.26, ease: EASE }}
        >
          <p className="truncate font-mono text-[10.5px] uppercase tracking-[.2em] text-gold-light">
            {product.categoria}{product.material ? ` · ${product.material}` : ''}
          </p>
          <div className="mt-1.5 flex items-baseline justify-between gap-4 wide:mt-3 wide:block">
            <h2 className="min-w-0 truncate pb-1 text-[28px] text-ivory wide:whitespace-normal wide:text-[clamp(38px,3.7vw,56px)]">{product.nombre}</h2>
            <p className="num flex-none text-[15px] text-gold-light wide:mt-3 wide:text-[18px]">{priceLabel(product.precio)}</p>
          </div>
          <div className="mt-2.5 flex gap-2.5 wide:mt-7">
            <button onClick={onAdd} disabled={product.agotado} className="btn btn-ghost flex-1 wide:flex-none">{addLabel(product)}</button>
            <button onClick={() => openDetail(product.id)} className="btn flex-1 border border-gold-light/50 text-ivory wide:flex-none">Ver detalle</button>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

/**
 * Sala de proyección. Computador: el rollo en espiral proyecta una pieza a la vez.
 * Celular: carrusel con una pieza protagonista que sigue al dedo.
 * Ocupa una sola pantalla y no atrapa el scroll. Se maneja con toque,
 * deslizamiento lateral, flechas del teclado o en reproducción automática.
 */
export default function Stage({ products }) {
  const pieces = useShowroomPieces(products)
  const projectedId = useUI((s) => s.projectedId)
  const project = useUI((s) => s.project)
  const openDetail = useUI((s) => s.openDetail)
  const busy = useUI((s) => s.cartOpen || !!s.detailId)
  const reduced = useReducedMotion()
  const [auto, setAuto] = useState(true)
  const [inView, setInView] = useState(true)
  const [tab, setTab] = useState(!document.hidden)
  const root = useRef(null)
  const down = useRef(null)
  const swipe = useRef({ active: false, drag: 0, from: null }) // lo lee el carrusel 3D en cada cuadro

  const n = pieces.length
  const found = pieces.findIndex((p) => p.id === projectedId)
  const index = found < 0 ? 0 : found
  const product = pieces[index]
  const playing = auto && !reduced && n > 1
  const running = inView && tab

  // Elegir a mano detiene la reproducción: la pieza se queda hasta que la persona decida
  const choose = useCallback((id) => { setAuto(false); project(id) }, [project])
  const step = useCallback((d) => n && choose(pieces[(index + d + n) % n].id), [n, pieces, index, choose])

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.05 })
    io.observe(root.current)
    const onVis = () => setTab(!document.hidden)
    document.addEventListener('visibilitychange', onVis)
    return () => { io.disconnect(); document.removeEventListener('visibilitychange', onVis) }
  }, [])

  // Pieza pedida desde una tarjeta del catálogo
  const asked = useUI((s) => s.projectAsk)
  useEffect(() => { if (asked) setAuto(false) }, [asked])

  useEffect(() => {
    if (!playing || !running || busy) return
    const t = setTimeout(() => project(pieces[(index + 1) % n].id), HOLD)
    return () => clearTimeout(t)
  }, [playing, running, busy, index, n, pieces, project])

  const onKey = (e) => {
    if (e.key === 'ArrowRight') step(1)
    if (e.key === 'ArrowLeft') step(-1)
  }
  // Celular: la pieza sigue al dedo y al soltar sigue con inercia hasta encajar en una pieza.
  // touch-action: pan-y deja el gesto vertical al navegador (llega como pointercancel).
  const onDown = (e) => {
    const { clientWidth: W, clientHeight: H } = root.current
    const pitch = W < WIDE ? stageLayout(W, H).screen.h * 0.8 : 0
    down.current = { x: e.clientX, y: e.clientY, pitch, lastX: e.clientX, lastT: e.timeStamp, v: 0 }
  }
  const onMove = (e) => {
    const d = down.current
    if (!d?.pitch || n < 2) return
    const dx = e.clientX - d.x
    if (!swipe.current.active) {
      if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(e.clientY - d.y)) return
      swipe.current.active = true
      setAuto(false)
      e.currentTarget.setPointerCapture?.(e.pointerId)
    }
    const dt = e.timeStamp - d.lastT
    if (dt > 0) d.v = d.v * 0.4 + ((e.clientX - d.lastX) / dt) * 0.6
    d.lastX = e.clientX; d.lastT = e.timeStamp
    swipe.current.drag = -dx / d.pitch
  }
  const release = (e, cancelled) => {
    const d = down.current
    down.current = null
    if (!d) return
    if (swipe.current.active) {
      swipe.current.active = false
      const v = e.timeStamp - d.lastT > 90 ? 0 : d.v // si se detuvo antes de soltar, no hay impulso
      const go = cancelled ? 0 : Math.max(-3, Math.min(3, Math.round(swipe.current.drag - (v * 220) / d.pitch)))
      if (go) choose(pieces[(((index + go) % n) + n) % n].id)
      return
    }
    if (d.pitch || cancelled) return
    const dx = e.clientX - d.x
    if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(e.clientY - d.y) * 1.4) step(dx < 0 ? 1 : -1)
  }

  const ctl = 'flex h-11 w-11 flex-none items-center justify-center rounded-full text-ivory transition-colors duration-200 [@media(hover:hover)]:hover:bg-ivory/10'

  return (
    <section
      ref={root}
      id="showroom"
      aria-label="Sala de proyección"
      onKeyDown={onKey}
      className="projection-room relative h-[100svh] max-h-[800px] min-h-[600px] w-full overflow-hidden text-ivory wide:h-[94svh] wide:max-h-[900px]"
    >
      <div
        className="absolute inset-0 cursor-default"
        style={{ touchAction: 'pan-y' }}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={(e) => release(e, false)}
        onPointerCancel={(e) => release(e, true)}
      >
        <Suspense fallback={null}>
          {n > 0 && <Showroom pieces={pieces} index={index} running={running} reduced={reduced} swipe={swipe} onSelect={choose} onOpen={() => openDetail(product.id)} />}
        </Suspense>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 pb-3 wide:inset-0 wide:pb-0">
        <div className="wrap flex h-full wide:items-center wide:justify-end">
          <div className="pointer-events-auto w-full wide:w-[27%] wide:min-w-[250px]">
            <h1 className="sr-only wide:not-sr-only wide:!mb-9 wide:block wide:!text-[19px] wide:!leading-[1.4] wide:!tracking-normal wide:text-ivory/75">
              Accesorios con <em className="text-gold-light">alma</em>, hechos a mano en Colombia
            </h1>
            {product ? <PieceCard product={product} live={!playing} /> : <p className="font-display text-xl italic text-ivory/70">Pronto nuevas piezas.</p>}
            {n > 1 && (
              <div className="mt-1 flex items-center gap-1 wide:mt-8">
                <button className={`${ctl} -ml-3`} onClick={() => step(-1)} aria-label="Pieza anterior"><ArrowLeft /></button>
                {!reduced && (
                  <button className={ctl} onClick={() => setAuto((a) => !a)} aria-label={auto ? 'Pausar la proyección' : 'Reproducir la proyección'}>
                    {auto ? <PauseIcon /> : <PlayIcon />}
                  </button>
                )}
                <button className={ctl} onClick={() => step(1)} aria-label="Pieza siguiente"><ArrowRight /></button>
                {/* Metraje: cuánto del rollo se ha visto */}
                <div className="mx-2 h-px flex-1 bg-ivory/20" aria-hidden="true">
                  <div className="h-px origin-left bg-gold-light transition-transform duration-700 ease-out-quart" style={{ transform: `scaleX(${(index + 1) / n})` }} />
                </div>
                <span className="num text-[11.5px] text-ivory/70">{pad(index + 1)}/{pad(n)}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
