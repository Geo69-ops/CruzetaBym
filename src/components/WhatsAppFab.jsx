import { waUrl } from '../config/oficial'
import { useEffect, useState } from 'react'
import { STORE_NAME } from '../config/store'
import { useUI } from '../store/ui'
import { WhatsAppIcon } from './icons'

// Botón flotante de WhatsApp: aparece al salir del showroom (no tapa la espiral)
// y se oculta con el carrito o la ficha abiertos.
export default function WhatsAppFab() {
  const [past, setPast] = useState(false)
  // En el cierre el botón ya es la palabra gigante: no se repite
  const [closing, setClosing] = useState(false)
  useEffect(() => {
    const el = document.getElementById('escribenos')
    if (!el) return
    const io = new IntersectionObserver(([e]) => setClosing(e.isIntersecting), { rootMargin: '0px 0px -25% 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  const busy = useUI((s) => s.cartOpen || !!s.detailId)
  const view = useUI((s) => s.view)
  useEffect(() => {
    const el = document.getElementById('showroom')
    if (!el) { setPast(true); return }
    const io = new IntersectionObserver(([e]) => setPast(!e.isIntersecting), { rootMargin: '-30% 0px 0px 0px', threshold: 0 })
    io.observe(el)
    return () => io.disconnect()
  }, [view])
  const href = waUrl(`Hola ${STORE_NAME} ✨ Quiero asesoría para elegir mi pieza.`)
  const show = past && !busy && !closing
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      tabIndex={show ? undefined : -1}
      aria-hidden={!show}
      aria-label="Escríbenos por WhatsApp"
      className={`fixed bottom-[max(18px,env(safe-area-inset-bottom))] right-4 z-40 flex h-14 items-center gap-2 rounded-full border border-gold-light/50 bg-[#1E1B16] px-4 text-ivory shadow-[0_18px_40px_-14px_rgba(30,27,22,.6)] transition-[opacity,transform] duration-300 ease-out-quart md:right-6 ${show ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-3 opacity-0'}`}
    >
      <WhatsAppIcon />
      <span className="hidden text-[13.5px] sm:inline">Asesoría</span>
    </a>
  )
}
