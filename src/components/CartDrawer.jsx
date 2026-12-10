import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useUI } from '../store/ui'
import { useCart, selectTotal, selectCount } from '../store/cart'
import { formatCOP, hasPrice, priceLabel } from '../utils/format'
import { buildWhatsAppUrl } from '../utils/whatsapp'
import SafeImg from './SafeImg'
import { CloseIcon, MinusIcon, PlusIcon, TrashIcon, WhatsAppIcon } from './icons'

const DRAWER = [0.32, 0.72, 0, 1]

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
          <motion.div
            className="absolute inset-0 bg-ink/25"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: DRAWER }}
            onClick={() => setOpen(false)}
          />
          <motion.aside
            role="dialog" aria-modal="true" aria-label="Carrito"
            initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
            transition={{ duration: 0.5, ease: DRAWER }}
            className="glass absolute bottom-2 right-2 top-2 flex w-[calc(100%-16px)] max-w-[440px] flex-col overflow-hidden rounded-panel"
          >
            <header className="flex items-center justify-between border-b border-line px-6 py-5">
              <h2 className="text-[26px]">
                Tu <em className="accent pr-[.06em]">selección</em> <span className="num ml-1 text-[12px] text-ink-50">({String(count).padStart(2, '0')})</span>
              </h2>
              <button onClick={() => setOpen(false)} aria-label="Cerrar carrito" className="icon-btn -mr-2"><CloseIcon /></button>
            </header>

            {items.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-6 px-8 text-center">
                <p className="font-display text-xl italic text-ink-60">Tu carrito está vacío.</p>
                <a href="#catalogo" onClick={() => setOpen(false)} className="btn btn-ghost">Explorar piezas</a>
              </div>
            ) : (
              <>
                <ul className="flex-1 divide-y divide-line overflow-y-auto px-6">
                  {items.map((it) => (
                    <li key={it.id} className="flex gap-4 py-5">
                      <div className="h-[100px] w-[80px] flex-none overflow-hidden rounded-ui bg-raised ring-1 ring-gold/25">
                        <SafeImg src={it.imagen} alt="" className="h-full w-full object-cover" />
                      </div>
                      <div className="flex min-w-0 flex-1 flex-col">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="font-mono text-[10.5px] uppercase tracking-[.16em] text-ink-50">{it.categoria} · {it.id}</p>
                            <p className="mt-0.5 truncate font-display text-[18px] tracking-tight">{it.nombre}</p>
                          </div>
                          <button onClick={() => remove(it.id)} aria-label={`Eliminar ${it.nombre}`} className="icon-btn -mr-2 -mt-1 h-8 w-8 text-ink-50"><TrashIcon /></button>
                        </div>
                        <p className="num mt-1 text-[12.5px] text-ink-60">{priceLabel(it.precio)}</p>
                        <div className="mt-auto flex items-center justify-between pt-2">
                          <div className="flex items-center rounded-full border border-line">
                            <button onClick={() => dec(it.id)} aria-label="Restar" className="icon-btn h-8 w-8 disabled:opacity-30" disabled={it.qty <= 1}><MinusIcon /></button>
                            <span className="num w-7 text-center text-[13px]">{it.qty}</span>
                            <button onClick={() => inc(it.id)} aria-label="Sumar" className="icon-btn h-8 w-8 disabled:opacity-30" disabled={it.stock != null && it.qty >= it.stock}><PlusIcon /></button>
                          </div>
                          <p className="num text-[14px] text-ink">{hasPrice(it.precio) ? formatCOP(it.precio * it.qty) : 'A consultar'}</p>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
                <footer className="border-t border-line bg-raised/50 px-6 pb-[max(20px,env(safe-area-inset-bottom))] pt-5">
                  <div className="mb-1 flex items-baseline justify-between">
                    <span className="font-mono text-[11px] uppercase tracking-[.18em] text-ink-60">Subtotal</span>
                    <span className="num text-[22px] text-ink">{items.every((i) => hasPrice(i.precio)) ? formatCOP(total) : total > 0 ? `${formatCOP(total)} +` : 'A consultar'}</span>
                  </div>
                  <p className="mb-4 text-[12px] text-ink-50">Precio final, envío y pago se coordinan por WhatsApp.</p>
                  <button onClick={checkout} className="btn btn-solid w-full"><WhatsAppIcon /> Finalizar pedido por WhatsApp</button>
                </footer>
              </>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  )
}
