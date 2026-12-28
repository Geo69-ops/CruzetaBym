// La función de Cloudflare contra el Apps Script simulado: verifica que las dos firmas coinciden.
import test from 'node:test'
import assert from 'node:assert/strict'
import { recibir } from '../cloudflare/solicitud.js'
import { montar, solicitud } from '../sistema/pruebas/simulador.mjs'

const ORIGEN = 'https://tienda.test'
function escena({ limite = true, humano = true, caido = false, env = {} } = {}) {
  const s = montar({ extra: { FIRMA_SECRETO: 'compartido' } }); s.ctx.instalar(); s.correos.length = 0
  const salidas = []
  const pedir = async (url, o) => {
    if (String(url).includes('siteverify')) return Response.json({ success: humano && JSON.parse(o.body).response === 'token' })
    if (caido) throw new Error('caído')
    salidas.push(o.body); return Response.json(s.enviar(o.body))
  }
  const e = { ORIGENES: ORIGEN, FIRMA_SECRETO: 'compartido', TURNSTILE_SECRETO: 't', APPS_SCRIPT_URL: 'https://script.test/exec', LIMITE_IP: { limit: async () => ({ success: limite }) }, ...env }
  const enviar = async (cuerpo, { origen = ORIGEN, metodo = 'POST' } = {}) => {
    const r = new Request('https://tienda.test/api/solicitud', { method: metodo, headers: { ...(origen && { Origin: origen }), 'CF-Connecting-IP': '203.0.113.5', 'CF-IPCountry': 'CO' }, ...(metodo === 'POST' && { body: typeof cuerpo === 'string' ? cuerpo : JSON.stringify({ turnstile: 'token', ...cuerpo }) }) })
    const x = await recibir(r, e, pedir); return { estado: x.status, ...(await x.json()), cors: x.headers.get('access-control-allow-origin') }
  }
  return { s, enviar, salidas, guardadas: () => s.pri.filas('Oportunidades').length }
}

test('solicitud válida: llega firmada, se guarda y el token no pasa a la hoja', async () => {
  const t = escena(), r = await t.enviar(solicitud()); assert.equal(r.ok, true); assert.equal(r.cors, ORIGEN)
  assert.equal(t.guardadas(), 1); assert.ok(!t.salidas[0].includes('turnstile')); assert.deepEqual(t.s.eventos(), [])
})
test('tildes y emojis no rompen la firma', async () => { const t = escena(); assert.ok((await t.enviar(solicitud({ nombre: 'DEMO Íñigo Ñandú ✨' }))).ok) })
test('rechaza otro origen, sin origen, otro método, texto enorme y formas inválidas sin llamar a Google', async () => {
  const t = escena()
  assert.equal((await t.enviar(solicitud(), { origen: 'https://malo.test' })).estado, 403); assert.equal((await t.enviar(solicitud(), { origen: '' })).estado, 403)
  assert.equal((await t.enviar(null, { metodo: 'GET' })).estado, 405); assert.equal((await t.enviar('x'.repeat(20000))).estado, 413)
  for (const c of ['x', '[]', 'null', '{"items":1}', JSON.stringify({ ...solicitud(), nombre: 5 })]) assert.equal((await t.enviar(c)).estado, 400, c)
  assert.equal(t.salidas.length, 0)
})
test('sin prueba humana o pasado de límite: pide reintentar, no descarta', async () => {
  for (const o of [{ humano: false }, { limite: false }, { caido: true }, { env: { TURNSTILE_SECRETO: '' } }, { env: { FIRMA_SECRETO: '' } }]) {
    const t = escena(o), r = await t.enviar(solicitud()); assert.equal(r.ok, false); assert.equal(r.error, 'reintentar'); assert.equal(t.guardadas(), 0)
  }
})
test('un precio alterado llega al registro con IP y país, y no se guarda', async () => {
  const t = escena(), r = await t.enviar(solicitud({ precio: 1 })); assert.equal(r.error, 'solicitud_invalida'); assert.equal(t.guardadas(), 0)
  const [e] = t.s.eventos(); assert.deepEqual([e.tipo, e.ip, e.pais], ['precio_alterado', '203.0.113.5', 'CO'])
})
test('repetir el mismo sobre firmado se rechaza', async () => {
  const t = escena(); await t.enviar(solicitud()); assert.equal(t.s.enviar(t.salidas[0]).ok, false); assert.equal(t.guardadas(), 1)
})
