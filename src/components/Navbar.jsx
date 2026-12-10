import { useEffect, useState } from 'react'
import { CATEGORIES } from '../config/store'
import { useUI } from '../store/ui'
import { useCart, selectCount } from '../store/cart'
import { BagIcon, CubeIcon, GridIcon } from './icons'

export function Logo({ className = '' }) {
  return (
    <a href="#top" className={`font-serif text-[19px] tracking-[.08em] ${className}`} aria-label="Cruzeta by M — inicio">
      CRUZETA <em className="accent text-[17px] tracking-normal">by M</em>
    </a>
  )
}

function CategoryChips({ className = '' }) {
  const category = useUI((s) => s.category)
  const setCategory = useUI((s) => s.setCategory)
  return (
    <div className={`no-scrollbar flex gap-1.5 overflow-x-auto ${className}`} role="tablist" aria-label="Categorías">
      {CATEGORIES.map((c) => (
        <button key={c} role="tab" aria-selected={category === c} onClick={() => setCategory(c)}
          className={`chip ${category === c ? 'chip-active' : ''}`}>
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
  const [bump, setBump] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    if (!count) return
    setBump(true)
    const t = setTimeout(() => setBump(false), 450)
    return () => clearTimeout(t)
  }, [count])

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  const switchView = (v) => {
    setView(v)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <header id="top" className="pointer-events-none fixed inset-x-0 top-0 z-40 px-3 pt-3 md:px-6 md:pt-4">
      <nav className={`glass pointer-events-auto mx-auto flex max-w-site flex-col gap-2 rounded-[14px] px-4 py-2.5 transition-shadow md:flex-row md:items-center md:gap-6 md:px-5 ${scrolled ? 'shadow-[0_14px_40px_-22px_rgba(10,10,10,.4)]' : ''}`}>
        <div className="flex items-center justify-between gap-3 md:contents">
          <Logo />
          <CategoryChips className="hidden flex-1 justify-center md:flex" />
          <div className="flex items-center gap-2">
            {canShowroom && (
              <div className="flex rounded-full border border-line p-0.5" role="group" aria-label="Vista">
                <button onClick={() => switchView('showroom')} aria-pressed={view === 'showroom'}
                  className={`flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[12px] transition-colors ${view === 'showroom' ? 'bg-ink text-cream' : 'text-ink-70 hover:text-ink'}`}>
                  <CubeIcon /><span className="hidden lg:inline">Showroom 3D</span>
                </button>
                <button onClick={() => switchView('grid')} aria-pressed={view === 'grid'}
                  className={`flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[12px] transition-colors ${view === 'grid' ? 'bg-ink text-cream' : 'text-ink-70 hover:text-ink'}`}>
                  <GridIcon /><span className="hidden lg:inline">Catálogo</span>
                </button>
              </div>
            )}
            <button onClick={() => setCartOpen(true)} aria-label={`Abrir carrito, ${count} piezas`}
              className={`relative flex h-10 w-10 items-center justify-center rounded-full border border-line transition-transform hover:border-ink ${bump ? 'scale-110' : ''}`}>
              <BagIcon />
              {count > 0 && (
                <span className="absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-brass px-1 text-[10.5px] font-semibold text-ink">
                  {count}
                </span>
              )}
            </button>
          </div>
        </div>
        <CategoryChips className="-mx-1 px-1 md:hidden" />
      </nav>
    </header>
  )
}
