import { useEffect, useState } from 'react'
import { fetchProducts, readCache, getFallbackProducts } from '../services/sheets'

// Stale-while-revalidate: pinta caché/fallback al instante y refresca desde el Sheet.
export function useProducts() {
  const [state, setState] = useState(() => {
    const cache = readCache()
    return {
      products: cache?.data ?? getFallbackProducts(),
      status: cache?.fresh ? 'ready' : 'loading',
      error: null,
    }
  })

  useEffect(() => {
    const cache = readCache()
    if (cache?.fresh) return
    const ctrl = new AbortController()
    fetchProducts({ signal: ctrl.signal })
      .then((products) => setState({ products, status: 'ready', error: null }))
      .catch((error) => {
        if (error.name === 'AbortError') return
        console.warn('[Cruzeta] Catálogo no disponible, usando respaldo:', error.message)
        setState((s) => ({ ...s, status: 'ready', error }))
      })
    return () => ctrl.abort()
  }, [])

  return state
}
