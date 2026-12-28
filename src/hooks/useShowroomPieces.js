import { useMemo } from 'react'
import { useUI, filterByCategory } from '../store/ui'
import { SHOWROOM } from '../config/store'

// Piezas del rollo de proyección: categoría activa, destacados primero.
export function useShowroomPieces(products) {
  const category = useUI((s) => s.category)
  return useMemo(() => {
    const inCat = filterByCategory(products, category)
    const sorted = [...inCat].sort((a, b) => Number(b.destacado) - Number(a.destacado))
    return sorted.slice(0, SHOWROOM.maxPieces)
  }, [products, category])
}
