import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { useUI } from '../store/ui'
import { priceLabel } from '../utils/format'

// Un clip: se reproduce solo mientras está en pantalla (ahorra datos en móvil)
function Clip({ product, onOpen }) {
  const ref = useRef(null)
  const src = product.videos[0]
  useEffect(() => {
    const v = ref.current
    if (!v) return
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { v.preload = 'auto'; v.play().catch(() => {}) } else v.pause()
    }, { threshold: 0.35 })
    io.observe(v)
    return () => io.disconnect()
  }, [src])
  return (
    <button onClick={onOpen} style={{ width: "min(68vw, 320px, calc((100svh - 250px) * 0.5625))" }} className="group relative flex-none text-left" aria-label={`Ver ${product.nombre}`}>
      <span className="bevel block overflow-hidden rounded-panel p-[3px]">
        <span className="relative block aspect-[9/16] overflow-hidden rounded-[15px] bg-ink">
          <video
            ref={ref}
            src={src}
            poster={src.replace(/\.mp4$/, '.webp')}
            muted loop playsInline preload="none"
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out-quart [@media(hover:hover)]:group-hover:scale-[1.03]"
          />
          <span className="absolute inset-x-0 bottom-0 h-1/3 bg-[linear-gradient(0deg,rgba(30,27,22,.75),transparent)]" />
          <span className="absolute inset-x-4 bottom-4 text-ivory">
            <span className="block font-mono text-[10px] uppercase tracking-[.18em] text-gold-light">{product.categoria}</span>
            <span className="mt-1 block font-display text-[24px] leading-tight">{product.nombre}</span>
            <span className="num mt-1 block text-[12.5px] text-ivory/80">{priceLabel(product.precio)}</span>
          </span>
        </span>
      </span>
    </button>
  )
}

// "En movimiento": la sección se fija y los clips avanzan en horizontal con el scroll
export default function Reels({ products }) {
  const list = products.filter((p) => p.videos?.length)
  const openDetail = useUI((s) => s.openDetail)
  const reduced = useReducedMotion()
  const section = useRef(null)
  const track = useRef(null)
  const [dist, setDist] = useState(0)
  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end end'] })
  const x = useTransform(scrollYProgress, [0.05, 0.95], [0, -dist])

  useLayoutEffect(() => {
    const measure = () => {
      const el = track.current
      if (el) setDist(Math.max(0, el.scrollWidth - window.innerWidth + 40))
    }
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [list.length])

  if (!list.length) return null
  const pinned = !reduced && dist > 0

  return (
    <section
      ref={section}
      id="en-movimiento"
      className="relative z-10 bg-ivory"
      style={{ height: pinned ? `calc(100svh + ${dist}px)` : undefined }}
      aria-label="Piezas en movimiento"
    >
      <div className={`${pinned ? 'sticky top-0 h-[100svh]' : 'py-20'} flex flex-col justify-center overflow-hidden`}>
        <div className="wrap mb-8 flex items-end justify-between gap-6 pt-20 md:pt-16">
          <div>
            <span className="eyebrow">En movimiento</span>
            <h2 className="mt-3 text-[clamp(32px,4.4vw,56px)]">
              Así <em className="accent pr-[.06em]">brillan</em>
            </h2>
          </div>
          <p className="hidden max-w-[34ch] text-[14px] leading-[1.7] text-ink-60 md:block">
            Cada cuenta refleja la luz distinto. Mira las piezas reales, tejidas a mano en Valledupar.
          </p>
        </div>
        <motion.div
          ref={track}
          style={pinned ? { x } : undefined}
          className={`flex gap-4 px-5 md:gap-6 md:px-10 ${pinned ? '' : 'snap-row no-scrollbar overflow-x-auto'}`}
        >
          {list.map((p) => <Clip key={p.id} product={p} onOpen={() => openDetail(p.id)} />)}
        </motion.div>
      </div>
    </section>
  )
}
