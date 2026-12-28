import { waUrl } from '../config/oficial'
import { INSTAGRAM_URL, STORE_NAME, EMAIL, PHONE_DISPLAY, CITY } from '../config/store'
import { InstagramIcon, WhatsAppIcon, MailIcon } from './icons'
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import BrandMark from './BrandMark'
import SafeBoundary from './three/SafeBoundary'
import { hasWebGL } from '../utils/webgl'

const LogoStage = lazy(() => import('./three/LogoStage'))

// Cierre de la página: el logo en 3D (se monta solo al acercarse; si no hay WebGL, en vector)
function FooterLogo() {
  const ref = useRef(null)
  const [near, setNear] = useState(false)
  const [visible, setVisible] = useState(false)
  const reduced = useReducedMotion()
  const webgl = useRef(hasWebGL()).current
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => { setVisible(e.isIntersecting); if (e.isIntersecting) setNear(true) }, { rootMargin: '300px 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  const fallback = <BrandMark className="h-full w-auto" stroke={1.6} />
  return (
    <div ref={ref} className="relative mx-auto flex h-[220px] w-[200px] items-center justify-center md:h-[260px] md:w-[240px]" aria-label="Logo de Cruzeta by M" role="img">
      {webgl && near ? (
        <SafeBoundary fallback={fallback}>
          <Suspense fallback={fallback}><LogoStage reduced={!!reduced} active={visible} /></Suspense>
        </SafeBoundary>
      ) : fallback}
    </div>
  )
}

export default function Footer() {
  const wa = waUrl(`Hola ${STORE_NAME}, quiero más información.`)
  return (
    <footer className="relative z-10 border-t border-line bg-ivory pb-[max(104px,calc(env(safe-area-inset-bottom)+88px))] pt-14 md:pb-[max(40px,env(safe-area-inset-bottom))]">
      <div className="wrap flex flex-col items-center gap-6 text-center">
        <FooterLogo />
        <p className="-mt-2 font-display text-[20px] tracking-[.18em] text-ink">CRUZETA <em className="font-script text-[22px] not-italic tracking-normal text-gold-dark">by M</em></p>
        <div className="flex gap-2">
          <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="icon-btn bevel h-11 w-11"><InstagramIcon /></a>
          <a href={wa} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" className="icon-btn bevel h-11 w-11"><WhatsAppIcon /></a>
          <a href={`mailto:${EMAIL}`} aria-label="Correo" className="icon-btn bevel h-11 w-11"><MailIcon /></a>
        </div>
        <div className="flex flex-col items-center text-[13.5px] text-ink-60 sm:flex-row sm:gap-4">
          <a href={wa} target="_blank" rel="noopener noreferrer" className="num link-hover inline-block py-2.5 transition-colors sm:py-0">{PHONE_DISPLAY}</a>
          <a href={`mailto:${EMAIL}`} className="link-hover inline-block py-2.5 transition-colors sm:py-0">{EMAIL}</a>
          <span>{CITY}</span>
        </div>
        <nav aria-label="Páginas" className="flex flex-wrap justify-center gap-x-5 text-[13.5px] text-ink-60">
          {[['bolsos/', 'Bolsos'], ['mochilas/', 'Mochilas'], ['accesorios/', 'Accesorios'], ['casquettes/', 'Casquettes'], ['bolsos-de-murano/', 'Bolsos de murano'], ['bisuteria-en-murano/', 'Bisutería en murano'], ['regalos-para-mujer/', 'Regalos para mujer'], ['nosotros', 'Nosotros'], ['envios-y-cambios', 'Envíos y cambios'], ['contacto', 'Contacto']].map(([r, t]) => (
            <a key={r} href={`${import.meta.env.BASE_URL}${r}`} className="link-hover inline-block py-2.5">{t}</a>
          ))}
        </nav>
        <a href={`${import.meta.env.BASE_URL}politica-de-datos.html`} target="_blank" rel="noopener" className="link-hover inline-block py-2.5 text-[13.5px] text-ink-60 underline underline-offset-4">Política de tratamiento de datos</a>
        <p className="font-mono text-[10.5px] uppercase tracking-[.16em] text-ink-50">
          © {new Date().getFullYear()} {STORE_NAME} · Hecho a mano en Colombia
        </p>
      </div>
    </footer>
  )
}
