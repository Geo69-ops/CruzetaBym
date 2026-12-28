// Textos y datos estructurados de cada página. Todo sale del catálogo o de store.js: aquí no se inventa nada.
import fs from 'node:fs'
import path from 'node:path'
import { CITY, EMAIL, INSTAGRAM_URL, STORE_NAME } from '../src/config/store.js'
import { NUMERO } from '../src/config/oficial.js'
import { fotosDe, normalizeCategory, parsePrice, safeUrl } from '../src/services/catalogRules.js'
import { extractDriveId } from '../src/utils/drive.js'
import { priceLabel, stripAccents } from '../src/utils/format.js'
import { conRutas, rutaCategoria } from '../src/utils/rutas.js'

const TIPOS = { Bolsos: ['bolso', 'o'], Mochilas: ['mochila', 'a'], Collares: ['collar', 'o'], Pulseras: ['pulsera', 'a'], Straps: ['strap', 'o'], Casquettes: ['casquette', 'a'], Accesorios: ['accesorio', 'o'] }
const tipoDe = (c) => TIPOS[c] ?? ['pieza', 'a']
const bajo = (s) => stripAccents(String(s ?? '').toLowerCase())
export const materialTexto = (m) => String(m ?? '').trim().toLowerCase().replace(/\s*\/\s*/g, ' o ').replace(/\s+-\s+/g, ' y ')

// Piezas cuyo nombre ya es lo que la gente busca
const TITULOS = { 'CBM-ROS': 'Rosarios hechos a mano con cristales', 'CBM-STR': 'Strap para celular en murano, hecho a mano', 'CBM-LLL': 'Llaveros de letras tejidos a mano' }

/** Corta en una palabra completa */
export function cortar(t, n) {
  const s = String(t ?? '').replace(/\s+/g, ' ').trim()
  if (s.length <= n) return s
  return s.slice(0, n - 1).replace(/\s+\S*$/, '').replace(/[\s,.;:]+$/, '') + '…'
}

export function dimensiones(archivo) {
  const b = fs.readFileSync(archivo), t = b.toString('latin1', 12, 16)
  if (t === 'VP8X') return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)]
  if (t === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff]
  if (t === 'VP8L') { const v = b.readUInt32LE(21); return [(v & 0x3fff) + 1, ((v >> 14) & 0x3fff) + 1] }
  throw new Error(`WebP no reconocido: ${archivo}`)
}

/** Foto con sus tamaños reales. Las que no están en public/products salen de Google, sin dimensiones. */
export function foto(url, base) {
  const id = extractDriveId(safeUrl(url))
  if (id && fs.existsSync(path.join('public', `products/${id}-1200.webp`))) {
    const f = (w) => `products/${id}-${w}.webp`
    const [w, h] = dimensiones(path.join('public', f(1200)))
    const ancho = (k) => dimensiones(path.join('public', f(k)))[0]
    return { src: base + f(640), grande: base + f(1200), srcset: [400, 640, 800, 1200].map((k) => `${base}${f(k)} ${ancho(k)}w`).join(', '), w, h }
  }
  return id ? { src: `https://lh3.googleusercontent.com/d/${id}=w800`, grande: `https://lh3.googleusercontent.com/d/${id}=w1200` } : null
}

export function preparar(productos, base) {
  return conRutas(productos).map((p) => {
    const categoria = normalizeCategory(p.categoria), [tipo, g] = tipoDe(categoria), mat = materialTexto(p.material), nombre = String(p.nombre).trim()
    const conTipo = categoria === 'Accesorios' || bajo(nombre).includes(tipo)
    const conMat = !mat || mat.split(/ o | y /).some((m) => bajo(nombre).includes(bajo(m)))
    const que = [conTipo ? '' : tipo, conMat ? '' : `${conTipo ? 'en' : 'de'} ${mat}`].filter(Boolean).join(' ')
    const precio = parsePrice(p.precio), stock = String(p.stock ?? '').trim()
    const urls = fotosDe(p).filter(extractDriveId)
    const vistas = new Set()
    const fotos = urls.filter((u) => { const i = extractDriveId(u); return !vistas.has(i) && vistas.add(i) }).map((u) => foto(u, base)).filter(Boolean)
    const alt = `${nombre}${que ? `, ${que}` : ''}${conTipo ? '' : ` hech${g} a mano`}`
    return {
      id: p.id, nombre, categoria, catRuta: rutaCategoria(categoria), ruta: p.ruta, material: String(p.material ?? '').trim(), mat, precio, etiquetaPrecio: priceLabel(precio),
      agotado: stock !== '' && parseInt(stock, 10) === 0, enStock: parseInt(stock, 10) > 0, descripcion: String(p.descripcion ?? '').trim(),
      detalles: String(p.detalles ?? '').split(/\s*·\s*/).filter(Boolean), colores: String(p.colores ?? '').split(/\s*\|\s*/).filter(Boolean), fotos, alt,
      titulo: TITULOS[p.id] ? `${TITULOS[p.id]} | ${STORE_NAME}` : conTipo ? `${nombre}${que ? ` ${que}` : ''} | ${categoria === 'Accesorios' ? 'Accesorios hechos a mano' : 'Hecho a mano en Colombia'} | ${STORE_NAME}` : `${nombre}: ${que} hech${g} a mano | ${STORE_NAME}`,
      meta: cortar(`${nombre}${conTipo ? '' : `, ${que} hech${g} a mano`}${precio ? ` por ${priceLabel(precio)}` : ''}. ${p.descripcion || ''}`, 155),
    }
  })
}

const lista = (xs) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} y ${xs.at(-1)}`)
const TOPE_REGALO = 100000
const INTRO = {
  Bolsos: ['Bolsos hechos a mano en Colombia', 'Bolsos en murano, perlas y acrílico, tejidos a mano, cuenta por cuenta, en Valledupar. Todos se pueden personalizar: acordamos color, tamaño, material y tipo de asa según la disponibilidad.'],
  Mochilas: ['Mochilas de murano hechas a mano', 'Mochilas en bisutería de murano, tejidas a mano cristal por cristal en Valledupar. Escríbenos para acordar los colores según la disponibilidad.'],
  Casquettes: ['Casquettes hechas a mano', 'Casquettes tejidas a mano en murano, perlas o plastimetal, para coronar tu look.'],
  Accesorios: ['Accesorios hechos a mano', 'Accesorios artesanales en murano, cristal y perlas: rosarios, llaveros, porta celular y tarjetero, tejidos a mano en Valledupar.'],
}

/** Páginas de listado: una por categoría, dos por material, una de bisutería y una de regalos, cada una con su propia búsqueda objetivo. */
export function listados(ps) {
  const cats = [...new Set(ps.map((p) => p.categoria))].map((c) => {
    const items = ps.filter((p) => p.categoria === c), soloMurano = items.every((p) => p.mat === 'murano')
    const [h1, intro] = c === 'Mochilas' && !soloMurano ? ['Mochilas hechas a mano', 'Mochilas tejidas a mano, cuenta por cuenta.'] : INTRO[c] ?? [`${c} hech${tipoDe(c)[1]}s a mano`, `${c} hech${tipoDe(c)[1]}s a mano en Valledupar.`]
    return { ruta: `${rutaCategoria(c)}/`, categoria: c, h1, intro, items }
  })
  const bolsos = ps.filter((p) => p.categoria === 'Bolsos')
  const mats = [
    ['bolsos-de-murano/', 'Bolsos de murano hechos a mano', 'Bolsos en bisutería de murano, tejidos a mano cuenta por cuenta en Valledupar. Las ligeras variaciones entre uno y otro hacen parte del proceso artesanal.', (p) => p.mat === 'murano'],
    ['bolsos-de-perlas/', 'Bolsos de perlas', 'Bolsos tejidos a mano con perlas, de brillo suave, para ocasiones especiales y looks clásicos.', (p) => /^perlas?\b/.test(p.mat)],
  ].map(([ruta, h1, intro, f]) => ({ ruta, h1, intro, items: bolsos.filter(f), padre: 'Bolsos' }))
  const otras = [
    ['bisuteria-en-murano/', 'Bisutería en murano hecha a mano', 'Joyería artesanal y bisutería en murano, hecha a mano en Valledupar: collares, pulseras, rosarios y casquettes para usar todos los días o regalar.', (p) => /murano/.test(p.mat) && (['Collares', 'Pulseras', 'Casquettes'].includes(p.categoria) || /rosario/i.test(p.nombre))],
    ['regalos-para-mujer/', 'Regalos para mujer hechos a mano', `Desde un llavero con su inicial hasta un bolso: piezas de hasta ${priceLabel(TOPE_REGALO)} para un cumpleaños, un aniversario o porque sí. La elaboración toma alrededor de 5 días hábiles, más el envío: escríbenos con tiempo.`, (p) => p.precio && p.precio <= TOPE_REGALO && !p.agotado],
  ].map(([ruta, h1, intro, f]) => ({ ruta, h1, intro, items: ps.filter(f) }))
  return [...cats, ...mats, ...otras].filter((l) => l.items.length && (l.categoria || l.items.length > 1)).map((l) => {
    const precios = l.items.map((p) => p.precio).filter(Boolean)
    const mats = [...new Set(l.items.flatMap((p) => p.mat.split(/ o | y /)).filter(Boolean))]
    return {
      ...l, corto: l.h1.replace(/ hech[oa]s? a mano$/, ''), indexar: l.items.length > 1, titulo: `${l.h1} | ${STORE_NAME}`,
      meta: cortar(`${l.h1}: ${l.items.length > 3 ? l.items.slice(0, 3).map((p) => p.nombre).join(', ') + ' y más' : lista(l.items.map((p) => p.nombre))}. ${precios.length ? `Desde ${priceLabel(Math.min(...precios))}. ` : ''}${mats.length > 1 ? `En ${lista(mats.slice(0, 3))}. ` : ''}Envíos a toda Colombia y otros países.`, 155),
    }
  })
}

/* ---------- Datos estructurados ---------- */
export const organizacion = (home, imagen) => ({
  '@type': 'Organization', '@id': `${home}#organizacion`, name: STORE_NAME, alternateName: ['cruzetabym', 'Cruzeta'], url: home, logo: imagen, email: EMAIL,
  sameAs: [INSTAGRAM_URL], address: { '@type': 'PostalAddress', addressLocality: CITY.split(',')[0], addressCountry: 'CO' },
  contactPoint: { '@type': 'ContactPoint', contactType: 'customer service', telephone: `+${NUMERO}`, email: EMAIL, availableLanguage: 'es' },
})
export const sitioWeb = (home) => ({ '@type': 'WebSite', '@id': `${home}#web`, name: STORE_NAME, alternateName: ['cruzetabym', 'Cruzeta bolsos'], url: home, inLanguage: 'es-CO', publisher: { '@id': `${home}#organizacion` } })
export const migas = (pasos) => ({ '@type': 'BreadcrumbList', itemListElement: pasos.map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) })

/** Google exige precio (o reseñas) para Product: sin precio real no se declara. Nunca lleva reseñas. */
export function productoLd(p, url, abs) {
  if (!p.precio) return null
  return {
    '@type': 'Product', '@id': `${url}#producto`, name: p.nombre, sku: p.id, category: p.categoria, brand: { '@type': 'Brand', name: STORE_NAME },
    ...(p.descripcion ? { description: p.descripcion } : {}), ...(p.material ? { material: p.material } : {}), ...(p.fotos.length ? { image: p.fotos.slice(0, 4).map((f) => abs(f.grande)) } : {}),
    offers: { '@type': 'Offer', url, price: p.precio, priceCurrency: 'COP', itemCondition: 'https://schema.org/NewCondition', ...(p.agotado ? { availability: 'https://schema.org/OutOfStock' } : p.enStock ? { availability: 'https://schema.org/InStock' } : {}), seller: { '@type': 'Organization', name: STORE_NAME } },
  }
}
export const ld = (...nodos) => `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': nodos.filter(Boolean) }).replace(/</g, '\\u003c')}</script>`
