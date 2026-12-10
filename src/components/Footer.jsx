import { INSTAGRAM_URL, WHATSAPP_NUMBER, STORE_NAME } from '../config/store'
import { InstagramIcon, WhatsAppIcon } from './icons'
import { Logo } from './Navbar'

export default function Footer() {
  const wa = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(`Hola ${STORE_NAME}, quiero más información.`)}`
  return (
    <footer className="border-t border-line py-12">
      <div className="wrap flex flex-col items-center gap-6 text-center">
        <Logo />
        <div className="flex gap-3">
          <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" aria-label="Instagram"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-line transition-colors hover:border-ink"><InstagramIcon /></a>
          <a href={wa} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-line transition-colors hover:border-ink"><WhatsAppIcon /></a>
        </div>
        <p className="text-[13px] text-ink-40">© {new Date().getFullYear()} {STORE_NAME} — Hecho a mano en Colombia.</p>
      </div>
    </footer>
  )
}
