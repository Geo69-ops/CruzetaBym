// "Hoja de pedido": una sola imagen JPEG con la foto, nombre, color, letras y precio de cada
// pieza. WhatsApp no deja adjuntar archivos desde un enlace, así que esta imagen se comparte
// con el menú del teléfono (Web Share) o se copia/descarga en computador.
import { STORE_NAME } from '../config/store'
import { formatCOP, hasPrice } from './format'
import { LOGO } from '../config/logo'

const W = 1080
const PAD = 64
const ROW = 300
const PHOTO = { w: 216, h: 270 }
const INK = '#1E1B16'
const MUTED = '#6B6457'
const GOLD = '#A8842C'
const LINE = '#E6DCC8'

const loadImg = (src) =>
  new Promise((resolve) => {
    if (!src) return resolve(null)
    const im = new Image()
    im.crossOrigin = 'anonymous'
    im.onload = () => resolve(im)
    im.onerror = () => resolve(null)
    im.src = src
  })

// Recorta la foto para llenar el marco (object-fit: cover) con esquinas redondeadas
function drawCover(ctx, im, x, y, w, h, r = 18) {
  ctx.save()
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, r)
  ctx.clip()
  ctx.fillStyle = '#EFE8DA'
  ctx.fillRect(x, y, w, h)
  if (im) {
    const s = Math.max(w / im.width, h / im.height)
    const iw = im.width * s
    const ih = im.height * s
    ctx.drawImage(im, x + (w - iw) / 2, y + (h - ih) / 2, iw, ih)
  }
  ctx.restore()
  ctx.strokeStyle = 'rgba(168,132,44,.35)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, r)
  ctx.stroke()
}

// Corta el texto con "…" si no cabe
function fit(ctx, text, max) {
  if (ctx.measureText(text).width <= max) return text
  let t = text
  while (t.length > 1 && ctx.measureText(`${t}…`).width > max) t = t.slice(0, -1)
  return `${t}…`
}

// El símbolo de la marca (cruz + aguja + hilo), dibujado desde el trazado vectorial
function drawMark(ctx, cx, cy, h) {
  const s = h / 700
  ctx.save()
  ctx.translate(cx - 512 * s, cy - 510 * s)
  ctx.scale(s, s)
  ctx.strokeStyle = INK
  ctx.lineCap = 'round'
  ctx.lineWidth = 9
  const { cross, needle } = LOGO
  ctx.beginPath()
  ctx.moveTo(...cross.v[0]); ctx.lineTo(...cross.v[1])
  ctx.moveTo(...cross.h[0]); ctx.lineTo(...cross.h[1])
  ctx.moveTo(...needle.eyeBottom); ctx.lineTo(...needle.tip)
  ctx.stroke()
  ctx.lineWidth = 6
  ctx.stroke(new Path2D(LOGO.eye))
  ctx.stroke(new Path2D(LOGO.thread))
  ctx.restore()
}

export async function buildOrderSheet(items, { type = 'image/jpeg' } = {}) {
  await Promise.all(['400 40px Fraunces', 'italic 400 40px Fraunces', '400 20px Inter', '400 18px "JetBrains Mono"'].map((f) => document.fonts?.load(f).catch(() => {})))
  const photos = await Promise.all(items.map((it) => loadImg(it.imagen)))

  const head = 250
  const foot = 210
  const H = head + items.length * ROW + foot
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const ctx = c.getContext('2d')

  // Fondo marfil
  ctx.fillStyle = '#FAF7F0'
  ctx.fillRect(0, 0, W, H)
  ctx.fillStyle = GOLD
  ctx.fillRect(0, 0, W, 6)

  // Encabezado
  drawMark(ctx, PAD + 30, 120, 150)
  ctx.fillStyle = INK
  ctx.font = '400 54px Fraunces, Georgia, serif'
  ctx.fillText('Mi pedido', PAD + 90, 118)
  ctx.font = 'italic 400 30px Fraunces, Georgia, serif'
  ctx.fillStyle = GOLD
  ctx.fillText(STORE_NAME, PAD + 92, 162)
  ctx.font = '400 18px "JetBrains Mono", monospace'
  ctx.fillStyle = MUTED
  const fecha = new Date().toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric' })
  const piezas = items.reduce((n, i) => n + i.qty, 0)
  ctx.textAlign = 'right'
  ctx.fillText(fecha.toUpperCase(), W - PAD, 118)
  ctx.fillText(`${piezas} ${piezas === 1 ? 'PIEZA' : 'PIEZAS'}`, W - PAD, 150)
  ctx.textAlign = 'left'

  // Piezas
  items.forEach((it, i) => {
    const y = head + i * ROW
    ctx.fillStyle = LINE
    ctx.fillRect(PAD, y, W - PAD * 2, 2)
    drawCover(ctx, photos[i], PAD, y + 15, PHOTO.w, PHOTO.h)
    const x = PAD + PHOTO.w + 40
    const maxW = W - PAD - x
    let ty = y + 62
    ctx.font = '400 17px "JetBrains Mono", monospace'
    ctx.fillStyle = MUTED
    ctx.fillText(fit(ctx, `${String(i + 1).padStart(2, '0')} · ${it.categoria} · ${it.id}`.toUpperCase(), maxW), x, ty)
    ty += 50
    ctx.font = '400 42px Fraunces, Georgia, serif'
    ctx.fillStyle = INK
    ctx.fillText(fit(ctx, it.nombre, maxW), x, ty)
    ctx.font = '400 22px Inter, system-ui, sans-serif'
    ctx.fillStyle = MUTED
    const extra = [
      it.material && it.material,
      it.color && `Color: ${it.color}`,
      it.letras && `Letras: ${String(it.letrasTexto || '').trim() || 'por definir'}`,
    ].filter(Boolean)
    extra.forEach((t) => { ty += 36; ctx.fillText(fit(ctx, t, maxW), x, ty) })
    ctx.font = '400 24px "JetBrains Mono", monospace'
    ctx.fillStyle = INK
    const price = hasPrice(it.precio) ? `${it.qty} × ${formatCOP(it.precio)}` : `${it.qty} · precio a confirmar`
    ctx.fillText(fit(ctx, price, maxW), x, y + ROW - 52)
  })

  // Total
  const fy = head + items.length * ROW
  ctx.fillStyle = LINE
  ctx.fillRect(PAD, fy, W - PAD * 2, 2)
  const total = items.reduce((s, it) => s + it.precio * it.qty, 0)
  const allPriced = items.every((it) => hasPrice(it.precio))
  ctx.font = '400 18px "JetBrains Mono", monospace'
  ctx.fillStyle = MUTED
  ctx.fillText('TOTAL', PAD, fy + 78)
  ctx.textAlign = 'right'
  ctx.font = '400 48px Fraunces, Georgia, serif'
  ctx.fillStyle = INK
  ctx.fillText(allPriced ? formatCOP(total) : total > 0 ? `${formatCOP(total)} +` : 'A confirmar', W - PAD, fy + 84)
  ctx.textAlign = 'left'
  ctx.font = '400 19px Inter, system-ui, sans-serif'
  ctx.fillStyle = MUTED
  ctx.fillText('Hecho a mano · colores sujetos a disponibilidad · elaboración ~5 días hábiles', PAD, fy + 150)

  return new Promise((resolve) => c.toBlob(resolve, type, 0.86))
}

export const sheetFileName = () => `pedido-cruzeta-${new Date().toISOString().slice(0, 10)}`
