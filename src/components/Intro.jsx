import { useEffect, useState } from 'react'
import { LOGO, LOGO_VIEWBOX } from '../config/logo'

const KEY = 'cbm_intro'
const seen = () => { try { return !!window.sessionStorage.getItem(KEY) } catch { return false } }
const markSeen = () => { try { window.sessionStorage.setItem(KEY, '1') } catch { /* iframe sin almacenamiento */ } }

// Se decide una vez al cargar: nunca con movimiento reducido ni al abrir el enlace de una pieza
const PLAY = typeof window !== 'undefined'
  && !seen()
  && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  && !new URLSearchParams(window.location.search).get('p')
  && !window.location.hash

// Apertura: el hilo se traza como una puntada, luego la aguja y la cruz (1,6 s; se salta con cualquier gesto)
export default function Intro() {
  const [stage, setStage] = useState(PLAY ? 'draw' : 'done')
  useEffect(() => {
    if (!PLAY) return
    markSeen()
    const leave = () => setStage((s) => (s === 'draw' ? 'leave' : s))
    const t1 = setTimeout(leave, 1300)
    const evs = ['pointerdown', 'wheel', 'touchmove', 'keydown', 'scroll']
    evs.forEach((e) => window.addEventListener(e, leave, { passive: true }))
    return () => { clearTimeout(t1); evs.forEach((e) => window.removeEventListener(e, leave)) }
  }, [])
  useEffect(() => {
    if (stage !== 'leave') return
    const t = setTimeout(() => setStage('done'), 300)
    return () => clearTimeout(t)
  }, [stage])
  if (stage === 'done') return null
  const { cross, eye, needle, thread } = LOGO
  return (
    <div aria-hidden="true" className={`fixed inset-0 z-[95] flex items-center justify-center bg-ivory transition-opacity duration-300 ${stage === 'leave' ? 'pointer-events-none opacity-0' : ''}`}>
      <svg viewBox={LOGO_VIEWBOX} className="intro-mark h-[min(46svh,380px)] w-auto" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <g stroke="#1E1B16" strokeWidth="7">
          <path pathLength="1" className="intro-late" d={`M${needle.eyeBottom}V${needle.tip[1]}`} />
          <path pathLength="1" className="intro-late" d={eye} />
          <path pathLength="1" className="intro-late" d={`M${cross.v[0]}V${cross.v[1][1]}`} />
          <path pathLength="1" className="intro-late" d={`M${cross.h[0]}H${cross.h[1][0]}`} />
        </g>
        <path pathLength="1" className="intro-thread" stroke="#B8912F" strokeWidth="6" d={thread} />
      </svg>
    </div>
  )
}
