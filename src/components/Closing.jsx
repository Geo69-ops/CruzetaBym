import { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { WHATSAPP_NUMBER, STORE_NAME } from '../config/store'
import { WhatsAppIcon } from './icons'

// Cierre: una sola palabra gigante que es el botón de WhatsApp
export default function Closing() {
  const ref = useRef(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'center 0.6'] })
  const scale = useTransform(scrollYProgress, [0, 1], [0.86, 1])
  const wa = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(`Hola ${STORE_NAME} ✨ Tengo una pieza en mente.`)}`
  return (
    <section ref={ref} id="escribenos" className="on-sand relative z-10 overflow-hidden bg-sand py-24 text-center md:py-36" aria-label="Escríbenos">
      <div className="wrap">
        <p className="font-display text-[20px] italic text-ink md:text-[26px]">¿Tienes una pieza en mente?</p>
        <motion.div style={reduced ? undefined : { scale }} className="mt-7 md:mt-10">
          <a
            href={wa} target="_blank" rel="noopener noreferrer" data-press
            aria-label="Escríbenos por WhatsApp"
            className="closing-pill bevel inline-flex max-w-full items-center justify-center rounded-full px-[.42em] pb-[.3em] pt-[.16em] font-display text-[clamp(48px,14.5vw,184px)] leading-[1.05] tracking-tighter text-ink"
          >
            escríbenos
          </a>
        </motion.div>
        <p className="mt-7 inline-flex items-center gap-2 text-[14.5px] text-ink-60 md:mt-10">
          <WhatsAppIcon /> Te ayudamos por WhatsApp.
        </p>
      </div>
    </section>
  )
}
