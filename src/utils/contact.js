// Validación de nombre y celular del formulario del pedido.
export const digits = (s = '') => String(s).replace(/\D/g, '')

/** Une indicativo y número. El autocompletado puede traer el número ya con +57. */
export function fullPhone(ind, num) {
  const i = digits(ind)
  let n = digits(num)
  if (i && n.startsWith(i) && (String(num).trim().startsWith('+') || (i === '57' && n.length === 12))) n = n.slice(i.length)
  return { i, n, full: i + n }
}

export function contactErrors({ nombre, indicativo, celular, autoriza }) {
  const e = {}
  const clean = nombre.trim()
  if (!clean) e.nombre = 'Escribe tu nombre.'
  else if (clean.length < 2 || !/\p{L}/u.test(clean)) e.nombre = 'Escribe un nombre válido.'
  const { i, n, full } = fullPhone(indicativo, celular)
  if (!i) e.celular = 'Escribe el indicativo del país, por ejemplo +57.'
  else if (!n) e.celular = 'Escribe tu celular.'
  else if (i === '57' && n.length !== 10) e.celular = `El celular debe tener 10 dígitos; escribiste ${n.length}.`
  else if (i === '57' && n[0] !== '3') e.celular = 'Los celulares en Colombia empiezan por 3.'
  else if (full.length < 8 || full.length > 15) e.celular = 'Revisa el número: no parece completo.'
  if (!autoriza) e.autoriza = 'Necesitamos tu autorización para gestionar el pedido.'
  return e
}
