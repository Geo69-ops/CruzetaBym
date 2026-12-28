import { safeStorage } from '../utils/embed'
import Papa from 'papaparse'
import { GOOGLE_SHEET_CSV_URL, FALLBACK_PRODUCTS, CACHE_TTL_MS } from '../config/store'
import { toDirectImageUrl } from '../utils/drive'
import { RELIEFS } from '../config/reliefs'
import { stripAccents } from '../utils/format'

const CACHE_KEY = 'cbm_products_v7'
const PLACEHOLDER_KINDS = ['bolso', 'mochila', 'collar', 'pulsera', 'strap']

const CATEGORY_MAP = {
  bolso: 'Bolsos', bolsos: 'Bolsos',
  mochila: 'Mochilas', mochilas: 'Mochilas',
  collar: 'Collares', collares: 'Collares',
  pulsera: 'Pulseras', pulseras: 'Pulseras',
  strap: 'Straps', straps: 'Straps', correa: 'Straps', correas: 'Straps',
  accesorio: 'Accesorios', accesorios: 'Accesorios', llavero: 'Accesorios', llaveros: 'Accesorios', rosario: 'Accesorios', rosarios: 'Accesorios',
  casquete: 'Casquetes', casquetes: 'Casquetes', casquette: 'Casquetes', casquettes: 'Casquetes',
}

// Relieve 3D generado desde la foto (scripts/reliefs.py)
export function reliefFor(id) {
  const aspect = RELIEFS[id]
  if (!aspect) return null
  const base = `${import.meta.env.BASE_URL}products/3d/${id}`
  return { type: 'relief', color: `${base}.webp`, depth: `${base}-d.webp`, aspect }
}

const truthy = (v) => /^(si|sí|s|true|1|x|yes|y)$/i.test(String(v ?? '').trim())

function parsePrice(v) {
  let s = String(v ?? '').trim()
  s = s.replace(/[.,]\d{1,2}$/, '') // quita decimales ",00"
  const digits = s.replace(/[^\d]/g, '')
  return digits ? parseInt(digits, 10) : 0
}

function parseStock(v) {
  const s = String(v ?? '').trim()
  if (s === '') return null // sin control de stock
  const n = parseInt(s.replace(/[^\d-]/g, ''), 10)
  return Number.isFinite(n) ? Math.max(0, n) : null
}

export function normalizeCategory(raw = '') {
  const key = stripAccents(String(raw).trim().toLowerCase())
  if (CATEGORY_MAP[key]) return CATEGORY_MAP[key]
  const t = String(raw).trim()
  return t ? t.charAt(0).toUpperCase() + t.slice(1) : 'Otros'
}

export function kindFromCategory(cat = '') {
  const c = stripAccents(cat.toLowerCase())
  if (c.startsWith('mochila')) return 'mochila'
  if (c.startsWith('collar')) return 'collar'
  if (c.startsWith('pulsera')) return 'pulsera'
  if (c.startsWith('strap') || c.startsWith('correa')) return 'strap'
  return 'bolso'
}

export function resolveModel(raw = '') {
  const s = String(raw || '').trim()
  if (!s) return null
  const ph = s.match(/^placeholder:(\w+)/i)
  if (ph) {
    const kind = ph[1].toLowerCase()
    return { type: 'placeholder', kind: PLACEHOLDER_KINDS.includes(kind) ? kind : 'bolso' }
  }
  return { type: 'glb', url: s }
}

export function normalizeProduct(row, i = 0) {
  const r = Object.fromEntries(
    Object.entries(row || {}).map(([k, v]) => [stripAccents(String(k).trim().toLowerCase()).replace(/\s+/g, '_'), v]),
  )
  const stock = parseStock(r.stock)
  const agotado = stock === 0
  const etiqueta = agotado ? 'Agotado' : String(r.etiqueta ?? '').trim()
  const categoria = normalizeCategory(r.categoria)
  const imagen = toDirectImageUrl(r.imagen_url)
  const extras = String(r.imagenes ?? '')
    .split(/\s*[|\n]\s*/)
    .map((u) => toDirectImageUrl(u))
    .filter(Boolean)
  const imagenes = [...new Set([imagen, ...extras].filter(Boolean))]
  return {
    id: String(r.id ?? '').trim() || `item-${i + 1}`,
    nombre: String(r.nombre ?? '').trim() || 'Pieza sin nombre',
    categoria,
    precio: parsePrice(r.precio),
    descripcion: String(r.descripcion ?? '').trim(),
    material: String(r.material ?? '').trim(),
    detalles: String(r.detalles ?? '').split(/\s*[·\n]\s*/).map((t) => t.trim()).filter(Boolean),
    imagen: imagenes[0] || '',
    imagenes,
    videos: String(r.video ?? '')
      .split(/\s*\|\s*/)
      .map((v) => v.trim())
      .filter(Boolean)
      .map((v) => (/^https?:/.test(v) ? v : `${import.meta.env.BASE_URL}${v.replace(/^\//, '')}`)),
    model: resolveModel(r.modelo_3d_url) || reliefFor(String(r.id ?? '').trim()),
    // colores = disponibles (sujetos a disponibilidad), separados por " | " o ","
    colores: [...new Set(String(r.colores ?? '').split(/\s*[|,\n]\s*/).map((c) => c.trim()).filter(Boolean))],
    // personalizacion = "letras" → el carrito pide qué letras elaborar
    letras: /letra/i.test(String(r.personalizacion ?? '')),
    destacado: truthy(r.destacado),
    stock,
    agotado,
    etiqueta,
    kind: kindFromCategory(categoria),
  }
}

// Fila que se puede vender: id válido, nombre, y precio vacío (a consultar) o un número positivo.
export function validRow(r) {
  if (!r) return false
  const id = String(r.id ?? '').trim()
  const precio = String(r.precio ?? '').trim()
  return /^[A-Za-z0-9-]{3,40}$/.test(id) && !!String(r.nombre ?? '').trim() && (precio === '' || (/^\$?\s*\d[\d.,]*$/.test(precio) && parsePrice(precio) > 0))
}

// Omite filas inválidas, repetidas u ocultas (activo = no) y respeta la columna `orden`
export function normalizeAll(rows) {
  const seen = new Set()
  return rows
    .filter((r) => {
      if (!validRow(r) || (String(r.activo ?? '').trim() !== '' && !truthy(r.activo))) return false
      const id = String(r.id).trim()
      return !seen.has(id) && !!seen.add(id)
    })
    .map((r, i) => ({ r, i, o: String(r.orden ?? '').trim() === '' ? Infinity : Number(r.orden) || Infinity }))
    .sort((a, b) => (a.o === b.o ? a.i - b.i : a.o - b.o))
    .map(({ r, i }) => normalizeProduct(r, i))
}

export const getFallbackProducts = () => normalizeAll(FALLBACK_PRODUCTS)

export function readCache() {
  try {
    const raw = safeStorage.getItem(CACHE_KEY)
    if (!raw) return null
    const { t, url, data } = JSON.parse(raw)
    if (url !== GOOGLE_SHEET_CSV_URL || !Array.isArray(data)) return null
    return { data, fresh: Date.now() - t < CACHE_TTL_MS }
  } catch {
    return null
  }
}

function writeCache(data) {
  try {
    safeStorage.setItem(CACHE_KEY, JSON.stringify({ t: Date.now(), url: GOOGLE_SHEET_CSV_URL, data }))
  } catch { /* cuota llena o modo privado */ }
}

export async function fetchProducts({ signal } = {}) {
  if (!GOOGLE_SHEET_CSV_URL) return getFallbackProducts()
  const sep = GOOGLE_SHEET_CSV_URL.includes('?') ? '&' : '?'
  const res = await fetch(`${GOOGLE_SHEET_CSV_URL}${sep}_=${Math.floor(Date.now() / 60000)}`, { signal })
  if (!res.ok) throw new Error(`Sheet HTTP ${res.status}`)
  const text = await res.text()
  const { data } = Papa.parse(text, { header: true, skipEmptyLines: true })
  const products = normalizeAll(data)
  if (!products.length) throw new Error('Sheet vacío')
  writeCache(products)
  return products
}
