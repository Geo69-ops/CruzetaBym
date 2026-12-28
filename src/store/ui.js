import { create } from 'zustand'
import { NAV_GROUPS } from '../config/store'

export const useUI = create((set) => ({
  category: 'Todos',
  query: '',        // búsqueda del catálogo
  view: 'showroom', // 'showroom' (sala de proyección) | 'grid' (portada simple)
  projectedId: null, // pieza en la pantalla de la sala de proyección
  projectAsk: 0,     // sube cuando se pide desde una tarjeta (detiene la reproducción)
  detailId: null,   // modal de detalle
  cartOpen: false,
  toast: null,

  setCategory: (category) => set({ category }),
  setQuery: (query) => set({ query }),
  setView: (view) => set({ view }),
  project: (projectedId) => set({ projectedId }),
  askProject: (projectedId) => set((s) => ({ projectedId, projectAsk: s.projectAsk + 1 })),
  openDetail: (detailId) => set({ detailId }),
  closeDetail: () => set({ detailId: null }),
  setCartOpen: (cartOpen) => set({ cartOpen }),
  showToast: (msg) => {
    const id = Date.now()
    set({ toast: { id, msg } })
    setTimeout(() => set((s) => (s.toast?.id === id ? { toast: null } : s)), 2400)
  },
}))

export const filterByCategory = (products, category) => {
  const group = NAV_GROUPS[category]
  if (!group) return category === 'Todos' || !category ? products : products.filter((p) => p.categoria === category)
  return products.filter((p) => group.includes(p.categoria))
}
