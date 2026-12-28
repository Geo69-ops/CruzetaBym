// node --test sistema/pruebas/
import test from 'node:test'
import assert from 'node:assert/strict'
import { montar, solicitud } from './simulador.mjs'

const lista = (o) => { const s = montar(o); s.ctx.instalar(); return s }

test('instalar crea todas las tablas, carga 27 productos y se puede repetir', () => {
  const s = lista(); s.ctx.instalar()
  assert.equal(s.pub.filas('Catalogo').length, 27)
  assert.equal(new Set(s.pub.filas('Catalogo').map((p) => p.id)).size, 27)
  assert.deepEqual(s.pub.h.map((h) => h.n), ['Catalogo', 'Categorias', 'Configuracion', 'Solicitudes', 'Solicitud_Detalle'])
  assert.equal(s.pri.h.length, 13)
  assert.equal(s.pri.getSheetByName('Hoja 1'), null)
  assert.equal(s.disparadores.length, 3)
  assert.equal(s.pub.locale, 'es_CO'); assert.equal(s.pri.tz, 'America/Bogota')
})

test('un envío crea cliente, oportunidad y solicitud con el mismo código', () => {
  const s = lista(), x = solicitud()
  assert.deepEqual(s.enviar(x), { ok: true })
  const [c] = s.pri.filas('Clientes'), [o] = s.pri.filas('Oportunidades'), [p] = s.pub.filas('Solicitudes')
  assert.equal(c.celular, '573001234567'); assert.equal(typeof c.celular, 'string'); assert.equal(c.tipo, 'Potencial')
  assert.equal(c.version_politica, '2026-12-28'); assert.ok(c.fecha_autorizacion instanceof Date || c.fecha_autorizacion)
  assert.equal(o.codigo, x.codigo); assert.equal(p.codigo, x.codigo); assert.equal(o.estado, 'Potencial cliente')
  assert.equal(o.total, 515000); assert.equal(p.total, 515000); assert.equal(p.num_items, 3)
  assert.equal(s.pub.filas('Solicitud_Detalle').length, 2)
  assert.equal(s.correos.length, 1, JSON.stringify(s.correos)); assert.ok(!JSON.stringify(s.correos).includes('Ana'))
})

test('SI_Publico no contiene nombre ni celular', () => {
  const s = lista(); s.enviar(solicitud({ nombre: 'DEMO Zulema', celular: '573009998877' }))
  const todo = JSON.stringify(s.pub.h.map((h) => h.d))
  assert.ok(!todo.includes('Zulema')); assert.ok(!todo.includes('3009998877'))
})

test('rechaza lo inválido y no guarda nada', () => {
  const s = lista(), base = solicitud()
  const malas = [
    { autoriza_datos: false }, { autoriza_datos: 'true' }, { nombre: '' }, { nombre: '=+@' }, { nombre: 'x'.repeat(81) }, { celular: '3001234567' + '' + 'a' }, { celular: '576011234567' },
    { celular: 573001234567 }, { precio: 1 }, { codigo: 'SOL-AAAAAA' }, { id_solicitud: 'x' }, { version_politica: '=1' }, { items: [] }, { items: [{ id_producto: 'CBM-ART', cantidad: 1.5 }] },
    { items: [{ id_producto: 'CBM-ART', cantidad: 0 }] }, { items: [{ id_producto: 'CBM-ART', cantidad: 51 }] }, { items: [{ id_producto: 'CBM-ART', cantidad: 30 }, { id_producto: 'CBM-ART', cantidad: 30 }] },
    { items: [{ id_producto: 'NO-EXISTE', cantidad: 1 }] }, { items: [{ id_producto: 'CBM-ART', cantidad: 1, precio_unitario: 1 }] }, { items: Array.from({ length: 31 }, () => ({ id_producto: 'CBM-ART', cantidad: 1 })) },
  ]
  for (const m of malas) assert.equal(s.enviar({ ...base, ...m }).ok, false, JSON.stringify(m).slice(0, 80))
  for (const t of ['', 'x', '[]', 'null', JSON.stringify({ ...base, nombre: 'y'.repeat(9000) })]) assert.equal(s.enviar(t).ok, false)
  s.pub.poner('Catalogo', 'id', 'CBM-ART', 'activo', 'no'); assert.equal(s.enviar(base).ok, false)
  assert.equal(s.pri.filas('Clientes').length, 0); assert.equal(s.pri.filas('Oportunidades').length, 0)
})

test('neutraliza fórmulas en el nombre', () => {
  const s = lista(); assert.ok(s.enviar(solicitud({ nombre: '=+DEMO  Ana\t' })).ok)
  assert.equal(s.pri.filas('Clientes')[0].nombre, 'DEMO Ana')
})

test('campo trampa: responde ok y no guarda', () => {
  const s = lista(); assert.deepEqual(s.enviar(solicitud({ sitio_web: 'http://spam' })), { ok: true })
  assert.equal(s.pri.filas('Oportunidades').length, 0)
})

test('límite global por minuto', () => {
  const s = lista({ limite: '3' }); const r = [1, 2, 3, 4].map(() => s.enviar(solicitud()).ok)
  assert.equal(r.filter(Boolean).length, 3)
})

test('modo DEMO solo acepta nombres DEMO y REAL exige hojas restringidas', () => {
  const s = lista({ modo: 'DEMO', acceso: 'ANYONE_WITH_LINK' })
  assert.equal(s.enviar(solicitud({ nombre: 'Persona Real' })).ok, false); assert.equal(s.enviar(solicitud()).ok, true)
  assert.throws(() => s.ctx.activarModoReal(), /restringe/)
})

test('reenviar no duplica; un celular existente no crea otro cliente ni cambia sus datos', () => {
  const s = lista(), x = solicitud(); s.enviar(x); s.enviar(x)
  assert.equal(s.pri.filas('Oportunidades').length, 1); assert.equal(s.pub.filas('Solicitud_Detalle').length, 2)
  const r = s.enviar(solicitud({ nombre: 'DEMO Otra' }))
  assert.deepEqual(r, { ok: true })
  assert.equal(s.pri.filas('Clientes').length, 1); assert.equal(s.pri.filas('Clientes')[0].nombre, 'DEMO Ana')
  assert.equal(s.pri.filas('Oportunidades')[1].nombre_ingresado, 'DEMO Otra')
})

test('si el registro queda a medias, el reintento completa solo lo que falta', () => {
  for (const corte of [['pri', 'Oportunidades'], ['pri', 'Oportunidad_Detalle'], ['pub', 'Solicitudes'], ['pub', 'Solicitud_Detalle']]) {
    const s = lista(), x = solicitud(), h = s[corte[0]].getSheetByName(corte[1])
    h.falla = true; assert.deepEqual(s.enviar(x), { ok: false, error: 'reintentar' }); h.falla = false
    assert.ok(s.enviar(x).ok)
    assert.deepEqual([s.pri.filas('Clientes').length, s.pri.filas('Oportunidades').length, s.pri.filas('Oportunidad_Detalle').length, s.pub.filas('Solicitudes').length, s.pub.filas('Solicitud_Detalle').length], [1, 1, 2, 1, 2], corte[1])
  }
})

const conStock = (n) => {
  const s = lista(), x = solicitud(); s.enviar(x)
  s.ctx.agregar_(s.ctx.leer_(s.pri, 'Mov_Inventario'), [{ id_mov: 'M1', fecha: new Date(), id_producto: 'CBM-ART', tipo: 'Entrada', cantidad: n }])
  s.ctx.procesarTodo()
  return { s, x, stock: () => s.pub.filas('Catalogo').find((p) => p.id === 'CBM-ART').stock, estado: (e, m) => { s.pri.poner('Oportunidades', 'id_solicitud', x.id_solicitud, 'estado', e); if (m) s.pri.poner('Oportunidades', 'id_solicitud', x.id_solicitud, 'motivo_declinacion', m) }, op: () => s.pri.filas('Oportunidades')[0] }
}

test('aceptar crea un solo pedido con lo negociado y descuenta una vez', () => {
  const t = conStock(5); assert.equal(t.stock(), 5)
  t.s.pri.poner('Oportunidad_Detalle', 'id_producto', 'CBM-ART', 'precio_unitario', 240000)
  t.estado('Aceptado'); assert.match(t.s.ctx.procesarOportunidad(t.x.id_solicitud), /PED-0001/); t.s.ctx.procesarTodo(); t.s.ctx.procesarTodo()
  const ped = t.s.pri.filas('Pedidos')
  assert.equal(ped.length, 1); assert.equal(ped[0].total, 495000); assert.equal(t.s.pri.filas('Pedido_Detalle').length, 2)
  assert.equal(t.stock(), 3); assert.equal(t.s.pri.filas('Clientes')[0].tipo, 'Cliente'); assert.equal(t.op().id_pedido, 'PED-0001')
  // Cancelar devuelve una sola vez
  t.s.pri.poner('Pedidos', 'id_pedido', 'PED-0001', 'estado', 'Cancelado'); t.s.ctx.procesarTodo(); t.s.ctx.procesarTodo()
  assert.equal(t.stock(), 5)
})

test('aceptar con un corte a mitad de camino se completa sin duplicar', () => {
  for (const hoja of ['Pedido_Detalle', 'Mov_Inventario', 'Clientes']) {
    const t = conStock(5), h = t.s.pri.getSheetByName(hoja); t.estado('Aceptado')
    h.falla = true; assert.throws(() => t.s.ctx.procesarTodo()); h.falla = false; t.s.ctx.procesarTodo()
    assert.equal(t.s.pri.filas('Pedidos').length, 1); assert.equal(t.s.pri.filas('Pedido_Detalle').length, 2); assert.equal(t.stock(), 3, hoja)
  }
})

test('sin stock suficiente avisa y no acepta', () => {
  const t = conStock(1); t.estado('Aceptado'); assert.match(t.s.ctx.procesarOportunidad(t.x.id_solicitud), /stock insuficiente/)
  assert.equal(t.op().estado, 'En negociación'); assert.equal(t.s.pri.filas('Pedidos').length, 0); assert.equal(t.stock(), 1)
})

test('declinar exige motivo y no toca el stock', () => {
  const t = conStock(5); t.estado('Declinado'); t.s.ctx.procesarTodo(); assert.equal(t.op().estado, 'En negociación')
  t.estado('Declinado', 'Precio'); t.s.ctx.procesarTodo(); assert.equal(t.op().estado, 'Declinado'); assert.ok(t.op().fecha_cierre)
  assert.equal(t.stock(), 5); assert.equal(t.s.pri.filas('Pedidos').length, 0)
})

test('la sincronización solo escribe la columna stock', () => {
  const t = conStock(5), sin = (r) => r.map(({ stock, ...x }) => x), antes = sin(t.s.pub.filas('Catalogo'))
  t.estado('Aceptado'); t.s.ctx.procesarTodo(); assert.deepEqual(sin(t.s.pub.filas('Catalogo')), antes)
})

test('no se registran datos personales en errores', () => {
  const s = lista(); s.pri.getSheetByName('Oportunidades').falla = true; s.enviar(solicitud({ nombre: 'DEMO Zulema' }))
  assert.ok(!s.registro.join().includes('Zulema')); assert.ok(!s.registro.join().includes('57300'))
})

test('piezas sin precio: el total queda vacío y no se acepta hasta cotizar', () => {
  const s = lista(), x = solicitud({ items: [{ id_producto: 'CBM-GRA', cantidad: 1 }] }); s.enviar(x)
  assert.equal(s.pub.filas('Solicitudes')[0].total, '')
  s.pri.poner('Oportunidades', 'id_solicitud', x.id_solicitud, 'estado', 'Aceptado'); s.ctx.procesarTodo()
  assert.equal(s.pri.filas('Oportunidades')[0].estado, 'En negociación'); assert.equal(s.pri.filas('Pedidos').length, 0)
})
