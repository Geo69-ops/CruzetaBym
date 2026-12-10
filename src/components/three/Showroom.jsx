import { Suspense, useEffect, useMemo, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { PerformanceMonitor, useProgress } from '@react-three/drei'
import { AnimatePresence, motion } from 'framer-motion'
import Scene from './Scene'
import { scrollState, interaction } from './journey'
import { useUI } from '../../store/ui'
import { useIsMobile, useReducedMotion } from '../../hooks/useMedia'
import { useShowroomPieces, pickHeroProduct } from '../../hooks/useShowroomPieces'

function Loader() {
  const { active, progress } = useProgress()
  const [timedOut, setTimedOut] = useState(false)
  useEffect(() => { const t = setTimeout(() => setTimedOut(true), 4500); return () => clearTimeout(t) }, [])
  const show = active && !timedOut
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
          className="pointer-events-none fixed inset-0 z-[5] bg-obsidian"
        >
          <div className="absolute bottom-6 left-1/2 flex -translate-x-1/2 flex-col items-center gap-3 md:left-auto md:right-6 md:translate-x-0 md:items-end">
            <p className="font-mono text-[10.5px] uppercase tracking-[.2em] text-zinc-500">
              Abriendo el showroom <span className="num text-bone-70">{String(Math.round(progress)).padStart(3, '0')}%</span>
            </p>
            <div className="h-px w-40 overflow-hidden bg-line">
              <div className="h-px origin-left bg-brass-light transition-transform duration-300" style={{ transform: `scaleX(${progress / 100})` }} />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/**
 * Lienzo WebGL persistente (fixed, detrás del documento).
 * Se pausa cuando el recorrido sale de pantalla o la pestaña se oculta.
 */
export default function Showroom({ products }) {
  const reduced = useReducedMotion()
  const mobile = useIsMobile()
  const pieces = useShowroomPieces(products)
  const hero = useMemo(() => pickHeroProduct(products), [products])
  const [maxDpr, setMaxDpr] = useState(mobile ? 1.5 : 2)
  const [running, setRunning] = useState(true)

  useEffect(() => setMaxDpr(mobile ? 1.5 : 2), [mobile])

  useEffect(() => {
    let inView = true
    let hidden = document.hidden
    const update = () => setRunning(inView && !hidden)
    const onVis = () => { hidden = document.hidden; update() }
    document.addEventListener('visibilitychange', onVis)
    let io
    if (scrollState.stageEl && 'IntersectionObserver' in window) {
      io = new IntersectionObserver(([e]) => { inView = e.isIntersecting; update() })
      io.observe(scrollState.stageEl)
    }
    return () => { document.removeEventListener('visibilitychange', onVis); io?.disconnect() }
  }, [])

  return (
    <>
      <Canvas
        dpr={[1, maxDpr]}
        frameloop={running ? 'always' : 'never'}
        camera={{ position: [0, 0.35, 7.2], fov: 34, near: 0.1, far: 60 }}
        gl={{ antialias: true, powerPreference: 'high-performance', alpha: false }}
        onPointerMissed={() => {
          if (interaction.moved > 8) return
          const ui = useUI.getState()
          if (ui.phase === 'rotunda' && ui.focusedId) ui.setFocused(null)
        }}
        style={{ position: 'fixed', inset: 0, zIndex: 0, touchAction: 'pan-y', visibility: running ? 'visible' : 'hidden' }}
        aria-hidden="true"
      >
        <PerformanceMonitor onDecline={() => setMaxDpr(1)} onIncline={() => setMaxDpr(mobile ? 1.5 : 2)} />
        <Suspense fallback={null}>
          <Scene pieces={pieces} hero={hero} reduced={reduced} />
        </Suspense>
      </Canvas>
      <Loader />
    </>
  )
}
