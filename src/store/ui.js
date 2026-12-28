import { create } from 'zustand'
import { NAV_GROUPS } from '../config/store'

export const useUI = create((set) => ({
  category: 'Todos',
  query: '',        // búsqueda del catálogo
  view: 'showroom', // 'showroom' (espiral de fondo) | 'grid' (fondo liso)
  phase: 'hero',    // 'hero' | 'helix' (la espiral ya es fondo del catálogo)
  detailId: null,   // modal de detalle
  cartOpen: false,
  toast: null,

  setCategory: (category) => set({ category }),
  setQuery: (query) => set({ query }),
  setView: (view) => set({ view }),
  setPhase: (phase) => set((s) => (s.phase === phase ? s : { phase })),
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
