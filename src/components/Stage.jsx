import { useCallback, useEffect } from 'react'
import { measureStage, scrollState } from './three/journey'
import EditorialHero from './EditorialHero'

/**
 * Portada corta + catálogo sobre un mismo fondo 3D.
 * El lienzo (Showroom) queda fijo detrás; el alto de este bloque define el recorrido
 * de la espiral, así que no agrega scroll propio: avanza mientras se mira el catálogo.
 */
export default function Stage({ products, children }) {
  const stageRef = useCallback((el) => { scrollState.stageEl = el }, [])
  const heroRef = useCallback((el) => { scrollState.heroEl = el }, [])

  useEffect(() => {
    const el = scrollState.stageEl
    measureStage()
    window.addEventListener('resize', measureStage)
    // Los filtros cambian el alto del catálogo: se vuelve a medir
    const ro = 'ResizeObserver' in window ? new ResizeObserver(measureStage) : null
    if (el && ro) ro.observe(el)
    return () => { window.removeEventListener('resize', measureStage); ro?.disconnect() }
  }, [])

  return (
    <div ref={stageRef} className="pointer-events-none relative z-10">
      <section ref={heroRef} id="showroom" aria-label="Portada" className="relative h-[84svh] min-h-[540px] w-full overflow-hidden">
        <EditorialHero products={products} immersive />
      </section>
      <div className="pointer-events-auto">{children}</div>
    </div>
  )
}
