import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { ELFSIGHT_APP_ID, INSTAGRAM_URL, INSTAGRAM_HANDLE } from '../config/store'
import { InstagramIcon } from './icons'
import TypeTitle from './TypeTitle'

// El widget va en un marco aislado: es código de un tercero y dentro de la página podría cambiar
// los enlaces de WhatsApp. Solo nos dice su altura.
function Feed() {
  const ref = useRef(null)
  const [alto, setAlto] = useState(420)
  useEffect(() => {
    const on = (e) => {
      const h = e.data?.cbmAlto
      if (e.source === ref.current?.contentWindow && Number.isFinite(h) && h > 100) setAlto(Math.min(h, 2400))
    }
    window.addEventListener('message', on)
    return () => window.removeEventListener('message', on)
  }, [])
  return (
    <iframe ref={ref} src={`${import.meta.env.BASE_URL}instagram.html`} title="Publicaciones de Instagram de Cruzeta by M" loading="lazy"
      sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox" className="block w-full border-0" style={{ height: alto }} />
  )
}

export default function Instagram() {
  return (
    <section id="instagram" className="relative z-10 border-t border-line bg-surface py-24 md:py-32">
      <div className="wrap">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          transition={{ duration: 0.6, ease: [0.23, 1, 0.32, 1] }} className="mx-auto mb-12 max-w-[640px] text-center">
          <span className="eyebrow">Comunidad</span>
          <TypeTitle className="mt-4 text-[clamp(34px,4.6vw,60px)]" parts={['Desde nuestro ', ['Instagram']]} />
          <p className="mt-5 text-[15.5px] leading-[1.7] text-ink-60">Lo último de la marca, directo desde el taller.</p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.08, ease: [0.23, 1, 0.32, 1] }}
          className="glass relative mx-auto max-w-[960px] rounded-panel p-5 md:p-9">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <span className="flex items-center gap-2 text-[13.5px] text-ink-60">
              <InstagramIcon /> Síguenos en <b className="font-mono font-medium text-ink">{INSTAGRAM_HANDLE}</b>
            </span>
            <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm">Abrir Instagram</a>
          </div>
          {ELFSIGHT_APP_ID && <Feed />}
        </motion.div>
      </div>
    </section>
  )
}
