import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { scrollToEl, scrollToTop } from './ScrollFx'
import { CATEGORIES } from '../config/store'
import { useUI } from '../store/ui'
import { useCart, selectCount } from '../store/cart'
import { BagIcon, CubeIcon, GridIcon } from './icons'
import BrandMark from './BrandMark'

export function Logo({ className = '' }) {
  return (
    <a href="#top" className={`group flex min-w-[44px] items-center justify-center ${className}`} aria-label="Cruzeta by M, inicio">
      <BrandMark className="h-[44px] w-auto transition-transform duration-700 ease-out-quart group-hover:-translate-y-0.5 md:h-[54px]" stroke={2} />
    </a>
  )
}

// Con la sala 3D a la vista el filtro cambia sus piezas; más abajo, lleva a los resultados
function scrollToResults() {
  requestAnimationFrame(() => requestAnimationFrame(() => {
    const el = document.getElementById('catalogo')
    const room = document.getElementById('showroom')
    if (!el || (room && room.getBoundingClientRect().bottom > 200)) return
    scrollToEl(el, { duration: 1.1 })
  }))
}

// En celular la fila de categorías se esconde al bajar y vuelve al subir
function useHideOnScroll() {
  const [hidden, setHidden] = useState(false)
  useEffect(() => {
    let last = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      if (Math.abs(y - last) < 8) return
      setHidden(y > last && y > 320)
      last = y
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  return hidden
}

function CategoryChips({ className = '' }) {
  const category = useUI((s) => s.category)
  const setCategory = useUI((s) => s.setCategory)
  const pick = (c) => { setCategory(c); scrollToResults() }
  return (
    <div className={`no-scrollbar flex gap-0.5 overflow-x-auto ${className}`} role="tablist" aria-label="Categorías">
      {CATEGORIES.map((c) => (
        <button key={c} role="tab" aria-selected={category === c} onClick={() => pick(c)} className={`chip ${category === c ? 'chip-active' : ''}`}>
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
  const chipsHidden = useHideOnScroll()

  const switchView = (v) => {
    setView(v)
    scrollToTop()
  }

  const seg = (active) =>
    `flex h-9 min-w-[40px] items-center justify-center gap-1.5 rounded-full px-2.5 text-[12px] md:h-auto md:min-w-0 md:py-1.5 transition-colors duration-200 ${active ? 'bg-gold-pale/70 text-ink' : 'text-ink-60 link-hover'}`

  const viewToggle = (
              <div className="flex rounded-full border border-line p-0.5" role="group" aria-label="Vista">
                <button onClick={() => switchView('showroom')} aria-label="Ver con la sala de proyección 3D" aria-pressed={view === 'showroom'} className={seg(view === 'showroom')}>
                  <CubeIcon /><span className="hidden lg:inline">Proyección</span>
                </button>
                <button onClick={() => switchView('grid')} aria-label="Ver con portada simple" aria-pressed={view === 'grid'} className={seg(view === 'grid')}>
                  <GridIcon /><span className="hidden lg:inline">Portada simple</span>
                </button>
              </div>
  )

  return (
    <header id="top" className="pointer-events-none fixed inset-x-0 top-0 z-40 px-3 pt-3 md:px-6 md:pt-4">
      <nav className={`glass ${view === 'showroom' ? '!bg-surface/95' : '!bg-surface/80'} pointer-events-auto mx-auto flex max-w-site flex-col rounded-panel transition-[row-gap] duration-300 ${chipsHidden ? 'gap-0' : 'gap-1.5'} px-3 py-2 md:grid md:h-[64px] md:grid-cols-[1fr_auto_1fr] md:items-center md:gap-4 md:py-0 md:pl-3 md:pr-2.5`}>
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
        <div className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out md:hidden ${chipsHidden ? 'grid-rows-[0fr] opacity-0' : 'grid-rows-[1fr] opacity-100'}`} aria-hidden={chipsHidden || undefined}>
          <div className="min-h-0 overflow-hidden">
            <CategoryChips className="-mx-1 px-1 pb-0.5 [mask-image:linear-gradient(90deg,#000_88%,transparent)]" />
          </div>
        </div>
      </nav>
    </header>
  )
}
