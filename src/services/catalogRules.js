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

// Fila que se puede vender: id válido, nombre, y precio vacío (a consultar) o un número positivo.
export function validRow(r) {
  if (!r) return false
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
    .map(({ r }) => r)
}
