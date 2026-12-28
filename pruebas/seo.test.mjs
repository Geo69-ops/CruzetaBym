import test from 'node:test'
import assert from 'node:assert/strict'
import { FALLBACK_PRODUCTS } from '../src/config/store.js'
import { cleanRows } from '../src/services/catalogRules.js'
import { crearPaginas, redirecciones, VIEJAS } from '../scripts/paginas.js'
import { cortar } from '../scripts/seo.mjs'
import { revisarTexto } from '../scripts/verificar-oficial.mjs'

const S = 'https://geo69-ops.github.io', B = '/CruzetaBym/'
const filas = cleanRows(FALLBACK_PRODUCTS)
const crear = (cambios = {}) => crearPaginas({ productos: filas.map((p) => (cambios[p.id] ? { ...p, ...cambios[p.id] } : p)).filter((p) => p.activo !== 'no'), site: S, base: B })
const datos = (h) => [...h.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].flatMap((m) => JSON.parse(m[1])['@graph'])
const T = crear(), una = (r, t = T) => t.paginas.find((p) => p.ruta === r)

test('título, descripción, H1 y canónica únicos', () => {
  const ind = T.paginas.filter((p) => p.indexar)
  for (const k of ['titulo', 'meta', 'url']) assert.equal(new Set(ind.map((p) => p[k])).size, ind.length, k)
  for (const p of T.paginas) {
    assert.equal(p.html.match(/<h1/g).length, 1, p.ruta); assert.ok(p.titulo.length <= 72, `${p.titulo} ${p.titulo.length}`); assert.ok(p.meta.length <= 155 && p.meta.length > 30, p.ruta)
    assert.equal(p.html.includes(`<link rel="canonical" href="${p.url}">`), p.indexar); assert.ok(p.html.includes('lang="es-CO"')); assert.deepEqual(revisarTexto(p.html), [])
  }
})
test('el precio es el mismo en el texto y en los datos estructurados', () => {
  for (const p of T.ps) {
    const h = una(p.ruta).html, d = datos(h).find((x) => x['@type'] === 'Product')
    if (!p.precio) { assert.equal(d, undefined); assert.ok(h.includes('Consultar precio')); continue }
    assert.equal(d.offers.price, p.precio); assert.equal(d.offers.priceCurrency, 'COP'); assert.ok(h.includes(`<p class="precio">${p.etiquetaPrecio}</p>`)); assert.ok(T.inicio.includes(p.etiquetaPrecio))
  }
})
test('nunca hay reseñas ni disponibilidad inventadas', () => { const t = JSON.stringify(T.paginas); assert.ok(!/aggregateRating|"review"|InStock/i.test(t)) })
test('todos los enlaces internos existen', () => {
  const hay = new Set(['', 'politica-de-datos', ...T.paginas.map((p) => p.ruta)])
  for (const h of [T.inicio, ...T.paginas.map((p) => p.html)]) for (const [, u] of h.matchAll(/<a [^>]*?href="\/CruzetaBym\/([^"#?]*)/g)) assert.ok(hay.has(u), u)
})
test('las fotos propias llevan medidas, tamaños y texto alternativo', () => {
  for (const p of T.paginas) for (const [i] of p.html.matchAll(/<img [^>]+>/g)) { assert.match(i, /alt="[^"]+"/); if (i.includes('/products/')) assert.match(i, /srcset=.*width="\d+" height="\d+"/) }
})
test('agotado conserva su página; precio nuevo llega a todo; texto de la hoja no inyecta código', () => {
  const t = crear({ 'CBM-CLE': { stock: '0' }, 'CBM-ART': { precio: '260000' }, 'CBM-SIE': { descripcion: '</script><script>alert(1)</script>' } })
  const c = una('bolsos/clermont', t).html; assert.match(c, /Agotado/); assert.match(datos(c).find((x) => x.offers).offers.availability, /OutOfStock/)
  const a = una('bolsos/artemila', t).html; assert.ok(a.includes('$260.000') && !a.includes('250000') && !a.includes('$250.000'))
  assert.ok(!una('bolsos/sienna', t).html.includes('<script>alert'))
})
test('pieza retirada va a su categoría; renombrada va a su dirección nueva', () => {
  const antes = Object.fromEntries(T.ps.map((p) => [p.id, [p.ruta]])), t = crear({ 'CBM-CLE': { activo: 'no' }, 'CBM-AMB': { nombre: 'Ámbar' }, 'CBM-GRA': { activo: 'no' } })
  const r = redirecciones(antes, t.ps, t.ls); assert.deepEqual(r.saltos, { 'bolsos/clermont': 'bolsos/', 'bolsos/amber': 'bolsos/ambar', 'pulseras/gratia': '' })
  assert.deepEqual(redirecciones(r.rutas, t.ps, t.ls).saltos, r.saltos); assert.deepEqual(redirecciones({ 'CBM-X': ['../../x', 'https://malo.test/a'] }, t.ps, t.ls).saltos, {})
})
test('dos piezas con el mismo nombre no comparten dirección', () => { const t = crear({ 'CBM-AMB': { nombre: 'Clermont' } }); assert.equal(new Set(t.ps.map((p) => p.ruta)).size, t.ps.length) })
test('cortar no parte palabras', () => { assert.equal(cortar('uno dos tres', 9), 'uno dos…'); assert.equal(cortar('uno', 9), 'uno') })
test('una pieza sin foto no toma prestada la de otra', () => {
  const t = crear({ 'CBM-CLE': { imagen_url: '', imagenes: '' } }), p = una(t.ps.find((x) => x.id === 'CBM-CLE').ruta, t)
  assert.ok(!p.imagen); assert.ok(!p.html.includes('og:image')); assert.ok(p.html.includes('content="summary"')); assert.ok(una(p.ruta).html.includes('og:image'))
  for (const l of t.paginas.filter((x) => x.indexar && x.ruta !== p.ruta)) assert.ok(l.html.includes('og:image'), l.ruta)
})

test('las direcciones de Google Sites que Google ya conocía llevan a una página que existe', () => {
  const hay = new Set(['/', ...T.paginas.map((p) => `/${p.ruta}`)])
  for (const v of ['/cruzeta-by-m', '/conocenos', '/home', '/tienda']) assert.ok(hay.has(VIEJAS[v]), v)
})
test('regalos y bisutería solo muestran lo que prometen', () => {
  const de = (r, t = T) => t.ls.find((l) => l.ruta === r)
  assert.ok(de('regalos-para-mujer/').items.length > 1); for (const p of de('regalos-para-mujer/').items) assert.ok(p.precio && p.precio <= 100000, p.id)
  for (const p of de('bisuteria-en-murano/')?.items ?? []) assert.match(p.mat, /murano/)
  assert.ok(!de('regalos-para-mujer/', crear({ 'CBM-LLC': { stock: '0' } })).items.some((p) => p.id === 'CBM-LLC'))
})

test('ninguna página afirma que el cristal viene de Murano, y la ficha lo aclara', () => {
  for (const h of [T.inicio, ...T.paginas.map((p) => p.html)]) assert.doesNotMatch(h, /cristal(es)? de murano|murano (aut[eé]ntico|original|italiano)/i)
  assert.ok(una('envios-y-cambios').html.includes('no certificamos que provenga de la isla de Murano'))
  for (const p of T.ps) assert.equal(una(p.ruta).html.includes('Cuentas de cristal tipo murano'), /murano/.test(p.mat), p.id)
})
