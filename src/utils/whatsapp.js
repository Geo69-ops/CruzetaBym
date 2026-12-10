import { WHATSAPP_NUMBER, STORE_NAME } from '../config/store'
import { formatCOP, hasPrice } from './format'

export function buildOrderMessage(items) {
  const total = items.reduce((s, it) => s + it.precio * it.qty, 0)
  const allPriced = items.every((it) => hasPrice(it.precio))
  const lines = [
    `Hola ${STORE_NAME} ✨`,
    'Quiero hacer el siguiente pedido:',
    '',
    ...items.map((it, i) =>
      [
        `${i + 1}. *${it.nombre}* (${it.categoria})`,
        `   Ref: ${it.id}`,
        hasPrice(it.precio)
          ? `   Cantidad: ${it.qty} × ${formatCOP(it.precio)} = ${formatCOP(it.precio * it.qty)}`
          : `   Cantidad: ${it.qty} (precio a confirmar)`,
      ].join('\n'),
    ),
    '',
    allPriced ? `*Total: ${formatCOP(total)}*` : total > 0 ? `*Subtotal con precio: ${formatCOP(total)}* (más piezas por cotizar)` : '*Total: a confirmar*',
    '',
    'Quedo atento(a) para coordinar pago y envío. ¡Gracias!',
  ]
  return lines.join('\n')
}

export function buildWhatsAppUrl(items) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(buildOrderMessage(items))}`
}
