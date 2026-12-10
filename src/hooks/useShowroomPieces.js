import { useMemo } from 'react'
import { useUI, filterByCategory } from '../store/ui'
import { SHOWROOM } from '../config/store'

// Piezas del viaje 3D (hélice + rotonda): catálogo de la categoría activa,
// destacados primero. Fuente única para el Canvas y para los HUD del DOM.
export function useShowroomPieces(products) {
  const category = useUI((s) => s.category)
  return useMemo(() => {
    const inCat = filterByCategory(products, category)
    const sorted = [...inCat].sort((a, b) => Number(b.destacado) - Number(a.destacado))
    return sorted.slice(0, SHOWROOM.maxPieces)
  }, [products, category])
}

// Pieza protagonista del Acto I: destacada con modelo 3D > con modelo > primera.
export function pickHeroProduct(products) {
  return (
    products.find((p) => p.destacado && p.model && !p.agotado) ||
    products.find((p) => p.model) ||
    products[0] ||
    null
  )
}
