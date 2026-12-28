// Convierte enlaces de Google Drive en URLs de imagen directas.
// Si la foto tiene copia optimizada en /public/products (ver localPhotos.js) se sirve desde el
// propio sitio: Google limita (HTTP 429) las imágenes de Drive enlazadas desde webs públicas.
import { LOCAL_PHOTOS } from '../config/localPhotos.js'

const LOCAL_RE = /products\/([\w-]{10,})-\d+\.webp$/i
const PATTERNS = [
  /drive\.google\.com\/file\/d\/([\w-]{10,})/i,      // /file/d/ID/view
  /drive\.google\.com\/(?:open|uc|thumbnail)\?(?:.*&)?id=([\w-]{10,})/i, // open?id=ID | uc?id=ID
  /docs\.google\.com\/uc\?(?:.*&)?id=([\w-]{10,})/i,
  /lh3\.googleusercontent\.com\/d\/([\w-]{10,})/i,   // ya normalizado
]

export function extractDriveId(url = '') {
  const local = String(url).match(LOCAL_RE)
  if (local) return local[1]
  for (const re of PATTERNS) {
    const m = String(url).match(re)
    if (m) return m[1]
  }
  return null
}

/** Tamaños de una foto propia para que el celular baje la más liviana que se vea nítida */
export function srcSet(url = '') {
  const id = extractDriveId(url)
  return id && LOCAL_PHOTOS.has(id) ? [400, 640, 800, 1200].map((w) => `${import.meta.env.BASE_URL}products/${id}-${w}.webp ${w}w`).join(', ') : undefined
}

export function toDirectImageUrl(url = '', width) {
  const clean = String(url || '').trim()
  if (!clean) return ''
  const id = extractDriveId(clean)
  if (!id) return clean
  if (LOCAL_PHOTOS.has(id)) return `${import.meta.env.BASE_URL}products/${id}-${width && width <= 700 ? 640 : 1200}.webp`
  return `https://lh3.googleusercontent.com/d/${id}${width ? `=w${width}` : ''}`
}
