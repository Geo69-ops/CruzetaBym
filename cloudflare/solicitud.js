/**
 * Recibe la solicitud de la tienda, la revisa y la reenvía firmada a Apps Script.
 * No guarda ni registra datos del cliente. "reintentar" deja la solicitud pendiente en el navegador;
 * "solicitud_invalida" la descarta. WhatsApp se abre siempre, pase lo que pase aquí.
 */
const MAX_BYTES = 9000 // 8000 del cuerpo + el token de Turnstile se mide aparte
const MAX_TOKEN = 2048

export async function recibir(req, env, pedir = fetch) {
  const origen = req.headers.get('Origin') || ''
  const permitido = String(env.ORIGENES || '').split(',').map((o) => o.trim()).filter(Boolean).includes(origen)
  const responder = (estado, datos) => new Response(JSON.stringify(datos), {
    status: estado,
    headers: {
      'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', Vary: 'Origin',
      ...(permitido && { 'Access-Control-Allow-Origin': origen }),
    },
  })
  const invalida = (estado) => responder(estado, { ok: false, error: 'solicitud_invalida' })
  const reintentar = (estado) => responder(estado, { ok: false, error: 'reintentar' })

  if (req.method !== 'POST') return invalida(405)
  if (!permitido) return invalida(403)
  if (!env.FIRMA_SECRETO || !env.TURNSTILE_SECRETO || !env.APPS_SCRIPT_URL || !env.LIMITE_IP) {
    console.error('Falta configurar la recepción de solicitudes')
    return reintentar(503)
  }

  const ip = req.headers.get('CF-Connecting-IP') || ''
  if (!(await env.LIMITE_IP.limit({ key: redDe(ip) })).success) return reintentar(429)

  const texto = await leer(req, MAX_BYTES + MAX_TOKEN)
  if (texto === null) return invalida(413)
  let datos
  try { datos = JSON.parse(texto) } catch { return invalida(400) }
  if (!formaValida(datos)) return invalida(400)
  // Los campos de más (un precio, por ejemplo) siguen a Apps Script, que los rechaza y deja la alerta
  const { turnstile, ...solicitud } = datos

  try {
    if (!(await esHumano(turnstile, ip, env, pedir))) return reintentar(403)
    const sobre = await firmar(JSON.stringify(solicitud), ip, req.headers.get('CF-IPCountry') || '', env.FIRMA_SECRETO)
    const r = await pedir(env.APPS_SCRIPT_URL, {
      method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(sobre), signal: AbortSignal.timeout(25000),
    })
    const res = await r.json()
    if (res.ok === true) return responder(200, { ok: true })
    return res.error === 'solicitud_invalida' ? invalida(422) : reintentar(503)
  } catch {
    console.error('No se pudo entregar una solicitud')
    return reintentar(502)
  }
}

/** En IPv6 una misma conexión puede cambiar los últimos 64 bits: se cuenta por red */
export const redDe = (ip) => (ip.includes(':') ? ip.split(':').slice(0, 4).join(':') : ip)

function formaValida(d) {
  return !!d && typeof d === 'object' && !Array.isArray(d) && Object.keys(d).length <= 20 &&
    ['id_solicitud', 'codigo', 'nombre', 'celular'].every((k) => typeof d[k] === 'string') &&
    Array.isArray(d.items) && d.items.length > 0 && d.items.length <= 30
}

/** Lee como máximo `max` bytes; null si se pasa */
async function leer(req, max) {
  if (Number(req.headers.get('Content-Length')) > max) return null
  if (!req.body) return ''
  const partes = [], lector = req.body.getReader()
  let total = 0
  for (;;) {
    const { done, value } = await lector.read()
    if (done) break
    total += value.byteLength
    if (total > max) { await lector.cancel(); return null }
    partes.push(value)
  }
  return new TextDecoder().decode(await new Blob(partes).arrayBuffer())
}

async function esHumano(token, ip, env, pedir) {
  if (typeof token !== 'string' || !token || token.length > MAX_TOKEN) return false
  const r = await pedir('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(10000),
    body: JSON.stringify({ secret: env.TURNSTILE_SECRETO, response: token, remoteip: ip }),
  })
  return (await r.json()).success === true
}

/** Mismo formato que verifica Seguridad.gs: HMAC-SHA256 de ts.nonce.ip.pais.cuerpo */
export async function firmar(cuerpo, ip, pais, secreto) {
  const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('')
  const utf8 = (s) => new TextEncoder().encode(s)
  const ts = String(Date.now()), nonce = hex(crypto.getRandomValues(new Uint8Array(16)))
  const llave = await crypto.subtle.importKey('raw', utf8(secreto), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const firma = hex(await crypto.subtle.sign('HMAC', llave, utf8([ts, nonce, ip, pais, cuerpo].join('.'))))
  return { ts, nonce, ip, pais, cuerpo, firma }
}
