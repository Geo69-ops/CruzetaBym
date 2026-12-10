import { create } from 'zustand'

export const useUI = create((set) => ({
  category: 'Todos',
  view: 'showroom', // 'showroom' | 'grid'
  focusedId: null,  // pieza enfocada en el showroom
  detailId: null,   // modal de detalle
  cartOpen: false,
  toast: null,

  setCategory: (category) => set({ category, focusedId: null }),
  setView: (view) => set({ view, focusedId: null }),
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

export const filterByCategory = (products, category) =>
  category === 'Todos' ? products : products.filter((p) => p.categoria === category)
