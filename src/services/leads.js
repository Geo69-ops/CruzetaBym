// Registro de solicitudes en el sistema de la tienda (Apps Script). Nunca bloquea la venta:
// si falla, la solicitud queda en este navegador, se reintenta en la siguiente visita y se borra
// al registrarse o a los 7 días. Aquí no se escribe nada en consola ni en analítica.
import { LEADS_URL, POLICY_VERSION } from '../config/store'
import { turnstileToken } from './turnstile'
import { safeStorage } from '../utils/embed'

const QUEUE = 'cbm_pendientes_v1'
const LAST = 'cbm_ultima_v1'
const DAY = 24 * 60 * 60 * 1000

const read = (k, d) => { try { return JSON.parse(safeStorage.getItem(k)) ?? d } catch { return d } }
const write = (k, v) => { try { safeStorage.setItem(k, JSON.stringify(v)) } catch { /* cuota llena */ } }

function uuid() {
  if (crypto.randomUUID) return crypto.randomUUID()
  const b = crypto.getRandomValues(new Uint8Array(16))
  b[6] = (b[6] & 0x0f) | 0x40; b[8] = (b[8] & 0x3f) | 0x80
  const h = [...b].map((x) => x.toString(16).padStart(2, '0')).join('')
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`
}

// Huella corta: permite reconocer el mismo pedido sin guardar el celular
function hash(s) {
  let a = 0x811c9dc5, b = 5381
  for (let i = 0; i < s.length; i++) { a = Math.imul(a ^ s.charCodeAt(i), 16777619); b = (Math.imul(b, 33) + s.charCodeAt(i)) | 0 }
  return (a >>> 0).toString(36) + (b >>> 0).toString(36)
}

const codeOf = (id) => `SOL-${id.replace(/-/g, '').slice(0, 6).toUpperCase()}`

/** Mismo carrito y mismo celular en 24 h = misma solicitud */
export function solicitudFor(items, celular) {
  const firma = hash(JSON.stringify([celular, items.map((i) => [i.key, i.qty, i.letrasTexto || '']).sort()]))
  const last = read(LAST, null)
  if (last?.firma === firma && Date.now() - last.t < DAY) return { id: last.id, codigo: codeOf(last.id) }
  const id = uuid()
  write(LAST, { firma, id, t: Date.now() })
  return { id, codigo: codeOf(id) }
}

const drop = (id) => {
  const rest = read(QUEUE, []).filter((q) => q.p.id_solicitud !== id)
  if (rest.length) write(QUEUE, rest)
  else safeStorage.removeItem(QUEUE)
}

const sending = new Set() // evita dos envíos simultáneos de la misma solicitud

async function send(p) {
  if (sending.has(p.id_solicitud)) return
  sending.add(p.id_solicitud)
  try {
    const turnstile = await turnstileToken()
    const r = await fetch(LEADS_URL, {
      method: 'POST', keepalive: true, credentials: 'omit', referrerPolicy: 'no-referrer',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' }, // evita el preflight de CORS
      body: JSON.stringify(turnstile ? { ...p, turnstile } : p),
    })
    const res = await r.json()
    // Un rechazo definitivo no se reintenta: el pedido ya va en el mensaje de WhatsApp
    if (res.ok || res.error === 'solicitud_invalida') drop(p.id_solicitud)
  } catch { /* sin conexión o servicio caído: queda pendiente */ } finally { sending.delete(p.id_solicitud) }
}

/** Guarda primero y envía después. No hay que esperar la respuesta para abrir WhatsApp. */
export function registerLead({ id, codigo, nombre, celular, items, trampa }) {
  if (!LEADS_URL) return
  const qty = new Map()
  items.forEach((i) => qty.set(i.id, (qty.get(i.id) || 0) + i.qty))
  const p = {
    id_solicitud: id, codigo, nombre, celular, autoriza_datos: true, version_politica: POLICY_VERSION,
    items: [...qty].map(([id_producto, cantidad]) => ({ id_producto, cantidad })),
    ...(trampa ? { sitio_web: trampa } : {}),
  }
  write(QUEUE, [...read(QUEUE, []).filter((q) => q.p.id_solicitud !== id), { t: Date.now(), p }])
  send(p)
}

/** Al abrir la tienda: descarta lo vencido y reintenta lo pendiente */
export async function flushLeads() {
  const all = read(QUEUE, [])
  if (!all.length) return
  const live = all.filter((q) => Date.now() - q.t < 7 * DAY)
  if (live.length) write(QUEUE, live)
  else safeStorage.removeItem(QUEUE)
  if (LEADS_URL) for (const q of live) await send(q.p)
}
