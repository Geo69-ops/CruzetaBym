import { AnimatePresence, motion } from 'framer-motion'
import { lenis } from './ScrollFx'
import { CATEGORIES } from '../config/store'
import { useUI } from '../store/ui'
import { useCart, selectCount } from '../store/cart'
import { BagIcon, CubeIcon, GridIcon } from './icons'

export function Logo({ className = '' }) {
  return (
    <a href="#top" className={`group flex items-center gap-2 whitespace-nowrap text-ink ${className}`} aria-label="Cruzeta by M, inicio">
      {/* Cruz de la marca */}
      <svg viewBox="0 0 24 24" className="h-4 w-4 flex-none text-gold-dark transition-transform duration-700 ease-out-quart group-hover:rotate-90 md:h-5 md:w-5" aria-hidden="true">
        <path d="M12 2v20M2 12h20" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        <circle cx="12" cy="12" r="2.6" fill="#C9A227" />
      </svg>
      <span className="font-display text-[18px] leading-none tracking-[.14em] md:text-[25px] md:tracking-[.16em]">CRUZETA</span>
      <span className="font-script text-[19px] leading-none text-gold-dark md:text-[26px]">by M</span>
    </a>
  )
}

function CategoryChips({ className = '' }) {
  const category = useUI((s) => s.category)
  const setCategory = useUI((s) => s.setCategory)
  return (
    <div className={`no-scrollbar flex gap-0.5 overflow-x-auto ${className}`} role="tablist" aria-label="Categorías">
      {CATEGORIES.map((c) => (
        <button key={c} role="tab" aria-selected={category === c} onClick={() => setCategory(c)} className={`chip ${category === c ? 'chip-active' : ''}`}>
          {c}
        </button>
      ))}
    </div>
  )
}

export default function Navbar({ canShowroom = true }) {
  const view = useUI((s) => s.view)
  const setView = useUI((s) => s.setView)
  const setCartOpen = useUI((s) => s.setCartOpen)
  const count = useCart(selectCount)

  const switchView = (v) => {
    setView(v)
    if (lenis) lenis.scrollTo(0, { duration: 1.4 })
    else window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const seg = (active) =>
    `flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[12px] transition-colors duration-200 ${active ? 'bg-gold-pale/70 text-ink' : 'text-ink-60 link-hover'}`

  const viewToggle = (
              <div className="flex rounded-full border border-line p-0.5" role="group" aria-label="Vista">
                <button onClick={() => switchView('showroom')} aria-pressed={view === 'showroom'} className={seg(view === 'showroom')}>
                  <CubeIcon /><span className="hidden lg:inline">Showroom 3D</span>
                </button>
                <button onClick={() => switchView('grid')} aria-pressed={view === 'grid'} className={seg(view === 'grid')}>
                  <GridIcon /><span className="hidden lg:inline">Catálogo</span>
                </button>
              </div>
  )

  return (
    <header id="top" className="pointer-events-none fixed inset-x-0 top-0 z-40 px-3 pt-3 md:px-6 md:pt-4">
      <nav className="glass pointer-events-auto mx-auto flex max-w-site flex-col gap-1.5 rounded-panel px-3 py-2 md:grid md:h-[64px] md:grid-cols-[1fr_auto_1fr] md:items-center md:gap-4 md:py-0 md:pl-3 md:pr-2.5">
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 md:contents">
          <div className="justify-self-start md:hidden">{canShowroom && viewToggle}</div>
          <CategoryChips className="hidden min-w-0 justify-start md:flex" />
          <Logo className="justify-self-center" />
          <div className="flex flex-none items-center justify-self-end gap-1.5">
            {canShowroom && <div className="hidden md:block">{viewToggle}</div>}
            <button onClick={() => setCartOpen(true)} aria-label={`Abrir carrito, ${count} piezas`} className="icon-btn relative border border-line">
              <BagIcon />
              <AnimatePresence>
                {count > 0 && (
                  <motion.span
                    key={count}
                    initial={{ scale: 0.6, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.6, opacity: 0 }}
                    transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
                    className="num absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-brass px-1 text-[10px] font-medium text-ivory"
                  >
                    {count}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          </div>
        </div>
        <CategoryChips className="-mx-1 px-1 pb-0.5 md:hidden" />
      </nav>
    </header>
  )
}
