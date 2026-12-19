// Enlace corto a la foto de un producto: <sitio>/f/<slug>  (página con miniatura para WhatsApp)
import { FALLBACK_PRODUCTS } from '../config/store.js'

export const shareSlug = (id = '') => String(id).toLowerCase().replace(/^cbm-/, '')
const HAS_PAGE = new Set(FALLBACK_PRODUCTS.map((p) => p.id))

export function shareLink(item, origin = typeof window !== 'undefined' ? window.location.origin : '', base = import.meta.env?.BASE_URL ?? '/') {
  if (!HAS_PAGE.has(item.id)) return null
  return `${origin}${base}f/${shareSlug(item.id)}`
}
