// Reglas del catálogo sin dependencias del navegador: las usan la tienda y la compilación.
import { stripAccents } from '../utils/format.js'

// En la hoja puede decir "Casquetes"; en la tienda siempre se lee "Casquettes"
const CATEGORY_MAP = {
  bolso: 'Bolsos', bolsos: 'Bolsos',
  mochila: 'Mochilas', mochilas: 'Mochilas',
  collar: 'Collares', collares: 'Collares',
  pulsera: 'Pulseras', pulseras: 'Pulseras',
  strap: 'Straps', straps: 'Straps', correa: 'Straps', correas: 'Straps',
  accesorio: 'Accesorios', accesorios: 'Accesorios', llavero: 'Accesorios', llaveros: 'Accesorios', rosario: 'Accesorios', rosarios: 'Accesorios',
  casquete: 'Casquettes', casquetes: 'Casquettes', casquette: 'Casquettes', casquettes: 'Casquettes',
}

export const truthy = (v) => /^(si|sí|s|true|1|x|yes|y)$/i.test(String(v ?? '').trim())

export function parsePrice(v) {
  let s = String(v ?? '').trim()
  s = s.replace(/[.,]\d{1,2}$/, '') // quita decimales ",00"
  const digits = s.replace(/[^\d]/g, '')
  return digits ? parseInt(digits, 10) : 0
}

export function normalizeCategory(raw = '') {
  const key = stripAccents(String(raw).trim().toLowerCase())
  if (CATEGORY_MAP[key]) return CATEGORY_MAP[key]
  const t = String(raw).trim()
  return t ? t.charAt(0).toUpperCase() + t.slice(1) : 'Otros'
}

const HOSTS = new Set(['drive.google.com', 'docs.google.com', 'lh3.googleusercontent.com', 'www.cruzetabym.com', 'cruzetabym.com', 'geo69-ops.github.io'])

/** Ruta propia (products/, videos/, models/) o https de un dominio permitido. Lo demás se descarta. */
export function safeUrl(v) {
  const s = String(v ?? '').trim()
  if (/^\/?(products|videos|models)\/[\w./-]+$/.test(s)) return s.includes('..') ? '' : s
  try {
    const u = new URL(s)
    return u.protocol === 'https:' && HOSTS.has(u.hostname) && !u.username && !u.password && !u.port ? s : ''
  } catch { return '' }
}

/** Fotos de una fila, la principal primero: imagen_url, foto_2 a foto_4 (subidas en AppSheet) y la galería escrita */
export const fotosDe = (r) => [r.imagen_url, r.foto_2, r.foto_3, r.foto_4, ...String(r.imagenes ?? '').split(/\s*[|\n]\s*/)].map(safeUrl).filter(Boolean)

// Teléfonos, enlaces, correos, cuentas o medios de pago escritos en los textos del producto: nadie debe
// poder desviar una venta desde la hoja. Los contactos oficiales viven en config/oficial.js.
const CONTACTO = [/(?:\d[\s().-]*){9,}/, /wa\.me|whatsapp\.com|https?:|www\.|\b[\w-]+\.(com|co|net|link|shop|store|site)\b/i, /[\w.+-]+@[\w-]+\.\w/, /@(?!cruzetabym\b)[a-z0-9_.]{3,}/i, /\b(nequi|daviplata|bancolombia|bre-?b)\b/i]
export const contactoAjeno = (t) => CONTACTO.some((r) => r.test(String(t ?? '')))
const TEXTOS = ['categoria', 'material', 'descripcion', 'detalles', 'etiqueta', 'colores']
const sinContacto = (r) => ({ ...r, ...Object.fromEntries(TEXTOS.filter((k) => contactoAjeno(r[k])).map((k) => [k, ''])) })

// Fila que se puede vender: id válido, nombre, y precio vacío (a consultar) o un número positivo.
export function validRow(r) {
  if (!r || contactoAjeno(r.nombre)) return false
  const precio = String(r.precio ?? '').trim()
  return /^[A-Za-z0-9-]{3,40}$/.test(String(r.id ?? '').trim()) && !!String(r.nombre ?? '').trim() &&
    (precio === '' || (/^\$?\s*\d[\d.,]*$/.test(precio) && parsePrice(precio) > 0))
}

/** Omite filas inválidas, repetidas u ocultas (activo = no) y respeta la columna `orden` */
export function cleanRows(rows) {
  const seen = new Set()
  return rows
    .filter((r) => {
      if (!validRow(r) || (String(r.activo ?? '').trim() !== '' && !truthy(r.activo))) return false
      const id = String(r.id).trim().toUpperCase()
      return !seen.has(id) && !!seen.add(id)
    })
    .map((r, i) => ({ r, i, o: String(r.orden ?? '').trim() === '' ? Infinity : Number(r.orden) || Infinity }))
    .sort((a, b) => (a.o === b.o ? a.i - b.i : a.o - b.o))
    .map(({ r }) => sinContacto(r))
}
