import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { HANDMADE_FACTS, SEALS } from '../config/store'
import TypeTitle from './TypeTitle'

// Cuenta hacia arriba al entrar en pantalla (una sola vez)
function CountUp({ to }) {
  const ref = useRef(null)
  const reduced = useReducedMotion()
  const [k, setK] = useState(0)
  useEffect(() => {
    if (reduced) return
    let raf = 0, end = 0
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      io.disconnect()
      const t0 = performance.now()
      const step = (t) => {
        const p = Math.min(1, Math.max(0, (t - t0) / 1300))
        setK(1 - (1 - p) ** 3)
        if (p < 1) raf = requestAnimationFrame(step)
      }
      raf = requestAnimationFrame(step)
      end = setTimeout(() => { cancelAnimationFrame(raf); setK(1) }, 1700)
    }, { threshold: 0.4 })
    io.observe(ref.current)
    return () => { io.disconnect(); cancelAnimationFrame(raf); clearTimeout(end) }
  }, [reduced])
  return (
    <span ref={ref}>
      <span className="sr-only">{to}</span>
      <span aria-hidden="true">{Math.round((reduced ? 1 : k) * to)}</span>
    </span>
  )
}

// Hecho a mano, en cifras: solo datos reales (las piezas se cuentan del catálogo)
export function Figures({ products }) {
  if (!products.length) return null
  return (
    <section id="en-cifras" className="relative z-10 overflow-hidden bg-ink py-24 text-ivory md:py-32">
      <div className="wrap">
        <TypeTitle className="text-[clamp(30px,4vw,52px)]" parts={['Hecho a mano, en cifras']} />
        <div className="mt-8 flex flex-col md:mt-6 md:flex-row md:items-end md:gap-10">
          <p className="font-display text-[clamp(170px,34vw,430px)] leading-[.86] tracking-tighter text-gold-light [font-variant-numeric:lining-nums_tabular-nums]">
            <CountUp to={products.length} />
          </p>
          <p className="mt-5 max-w-[18ch] font-display text-[24px] italic leading-[1.25] md:mb-8 md:text-[32px]">diseños en el catálogo, cada uno tejido a mano</p>
        </div>
        <dl className="mt-12 grid gap-7 border-t border-ivory/20 pt-8 md:mt-16 md:grid-cols-3 md:gap-10">
          {HANDMADE_FACTS.map((f) => (
            <div key={f.value} className="flex flex-col">
              <dt className="order-2 mt-1.5 max-w-[32ch] text-[14.5px] leading-[1.6] text-ivory/75">{f.text}</dt>
              <dd className="font-display text-[36px] leading-none [font-variant-numeric:lining-nums] md:text-[44px]">{f.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}

// Borde ondulado: 14 cuentas alrededor del sello
const SEAL_PATH = (() => {
  const N = 14, R = 81
  const pt = (i) => { const a = (i / N) * Math.PI * 2; return `${(100 + R * Math.cos(a)).toFixed(2)} ${(100 + R * Math.sin(a)).toFixed(2)}` }
  const r = (R * Math.sin(Math.PI / N) * 1.04).toFixed(2)
  let d = `M${pt(0)}`
  for (let i = 1; i <= N; i++) d += `A${r} ${r} 0 0 1 ${pt(i % N)}`
  return `${d}Z`
})()

const TONES = [
  { shape: 'text-surface', title: 'text-ink', text: 'text-ink-60' },
  { shape: 'text-gold-light', title: 'text-ink', text: 'text-ink' },
  { shape: 'text-ink', title: 'text-ivory', text: 'text-ivory/80' },
]

function Seal({ seal, tone, progress, dir, className }) {
  const rotate = useTransform(progress, [0, 1], [-28 * dir, 28 * dir])
  return (
    <li className={`relative flex aspect-square w-[min(78vw,300px)] items-center justify-center md:w-full md:max-w-[370px] ${className}`}>
      <motion.svg viewBox="0 0 200 200" style={progress ? { rotate } : undefined} className={`absolute inset-0 h-full w-full ${tone.shape}`} aria-hidden="true">
        <path d={SEAL_PATH} fill="currentColor" />
      </motion.svg>
      <div className="relative w-[64%] text-center">
        <h3 className={`text-[27px] md:text-[clamp(23px,2.5vw,32px)] ${tone.title}`}>{seal.title}</h3>
        <p className={`mt-2.5 text-[14.5px] leading-[1.5] ${tone.text}`}>{seal.text}</p>
      </div>
    </li>
  )
}

export function Seals() {
  const ref = useRef(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const still = useTransform(scrollYProgress, () => 0.5)
  return (
    <section ref={ref} id="por-que" className="on-sand relative z-10 overflow-hidden bg-sand py-24 md:py-32">
      <div className="wrap">
        <TypeTitle className="text-center text-[clamp(34px,4.6vw,60px)]" parts={['¿Por qué ', ['Cruzeta'], '?']} />
        <ul className="mt-12 flex flex-col gap-3 md:mt-16 md:grid md:grid-cols-3 md:justify-items-center md:gap-5">
          {SEALS.map((s, i) => (
            <Seal key={s.title} seal={s} tone={TONES[i % 3]} progress={reduced ? still : scrollYProgress} dir={i % 2 ? -1 : 1} className={i % 2 ? 'self-end' : 'self-start'} />
          ))}
        </ul>
      </div>
    </section>
  )
}
