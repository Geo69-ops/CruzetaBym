import { WHATSAPP_NUMBER, STORE_NAME } from '../config/store'
import { formatCOP } from './format'

export function buildOrderMessage(items) {
  const total = items.reduce((s, it) => s + it.precio * it.qty, 0)
  const lines = [
    `Hola ${STORE_NAME} ✨`,
    'Quiero hacer el siguiente pedido:',
    '',
    ...items.map((it, i) =>
      [
        `${i + 1}. *${it.nombre}* (${it.categoria})`,
        `   Ref: ${it.id}`,
        `   Cantidad: ${it.qty} × ${formatCOP(it.precio)} = ${formatCOP(it.precio * it.qty)}`,
      ].join('\n'),
    ),
    '',
    `*Total: ${formatCOP(total)}*`,
    '',
    'Quedo atento(a) para coordinar pago y envío. ¡Gracias!',
  ]
  return lines.join('\n')
}

export function buildWhatsAppUrl(items) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(buildOrderMessage(items))}`
}
