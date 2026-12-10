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
    <section id="instagram" className="relative z-10 scroll-mt-28 border-t border-line bg-obsidian py-24 md:py-32">
      <div className="wrap">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          transition={{ duration: 0.6, ease: [0.23, 1, 0.32, 1] }} className="mx-auto mb-12 max-w-[640px] text-center">
          <span className="eyebrow">Comunidad</span>
          <h2 className="mt-4 text-[clamp(34px,4.6vw,60px)]">Desde nuestro <em className="accent pr-[.06em]">Instagram</em></h2>
          <p className="mt-5 text-[15.5px] leading-[1.7] text-zinc-400">Lo último de la marca, directo desde el taller.</p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.08, ease: [0.23, 1, 0.32, 1] }}
          className="glass relative mx-auto max-w-[960px] rounded-panel p-5 md:p-9">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <span className="flex items-center gap-2 text-[13.5px] text-zinc-400">
              <InstagramIcon /> Síguenos en <b className="font-mono font-medium text-bone">{INSTAGRAM_HANDLE}</b>
            </span>
            <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm">Abrir Instagram</a>
          </div>
          {ELFSIGHT_APP_ID ? (
            <div className={`elfsight-app-${ELFSIGHT_APP_ID}`} data-elfsight-app-lazy />
          ) : (
            <p className="py-10 text-center font-display italic text-zinc-500">Configura ELFSIGHT_APP_ID en src/config/store.js</p>
          )}
        </motion.div>
      </div>
    </section>
  )
}
