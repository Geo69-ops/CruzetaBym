import { useUI } from '../store/ui'
import { useCart } from '../store/cart'

// Agregar una pieza desde cualquier parte: con colores se elige primero en la ficha
export function useAddToCart(product) {
  const openDetail = useUI((s) => s.openDetail)
  const showToast = useUI((s) => s.showToast)
  const add = useCart((s) => s.add)
  return () => {
    if (product.colores?.length) return openDetail(product.id)
    const ok = add(product)
    showToast(!ok ? 'Sin más unidades disponibles' : product.letras ? 'Agregado · escribe tus letras en el carrito' : `${product.nombre} agregado al carrito`)
  }
}

export const addLabel = (p) => (p.agotado ? 'Agotado' : p.colores?.length ? 'Elegir color' : 'Agregar')
