// Revisa lo compilado: si aparece un WhatsApp, celular o correo que no es el oficial, la publicación se detiene.
// Además de la constante, compara con la variable WHATSAPP_OFICIAL de GitHub si existe.
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { NUMERO, NUMERO_INTACTO, salidaPermitida } from '../src/config/oficial.js'

const SITIO = 'https://geo69-ops.github.io'

export function revisarTexto(t) {
  const malos = new Set()
  for (const m of t.matchAll(/(?:wa\.me\/|whatsapp\.com\/send\/?\?phone=|whatsapp:\/\/send\?phone=)\+?(\d{6,})/gi)) if (m[1] !== NUMERO) malos.add(m[1])
  for (const m of t.matchAll(/(?<![\d.])\+?57[\s-]?3\d{2}[\s-]?\d{3}[\s-]?\d{4}(?!\d)/g)) if (m[0].replace(/\D/g, '') !== NUMERO) malos.add(m[0].replace(/\D/g, ''))
  for (const m of t.matchAll(/mailto:([\w.+-]+@[\w.-]+)/gi)) if (m[1].toLowerCase() !== 'cruzetabym@gmail.com') malos.add('correo')
  // Atajos que esconden el destino, y enlaces de WhatsApp sin número
  if (/\/\/(wa\.link|walink\.co|bit\.ly|tinyurl\.com|t\.me|linktr\.ee|cutt\.ly|chat\.whatsapp\.com)\/|wa\.me\/(message|qr)\//i.test(t)) malos.add('atajo')
  // En las páginas, cada enlace debe salir a un destino permitido
  for (const m of t.matchAll(/<a\b[^>]*?\shref="([^"]+)"/gi)) if (!salidaPermitida(m[1].replace(/&amp;/g, '&'), SITIO)) malos.add('enlace')
  return [...malos]
}

export function revisarCarpeta(dir) {
  const mal = []
  let conNumero = 0
  for (const f of fs.readdirSync(dir, { recursive: true })) {
    if (!/\.(html|js|css|json|xml|txt)$/.test(f)) continue
    const t = fs.readFileSync(path.join(dir, f), 'utf8')
    if (t.includes(NUMERO)) conNumero++
    const r = revisarTexto(t)
    if (r.length) mal.push(`${f}: ${r.map((x) => '…' + x.slice(-4)).join(', ')}`)
  }
  if (!NUMERO_INTACTO) mal.push('store.js y el número sellado no coinciden')
  if (!conNumero) mal.push('el número oficial no aparece')
  if (process.env.WHATSAPP_OFICIAL && process.env.WHATSAPP_OFICIAL !== NUMERO) mal.push('no coincide con la variable WHATSAPP_OFICIAL de GitHub')
  return mal
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const mal = revisarCarpeta(process.argv[2] || 'dist')
  if (mal.length) { console.error('POSIBLE SUPLANTACIÓN, no se publica:\n' + mal.join('\n')); process.exit(1) }
  console.log('Contacto oficial verificado')
}
