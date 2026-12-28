// Sistema simulado por HTTP para probar la web sin Google.  node sistema/pruebas/servidor.mjs
// VITE_LEADS_URL=http://127.0.0.1:8787/exec  VITE_SHEET_CSV_URL=http://127.0.0.1:8787/catalogo.csv
import http from 'node:http'
import { montar } from './simulador.mjs'

const s = montar({ modo: 'DEMO' }); s.ctx.instalar()
let caido = false
const csv = () => s.pub.getSheetByName('Catalogo').d.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n')
http.createServer(async (q, r) => {
  const u = new URL(q.url, 'http://x'); let body = ''; for await (const c of q) body += c
  const out = (t, code = 200) => { r.writeHead(code, { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'text/plain; charset=utf-8' }); r.end(t) }
  if (u.pathname === '/exec') return caido ? out('caido', 503) : out(s.ctx.doPost({ postData: { contents: body } }).t)
  if (u.pathname === '/catalogo.csv') return caido ? out('', 503) : out(csv())
  if (u.pathname === '/caido') { caido = u.searchParams.get('v') === '1'; return out('ok') }
  if (u.pathname === '/poner') { const p = u.searchParams; s.pub.poner('Catalogo', 'id', p.get('id'), p.get('campo'), p.get('valor')); return out('ok') }
  if (u.pathname === '/estado') return out(JSON.stringify({ clientes: s.pri.filas('Clientes'), oportunidades: s.pri.filas('Oportunidades'), solicitudes: s.pub.filas('Solicitudes'), detalle: s.pub.filas('Solicitud_Detalle') }))
  out('no', 404)
}).listen(8787, '127.0.0.1')
