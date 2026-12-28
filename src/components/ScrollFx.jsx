import { useEffect, useRef } from 'react'
import Lenis from 'lenis'
import { IS_EMBEDDED } from '../utils/embed'
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion'

// ------------------------------------------------------------------
//  Scroll gobernado: Lenis suaviza la rueda/trackpad (el táctil sigue nativo
//  en móvil para no romper la inercia del sistema). Todo lo demás se anima
//  leyendo el progreso de scroll (framer-motion useScroll: sin re-renders).
// ------------------------------------------------------------------
export let lenis = null

// Margen superior que deja libre el navbar fijo: lo define `scroll-padding-top` en index.css
// (Lenis y el scroll nativo ya lo descuentan solos al ir a un elemento).
export const scrollPad = () => parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0

// Lleva un elemento bajo el navbar, con o sin Lenis. `extra` = espacio adicional arriba.
export function scrollToEl(el, { extra = 0, duration = 1.3, immediate = false } = {}) {
  if (!el) return
  if (lenis) lenis.scrollTo(el, { offset: -extra, duration, immediate })
  else window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - scrollPad() - extra, behavior: immediate ? 'auto' : 'smooth' })
}

export function scrollToTop() {
  if (lenis) lenis.scrollTo(0, { duration: 1.4 })
  else window.scrollTo({ top: 0, behavior: 'smooth' })
}

export function useSmoothScroll() {
  const reduced = useReducedMotion()
  useEffect(() => {
    // Embebida (Google Sites): scroll nativo para que la rueda pase a la página contenedora
    if (reduced || IS_EMBEDDED) return
    const l = new Lenis({ lerp: 0.09, wheelMultiplier: 0.9, smoothWheel: true, syncTouch: false })
    lenis = l
    let raf = requestAnimationFrame(function loop(t) { l.raf(t); raf = requestAnimationFrame(loop) })
    // Anclas internas (#catalogo, #conocenos…) con el mismo deslizamiento
    const onClick = (e) => {
      const a = e.target.closest?.('a[href^="#"]')
      if (!a) return
      const id = a.getAttribute('href')
      const el = id === '#top' ? 0 : document.querySelector(id)
      if (el === null) return
      e.preventDefault()
      l.scrollTo(el, { duration: 1.4 })
    }
    document.addEventListener('click', onClick)
    // Bloquea el scroll suave mientras hay modales abiertos (body overflow hidden)
    const mo = new MutationObserver(() => (document.body.style.overflow === 'hidden' ? l.stop() : l.start()))
    mo.observe(document.body, { attributes: true, attributeFilter: ['style'] })
    return () => { cancelAnimationFrame(raf); document.removeEventListener('click', onClick); mo.disconnect(); l.destroy(); lenis = null }
  }, [reduced])
}

// Hilo dorado de progreso de toda la página
export function ScrollProgress() {
  const { scrollYProgress } = useScroll()
  const x = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.3 })
  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX: x }}
      className="pointer-events-none fixed inset-x-0 top-0 z-[70] h-[2px] origin-left bg-[linear-gradient(90deg,#866619,#D9BC6E,#B8912F)]"
    />
  )
}

// Palabra cuya opacidad depende del progreso de su bloque
function Word({ children, progress, range }) {
  const opacity = useTransform(progress, range, [0.14, 1])
  const y = useTransform(progress, range, [6, 0])
  return (
    <span className="relative mr-[.26em] inline-block">
      <motion.span style={{ opacity, y }} className="inline-block">{children}</motion.span>
    </span>
  )
}

// Texto que se "escribe" con el scroll, palabra por palabra
export function ScrollWords({ text, className = '', as: Tag = 'p', offset = ['start 0.9', 'end 0.45'] }) {
  const ref = useRef(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset })
  const words = text.split(' ')
  if (reduced) return <Tag className={className}>{text}</Tag>
  return (
    <Tag ref={ref} className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((w, i) => (
          <Word key={i} progress={scrollYProgress} range={[i / words.length, Math.min(1, (i + 1.6) / words.length)]}>{w}</Word>
        ))}
      </span>
    </Tag>
  )
}

// Desplazamiento vertical ligado al scroll (parallax)
export function Parallax({ children, speed = 0.15, className = '' }) {
  const ref = useRef(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], [`${speed * 100}%`, `${-speed * 100}%`])
  return (
    <motion.div ref={ref} style={reduced ? undefined : { y }} className={className}>
      {children}
    </motion.div>
  )
}
