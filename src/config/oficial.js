// Canal oficial de venta. Todo enlace de WhatsApp de la tienda sale de aquí.
// WHATSAPP_NUMBER (store.js) es el dato visible y también un cebo: si alguien lo cambia, no coincide
// con SELLO, la compilación se detiene, la tienda sigue usando el número sellado y avisa. Para cambiar el número de verdad:
// store.js + SELLO = (57...).toString(36) + propiedad WHATSAPP_OFICIAL en Apps Script.
import { EMAIL, WHATSAPP_NUMBER, STORE_NAME } from './store.js'

const SELLO = '7b8hjjzv'
export const NUMERO = String(parseInt(SELLO, 36))
export const NUMERO_INTACTO = NUMERO === WHATSAPP_NUMBER
export const waUrl = (texto = `Hola ${STORE_NAME} ✨`) => `https://wa.me/${NUMERO}?text=${encodeURIComponent(texto)}`

const SITIOS = [
  /^(www\.)?cruzetabym\.com$/, /^geo69-ops\.github\.io$/, /^cruzetabym\.[a-z0-9-]+\.workers\.dev$/,
  /^(localhost|127\.0\.0\.1|\[::1\])$/, /^[a-z0-9-]+\.trycloudflare\.com$/, // pruebas
  /\.translate\.goog$/, /^web\.archive\.org$/, // traductor y archivo web: copias legítimas
]
export const sitioOficial = (host = '') => !host || SITIOS.some((r) => r.test(host))

// Dónde puede ir incrustada la tienda (Google Sites usa googleusercontent.com)
export const marcoOficial = (host = '') => sitioOficial(host) || host === 'sites.google.com' || host.endsWith('.googleusercontent.com')

/**
 * El sitio ajeno que muestra la tienda dentro de un marco, o '' si está en orden.
 * Cuenta la página que el cliente visita (el último origen). Los marcos intermedios los pone Google Sites y cambian sin aviso.
 */
export function marcoAjeno(origenes = []) {
  const visitada = [...origenes].at(-1)
  if (!visitada) return ''
  let host
  try { host = new URL(visitada).hostname } catch { return 'desconocido' }
  return marcoOficial(host) ? '' : host
}

/** Adónde puede salir un visitante desde la tienda: el propio sitio, el WhatsApp oficial, su Instagram y su correo. */
export function salidaPermitida(href = '', origen = '') {
  let u
  try { u = new URL(href, origen || 'https://www.cruzetabym.com') } catch { return false }
  if (u.protocol === 'mailto:') return u.pathname.toLowerCase() === EMAIL
  if (u.protocol !== 'https:' && u.protocol !== 'http:') return false
  if (u.username || u.password) return false
  if (u.origin === origen) return true
  if (u.protocol !== 'https:') return false
  if (/^(www\.)?cruzetabym\.com$/.test(u.hostname)) return true
  if (u.hostname === 'wa.me') return !enlaceAjeno(href)
  return /^(www\.)?instagram\.com$/.test(u.hostname) && /^\/cruzetabym\/?$/.test(u.pathname)
}

/** ¿Es un enlace de WhatsApp hacia alguien que no es la tienda? */
export function enlaceAjeno(href = '') {
  let u
  try { u = new URL(href, 'https://www.cruzetabym.com') } catch { return false }
  const esWa = u.protocol === 'whatsapp:' || /(^|\.)(wa\.me|whatsapp\.com)$/.test(u.hostname)
  if (!esWa) return false
  const destino = u.searchParams.get('phone') ?? (u.hostname === 'wa.me' ? u.pathname.slice(1) : '')
  return destino.replace(/^\+|\/$/g, '') !== NUMERO
}
