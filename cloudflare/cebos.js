/**
 * Cebos: direcciones que ningún cliente visita. Solo las buscan robots y curiosos.
 * Defensa pasiva: responden como si no hubiera nada y avisan a Apps Script. Nunca bloquean la tienda, así que Google no se ve afectado.
 * La lista debe coincidir con `run_worker_first` en wrangler.jsonc.
 */
import { firmar, redDe } from './solicitud.js'

const EXPLORACION = [
  ['/admin', /^\/(wp-)?admin(\/|$)/i], ['/.env', /^\/\.env/i], ['/wp-login.php', /^\/wp-login\.php$/i], ['/backup.zip', /^\/backup\.zip$/i], ['/.git', /^\/\.git(\/|$)/i],
]
const EXPORTAR = /^\/api\/admin(\/|$)/i

export function esCebo(ruta) { return EXPORTAR.test(ruta) || EXPLORACION.some(([, r]) => r.test(ruta)) }

export async function cebo(req, env, ctx, pedir = fetch) {
  const url = new URL(req.url), avisar = (evento, ruta) => ctx.waitUntil(enviarEvento(evento, ruta, req, env, pedir))
  if (EXPORTAR.test(url.pathname)) {
    const robada = !!env.CLAVE_SENUELO && await usaClave(req, url, env.CLAVE_SENUELO)
    avisar(robada ? 'clave_senuelo' : 'busqueda_datos', '/api/admin')
    return responder(JSON.stringify({ ok: false, error: 'no_autorizado' }), 401, 'application/json; charset=utf-8')
  }
  const [nombre] = EXPLORACION.find(([, r]) => r.test(url.pathname))
  avisar('exploracion', nombre)
  // El archivo señuelo: su clave no abre nada. Si alguien la prueba, sabemos que llegó hasta aquí.
  if (/^\/\.env$/i.test(url.pathname) && env.CLAVE_SENUELO) return responder(`API_URL=${url.origin}/api/admin/export\nAPI_KEY=${env.CLAVE_SENUELO}\n`, 200, 'text/plain; charset=utf-8')
  const r = await env.ASSETS.fetch(new Request(url, { headers: { Accept: 'text/html' } })) // la página 404 normal
  return new Response(r.body, { status: 404, headers: r.headers })
}

const responder = (texto, status, tipo) => new Response(texto, { status, headers: { 'Content-Type': tipo, 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex', 'X-Content-Type-Options': 'nosniff' } })

async function usaClave(req, url, clave) {
  const dadas = [req.headers.get('Authorization')?.replace(/^bearer\s+/i, ''), req.headers.get('X-Api-Key'), ...url.searchParams.values()]
  const resumen = async (t) => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))
  const buena = await resumen(clave)
  for (const d of dadas.slice(0, 8)) if (d && (await resumen(d)).every((b, i) => b === buena[i])) return true
  return false
}

/** Pocos avisos por visitante y en total: un robot no debe gastar la cuota de Google. Un intento con la clave pasa por su propio cupo. */
async function enviarEvento(evento, ruta, req, env, pedir) {
  try {
    if (!env.FIRMA_SECRETO || !env.APPS_SCRIPT_URL || !env.LIMITE_CEBOS) return
    const ip = req.headers.get('CF-Connecting-IP') || ''
    if (!(await env.LIMITE_CEBOS.limit({ key: evento + '-' + redDe(ip) })).success || !(await env.LIMITE_CEBOS.limit({ key: evento + '-todos' })).success) return
    const sobre = await firmar(JSON.stringify({ evento, ruta }), ip, req.headers.get('CF-IPCountry') || '', env.FIRMA_SECRETO)
    await pedir(env.APPS_SCRIPT_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(sobre), signal: AbortSignal.timeout(25000) })
  } catch { console.error('No se pudo avisar de un cebo') }
}
