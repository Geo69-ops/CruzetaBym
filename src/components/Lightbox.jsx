import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import SafeImg from './SafeImg'
import { CloseIcon } from './icons'

const MAX = 4
const clamp = (v, a, b) => Math.min(b, Math.max(a, v))

/**
 * Visor de fotos a pantalla completa con zoom propio:
 * pellizco (2 dedos), doble toque, arrastre cuando hay zoom, deslizar para cambiar de foto,
 * rueda del mouse y teclado. Captura los gestos (touch-action: none) para que el pellizco
 * no amplíe la página ni la de Google Sites que la contiene.
 */
export default function Lightbox({ images, index = 0, alt = '', onClose, onIndex }) {
  const [i, setI] = useState(index)
  const [t, setT] = useState({ s: 1, x: 0, y: 0 })
  const [drag, setDrag] = useState(0) // desplazamiento horizontal al deslizar sin zoom
  const [anim, setAnim] = useState(true)
  const stage = useRef(null)
  const pts = useRef(new Map())
  const g = useRef(null) // gesto en curso
  const lastTap = useRef({ t: 0, x: 0, y: 0 })
  const tRef = useRef(t)
  tRef.current = t
  const n = images.length

  const reset = useCallback(() => { setAnim(true); setT({ s: 1, x: 0, y: 0 }) }, [])
  const goTo = useCallback((k) => {
    const next = clamp(k, 0, n - 1)
    setI(next); onIndex?.(next); reset(); setDrag(0)
  }, [n, onIndex, reset])

  // Límites de arrastre según el zoom (la foto ocupa el escenario con object-contain)
  const bound = (s, x, y) => {
    const r = stage.current?.getBoundingClientRect()
    if (!r) return { s, x, y }
    const mx = ((s - 1) * r.width) / 2
    const my = ((s - 1) * r.height) / 2
    return { s, x: clamp(x, -mx, mx), y: clamp(y, -my, my) }
  }

  // Punto relativo al centro del escenario
  const rel = (e) => {
    const r = stage.current.getBoundingClientRect()
    return { x: e.clientX - (r.left + r.width / 2), y: e.clientY - (r.top + r.height / 2) }
  }

  // Zoom anclado en un punto: lo que está bajo los dedos se queda bajo los dedos
  const zoomAt = (p, s0, x0, y0, s) => {
    const px = (p.x - x0) / s0
    const py = (p.y - y0) / s0
    return bound(s, p.x - s * px, p.y - s * py)
  }

  const onDown = (e) => {
    try { stage.current.setPointerCapture?.(e.pointerId) } catch { /* puntero no capturable */ }
    pts.current.set(e.pointerId, rel(e))
    setAnim(false)
    const cur = tRef.current
    if (pts.current.size === 2) {
      const [a, b] = [...pts.current.values()]
      g.current = { type: 'pinch', d: Math.hypot(a.x - b.x, a.y - b.y) || 1, mid: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, ...cur }
      setDrag(0)
    } else if (pts.current.size === 1) {
      const p = rel(e)
      g.current = { type: cur.s > 1.01 ? 'pan' : 'swipe', start: p, ...cur, moved: false }
    }
  }

  const onMove = (e) => {
    if (!pts.current.has(e.pointerId)) return
    pts.current.set(e.pointerId, rel(e))
    const st = g.current
    if (!st) return
    if (st.type === 'pinch' && pts.current.size >= 2) {
      const [a, b] = [...pts.current.values()]
      const d = Math.hypot(a.x - b.x, a.y - b.y)
      const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }
      const s = clamp((st.s * d) / st.d, 1, MAX)
      // anclado al punto medio inicial y siguiendo el movimiento de los dedos
      const z = zoomAt(st.mid, st.s, st.x, st.y, s)
      setT(bound(s, z.x + (mid.x - st.mid.x), z.y + (mid.y - st.mid.y)))
    } else if (st.type === 'pan') {
      const p = pts.current.get(e.pointerId)
      st.moved = st.moved || Math.hypot(p.x - st.start.x, p.y - st.start.y) > 6
      setT(bound(st.s, st.x + p.x - st.start.x, st.y + p.y - st.start.y))
    } else if (st.type === 'swipe') {
      const p = pts.current.get(e.pointerId)
      const dx = p.x - st.start.x
      st.moved = st.moved || Math.abs(dx) > 6 || Math.abs(p.y - st.start.y) > 6
      // en los extremos el deslizamiento ofrece resistencia
      setDrag((i === 0 && dx > 0) || (i === n - 1 && dx < 0) ? dx * 0.3 : dx)
    }
  }

  const onUp = (e) => {
    const p = pts.current.get(e.pointerId)
    pts.current.delete(e.pointerId)
    const st = g.current
    setAnim(true)
    if (!st) return
    if (st.type === 'pinch') {
      // si queda un dedo, sigue como arrastre
      if (pts.current.size === 1) {
        const [q] = [...pts.current.values()]
        g.current = { type: 'pan', start: q, ...tRef.current, moved: true }
        return
      }
      if (tRef.current.s < 1.05) reset()
      g.current = null
      return
    }
    if (st.type === 'swipe') {
      const dx = p ? p.x - st.start.x : 0
      if (dx < -60 && i < n - 1) goTo(i + 1)
      else if (dx > 60 && i > 0) goTo(i - 1)
      else setDrag(0)
    }
    // Doble toque: amplía 2.5× en el punto tocado, o vuelve al tamaño normal
    if (p && !st.moved) {
      const now = performance.now()
      const lt = lastTap.current
      if (now - lt.t < 300 && Math.hypot(p.x - lt.x, p.y - lt.y) < 30) {
        const cur = tRef.current
        if (cur.s > 1.01) reset()
        else setT(zoomAt(p, 1, 0, 0, 2.5))
        lastTap.current = { t: 0, x: 0, y: 0 }
      } else {
        lastTap.current = { t: now, x: p.x, y: p.y }
      }
    }
    g.current = null
  }

  // Rueda del mouse / trackpad (computador)
  const onWheel = (e) => {
    e.preventDefault()
    const cur = tRef.current
    const s = clamp(cur.s * Math.exp(-e.deltaY * 0.0022), 1, MAX)
    setAnim(false)
    setT(s <= 1.001 ? { s: 1, x: 0, y: 0 } : zoomAt(rel(e), cur.s, cur.x, cur.y, s))
  }
  useEffect(() => {
    const el = stage.current
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  })

  // Teclado: se atiende aquí primero para que Escape cierre solo el visor (no la ficha)
  useEffect(() => {
    const onKey = (e) => {
      if (!['Escape', 'ArrowLeft', 'ArrowRight'].includes(e.key)) return
      e.stopPropagation()
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') goTo(i + 1)
      if (e.key === 'ArrowLeft') goTo(i - 1)
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [i, goTo, onClose])

  const zoomed = t.s > 1.01

  return createPortal(
    <div className="fixed inset-0 z-[90] flex flex-col bg-[#14110D] text-ivory" role="dialog" aria-modal="true" aria-label={`Fotos de ${alt}`} data-lenis-prevent>
      <div className="flex items-center justify-between px-4 pb-2 pt-[max(12px,env(safe-area-inset-top))]">
        <span className="num text-[12px] tracking-[.14em] text-ivory/70">{n > 1 ? `${i + 1} / ${n}` : ''}</span>
        <button onClick={onClose} aria-label="Cerrar fotos" className="icon-btn h-11 w-11 bg-white/10 text-ivory"><CloseIcon /></button>
      </div>

      <div
        ref={stage}
        className="relative flex-1 touch-none select-none overflow-hidden"
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        style={{ cursor: zoomed ? 'grab' : 'zoom-in' }}
      >
        <div
          className="flex h-full"
          style={{
            width: `${n * 100}%`,
            transform: `translateX(calc(${(-i * 100) / n}% + ${drag}px))`,
            transition: anim ? 'transform 320ms cubic-bezier(.23,1,.32,1)' : 'none',
          }}
        >
          {images.map((src, k) => (
            <div key={src + k} className="relative h-full flex-none overflow-hidden" style={{ width: `${100 / n}%` }}>
              <SafeImg
                src={src}
                alt={`${alt}, foto ${k + 1}`}
                draggable={false}
                loading={Math.abs(k - i) <= 1 ? 'eager' : 'lazy'}
                className="pointer-events-none absolute inset-0 h-full w-full object-contain"
                style={k === i ? {
                  transform: `translate3d(${t.x}px, ${t.y}px, 0) scale(${t.s})`,
                  transition: anim ? 'transform 260ms cubic-bezier(.23,1,.32,1)' : 'none',
                } : undefined}
              />
            </div>
          ))}
        </div>
      </div>

      <p className="px-4 pb-[max(14px,env(safe-area-inset-bottom))] pt-2 text-center text-[11.5px] text-ivory/60">
        {zoomed ? 'Arrastra para mover · doble toque para volver' : `Pellizca o toca dos veces para ampliar${n > 1 ? ' · desliza para ver más' : ''}`}
      </p>
    </div>,
    document.body,
  )
}
