// Direcciones de cada pieza y categoría: /bolsos/clermont. Las usan la tienda y las páginas para Google.
import { stripAccents } from './format.js'
import { normalizeCategory } from '../services/catalogRules.js'

export const slug = (s) => stripAccents(String(s ?? '').toLowerCase()).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const RESERVADAS = new Set(['', 'f', 'p', 'api', 'assets', 'models', 'products', 'videos', 'nosotros', 'contacto', 'envios-y-cambios', 'bolsos-de-murano', 'bolsos-de-perlas'])
export const rutaCategoria = (c) => { const s = slug(normalizeCategory(c)); return RESERVADAS.has(s) ? `categoria-${s || 'otros'}` : s }

/** Agrega `ruta` a cada producto. Si dos piezas se llaman igual en la misma categoría, la segunda lleva su ID. */
export function conRutas(lista) {
  const usadas = new Set()
  return lista.map((p) => {
    let ruta = `${rutaCategoria(p.categoria)}/${slug(p.nombre) || slug(p.id)}`
    if (usadas.has(ruta) || ruta.endsWith('/index')) ruta += `-${slug(p.id)}`
    usadas.add(ruta)
    return { ...p, ruta }
  })
}
