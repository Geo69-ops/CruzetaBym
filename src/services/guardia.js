// Guardia contra suplantación en el navegador: copias de la tienda, marcos ajenos y enlaces cambiados.
// Solo avisa qué pasó y en qué sitio. Nunca envía datos del visitante.
import { ALERTAS_URL } from '../config/store'
import { NUMERO, enlaceAjeno, marcoOficial, sitioOficial, waUrl } from '../config/oficial'

const enviadas = new Set()
function senal(tipo, sitio) {
  if (!ALERTAS_URL || enviadas.has(tipo)) return
  enviadas.add(tipo)
  fetch(`${ALERTAS_URL}?senal=${tipo}&sitio=${encodeURIComponent(sitio)}`, { mode: 'no-cors', credentials: 'omit', referrerPolicy: 'no-referrer', keepalive: true }).catch(() => {})
}

function advertir() {
  const b = document.createElement('div')
  b.setAttribute('role', 'alert')
  b.style.cssText = 'position:fixed;inset:0 0 auto;z-index:99999;padding:14px 18px;background:#7A1F14;color:#fff;font:600 15px/1.5 system-ui,sans-serif;text-align:center'
  b.append('Esta página es una copia y no es la tienda oficial de Cruzeta by M. No hagas pagos aquí. ')
  const a = document.createElement('a')
  a.href = 'https://www.cruzetabym.com'; a.target = '_top'; a.textContent = 'Ir a www.cruzetabym.com'; a.style.cssText = 'color:#fff;text-decoration:underline'
  b.append(a)
  document.body.append(b)
}

export function iniciarGuardia() {
  const host = location.hostname
  const marco = [...(location.ancestorOrigins ?? [])].map((o) => { try { return new URL(o).hostname } catch { return '' } }).find((h) => !marcoOficial(h))
  if (!sitioOficial(host) || marco) { advertir(); senal('clon', marco || host) }
  // Cebo: el número en claro del HTML. Nada lo usa para vender; si cambió, alguien editó la página
  const meta = document.querySelector('meta[name="whatsapp"]')
  if (import.meta.env.PROD && meta?.content !== NUMERO) senal('numero', host)
  const revisar = (e) => {
    const a = e.target.closest?.('a[href]')
    if (!a || !enlaceAjeno(a.href)) return
    e.preventDefault(); e.stopImmediatePropagation()
    senal('enlace', host)
    window.open(waUrl(), '_blank', 'noopener,noreferrer')
  }
  for (const t of ['click', 'auxclick']) window.addEventListener(t, revisar, true)
}
