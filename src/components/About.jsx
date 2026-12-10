import { motion } from 'framer-motion'
import { BRAND, WHATSAPP_NUMBER, STORE_NAME } from '../config/store'
import { WhatsAppIcon } from './icons'
import { ScrollWords } from './ScrollFx'

const EASE = [0.23, 1, 0.32, 1]
const fade = (d = 0) => ({
  initial: { opacity: 0, y: 18 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.6, delay: d, ease: EASE },
})

// Conócenos: historia, misión, visión y manifiesto (www.cruzetabym.com/conocenos)
export default function About() {
  const wa = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(`Hola ${STORE_NAME} ✨ Quiero una pieza personalizada.`)}`
  return (
    <section id="conocenos" className="luxe-bg relative z-10 scroll-mt-28 overflow-hidden border-t border-line py-24 md:py-32">
      <div className="wrap grid gap-12 md:grid-cols-[1.05fr_.95fr] md:gap-16">
        <motion.div {...fade()}>
          <span className="eyebrow">Conócenos</span>
          <h2 className="mt-4 text-[clamp(34px,4.6vw,60px)]">
            Estilo con <em className="accent pr-[.06em]">propósito</em>
          </h2>
          <p className="mt-6 font-display text-[21px] italic leading-snug text-ink md:text-[23px]">{BRAND.intro}</p>
          {BRAND.story.map((t) => (
            <p key={t.slice(0, 12)} className="mt-4 max-w-[60ch] text-[15.5px] leading-[1.75] text-ink-60">{t}</p>
          ))}
          <a href={wa} target="_blank" rel="noopener noreferrer" className="btn btn-solid mt-8">
            <WhatsAppIcon /> Diseña tu pieza personalizada
          </a>
        </motion.div>

        <div className="grid content-start gap-4">
          {[
            ['Misión', BRAND.mission],
            ['Visión', BRAND.vision],
          ].map(([k, v], i) => (
            <motion.div key={k} {...fade(0.08 * (i + 1))} className="bevel rounded-panel p-6 md:p-7">
              <p className="eyebrow">{k}</p>
              <p className="mt-3 text-[16px] leading-[1.6] text-ink">{v}</p>
            </motion.div>
          ))}
          <motion.blockquote {...fade(0.24)} className="relative rounded-panel bg-ink p-7 text-ivory md:p-8">
            <p className="font-mono text-[11px] uppercase tracking-[.22em] text-gold-light">Manifiesto</p>
            <ScrollWords className="mt-4 font-display text-[24px] italic leading-[1.25] md:text-[28px]" text={`“${BRAND.manifesto}”`} offset={['start 0.95', 'end 0.6']} />
            <p className="mt-4 text-[13.5px] leading-[1.7] text-ivory/70">
              Piezas de lujo, porque sentirte espectacular no debería ser una excepción, sino tu regla de todos los días.
            </p>
          </motion.blockquote>
        </div>
      </div>
    </section>
  )
}
