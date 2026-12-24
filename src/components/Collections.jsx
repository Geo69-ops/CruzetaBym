import { useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { useUI, filterByCategory } from '../store/ui'
import { toDirectImageUrl } from '../utils/drive'
import { scrollToEl } from './ScrollFx'
import SafeImg from './SafeImg'
import TypeTitle from './TypeTitle'
import { COLLECTION_STACKS } from '../config/store'

const EASE = [0.23, 1, 0.32, 1]
const ROT = [-1.5, 4, -6]

// Un montón: tocar o deslizar pasa a la foto siguiente (la de arriba se va atrás)
function Stack({ name, photos, count }) {
  const [top, setTop] = useState(0)
  const [moved, setMoved] = useState(false)
  const dragged = useRef(false)
  const reduced = useReducedMotion()
  const n = photos.length
  const next = () => { setMoved(true); setTop((t) => (t + 1) % n) }

  const openCollection = () => {
    const ui = useUI.getState()
    ui.setQuery('')
    ui.setCategory(name)
    requestAnimationFrame(() => requestAnimationFrame(() => scrollToEl(document.getElementById('catalogo'))))
  }

  return (
    <li className="min-w-0 text-center">
      <div
        role="button" tabIndex={0}
        aria-label={`${name}: foto ${top + 1} de ${n}. Ver la siguiente`}
        onClick={() => { if (dragged.current) { dragged.current = false; return } next() }}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); next() } }}
        className="relative mx-auto block aspect-[4/5] w-[86%] cursor-pointer select-none rounded-panel"
      >
        {photos.map((id, i) => {
          const depth = (i - top + n) % n
          const leaving = moved && depth === n - 1
          const d = Math.min(depth, 2)
          return (
            <motion.div
              key={id}
              initial={false}
              animate={leaving && !reduced
                ? { x: ['0%', '58%', '0%'], rotate: [ROT[0], 11, ROT[d]], scale: [1, 0.98, 1 - d * 0.03], opacity: [1, 1, depth > 2 ? 0 : 1], zIndex: [n + 1, 0, 0] }
                : { x: '0%', rotate: ROT[d], scale: 1 - d * 0.03, opacity: depth > 2 ? 0 : 1, zIndex: n - depth }}
              transition={reduced ? { duration: 0 } : { duration: leaving ? 0.55 : 0.45, ease: EASE, zIndex: { duration: leaving ? 0.55 : 0, times: leaving ? [0, 0.5, 1] : undefined, ease: 'linear' } }}
              drag={depth === 0 && !reduced ? 'x' : false}
              dragSnapToOrigin dragElastic={0.5} dragConstraints={{ left: 0, right: 0 }}
              onDragStart={() => { dragged.current = true }}
              onDragEnd={(_, info) => { if (Math.abs(info.offset.x) > 36) next(); setTimeout(() => { dragged.current = false }, 60) }}
              style={{ touchAction: 'pan-y' }}
              className="absolute inset-0"
            >
              <div className="bevel h-full rounded-panel p-[3px] shadow-[0_22px_44px_-26px_rgba(70,50,14,.6)]">
                <SafeImg src={toDirectImageUrl(id, 640)} alt="" draggable={false} loading="lazy" decoding="async" className="pointer-events-none h-full w-full rounded-[15px] object-cover" />
              </div>
            </motion.div>
          )
        })}
      </div>
      <h3 className="mt-7 text-[21px] md:text-[26px]">{name}</h3>
      <p className="num mt-1 text-[12.5px] text-ink-60" aria-hidden="true">{top + 1}/{n}</p>
      <button onClick={openCollection} className="btn btn-ghost btn-sm mt-3 !min-h-[44px]" aria-label={`Ver colección ${name}, ${count} ${count === 1 ? 'pieza' : 'piezas'}`}>
        Ver colección
      </button>
    </li>
  )
}

export default function Collections({ products }) {
  const stacks = COLLECTION_STACKS
    .map((s) => ({ ...s, count: filterByCategory(products, s.name).length }))
    .filter((s) => s.count > 0)
  if (!stacks.length) return null
  return (
    <section id="colecciones" className="on-sand relative z-10 overflow-hidden bg-sand py-24 md:py-32">
      <div className="wrap">
        <div className="mx-auto max-w-[640px] text-center">
          <TypeTitle className="text-[clamp(34px,4.6vw,60px)]" parts={['Nuestras ', ['colecciones']]} />
          <p className="mt-4 text-[15.5px] leading-[1.7] text-ink-60">Toca un montón para pasar las fotos.</p>
        </div>
        <ul className="mt-12 grid grid-cols-2 gap-x-4 gap-y-14 md:mt-16 md:grid-cols-4 md:gap-x-8">
          {stacks.map((s) => <Stack key={s.name} {...s} />)}
        </ul>
      </div>
    </section>
  )
}
