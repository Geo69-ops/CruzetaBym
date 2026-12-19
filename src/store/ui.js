import { create } from 'zustand'
import { NAV_GROUPS } from '../config/store'

export const useUI = create((set) => ({
  category: 'Todos',
  query: '',        // búsqueda del catálogo
  view: 'showroom', // 'showroom' (viaje 3D) | 'grid'
  phase: 'hero',    // 'hero' | 'helix' | 'rotunda'  (acto 3D actual; cambia solo al cruzar umbrales)
  activeId: null,   // pieza al frente de la hélice (HUD)
  focusedId: null,  // pieza centrada en el pedestal de la rotonda
  detailId: null,   // modal de detalle
  cartOpen: false,
  toast: null,

  setCategory: (category) => set({ category, focusedId: null, activeId: null }),
  setQuery: (query) => set({ query }),
  setView: (view) => set({ view, focusedId: null }),
  setPhase: (phase) => set((s) => (s.phase === phase ? s : { phase, focusedId: phase === 'rotunda' ? s.focusedId : null })),
  setActive: (activeId) => set((s) => (s.activeId === activeId ? s : { activeId })),
  setFocused: (focusedId) => set({ focusedId }),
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
