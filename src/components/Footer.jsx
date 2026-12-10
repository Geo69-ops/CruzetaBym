import { INSTAGRAM_URL, WHATSAPP_NUMBER, STORE_NAME, EMAIL, PHONE_DISPLAY, CITY } from '../config/store'
import { InstagramIcon, WhatsAppIcon, MailIcon } from './icons'
import { Logo } from './Navbar'

export default function Footer() {
  const wa = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(`Hola ${STORE_NAME}, quiero más información.`)}`
  return (
    <footer className="relative z-10 border-t border-line bg-ivory pb-[max(40px,env(safe-area-inset-bottom))] pt-14">
      <div className="wrap flex flex-col items-center gap-6 text-center">
        <Logo />
        <div className="flex gap-2">
          <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="icon-btn bevel h-11 w-11"><InstagramIcon /></a>
          <a href={wa} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" className="icon-btn bevel h-11 w-11"><WhatsAppIcon /></a>
          <a href={`mailto:${EMAIL}`} aria-label="Correo" className="icon-btn bevel h-11 w-11"><MailIcon /></a>
        </div>
        <div className="flex flex-col gap-1 text-[13.5px] text-ink-60 sm:flex-row sm:gap-4">
          <a href={wa} target="_blank" rel="noopener noreferrer" className="num link-hover transition-colors">{PHONE_DISPLAY}</a>
          <a href={`mailto:${EMAIL}`} className="link-hover transition-colors">{EMAIL}</a>
          <span>{CITY}</span>
        </div>
        <p className="font-mono text-[10.5px] uppercase tracking-[.16em] text-ink-50">
          © {new Date().getFullYear()} {STORE_NAME} · Hecho a mano en Colombia
        </p>
      </div>
    </footer>
  )
}
