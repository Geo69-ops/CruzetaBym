import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useUI } from '../store/ui'
import { useCart, selectTotal, selectCount, lineIssue, countLetters } from '../store/cart'
import { PHONE_DISPLAY } from '../config/store'
import { formatCOP, hasPrice, priceLabel } from '../utils/format'
import { buildWhatsAppUrl } from '../utils/whatsapp'
import { buildOrderSheet, sheetFileName } from '../utils/orderSheet'
import SafeImg from './SafeImg'
import ColorChips from './ColorChips'
import OrderForm from './OrderForm'
import { contactErrors, fullPhone } from '../utils/contact'
import { registerLead, solicitudFor } from '../services/leads'
import { CloseIcon, MinusIcon, PlusIcon, TrashIcon, WhatsAppIcon } from './icons'

const DRAWER = [0.32, 0.72, 0, 1]

const CameraIcon = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h2l1.4-2h6.2l1.4 2h2A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5z" />
    <circle cx="12" cy="13" r="3.4" />
  </svg>
)

export default function CartDrawer() {
  const open = useUI((s) => s.cartOpen)
  const setOpen = useUI((s) => s.setCartOpen)
  const { items, inc, dec, remove, setColor, setLetras } = useCart()
  const total = useCart(selectTotal)
  const count = useCart(selectCount)
  const showToast = useUI((s) => s.showToast)
  const [sheet, setSheet] = useState(null) // hoja de pedido lista para compartir (File JPEG)
  const [contact, setContact] = useState({ nombre: '', indicativo: '+57', celular: '', autoriza: false, trampa: '' })
  const [tried, setTried] = useState(false) // los errores aparecen al intentar enviar
  const errors = tried ? contactErrors(contact) : {}
  const [sent, setSent] = useState(false) // ya se abrió WhatsApp con el texto: paso 2 = fotos

  // Se prepara la imagen de antemano: así el menú de compartir se abre en el mismo toque
  // (Safari exige que share() ocurra dentro del gesto del usuario).
  useEffect(() => {
    if (!open || !items.length) return
    let alive = true
    const t = setTimeout(async () => {
      const blob = await buildOrderSheet(items).catch(() => null)
      if (alive && blob) setSheet(new File([blob], `${sheetFileName()}.jpg`, { type: 'image/jpeg' }))
    }, 300)
    return () => { alive = false; clearTimeout(t) }
  }, [open, items])
  useEffect(() => { if (!open) setSent(false) }, [open])

  const canShareFiles = !!sheet && typeof navigator !== 'undefined' && !!navigator.canShare?.({ files: [sheet] })

  const sendPhotos = async () => {
    if (!sheet) return showToast('Preparando la hoja de pedido…')
    // 1) Teléfono: menú de compartir con la imagen (sin texto: WhatsApp en iPhone descarta la foto si va con texto)
    if (canShareFiles) {
      try { await navigator.share({ files: [sheet], title: '' }); return } catch (e) { if (e?.name === 'AbortError') return }
    }
    // 2) Computador o página embebida: copiar la imagen al portapapeles y descargarla
    let copied = false
    try {
      if (navigator.clipboard?.write && window.ClipboardItem) {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': buildOrderSheet(items, { type: 'image/png' }) })])
        copied = true
      }
    } catch { /* sin permiso de portapapeles (p. ej. dentro de Google Sites) */ }
    const url = URL.createObjectURL(sheet)
    const a = Object.assign(document.createElement('a'), { href: url, download: sheet.name })
    document.body.appendChild(a); a.click(); a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 4000)
    showToast(copied ? 'Imagen copiada: pégala en el chat con Ctrl+V (también quedó descargada)' : 'Hoja de pedido descargada: adjúntala en el chat de WhatsApp')
  }

  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = '' }
  }, [open, setOpen])

  const pending = items.filter(lineIssue)
  const checkout = () => {
    if (pending.length) {
      document.querySelector(`[data-line="${CSS.escape(pending[0].key)}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      return
    }
    setTried(true)
    const bad = contactErrors(contact)
    const first = ['nombre', 'celular', 'autoriza'].find((k) => bad[k])
    if (first) {
      const el = document.getElementById(`pedido-${first}`)
      el?.focus({ preventScroll: true })
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      return
    }
    const nombre = contact.nombre.trim().replace(/\s+/g, ' ')
    const celular = fullPhone(contact.indicativo, contact.celular).full
    const { id, codigo } = solicitudFor(items, celular)
    registerLead({ id, codigo, nombre, celular, items, trampa: contact.trampa })
    // En el mismo toque y sin esperar el registro: si falla, la venta sigue
    window.open(buildWhatsAppUrl(items, { nombre, codigo }), '_blank', 'noopener,noreferrer')
    setSent(true)
  }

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
            className="glass !bg-surface/95 absolute bottom-2 right-2 top-2 flex w-[calc(100%-16px)] max-w-[440px] flex-col overflow-hidden rounded-panel"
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
                <div data-lenis-prevent className="relative min-h-0 flex-1 divide-y divide-line overflow-y-auto overscroll-contain px-6">
                <ul className="divide-y divide-line">
                  {items.map((it) => (
                    <li key={it.key} data-line={it.key} className="flex gap-4 py-5">
                      <div className="h-[100px] w-[80px] flex-none overflow-hidden rounded-ui bg-raised ring-1 ring-gold/25">
                        <SafeImg src={it.imagen} alt="" className="h-full w-full object-cover" />
                      </div>
                      <div className="flex min-w-0 flex-1 flex-col">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="font-mono text-[10.5px] uppercase tracking-[.16em] text-ink-50">{it.categoria} · {it.id}</p>
                            <p className="mt-0.5 truncate font-display text-[18px] tracking-tight">{it.nombre}</p>
                          </div>
                          <button onClick={() => remove(it.key)} aria-label={`Eliminar ${it.nombre}`} className="icon-btn -mr-2 -mt-1 h-8 w-8 text-ink-50"><TrashIcon /></button>
                        </div>
                        <p className="num mt-1 text-[12.5px] text-ink-60">{priceLabel(it.precio)}</p>
                        {it.colores?.length > 0 && (
                          <div className="mt-2">
                            <ColorChips colores={it.colores} value={it.color} onChange={(c) => setColor(it.key, c)} size="sm" label={false} />
                            <p className={`mt-1 text-[11px] ${it.color ? 'text-ink-50' : 'text-gold-dark'}`}>{it.color ? 'Sujeto a disponibilidad' : 'Elige un color'}</p>
                          </div>
                        )}
                        {it.letras && (() => {
                          const n = countLetters(it.letrasTexto)
                          return (
                            <label className="mt-2 block">
                              <span className="font-mono text-[10.5px] uppercase tracking-[.14em] text-ink-60">Letras a elaborar</span>
                              <input
                                value={it.letrasTexto || ''}
                                onChange={(e) => setLetras(it.key, e.target.value.toUpperCase().slice(0, 60))}
                                placeholder={it.qty > 1 ? 'Ej: A, M, J' : 'Ej: A'}
                                aria-invalid={!n}
                                className={`mt-1 w-full rounded-ui border bg-surface px-3 py-2 font-mono text-[16px] tracking-[.2em] outline-none md:text-[14px] focus:border-gold ${n ? 'border-line' : 'border-gold'}`}
                              />
                              <span className={`mt-1 block text-[11px] ${n && n !== it.qty ? 'text-gold-dark' : 'text-ink-50'}`}>
                                {!n ? `Escribe ${it.qty === 1 ? 'la letra' : `las ${it.qty} letras`} que quieres`
                                  : n === it.qty ? `${n} ${n === 1 ? 'letra' : 'letras'} · una por llavero`
                                  : `Escribiste ${n} ${n === 1 ? 'letra' : 'letras'} para ${it.qty} ${it.qty === 1 ? 'llavero' : 'llaveros'}: ajusta la cantidad o las letras`}
                              </span>
                            </label>
                          )
                        })()}
                        <div className="mt-auto flex items-center justify-between pt-2">
                          <div className="flex items-center rounded-full border border-line">
                            <button onClick={() => dec(it.key)} aria-label="Restar" className="icon-btn h-8 w-8 disabled:opacity-30" disabled={it.qty <= 1}><MinusIcon /></button>
                            <span className="num w-7 text-center text-[13px]">{it.qty}</span>
                            <button onClick={() => inc(it.key)} aria-label="Sumar" className="icon-btn h-8 w-8 disabled:opacity-30" disabled={it.stock != null && it.qty >= it.stock}><PlusIcon /></button>
                          </div>
                          <p className="num text-[14px] text-ink">{hasPrice(it.precio) ? formatCOP(it.precio * it.qty) : 'A consultar'}</p>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
                <OrderForm value={contact} errors={errors} onChange={setContact} />
                </div>
                <footer className="border-t border-line bg-raised/50 px-6 pb-[max(20px,env(safe-area-inset-bottom))] pt-5">
                  <div className="mb-1 flex items-baseline justify-between">
                    <span className="font-mono text-[11px] uppercase tracking-[.18em] text-ink-60">Subtotal</span>
                    <span className="num text-[22px] text-ink">{items.every((i) => hasPrice(i.precio)) ? formatCOP(total) : total > 0 ? `${formatCOP(total)} +` : 'A consultar'}</span>
                  </div>
                  <p className="mb-4 text-[12px] text-ink-50">Precio final, envío y pago se coordinan por WhatsApp, solo con nuestro número oficial: <b className="num whitespace-nowrap font-medium text-ink-60">{PHONE_DISPLAY}</b>.</p>
                  {pending.length > 0 && (
                    <p role="status" className="mb-3 text-[12.5px] text-gold-dark">
                      {pending.some((i) => lineIssue(i) === 'color') && 'Elige el color de tus piezas. '}
                      {pending.some((i) => lineIssue(i) === 'letras') && 'Escribe las letras de tus llaveros.'}
                    </p>
                  )}
                  <button onClick={checkout} aria-disabled={pending.length > 0} className={`btn btn-solid w-full ${pending.length ? 'opacity-60' : ''}`}><WhatsAppIcon /> {sent ? 'Abrir de nuevo el pedido' : 'Enviar por WhatsApp'}</button>
                  <div className={`mt-2.5 rounded-ui transition-colors ${sent ? 'bg-gold-pale/50 p-3 ring-1 ring-gold/40' : ''}`}>
                    {sent && <p className="mb-2 font-mono text-[10.5px] uppercase tracking-[.16em] text-gold-dark">Paso 2 · Envía las fotos</p>}
                    <button onClick={sendPhotos} disabled={!sheet} className="btn btn-ghost w-full disabled:opacity-50">
                      <CameraIcon /> Enviar fotos del pedido
                    </button>
                    <p className="mt-1.5 text-center text-[11.5px] leading-snug text-ink-50">
                      {canShareFiles
                        ? 'Una imagen con todas tus piezas. Compártela y elige el chat de Cruzeta by M.'
                        : 'Una imagen con todas tus piezas: se copia y descarga para que la pegues en el chat.'}
                    </p>
                  </div>
                </footer>
              </>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  )
}
