import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { TICKER_PHRASES } from '../config/store'

// Cinta editorial: avanza con el scroll (dos filas en sentidos opuestos)
function Row({ progress, dir, items }) {
  const x = useTransform(progress, [0, 1], dir > 0 ? ['0%', '-30%'] : ['-30%', '0%'])
  return (
    <motion.div style={{ x }} className="flex w-max" aria-hidden="true">
      {items.map((t, i) => (
        <span key={i} className="flex items-center gap-8 whitespace-nowrap px-8 font-display text-[clamp(24px,4.4vw,46px)] italic tracking-tight text-ink-70">
          {t}
          <span className="text-[11px] not-italic text-gold">◆</span>
        </span>
      ))}
    </motion.div>
  )
}

export default function Ticker() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const items = [...TICKER_PHRASES, ...TICKER_PHRASES, ...TICKER_PHRASES]
  return (
    <div ref={ref} className="relative z-10 flex flex-col gap-3 overflow-hidden border-y border-gold/25 bg-surface py-7" role="img" aria-label={TICKER_PHRASES.join(' · ')}>
      <Row progress={scrollYProgress} dir={1} items={items} />
      <Row progress={scrollYProgress} dir={-1} items={[...items].reverse()} />
    </div>
  )
}
