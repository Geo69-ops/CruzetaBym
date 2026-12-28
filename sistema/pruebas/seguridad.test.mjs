// Ataques y cebos contra el simulador. Todo con datos DEMO.
import test from 'node:test'
import assert from 'node:assert/strict'
import { montar, solicitud } from './simulador.mjs'

const lista = (o) => { const s = montar(o); s.ctx.instalar(); s.correos.length = 0; return s }
const SECRETO = 'secreto-de-prueba'
const firmada = (extra = {}) => lista({ extra: { FIRMA_SECRETO: SECRETO, ...extra } })
const ultimo = (s) => s.eventos().at(-1)
const nivel = (s, tipo, n) => { const e = s.eventos().filter((x) => x.tipo === tipo); assert.equal(e.length, 1, tipo + ': ' + JSON.stringify(s.eventos().map((x) => x.tipo))); assert.equal(e[0].nivel, n); return e[0] }
const guardadas = (s) => s.pri.filas('Oportunidades').length

test('instalación limpia: sin alertas, y el cebo no altera los datos', () => {
  const s = montar(); s.ctx.instalar(); s.ctx.vigilar()
  assert.deepEqual(s.eventos(), []); assert.deepEqual(s.correos, [])
  assert.ok(s.pub.getSheetByName('Catalogo').p.some((p) => p.desc === 'SI precio'))
  const n = s.pub.getSheetByName('Catalogo').p.length; s.ctx.instalar(); assert.equal(s.pub.getSheetByName('Catalogo').p.length, n)
})

test('firma: acepta la válida y rechaza sin firma, alterada, vencida, futura y repetida', () => {
  const s = firmada()
  assert.ok(s.enviar(s.firmar(solicitud())).ok); assert.equal(guardadas(s), 1)
  const ok = (o, ip) => s.enviar({ ...s.firmar(solicitud(), { ip }), ...o }).ok
  assert.equal(s.enviar(solicitud()).ok, false)
  assert.equal(ok({ cuerpo: JSON.stringify(solicitud()) }, '203.0.113.8'), false)
  assert.equal(ok({ ip: '198.51.100.1' }, '203.0.113.9'), false)
  assert.equal(ok({ firma: '' }), false); assert.equal(ok({ nonce: 'x' }), false)
  for (const d of [-6, 6]) assert.equal(s.enviar(s.firmar(solicitud(), { ts: String(Date.now() + d * 60000) })).ok, false)
  assert.equal(s.enviar(s.firmar(solicitud(), { secreto: 'otro' })).ok, false)
  assert.equal(guardadas(s), 1); nivel(s, 'firma_invalida', 'Alto')
  const sobre = s.firmar(solicitud(), { ip: '203.0.113.20' }); assert.ok(s.enviar(sobre).ok); assert.equal(s.enviar(sobre).ok, false)
  nivel(s, 'firma_repetida', 'Alto'); assert.equal(guardadas(s), 2)
})

test('rotación: el secreto anterior vale solo mientras esté configurado', () => {
  const s = firmada({ FIRMA_SECRETO: 'nuevo', FIRMA_SECRETO_ANTERIOR: SECRETO })
  assert.ok(s.enviar(s.firmar(solicitud(), { secreto: SECRETO })).ok); assert.ok(s.enviar(s.firmar(solicitud())).ok)
  delete s.props.FIRMA_SECRETO_ANTERIOR; assert.equal(s.enviar(s.firmar(solicitud(), { secreto: SECRETO })).ok, false)
})

test('cada cebo de la captura deja su alerta con el nivel correcto y no guarda nada', () => {
  const casos = [
    [{ sitio_web: 'http://spam' }, 'campo_trampa', 'Bajo'], [{ precio: 1 }, 'precio_alterado', 'Alto'],
    [{ items: [{ id_producto: 'CBM-ART', cantidad: 1, precio_unitario: 1 }] }, 'precio_alterado', 'Alto'],
    [{ items: [{ id_producto: 'NO-EXISTE', cantidad: 1 }] }, 'producto_inexistente', 'Alto'], [{ export: 'clientes' }, 'busqueda_datos', 'Alto'],
    [{ raro: 1 }, 'peticion_invalida', 'Bajo'], [{ celular: '573110000000' }, 'celular_senuelo', 'Crítico'],
  ]
  for (const [cambio, tipo, n] of casos) {
    const s = lista({ extra: { CELULAR_SENUELO: '3110000000', TELEGRAM_TOKEN: 't', TELEGRAM_CHAT: '1' } }); s.enviar(solicitud(cambio))
    nivel(s, tipo, n); assert.equal(guardadas(s), 0)
    assert.equal(s.correos.length, n === 'Bajo' ? 0 : 1, tipo); assert.equal(s.telegramas.length, n === 'Crítico' ? 1 : 0, tipo)
  }
})

test('clave señuelo y búsqueda de datos por GET', () => {
  const s = lista(); assert.deepEqual(s.pedir(), { ok: true }); assert.deepEqual(s.pedir({ estado: '1' }), { ok: true }); assert.equal(s.eventos().length, 0)
  assert.equal(s.pedir({ action: 'export' }).ok, false); nivel(s, 'busqueda_datos', 'Alto')
  assert.equal(s.pedir({ k: s.props.CLAVE_SENUELO }).ok, false); nivel(s, 'clave_senuelo', 'Crítico')
  s.enviar(solicitud({ api: s.props.CLAVE_SENUELO })); assert.equal(s.eventos().filter((e) => e.tipo === 'clave_senuelo').length, 2)
  assert.ok(!JSON.stringify([s.correos, s.eventos(), s.registro]).includes(s.props.CLAVE_SENUELO))
})

test('alerta completa, agrupada, y sin datos del cliente', () => {
  const s = firmada(); for (let i = 0; i < 8; i++) s.enviar(s.firmar(solicitud({ nombre: 'DEMO Zulema', celular: '573009998877', precio: 1 }), { ip: '203.0.113.' + i }))
  const e = nivel(s, 'precio_alterado', 'Alto'); assert.ok(e.veces >= 5); assert.equal(s.correos.length, 1)
  for (const t of ['Fecha (Bogotá):', 'Activo:', 'Qué ocurrió:', '203.0.113.0 (CO)', 'Acción automática: Rechazado', 'Qué debes hacer:']) assert.ok(s.correos[0][2].includes(t), t)
  assert.ok(!/Zulema|3009998877/.test(JSON.stringify([s.correos, s.eventos(), s.registro, Object.keys(s.props)])))
})

test('bloqueo temporal por IP: solo esa IP y solo una hora', () => {
  const s = firmada(); s.enviar(s.firmar(solicitud({ precio: 1 })))
  assert.equal(s.enviar(s.firmar(solicitud())).error, 'reintentar'); assert.ok(s.enviar(s.firmar(solicitud(), { ip: '203.0.113.99' })).ok)
  s.reloj.extra = 3601e3; assert.ok(s.enviar(s.firmar(solicitud())).ok)
})

test('topes por celular y por día; el reintento de una guardada no gasta cupo', () => {
  const s = lista(), x = solicitud(); for (let i = 0; i < 10; i++) assert.ok(s.enviar(x).ok)
  const r = Array.from({ length: 7 }, () => s.enviar(solicitud()).ok); assert.equal(r.filter(Boolean).length, 5)
  const d = lista({ extra: { LIMITE_DIA: '2' } }); const q = [1, 2, 3].map((n) => d.enviar(solicitud({ celular: '57300123456' + n })))
  assert.deepEqual(q.map((v) => v.ok), [true, true, false]); assert.equal(q[2].error, 'reintentar'); nivel(d, 'limite_dia', 'Alto')
})

test('un ataque no agota el correo, pero lo crítico siempre sale', () => {
  const s = lista(); s.props.CORREOS_ALERTAS = s.ctx.dia_(new Date()) + ':30'; s.enviar(solicitud({ precio: 1 })); assert.equal(s.correos.length, 0)
  s.pedir({ k: s.props.CLAVE_SENUELO }); assert.equal(s.correos.length, 1)
})

test('pausa: no guarda, pide reintentar y se reanuda', () => {
  const s = lista(), x = solicitud(); s.ctx.pausar(); assert.deepEqual(s.enviar(x), { ok: false, error: 'reintentar' }); assert.equal(guardadas(s), 0)
  s.ctx.reanudar(); assert.ok(s.enviar(x).ok)
})

test('vigilancia: acceso abierto, cuenta ajena, fórmula, estructura, precio y borrado', () => {
  let s = lista({ extra: { CUENTAS_AUTORIZADAS: 'ceo@prueba.test', AUTO_CERRAR: 'si' } })
  s.archivos.pri.acceso = 'ANYONE_WITH_LINK'; s.archivos.pub.editores = ['ceo@prueba.test', 'intruso@x.test']; s.ctx.vigilar()
  nivel(s, 'hoja_abierta', 'Crítico'); nivel(s, 'cuenta_no_autorizada', 'Crítico'); assert.equal(s.archivos.pri.acceso, 'PRIVATE'); assert.ok(!JSON.stringify(s.correos).includes('intruso'))
  s = lista(); s.pub.poner('Catalogo', 'id', 'CBM-ART', 'descripcion', '#FORMULA'); s.pub.poner('Catalogo', 'id', 'CBM-ART', 'precio', 1000); s.pub.poner('Catalogo', 'id', 'CBM-LLC', 'precio', ''); s.ctx.vigilar()
  nivel(s, 'formula_en_hoja', 'Alto'); assert.match(nivel(s, 'precio_brusco', 'Alto').descripcion, /CBM-ART de 250000 a 1000.*vacío/); const n = s.eventos().length; s.reloj.extra = 2 * 3600e3
  s.pub.poner('Catalogo', 'id', 'CBM-ART', 'descripcion', 'x'); s.ctx.vigilar(); assert.equal(s.eventos().length, n)
  s = lista(); s.pub.getSheetByName('Catalogo').d.splice(5, 10); s.ctx.vigilar(); nivel(s, 'borrado_masivo', 'Alto')
  s = lista(); s.pri.getSheetByName('Clientes').d[0][1] = 'otro'; s.ctx.vigilar(); nivel(s, 'estructura_cambiada', 'Alto')
})

test('cliente ficticio: una sola vez, y avisa si lo cambian, borran o le venden', () => {
  const crear = () => { const s = lista({ extra: { CORREO_SENUELO: 'alias@prueba.test' } }); s.ctx.instalar(); assert.equal(s.pri.filas('Clientes').length, 1); s.ctx.vigilar(); assert.equal(s.eventos().length, 0); return s }
  let s = crear(); s.pri.poner('Clientes', 'id_cliente', s.props.SENUELO_ID, 'ciudad', 'Cali'); s.ctx.vigilar(); nivel(s, 'senuelo_tocado', 'Crítico')
  s = crear(); s.ctx.agregar_(s.ctx.leer_(s.pri, 'Oportunidades'), [{ id_solicitud: 'x', id_cliente: s.props.SENUELO_ID }]); s.ctx.vigilar(); nivel(s, 'senuelo_tocado', 'Crítico')
  s = crear(); s.pri.getSheetByName('Clientes').d.splice(1, 1); s.ctx.vigilar(); nivel(s, 'senuelo_tocado', 'Crítico')
})

test('copias: una por día, vence a los 30 días y no toca archivos ajenos', () => {
  const s = lista(); s.ctx.copiaDiaria(); s.ctx.copiaDiaria(); assert.equal(s.copias.length, 2)
  s.copias.push(Object.assign(Object.create(Object.getPrototypeOf(s.copias[0])), { id: 'z', nombre: 'Mi archivo', papelera: false }))
  assert.match(s.ctx.probarRestauracion().join(), /SI_Publico.Catalogo: copia 27, actual 27/)
  s.reloj.extra = 32 * 86400e3; s.ctx.copiaDiaria(); assert.deepEqual(s.copias.map((c) => c.papelera), [true, true, false, false, false])
})

test('resumen diario siempre llega, y se avisa si la vigilancia se detiene', () => {
  const s = lista(); s.enviar(solicitud({ raro: 1 })); s.ctx.tareaDiaria(); assert.match(s.correos[0][2], /peticion invalida: 1/); assert.match(s.correos[0][2], /Vigilancia: activa/)
  s.reloj.extra = 4 * 3600e3; assert.equal(s.pedir({ estado: '1' }).ok, false); s.ctx.tareaPeriodica(); nivel(s, 'vigilancia_detenida', 'Alto')
  s.reloj.extra = 31 * 86400e3; s.ctx.tareaDiaria(); assert.equal(s.eventos().length, 0)
})
