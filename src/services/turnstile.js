// Verificación humana de Cloudflare. Sin clave configurada no carga nada.
import { TURNSTILE_SITE_KEY } from '../config/store'

let loading = null
function load() {
  return (loading ??= new Promise((resolve, reject) => {
    const s = document.createElement('script')
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
    s.onload = () => resolve(window.turnstile)
    s.onerror = () => { loading = null; s.remove(); reject(new Error('turnstile')) }
    document.head.appendChild(s)
  }))
}

/** Se llama al mostrar el formulario para que el envío no espere la descarga */
export function prepareTurnstile() { if (TURNSTILE_SITE_KEY) load().catch(() => {}) }

/** Un token por envío (sirve una vez y vence a los 5 minutos). '' si no se pudo: la solicitud queda pendiente. */
export async function turnstileToken() {
  if (!TURNSTILE_SITE_KEY) return ''
  let box, id, api
  try {
    api = await load()
    box = document.createElement('div')
    box.style.cssText = 'position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:9999'
    document.body.appendChild(box)
    return await new Promise((resolve) => {
      setTimeout(() => resolve(''), 60000)
      id = api.render(box, { sitekey: TURNSTILE_SITE_KEY, language: 'es', execution: 'execute', appearance: 'interaction-only', callback: resolve, 'error-callback': () => resolve(''), 'expired-callback': () => resolve('') })
      api.execute(box)
    })
  } catch { return '' } finally {
    if (id !== undefined) api.remove(id)
    box?.remove()
  }
}
