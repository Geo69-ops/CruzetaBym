// Agrega al HTML compilado la política de contenido (CSP) y el dato de contacto que vigila la guardia.
// Va en el HTML porque GitHub Pages no permite cabeceras propias; en Cloudflare se suma public/_headers.
import { TURNSTILE_SITE_KEY, WHATSAPP_NUMBER } from '../src/config/store.js'

// Solo se permite cuando la verificación humana está activada
const humano = TURNSTILE_SITE_KEY || process.env.VITE_TURNSTILE_SITE_KEY ? ' https://challenges.cloudflare.com' : ''

export const CSP = [
  "default-src 'self'", "base-uri 'self'", "object-src 'none'", "form-action 'self'",
  `script-src 'self' 'wasm-unsafe-eval'${humano}`,
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com", "font-src 'self' data: https://fonts.gstatic.com",
  "img-src 'self' data: blob: https://lh3.googleusercontent.com https://drive.google.com", "media-src 'self' blob:",
  "connect-src 'self' blob: data: https://docs.google.com https://*.googleusercontent.com https://www.gstatic.com https://script.google.com",
  "worker-src 'self' blob:", `frame-src 'self'${humano}`,
].join('; ')

export default function seguridadHtml() {
  return {
    name: 'cbm-seguridad-html',
    apply: 'build',
    transformIndexHtml: () => [
      { tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: CSP }, injectTo: 'head-prepend' },
      { tag: 'meta', attrs: { name: 'whatsapp', content: WHATSAPP_NUMBER }, injectTo: 'head' },
    ],
  }
}
