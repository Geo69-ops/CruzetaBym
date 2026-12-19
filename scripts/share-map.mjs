// Imprime { ID: 'products/<foto>-1200.webp' } con la foto principal de cada producto
import { FALLBACK_PRODUCTS as P } from '../src/config/store.js'
const m = {}
for (const p of P) {
  const u = p.imagen_url
  const id = (u.match(/file\/d\/([\w-]+)/) || u.match(/products\/(.+)-1200\.webp/) || [])[1]
  if (id) m[p.id] = `products/${id}-1200.webp`
}
console.log(JSON.stringify(m))
