import { WHATSAPP_NUMBER, STORE_NAME } from '../config/store'
import { formatCOP, hasPrice } from './format'
import { orderPhotosLink } from './shareLink'

// URL pública y completa de la foto (WhatsApp solo abre enlaces absolutos)
export function absoluteImageUrl(src = '') {
  if (!src) return ''
  try { return new URL(src, window.location.href).href } catch { return '' }
}

export function buildOrderMessage(items, { nombre, codigo } = {}) {
  const total = items.reduce((s, it) => s + it.precio * it.qty, 0)
  const allPriced = items.every((it) => hasPrice(it.precio))
  const fotos = orderPhotosLink(items)
  const lines = [
    `Hola ${STORE_NAME} ✨`,
    nombre ? `Soy ${nombre}. Quiero hacer el siguiente pedido:` : 'Quiero hacer el siguiente pedido:',
    ...(codigo ? [`Código: *${codigo}*`] : []),
    '',
    ...items.map((it, i) =>
      [
        `${i + 1}. *${it.nombre}* (${it.categoria})`,
        `   Ref: ${it.id}${it.material ? ` · ${it.material}` : ''}`,
        it.color ? `   Color: ${it.color} (sujeto a disponibilidad)` : null,
        it.letras ? `   Letras a elaborar: ${String(it.letrasTexto || '').trim() || 'por definir'}` : null,
        hasPrice(it.precio)
          ? `   Cantidad: ${it.qty} × ${formatCOP(it.precio)} = ${formatCOP(it.precio * it.qty)}`
          : `   Cantidad: ${it.qty} (precio a confirmar)`,
      ].filter(Boolean).join('\n'),
    ),
    '',
    allPriced ? `*Total: ${formatCOP(total)}*` : total > 0 ? `*Subtotal con precio: ${formatCOP(total)}* (más piezas por cotizar)` : '*Total: a confirmar*',
    '',
    ...(fotos ? ['📷 Fotos de referencia:', fotos, ''] : []),
    'Entiendo que se reserva con el 50% y que la elaboración toma alrededor de 5 días hábiles, según fecha y disponibilidad.',
    'Quedo atenta(o) para coordinar pago y envío. ¡Gracias!',
  ]
  return lines.join('\n')
}

export function buildWhatsAppUrl(items, contact) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(buildOrderMessage(items, contact))}`
}
