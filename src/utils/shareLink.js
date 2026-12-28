// Enlace corto a la foto de un producto: <sitio>/f/<slug>  (página con miniatura para WhatsApp)
import { FALLBACK_PRODUCTS } from '../config/store.js'
import { DATOS } from './datosPagina.js'

export const shareSlug = (id = '') => String(id).toLowerCase().replace(/^cbm-/, '')
// La compilación anota en index.html los productos de la hoja que sí tienen página (ver vite.config.js)
const HAS_PAGE = new Set(DATOS.paginas ?? FALLBACK_PRODUCTS.map((p) => p.id))

export function shareLink(item, origin = typeof window !== 'undefined' ? window.location.origin : '', base = import.meta.env?.BASE_URL ?? '/') {
  if (!HAS_PAGE.has(item.id)) return null
  return `${origin}${base}f/${shareSlug(item.id)}`
}

// Un solo enlace con las fotos de todo el pedido: <sitio>/p?i=cam-lll (sin "https://" para que se vea limpio)
export function orderPhotosLink(items, origin = typeof window !== 'undefined' ? window.location.origin : '', base = import.meta.env?.BASE_URL ?? '/') {
  const slugs = [...new Set(items.filter((it) => HAS_PAGE.has(it.id)).map((it) => shareSlug(it.id)))]
  if (!slugs.length) return null
  return `${origin.replace(/^https?:\/\//, '')}${base}p?i=${slugs.join('-')}`
}
