/**
 * Solo en GitHub, antes de compilar: guarda en la tienda las fotos de Drive que se subieron desde AppSheet.
 * Google ya las entrega en webp y al tamaño pedido. Si una falla no se detiene nada: la tienda la muestra directo desde Google.
 */
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { fotosDe } from '../src/services/catalogRules.js'
import { extractDriveId } from '../src/utils/drive.js'
import { leerCatalogo } from './catalogo.mjs'

const ANCHOS = [400, 640, 800, 1200], MAX = 5e6, TOPE = 200

export async function guardarFotos(productos, { dir = 'public/products', pedir = fetch } = {}) {
  const ids = [...new Set(productos.flatMap(fotosDe).map(extractDriveId))].filter((id) => /^[\w-]{20,60}$/.test(id ?? '') && !fs.existsSync(path.join(dir, `${id}-1200.webp`))).slice(0, TOPE)
  let n = 0
  for (const id of ids) {
    try {
      const partes = await Promise.all(ANCHOS.map(async (w) => {
        const r = await pedir(`https://lh3.googleusercontent.com/d/${id}=w${w}-rw`, { signal: AbortSignal.timeout(15000) })
        const b = Buffer.from(await r.arrayBuffer())
        if (!r.ok || b.length > MAX || b.toString('latin1', 0, 4) !== 'RIFF' || b.toString('latin1', 8, 12) !== 'WEBP') throw new Error(`respuesta ${r.status}`)
        return [w, b]
      }))
      for (const [w, b] of partes) fs.writeFileSync(path.join(dir, `${id}-${w}.webp`), b)
      n++
    } catch (e) { console.warn(`Foto ${id}: ${e.message}. Se mostrará desde Google.`) }
  }
  return { nuevas: ids.length, guardadas: n }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) console.log(await guardarFotos(await leerCatalogo(process.env.VITE_SHEET_CSV_URL, { exigir: true })))
