// Para la tarea programada: ¿la hoja cambió desde la última publicación? Escribe cambio=true|false para GitHub.
import fs from 'node:fs'
import { leerCatalogo } from './catalogo.mjs'
import { huellaCatalogo } from './paginas.js'

const [hoja, web] = [process.env.VITE_SHEET_CSV_URL, process.env.WEB_ACTUAL]
const productos = await leerCatalogo(hoja, { exigir: true })
let publicada = ''
try { const r = await fetch(`${web}rutas.json?_=${Date.now()}`, { signal: AbortSignal.timeout(10000) }); if (r.ok) publicada = (await r.json()).catalogo } catch { /* sin versión anterior */ }
const cambio = huellaCatalogo(productos) !== publicada
console.log(cambio ? 'El catálogo cambió: se publica' : 'Sin cambios')
if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `cambio=${cambio}\n`)
