import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { ELFSIGHT_APP_ID, INSTAGRAM_URL, INSTAGRAM_HANDLE } from '../config/store'
import { InstagramIcon } from './icons'

export default function Instagram() {
  useEffect(() => {
    if (!ELFSIGHT_APP_ID || document.querySelector('script[data-elfsight]')) return
    const s = document.createElement('script')
    s.src = 'https://elfsightcdn.com/platform.js'
    s.async = true
    s.dataset.elfsight = '1'
    document.body.appendChild(s)
  }, [])

  return (
    <section id="instagram" className="scroll-mt-28 bg-cream2/60 py-20 md:py-28">
      <div className="wrap">
        <motion.div initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }} className="mx-auto mb-10 max-w-[640px] text-center">
          <span className="eyebrow">Comunidad</span>
          <h2 className="mt-3 text-[clamp(28px,3.6vw,42px)]">Desde nuestro <em className="accent">Instagram</em></h2>
          <p className="mt-4 text-[15.5px] leading-[1.7] text-ink-70">Lo último de la marca, directo desde el taller.</p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="relative mx-auto max-w-[960px] rounded-[18px] border border-ink/[.08] p-5 shadow-[0_30px_60px_-30px_rgba(10,10,10,.18)] md:p-9"
          style={{
            background: 'linear-gradient(160deg, rgba(10,10,10,.03), rgba(201,162,39,.07))',
            backdropFilter: 'blur(14px)', WebkitBackdropFilter: 'blur(14px)',
          }}>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <span className="flex items-center gap-2 text-[13.5px] text-ink-70">
              <InstagramIcon /> Síguenos en <b className="font-medium text-ink">{INSTAGRAM_HANDLE}</b>
            </span>
            <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm"><span>Abrir Instagram</span></a>
          </div>
          {ELFSIGHT_APP_ID ? (
            <div className={`elfsight-app-${ELFSIGHT_APP_ID}`} data-elfsight-app-lazy />
          ) : (
            <p className="py-10 text-center font-serif italic text-ink-40">Configura ELFSIGHT_APP_ID en src/config/store.js</p>
          )}
        </motion.div>
      </div>
    </section>
  )
}
