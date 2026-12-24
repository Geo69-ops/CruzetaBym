import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'

// Título que se escribe letra por letra al entrar en pantalla (una sola vez).
// `parts`: textos; los que van en [corchetes] llevan el acento dorado.
// El espacio del título completo se reserva desde el inicio: nada salta al escribir.
export default function TypeTitle({ parts, as: Tag = 'h2', className = '' }) {
  const ref = useRef(null)
  const reduced = useReducedMotion()
  const segs = parts.map((p) => (Array.isArray(p) ? { t: p[0], accent: true } : { t: p }))
  const full = segs.map((s) => s.t).join('')
  const total = full.length
  const [n, setN] = useState(0)

  useEffect(() => {
    if (reduced) return
    let raf = 0, end = 0
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      io.disconnect()
      const ms = Math.min(850, total * 38)
      const t0 = performance.now()
      const step = (t) => {
        const k = Math.min(1, Math.max(0, (t - t0) / ms))
        setN(Math.ceil(k * total))
        if (k < 1) raf = requestAnimationFrame(step)
      }
      raf = requestAnimationFrame(step)
      // Seguro: si el navegador frena la animación, el título queda completo igual
      end = setTimeout(() => { cancelAnimationFrame(raf); setN(total) }, ms + 400)
    }, { rootMargin: '0px 0px -12% 0px' })
    io.observe(ref.current)
    return () => { io.disconnect(); cancelAnimationFrame(raf); clearTimeout(end) }
  }, [reduced, total])

  const shown = reduced ? total : n
  let start = 0
  return (
    <Tag ref={ref} className={className}>
      <span className="sr-only">{full}</span>
      <span aria-hidden="true">
        {segs.map((s, i) => {
          const cut = Math.max(0, Math.min(s.t.length, shown - start))
          const here = shown > start - (i === 0 ? 1 : 0) && shown <= start + s.t.length && shown < total
          start += s.t.length
          const cls = s.accent ? 'accent' : ''
          return (
            <span key={i} className={s.accent ? 'pr-[.06em]' : ''}>
              <span className={cls}>{s.t.slice(0, cut)}</span>
              {here && (
                <span className="relative">
                  {/* Cursor: aguja fina con su ojo */}
                  <svg viewBox="0 0 6 40" className="absolute bottom-[-.12em] left-[.04em] h-[1em] w-[.15em] text-gold-dark" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                    <ellipse cx="3" cy="6" rx="1.8" ry="4.5" /><path d="M3 10.5V39" />
                  </svg>
                </span>
              )}
              <span className={`invisible ${s.accent ? 'italic' : ''}`}>{s.t.slice(cut)}</span>
            </span>
          )
        })}
      </span>
    </Tag>
  )
}
