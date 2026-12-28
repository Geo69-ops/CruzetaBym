// Los cebos de Cloudflare contra el Apps Script simulado, de punta a punta.
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import worker from '../cloudflare/worker.js'
import { cebo, esCebo } from '../cloudflare/cebos.js'
import { montar, solicitud } from '../sistema/pruebas/simulador.mjs'

const CLAVE = 'cbm_live_prueba'
function escena({ limite = () => true, env = {}, caido = false } = {}) {
  const s = montar({ extra: { FIRMA_SECRETO: 'f', CLAVE_SENUELO: CLAVE } }); s.ctx.instalar(); s.correos.length = 0
  let llamadas = 0
  const pedir = async (_, o) => { llamadas++; if (caido) throw new Error('caído'); return Response.json(s.enviar(o.body)) }
  const e = { FIRMA_SECRETO: 'f', APPS_SCRIPT_URL: 'https://as.test/exec', CLAVE_SENUELO: CLAVE, LIMITE_CEBOS: { limit: async ({ key }) => ({ success: limite(key) }) }, ASSETS: { fetch: async () => new Response('<h1>404</h1>', { status: 404, headers: { 'Content-Type': 'text/html' } }) }, ...env }
  const visitar = async (ruta, o = {}) => { const espera = []; const r = await cebo(new Request('https://t.test' + ruta, { ...o, headers: { 'CF-Connecting-IP': '203.0.113.9', 'CF-IPCountry': 'CO', ...o.headers } }), e, { waitUntil: (p) => espera.push(p) }, pedir); await Promise.all(espera); return r }
  return { s, visitar, llamadas: () => llamadas }
}
const unico = (s, tipo, nivel) => { const l = s.eventos(); assert.equal(l.length, 1, JSON.stringify(l.map((x) => x.tipo))); assert.deepEqual([l[0].tipo, l[0].nivel], [tipo, nivel]); return l[0] }

test('exploración: 404 normal, nivel Bajo, sin correo inmediato', async () => {
  for (const r of ['/admin', '/admin/login', '/wp-login.php', '/backup.zip', '/wp-admin/', '/.git/config']) { const t = escena(); assert.equal((await t.visitar(r)).status, 404); const e = unico(t.s, 'exploracion', 'Bajo'); assert.deepEqual([e.ip, e.pais], ['203.0.113.9', 'CO']); assert.equal(t.s.correos.length, 0) }
})
test('/.env entrega solo la clave falsa; usarla es Crítico', async () => {
  const t = escena(), r = await t.visitar('/.env'), txt = await r.text(); assert.equal(r.headers.get('x-robots-tag'), 'noindex'); assert.ok(txt.includes(CLAVE)); assert.ok(!/docs\.google|script\.google|as\.test/.test(txt)); unico(t.s, 'exploracion', 'Bajo')
  for (const [ruta, headers] of [['/api/admin/export', { Authorization: 'Bearer ' + CLAVE }], ['/api/admin/export', { 'X-Api-Key': CLAVE }], ['/api/admin/export?key=' + CLAVE, {}]]) { const u = escena(), x = await u.visitar(ruta, { headers }); assert.equal(x.status, 401); unico(u.s, 'clave_senuelo', 'Crítico'); assert.equal(u.s.correos.length, 1); assert.ok(!JSON.stringify(u.s.correos).includes(CLAVE)) }
  assert.equal((await escena({ env: { CLAVE_SENUELO: '' } }).visitar('/.env')).status, 404)
})
test('/api/admin/export sin clave: Alto, no devuelve datos y suspende esa conexión una hora', async () => {
  const t = escena(), r = await t.visitar('/api/admin/export', { method: 'POST', body: 'x' }); assert.deepEqual(await r.json(), { ok: false, error: 'no_autorizado' }); unico(t.s, 'busqueda_datos', 'Alto'); assert.equal(t.s.correos.length, 1)
  const envio = () => t.s.enviar(t.s.firmar(solicitud(), { ip: '203.0.113.9' })); assert.equal(envio().ok, false); t.s.reloj.extra = 61 * 60e3; assert.equal(envio().ok, true)
})
test('quien ya está suspendido y usa la clave robada también dispara la alerta crítica', async () => { const t = escena(); await t.visitar('/api/admin/export'); await t.visitar('/api/admin/export', { headers: { 'X-Api-Key': CLAVE } }); assert.deepEqual(t.s.eventos().map((e) => e.nivel), ['Alto', 'Crítico']); assert.equal(t.s.correos.length, 2) })
test('explorar no impide comprar', async () => { const t = escena(); await t.visitar('/admin'); assert.ok(t.s.enviar(t.s.firmar(solicitud(), { ip: '203.0.113.9' })).ok) })
test('un robot insistente no gasta la cuota de Google y un fallo no se nota', async () => {
  let n = 0; const t = escena({ limite: (k) => k.endsWith('todos') || ++n <= 3 }); for (let i = 0; i < 40; i++) await t.visitar('/admin'); assert.equal(t.llamadas(), 3); assert.equal(unico(t.s, 'exploracion', 'Bajo').veces, 3)
  assert.equal((await escena({ caido: true }).visitar('/admin')).status, 404)
})
test('Apps Script solo acepta estos avisos firmados y conocidos', () => {
  const { s } = escena(), av = (o) => s.firmar(JSON.stringify(o)), n = () => s.eventos().filter((e) => e.tipo !== 'firma_invalida' && e.tipo !== 'firma_repetida').length
  s.enviar({ evento: 'exploracion', ruta: '/admin' }); assert.equal(n(), 0)
  for (const o of [{ evento: 'whatsapp_alterado', ruta: '/admin' }, { evento: 'exploracion', ruta: '=HYPERLINK("x")' }]) { assert.equal(s.enviar(av(o)).ok, false) } assert.ok(!s.eventos().some((e) => e.tipo === 'whatsapp_alterado' || /HYPERLINK/.test(e.descripcion)))
  const x = av({ evento: 'exploracion', ruta: '/admin' }); assert.ok(s.enviar(x).ok); assert.equal(s.enviar(x).ok, false)
  const d = montar({ extra: {} }); d.ctx.instalar(); assert.equal(d.enviar({ evento: 'exploracion', ruta: '/admin' }).ok, false); assert.ok(!d.eventos().some((e) => e.tipo === 'exploracion'))
})
test('la tienda no cae en los cebos, y ningún archivo público los menciona', async () => {
  for (const r of ['/', '/bolsos/clermont', '/api/solicitud', '/administrar', '/sitemap.xml']) assert.equal(esCebo(r), false, r)
  assert.equal(await (await worker.fetch(new Request('https://t.test/bolsos/'), { ASSETS: { fetch: async () => new Response('ok') } }, {})).text(), 'ok')
  const cfg = fs.readFileSync('wrangler.jsonc', 'utf8'); for (const r of ['/admin', '/.env', '/wp-login.php', '/backup.zip', '/api/']) assert.ok(cfg.includes('"' + r), r)
  for (const f of ['scripts/paginas.js', 'public/_headers', 'index.html']) assert.ok(!/wp-login|backup\.zip|\/admin\b|\.env\b(?!\.)/.test(fs.readFileSync(f, 'utf8').replace(/import\.meta\.env|process\.env/g, '')), f)
})
