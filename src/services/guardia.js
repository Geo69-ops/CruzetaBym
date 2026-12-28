// Guardia contra suplantación en el navegador: copias de la tienda, marcos ajenos y enlaces cambiados.
// Solo avisa qué pasó y en qué sitio. Nunca envía datos del visitante.
import { ALERTAS_URL } from '../config/store.js'
import { NUMERO, enlaceAjeno, marcoOficial, salidaPermitida, sitioOficial, waUrl } from '../config/oficial.js'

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
  blindarSalidas(host)
}

// Botones y enlaces: solo salen al WhatsApp oficial, al Instagram de la marca, a su correo o al propio sitio.
function blindarSalidas(host) {
  const traducida = host.endsWith('.translate.goog') // el traductor reescribe los enlaces legítimos
  const permitida = (h) => (traducida ? !enlaceAjeno(h) : salidaPermitida(h, location.origin))
  const alerta = () => senal('enlace', host)

  // 1. Si algo cambia el destino de un botón, vuelve al que tenía (también vale para "copiar enlace")
  new MutationObserver((cambios) => {
    for (const { target: a, oldValue } of cambios) {
      const h = a.getAttribute('href')
      if (h === oldValue || (h !== null && permitida(a.href ?? h))) continue
      if (!oldValue || !permitida(oldValue)) continue
      a.setAttribute('href', oldValue)
      alerta()
    }
  }).observe(document, { subtree: true, attributes: true, attributeFilter: ['href'], attributeOldValue: true })

  // 2. Un enlace ajeno añadido a la página no se abre; si imitaba a WhatsApp, abre el oficial
  const abrir = window.open.bind(window)
  const revisar = (e) => {
    const a = e.target.closest?.('a[href], area[href]')
    if (!a || permitida(a.href)) return
    e.preventDefault(); e.stopImmediatePropagation()
    alerta()
    if (e.type === 'click') abrir(waUrl(), '_blank', 'noopener,noreferrer')
  }
  for (const t of ['click', 'auxclick', 'contextmenu', 'dragstart']) window.addEventListener(t, revisar, true)

  // 3. El carrito abre WhatsApp con window.open: pasa por la misma revisión y no se puede reemplazar después
  const seguro = (url, ...r) => {
    if (permitida(url)) return abrir(url, ...r)
    alerta()
    return abrir(waUrl(), '_blank', 'noopener,noreferrer')
  }
  try { Object.defineProperty(window, 'open', { value: seguro, writable: false, configurable: false }) } catch { /* ya protegido */ }
}
