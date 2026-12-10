import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useUI } from '../store/ui'
import { useCart, selectTotal, selectCount } from '../store/cart'
import { formatCOP } from '../utils/format'
import { buildWhatsAppUrl } from '../utils/whatsapp'
import SafeImg from './SafeImg'
import { CloseIcon, MinusIcon, PlusIcon, TrashIcon, WhatsAppIcon } from './icons'

export default function CartDrawer() {
  const open = useUI((s) => s.cartOpen)
  const setOpen = useUI((s) => s.setCartOpen)
  const { items, inc, dec, remove } = useCart()
  const total = useCart(selectTotal)
  const count = useCart(selectCount)

  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = '' }
  }, [open, setOpen])

  const checkout = () => window.open(buildWhatsAppUrl(items), '_blank', 'noopener,noreferrer')

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[60]">
          <motion.div className="absolute inset-0 bg-ink/30" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} />
          <motion.aside role="dialog" aria-modal="true" aria-label="Carrito"
            initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="absolute right-0 top-0 flex h-[100dvh] w-full max-w-[440px] flex-col bg-cream shadow-2xl">
            <header className="flex items-center justify-between border-b border-line px-6 py-5">
              <h2 className="text-[24px]">Tu <em className="accent">selección</em> <span className="font-sans text-[13px] text-ink-40">({count})</span></h2>
              <button onClick={() => setOpen(false)} aria-label="Cerrar carrito" className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-cream2"><CloseIcon /></button>
            </header>

            {items.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-5 px-8 text-center">
                <p className="font-serif text-xl italic text-ink-40">Tu carrito está vacío.</p>
                <a href="#catalogo" onClick={() => setOpen(false)} className="btn btn-ghost"><span>Explorar piezas</span></a>
              </div>
            ) : (
              <>
                <ul className="flex-1 divide-y divide-line overflow-y-auto px-6">
                  {items.map((it) => (
                    <li key={it.id} className="flex gap-4 py-5">
                      <div className="h-[100px] w-[80px] flex-none overflow-hidden rounded-sub bg-cream2">
                        <SafeImg src={it.imagen} alt="" className="h-full w-full object-cover" />
                      </div>
                      <div className="flex min-w-0 flex-1 flex-col">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-[11px] uppercase tracking-[.14em] text-ink-40">{it.categoria}</p>
                            <p className="truncate font-serif text-[17px]">{it.nombre}</p>
                          </div>
                          <button onClick={() => remove(it.id)} aria-label={`Eliminar ${it.nombre}`} className="p-1 text-ink-40 hover:text-ink"><TrashIcon /></button>
                        </div>
                        <p className="mt-1 text-[13px] text-ink-70">{formatCOP(it.precio)}</p>
                        <div className="mt-auto flex items-center justify-between pt-2">
                          <div className="flex items-center rounded-sub border border-line">
                            <button onClick={() => dec(it.id)} aria-label="Restar" className="flex h-8 w-8 items-center justify-center hover:bg-cream2 disabled:opacity-30" disabled={it.qty <= 1}><MinusIcon /></button>
                            <span className="w-8 text-center text-[13px] tabular-nums">{it.qty}</span>
                            <button onClick={() => inc(it.id)} aria-label="Sumar" className="flex h-8 w-8 items-center justify-center hover:bg-cream2 disabled:opacity-30" disabled={it.stock != null && it.qty >= it.stock}><PlusIcon /></button>
                          </div>
                          <p className="text-[14px] font-medium tabular-nums">{formatCOP(it.precio * it.qty)}</p>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
                <footer className="border-t border-line bg-cream2/60 px-6 pb-[max(20px,env(safe-area-inset-bottom))] pt-5">
                  <div className="mb-1 flex items-baseline justify-between">
                    <span className="text-[13px] uppercase tracking-[.14em] text-ink-70">Subtotal</span>
                    <span className="font-serif text-[26px] tabular-nums">{formatCOP(total)}</span>
                  </div>
                  <p className="mb-4 text-[12px] text-ink-40">Envío y pago se coordinan por WhatsApp.</p>
                  <button onClick={checkout} className="btn btn-solid w-full"><span className="flex items-center gap-2"><WhatsAppIcon /> Finalizar pedido por WhatsApp</span></button>
                </footer>
              </>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  )
}
