// Genera sistema/apps-script/Catalogo.gs desde el catálogo actual de la web.  node sistema/generar-catalogo.mjs
import fs from 'node:fs'
import { FALLBACK_PRODUCTS } from '../src/config/store.js'
import { LOCAL_PHOTOS } from '../src/config/localPhotos.js'

const SITE = 'https://geo69-ops.github.io/CruzetaBym/'
// Dirección completa: la foto se ve igual en la web, en la hoja y en AppSheet
const foto = (u) => {
  const id = (u.match(/\/d\/([\w-]+)/) || u.match(/products\/([\w-]+)-1200/) || [])[1]
  return LOCAL_PHOTOS.has(id) ? `${SITE}products/${id}-1200.webp` : u
}
const rows = FALLBACK_PRODUCTS.map((p, i) => ({
  id: p.id, nombre: p.nombre, categoria: p.categoria, material: p.material || '', precio: p.precio || '', descripcion: p.descripcion || '',
  imagen_url: foto(p.imagen_url), modelo_3d_url: '', destacado: p.destacado || 'no', stock: '', etiqueta: p.etiqueta || '', orden: i + 1, activo: 'si',
  detalles: p.detalles || '', imagenes: (p.imagenes || '').split(' | ').filter(Boolean).map(foto).join(' | '), video: p.video || '',
  colores: p.colores || '', personalizacion: p.personalizacion || '',
}))
fs.writeFileSync(new URL('./apps-script/Catalogo.gs', import.meta.url), `/** Generado por sistema/generar-catalogo.mjs: carga inicial, solo se usa si Catalogo está vacía. */\nvar CATALOGO_INICIAL = ${JSON.stringify(rows, null, 2)};\n`)
console.log(rows.length, 'productos')
