// Foto subida o cambiada en AppSheet -> script -> hoja -> tienda, página de Google y vista previa.
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { montar, solicitud } from '../sistema/pruebas/simulador.mjs'
import { FALLBACK_PRODUCTS } from '../src/config/store.js'
import { cleanRows, fotosDe } from '../src/services/catalogRules.js'
import { fotoDe } from '../scripts/catalogo.mjs'
import { guardarFotos } from '../scripts/fotos-drive.mjs'

const ID = '1AbCdEfGhIjKlMnOpQrStUvWxYz012345', URL_ = 'https://lh3.googleusercontent.com/d/' + ID
const lista = () => { const s = montar({ modo: 'DEMO' }); s.ctx.instalar(); s.correos.length = 0; return s }
const celda = (s, id, col, v) => { const h = s.pub.getSheetByName('Catalogo'), c = h.d[0].indexOf(col), f = h.d.find((r) => r[0] === id); if (v !== undefined) f[c] = v; return f[c] }

test('la foto subida en AppSheet se publica sola, y al cambiarla también', () => {
  const s = lista(); s.drive.Catalogo_Images = { 'CLE.imagen_url.1.jpg': 'image/jpeg', 'CLE.imagen_url.2.png': 'image/png', 'CLE.foto_2.1.jpg': 'image/jpeg' }
  celda(s, 'CBM-CLE', 'imagen_url', 'Catalogo_Images/CLE.imagen_url.1.jpg'); celda(s, 'CBM-CLE', 'foto_2', './Catalogo_Images/CLE.foto_2.1.jpg'); s.ctx.tareaPeriodica()
  assert.equal(celda(s, 'CBM-CLE', 'imagen_url'), 'https://lh3.googleusercontent.com/d/ID_CLE.imagen_url.1.jpg'); assert.match(celda(s, 'CBM-CLE', 'foto_2'), /ID_CLE\.foto_2/); assert.equal(s.fotos['Catalogo_Images/CLE.imagen_url.1.jpg'].acceso, 'ANYONE_WITH_LINK')
  celda(s, 'CBM-CLE', 'imagen_url', 'Catalogo_Images/CLE.imagen_url.2.png'); s.ctx.publicarFotos(); assert.match(celda(s, 'CBM-CLE', 'imagen_url'), /ID_CLE\.imagen_url\.2\.png$/)
  s.ctx.vigilar(); assert.deepEqual(s.eventos(), [])
})
test('las fotos se publican solas cada 5 minutos, en modo DEMO y aunque falle la parte de pedidos', () => {
  const s = lista(); assert.equal(s.props.MODO, 'DEMO'); assert.ok(s.disparadores.some((d) => d.getHandlerFunction() === 'publicarFotos')); const n = s.disparadores.length; s.ctx.instalar(); assert.equal(s.disparadores.length, n)
  s.drive.Catalogo_Images = { 'n.jpg': 'image/jpeg' }; celda(s, 'CBM-CLE', 'imagen_url', 'Catalogo_Images/n.jpg'); s.pri.getSheetByName('Oportunidades').d[0][0] = 'otra'
  assert.throws(() => s.ctx.tareaPeriodica()); assert.match(celda(s, 'CBM-CLE', 'imagen_url'), /ID_n\.jpg$/)
})
test('nunca publica un comprobante ni un archivo que no sea foto del catálogo', () => {
  const s = lista(); s.drive.Pagos_Images = { 'pago.jpg': 'image/jpeg' }; s.drive.Catalogo_Images = { 'x.pdf': 'application/pdf', 'x.svg': 'image/svg+xml' }
  for (const r of ['Pagos_Images/pago.jpg', 'Catalogo_Images/x.pdf', 'Catalogo_Images/x.svg', 'Catalogo_Images/../Pagos_Images/pago.jpg', 'pago.jpg']) { celda(s, 'CBM-CLE', 'imagen_url', r); assert.match(s.ctx.publicarFotos(), /^0 .*Sin encontrar: /); assert.equal(celda(s, 'CBM-CLE', 'imagen_url'), r) }
  assert.ok(Object.values(s.fotos).every((f) => f.acceso === 'PRIVATE')); s.ctx.tareaDiaria(); assert.match(JSON.stringify(s.correos), /1 sin encontrar/)
})
test('principal primero, luego las extra y la galería; una ruta sin publicar no rompe nada', () => {
  assert.deepEqual(fotosDe({ imagen_url: URL_, foto_2: URL_ + 'b', foto_3: '', imagenes: 'products/a-1200.webp | https://malo.test/x.jpg' }), [URL_, URL_ + 'b', 'products/a-1200.webp']); assert.deepEqual(fotosDe({ imagen_url: 'Catalogo_Images/x.jpg' }), [])
})
test('al cambiar la foto, la vista previa de WhatsApp deja de mostrar la anterior', () => {
  const p = cleanRows(FALLBACK_PRODUCTS).find((x) => x.id === 'CBM-CLE'); assert.match(fotoDe(p), /f\/img\/CBM-CLE\.jpg$/); assert.ok(fotoDe({ ...p, imagen_url: URL_ }).includes(ID))
})
test('GitHub guarda las fotos nuevas; una respuesta rara no se guarda ni detiene nada', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cbm-')), webp = Buffer.concat([Buffer.from('RIFF0000WEBP'), Buffer.alloc(20)]), pedidas = []
  const ok = async (u) => { pedidas.push(u); return new Response(webp) }
  assert.deepEqual(await guardarFotos([{ imagen_url: URL_ }], { dir, pedir: async () => new Response('<html>') }), { nuevas: 1, guardadas: 0 }); assert.equal(fs.readdirSync(dir).length, 0)
  assert.deepEqual(await guardarFotos([{ imagen_url: URL_, foto_2: URL_ }], { dir, pedir: ok }), { nuevas: 1, guardadas: 1 }); assert.equal(fs.readdirSync(dir).length, 4); assert.ok(pedidas.every((u) => u.startsWith(URL_ + '=w')))
  assert.equal((await guardarFotos([{ imagen_url: URL_ }], { dir, pedir: ok })).nuevas, 0)
})
test('al cambiar o quitar una foto, su archivo se cierra; las que siguen en uso no se tocan', () => {
  const s = lista(); s.drive.Catalogo_Images = { 'a.jpg': 'image/jpeg', 'b.jpg': 'image/jpeg', 'c.jpg': 'image/jpeg' }; const f = (n) => s.fotos['Catalogo_Images/' + n].acceso
  celda(s, 'CBM-CLE', 'imagen_url', 'Catalogo_Images/a.jpg'); celda(s, 'CBM-CLE', 'foto_2', 'Catalogo_Images/b.jpg'); s.ctx.publicarFotos(); assert.deepEqual([f('a.jpg'), f('b.jpg')], ['ANYONE_WITH_LINK', 'ANYONE_WITH_LINK'])
  celda(s, 'CBM-VIP', 'imagenes', celda(s, 'CBM-CLE', 'foto_2')); celda(s, 'CBM-CLE', 'foto_2', ''); celda(s, 'CBM-CLE', 'imagen_url', 'Catalogo_Images/c.jpg')
  assert.match(s.ctx.publicarFotos(), /^1 fotos publicadas\. 1 cerradas/); assert.deepEqual([f('a.jpg'), f('b.jpg'), f('c.jpg')], ['PRIVATE', 'ANYONE_WITH_LINK', 'ANYONE_WITH_LINK'])
  celda(s, 'CBM-VIP', 'imagenes', ''); s.ctx.tareaPeriodica(); assert.equal(f('b.jpg'), 'PRIVATE')
})
test('si una foto no se puede cerrar, avisa y reintenta; un catálogo vacío no cierra todo', () => {
  const s = lista(); s.drive.Catalogo_Images = { 'a.jpg': 'image/jpeg' }; celda(s, 'CBM-CLE', 'imagen_url', 'Catalogo_Images/a.jpg'); s.ctx.publicarFotos(); const a = s.fotos['Catalogo_Images/a.jpg']
  const h = s.pub.getSheetByName('Catalogo'), filas = h.d.splice(1); s.ctx.publicarFotos(); assert.equal(a.acceso, 'ANYONE_WITH_LINK'); h.d.push(...filas)
  celda(s, 'CBM-CLE', 'imagen_url', ''); a.falla = true; assert.match(s.ctx.publicarFotos(), /1 sin cerrar/); s.ctx.tareaDiaria(); assert.match(JSON.stringify(s.correos), /1 sin cerrar/)
  a.falla = false; s.ctx.publicarFotos(); assert.equal(a.acceso, 'PRIVATE')
})
test('SI_Privado abierta: se cierra sola, y si no se puede el aviso llega igual', () => {
  for (const falla of [false, true]) { const s = lista(); s.props.AUTO_CERRAR = 'si'; Object.assign(s.archivos.pri, { acceso: 'ANYONE_WITH_LINK', falla }); s.ctx.vigilar(); assert.equal(s.archivos.pri.acceso, falla ? 'ANYONE_WITH_LINK' : 'PRIVATE'); assert.match(JSON.stringify(s.eventos()), falla ? /No se pudo cerrar/ : /Se cerró el acceso/) }
})
test('si una pieza se ve en la tienda, su pedido se acepta: activo vacío cuenta como sí, "no" se rechaza', () => {
  for (const [v, ok] of [['', true], ['si', true], ['no', false]]) { const s = lista(), x = solicitud(), id = x.items[0].id_producto; celda(s, id, 'activo', v); assert.equal(s.enviar(x).ok, ok, v); assert.equal(cleanRows([{ id, nombre: 'A', categoria: 'Bolsos', activo: v }]).length === 1, ok, v) }
})
