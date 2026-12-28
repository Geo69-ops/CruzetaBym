import test from 'node:test'
import assert from 'node:assert/strict'
import { cleanRows, safeUrl, parsePrice, normalizeCategory } from '../src/services/catalogRules.js'
import { leerCatalogo } from '../scripts/catalogo.mjs'
import { FALLBACK_PRODUCTS } from '../src/config/store.js'

const fila = (o) => ({ id: 'CBM-AAA', nombre: 'Uno', precio: '1000', activo: 'si', orden: '1', ...o })
const csv = (filas) => { const k = Object.keys(fila()); return [k, ...filas.map((f) => k.map((c) => f[c]))].map((r) => r.map((x) => `"${x}"`).join(',')).join('\n') }
const red = (texto, ok = true) => async () => ({ ok, status: ok ? 200 : 500, text: async () => texto })

test('omite sin id, sin nombre, inactivas, repetidas y con precio inválido', () => {
  const r = cleanRows([fila(), fila({ nombre: 'Repetida' }), fila({ id: 'cbm-aaa' }), fila({ id: '' }), fila({ id: 'CBM-B', nombre: ' ' }), fila({ id: 'CBM-C', activo: 'no' }), fila({ id: 'CBM-D', precio: '-5' }), fila({ id: '../../x' })])
  assert.deepEqual(r.map((x) => x.nombre), ['Uno'])
})
test('ordena por `orden`; sin orden van al final', () => {
  assert.deepEqual(cleanRows([fila({ id: 'CBM-A', orden: '' }), fila({ id: 'CBM-B', orden: '10' }), fila({ id: 'CBM-C', orden: '2' })]).map((x) => x.id), ['CBM-C', 'CBM-B', 'CBM-A'])
})
test('precio vacío se conserva como "sin precio"', () => {
  assert.equal(cleanRows([fila({ precio: '' })]).length, 1); assert.equal(parsePrice(''), 0); assert.equal(parsePrice('$ 250.000,00'), 250000)
})
test('solo acepta rutas propias y https de dominios permitidos', () => {
  for (const u of ['products/a-1200.webp', '/videos/a.mp4', 'https://drive.google.com/file/d/abc/view', 'https://lh3.googleusercontent.com/d/abc']) assert.ok(safeUrl(u), u)
  for (const u of ['http://drive.google.com/x', 'javascript:alert(1)', 'data:text/html,x', 'https://malo.test/a.png', 'https://drive.google.com.malo.test/a', 'https://u:p@drive.google.com/a', '//malo.test/a', 'products/../../x', 'Catalogo_Images/a.jpg', '']) assert.equal(safeUrl(u), '', u)
})
test('todas las fotos y videos del catálogo actual siguen siendo válidos', () => {
  for (const p of FALLBACK_PRODUCTS) for (const u of [p.imagen_url, ...String(p.imagenes ?? '').split('|'), ...String(p.video ?? '').split('|')]) if (u?.trim()) assert.ok(safeUrl(u), `${p.id} ${u}`)
  assert.equal(cleanRows(FALLBACK_PRODUCTS).length, 27)
})
test('"Casquetes" de la hoja se ve como "Casquettes"', () => { for (const c of ['Casquetes', 'casquette', 'CASQUETES']) assert.equal(normalizeCategory(c), 'Casquettes') })

test('al compilar usa la hoja y, si falla o llega vacía, los productos fijos', async () => {
  const lista = await leerCatalogo('https://x.test', { pedir: red(csv([fila({ nombre: 'De la hoja' })])), avisar() {} })
  assert.deepEqual(lista.map((p) => p.nombre), ['De la hoja'])
  for (const pedir of [red('', false), red('<html>inicia sesión</html>'), red(''), async () => { throw new Error('sin red') }]) assert.equal((await leerCatalogo('https://x.test', { pedir, avisar() {} })).length, 27)
  assert.equal((await leerCatalogo('', {})).length, 27)
})
