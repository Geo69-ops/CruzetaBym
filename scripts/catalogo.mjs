// Catálogo al momento de compilar: la hoja publicada y, si falla, los productos fijos.
import fs from 'node:fs'
import path from 'node:path'
import Papa from 'papaparse'
import { FALLBACK_PRODUCTS } from '../src/config/store.js'
import { cleanRows, safeUrl } from '../src/services/catalogRules.js'
import { extractDriveId } from '../src/utils/drive.js'

export async function leerCatalogo(url, { pedir = fetch, avisar = console.warn, exigir = false } = {}) {
  if (url) {
    try {
      const r = await pedir(url, { signal: AbortSignal.timeout(15000) })
      if (!r.ok) throw new Error(`HTTP ${r.status}`)
      const filas = cleanRows(Papa.parse(await r.text(), { header: true, skipEmptyLines: true }).data)
      if (!filas.length) throw new Error('sin productos válidos')
      return filas
    } catch (e) { if (exigir) throw e; avisar(`[catálogo] La hoja no respondió bien (${e.message}); se usan los productos fijos.`) }
  }
  return cleanRows(FALLBACK_PRODUCTS)
}

/** Foto para la miniatura: la preparada en public/f/img o, si el producto es nuevo, la de la hoja */
export function fotoDe(p, base = '/') {
  const lista = `f/img/${p.id}.jpg`
  if (fs.existsSync(path.join('public', lista))) return base + lista
  const u = safeUrl(p.imagen_url).replace(/^\//, '')
  if (!u) return null
  if (!/^https:/.test(u)) return fs.existsSync(path.join('public', u)) ? base + u : null
  const id = extractDriveId(u)
  return id ? `https://lh3.googleusercontent.com/d/${id}=w1200` : u
}
