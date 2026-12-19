import { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { PURCHASE_STEPS, POLICIES, FAQ, WHATSAPP_NUMBER, STORE_NAME, INSTAGRAM_URL } from '../config/store'
import { WhatsAppIcon, InstagramIcon } from './icons'

// Marca de la casa (catálogo): cruz + aguja con hilo
export function NeedleMark({ className = 'h-14 w-6' }) {
  return (
    <svg viewBox="0 0 24 64" fill="none" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" className={className} aria-hidden="true">
      <path d="M12 2v14M7 7h10" />
      <path d="M12 16v44" />
      <ellipse cx="12" cy="22" rx="1.3" ry="3" />
      <path d="M12 22c-6 4-7 12-2 17s6 12 0 18" />
    </svg>
  )
}

function Step({ i, n, step, progress }) {
  const a = i / n
  const opacity = useTransform(progress, [a - 0.05, a + 0.12], [0.25, 1])
  const y = useTransform(progress, [a - 0.05, a + 0.12], [24, 0])
  return (
    <motion.li style={{ opacity, y }} className="relative pl-14 md:pl-0 md:pt-14">
      <span className="bevel absolute left-0 top-0 flex h-10 w-10 items-center justify-center rounded-full font-display text-[17px] text-gold-dark">
        {i + 1}
      </span>
      <h3 className="text-[22px] md:text-[24px]">{step.title}</h3>
      <p className="mt-2 max-w-[34ch] text-[14.5px] leading-[1.7] text-ink-60">{step.text}</p>
    </motion.li>
  )
}

// Cómo comprar (scroll: la línea dorada se llena y cada paso se enciende)
export default function HowToBuy() {
  const ref = useRef(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.55'] })
  const fill = useTransform(scrollYProgress, [0, 1], [0, 1])
  const wa = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(`Hola ${STORE_NAME} ✨ Quiero hacer un pedido.`)}`

  return (
    <section id="como-comprar" className="relative z-10 scroll-mt-28 border-t border-line bg-surface py-24 md:py-32">
      <div className="wrap">
        <div className="flex flex-col items-start gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="eyebrow">Proceso de compra</span>
            <h2 className="mt-4 text-[clamp(34px,4.6vw,60px)]">
              Tu pieza, <em className="accent pr-[.06em]">hecha para ti</em>
            </h2>
          </div>
          <div className="flex flex-wrap gap-2">
            <a href={wa} target="_blank" rel="noopener noreferrer" className="btn btn-solid"><WhatsAppIcon /> Pedir por WhatsApp</a>
            <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="btn btn-ghost"><InstagramIcon /> DM en Instagram</a>
          </div>
        </div>

        <div ref={ref} className="relative mt-14 md:mt-20">
          {/* Hilo dorado: vertical en móvil, horizontal en desktop */}
          <div className="absolute bottom-2 left-5 top-2 w-px bg-line md:inset-x-0 md:bottom-auto md:left-0 md:top-5 md:h-px md:w-auto" aria-hidden="true">
            <motion.div
              style={reduced ? undefined : { scaleY: fill }}
              className="h-full w-full origin-top bg-[linear-gradient(180deg,#866619,#D9BC6E)] md:hidden"
            />
            <motion.div
              style={reduced ? undefined : { scaleX: fill }}
              className="hidden h-full w-full origin-left bg-[linear-gradient(90deg,#866619,#D9BC6E)] md:block"
            />
          </div>
          <ol className="relative grid gap-12 md:grid-cols-4 md:gap-8">
            {PURCHASE_STEPS.map((s, i) => (
              reduced
                ? <li key={s.title} className="relative pl-14 md:pl-0 md:pt-14"><h3 className="text-[22px]">{s.title}</h3><p className="mt-2 text-[14.5px] text-ink-60">{s.text}</p></li>
                : <Step key={s.title} i={i} n={PURCHASE_STEPS.length} step={s} progress={scrollYProgress} />
            ))}
          </ol>
        </div>

        <h3 id="preguntas" className="mt-20 scroll-mt-28 text-[clamp(26px,3vw,36px)] md:mt-24">Preguntas <em className="accent pr-[.06em]">frecuentes</em></h3>
        <div className="mt-8 grid items-start gap-3 md:grid-cols-3">
          {[...FAQ, ...POLICIES].map((p) => (
            <details key={p.title} className="bevel group rounded-panel p-0 [--bevel-fill:#FAF7F0]">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-6 py-5 [&::-webkit-details-marker]:hidden">
                <span className="font-display text-[20px]">{p.title}</span>
                <span className="text-[20px] leading-none text-gold-dark transition-transform duration-300 group-open:rotate-45">+</span>
              </summary>
              <div className="grid gap-3 px-6 pb-6 text-[14px] leading-[1.7] text-ink-60">
                {p.body.map((t) => <p key={t.slice(0, 16)}>{t}</p>)}
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
