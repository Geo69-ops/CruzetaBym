import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { AdaptiveDpr, PerformanceMonitor, useProgress } from '@react-three/drei'
import { AnimatePresence, motion } from 'framer-motion'
import Scene from './Scene'
import ProductSheet from '../ProductSheet'
import { useUI, filterByCategory } from '../../store/ui'
import { useIsMobile, useReducedMotion } from '../../hooks/useMedia'
import { SHOWROOM } from '../../config/store'
import { ArrowDown, ArrowLeft, ArrowRight } from '../icons'

function Loader() {
  const { active, progress } = useProgress()
  return (
    <AnimatePresence>
      {active && (
        <motion.div exit={{ opacity: 0 }} className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-cream2">
          <div className="text-center">
            <p className="font-serif text-lg italic text-ink-70">Abriendo el showroom</p>
            <div className="mx-auto mt-4 h-px w-40 bg-line">
              <div className="h-px bg-brass-dark transition-[width] duration-300" style={{ width: `${progress}%` }} />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default function Showroom({ products }) {
  const category = useUI((s) => s.category)
  const focusedId = useUI((s) => s.focusedId)
  const setFocused = useUI((s) => s.setFocused)
  const reduced = useReducedMotion()
  const mobile = useIsMobile()
  const [dpr, setDpr] = useState(1.5)
  const [visible, setVisible] = useState(true)
  const sectionRef = useRef()

  // Vitrina: destacados de la categoría; si no hay, los primeros de la categoría.
  const pieces = useMemo(() => {
    const inCat = filterByCategory(products, category)
    const featured = inCat.filter((p) => p.destacado)
    return (featured.length ? featured : inCat).slice(0, SHOWROOM.maxPieces)
  }, [products, category])

  const focused = pieces.find((p) => p.id === focusedId) || null
  const idx = focused ? pieces.indexOf(focused) : -1

  useEffect(() => { if (focusedId && !focused) setFocused(null) }, [focusedId, focused, setFocused])

  // Pausa el render cuando el showroom sale de pantalla (batería/GPU).
  useEffect(() => {
    const el = sectionRef.current
    if (!el || !('IntersectionObserver' in window)) return
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.02 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    const onKey = (e) => {
      if (!pieces.length || document.querySelector('[role="dialog"]')) return
      if (e.key === 'Escape') setFocused(null)
      if (e.key === 'ArrowRight') setFocused(pieces[(idx + 1 + pieces.length) % pieces.length].id)
      if (e.key === 'ArrowLeft') setFocused(pieces[(idx - 1 + pieces.length) % pieces.length].id)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [pieces, idx, setFocused])

  const go = (d) => pieces.length && setFocused(pieces[((idx < 0 ? 0 : idx + d) + pieces.length) % pieces.length].id)

  return (
    <section ref={sectionRef} id="showroom" className="relative h-[100dvh] w-full overflow-hidden bg-cream2" aria-label="Showroom 3D interactivo">
      {pieces.length > 0 ? (
        <Canvas
          dpr={[1, Math.min(dpr, 1.75)]}
          frameloop={visible ? 'always' : 'never'}
          camera={{ position: [0, 2.4, 9], fov: 36, near: 0.1, far: 60 }}
          gl={{ antialias: true, powerPreference: 'high-performance', alpha: false }}
          onPointerMissed={() => setFocused(null)}
          className="!absolute inset-0 touch-pan-y"
        >
          <PerformanceMonitor onDecline={() => setDpr(1)} onIncline={() => setDpr(1.75)} />
          <AdaptiveDpr pixelated={false} />
          <Suspense fallback={null}>
            <Scene pieces={pieces} focusedId={focusedId} onSelect={setFocused} reduced={reduced} />
          </Suspense>
        </Canvas>
      ) : (
        <div className="flex h-full items-center justify-center font-serif text-xl italic text-ink-40">Pronto nuevas piezas en {category}.</div>
      )}
      <Loader />
      <div className={`pointer-events-none absolute inset-0 z-[1] bg-[linear-gradient(180deg,rgba(243,241,236,.9)_0%,rgba(243,241,236,.4)_35%,transparent_55%)] transition-opacity duration-700 md:bg-[linear-gradient(100deg,rgba(243,241,236,.85)_0%,rgba(243,241,236,.35)_38%,transparent_60%)] ${focused ? 'opacity-0' : 'opacity-100'}`} aria-hidden="true" />

      {/* Titular editorial (vista general) */}
      <AnimatePresence>
        {!focused && (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none absolute inset-x-0 top-[128px] z-[5] md:top-[110px]">
            <div className="wrap">
              <span className="eyebrow">Showroom · {category === 'Todos' ? 'Colección' : category}</span>
              <h1 className="mt-3 max-w-[14ch] text-[clamp(34px,5vw,64px)] leading-[1.03]">
                Hecho a mano, <em className="accent">en edición limitada</em>
              </h1>
              <p className="mt-3 hidden max-w-[38ch] text-[14.5px] leading-[1.7] text-ink-70 md:block">
                Toca una pieza para acercarte. Arrastra para girarla.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Selector inferior */}
      <div className="absolute inset-x-0 bottom-0 z-[6] pb-[max(18px,env(safe-area-inset-bottom))]">
        <div className={`wrap flex flex-col items-center gap-3 transition-opacity duration-300 ${focused && mobile ? 'pointer-events-none opacity-0' : ''}`}>
          <div className="flex w-full max-w-[760px] items-center gap-2">
            <button onClick={() => go(-1)} aria-label="Pieza anterior" className="glass flex h-10 w-10 flex-none items-center justify-center rounded-full hover:bg-ink hover:text-cream"><ArrowLeft /></button>
            <div className="no-scrollbar glass flex flex-1 gap-1 overflow-x-auto rounded-full p-1">
              {pieces.map((p) => (
                <button key={p.id} onClick={() => setFocused(p.id)}
                  className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-[12.5px] transition-colors ${p.id === focusedId ? 'bg-ink text-cream' : 'text-ink-70 hover:text-ink'}`}>
                  {p.nombre}
                </button>
              ))}
            </div>
            <button onClick={() => go(1)} aria-label="Pieza siguiente" className="glass flex h-10 w-10 flex-none items-center justify-center rounded-full hover:bg-ink hover:text-cream"><ArrowRight /></button>
          </div>
          {!focused && (
            <a href="#catalogo" className="flex items-center gap-2 text-[11.5px] uppercase tracking-[.18em] text-ink-70 hover:text-ink">
              Ver catálogo completo <ArrowDown />
            </a>
          )}
        </div>
      </div>

      <ProductSheet product={focused} onClose={() => setFocused(null)} onPrev={() => go(-1)} onNext={() => go(1)} total={pieces.length} index={idx} />
    </section>
  )
}
