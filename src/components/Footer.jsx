import { INSTAGRAM_URL, WHATSAPP_NUMBER, STORE_NAME } from '../config/store'
import { InstagramIcon, WhatsAppIcon } from './icons'
import { Logo } from './Navbar'

export default function Footer() {
  const wa = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(`Hola ${STORE_NAME}, quiero más información.`)}`
  return (
    <footer className="relative z-10 border-t border-line bg-obsidian py-14">
      <div className="wrap flex flex-col items-center gap-7 text-center">
        <Logo />
        <div className="flex gap-2">
          <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="icon-btn border border-line"><InstagramIcon /></a>
          <a href={wa} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" className="icon-btn border border-line"><WhatsAppIcon /></a>
        </div>
        <p className="font-mono text-[11px] uppercase tracking-[.16em] text-zinc-500">
          © {new Date().getFullYear()} {STORE_NAME} · Hecho a mano en Colombia
        </p>
      </div>
    </footer>
  )
}
