import { safeStorage } from '../utils/embed'
import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'

const cap = (qty, stock) => (stock == null ? qty : Math.min(qty, stock))

export const useCart = create(
  persist(
    (set, get) => ({
      items: [],
      add: (p, qty = 1) => {
        if (p.agotado) return false
        const items = get().items
        const found = items.find((i) => i.id === p.id)
        if (found) {
          const next = cap(found.qty + qty, p.stock)
          if (next === found.qty) return false
          set({ items: items.map((i) => (i.id === p.id ? { ...i, qty: next } : i)) })
        } else {
          set({
            items: [
              ...items,
              { id: p.id, nombre: p.nombre, categoria: p.categoria, material: p.material, precio: p.precio, imagen: p.imagen, stock: p.stock, qty: cap(qty, p.stock) },
            ],
          })
        }
        return true
      },
      inc: (id) => set({ items: get().items.map((i) => (i.id === id ? { ...i, qty: cap(i.qty + 1, i.stock) } : i)) }),
      dec: (id) => set({ items: get().items.map((i) => (i.id === id ? { ...i, qty: Math.max(1, i.qty - 1) } : i)) }),
      remove: (id) => set({ items: get().items.filter((i) => i.id !== id) }),
      clear: () => set({ items: [] }),
      // Sincroniza precio/stock con el catálogo vigente
      sync: (products) => {
        const byId = new Map(products.map((p) => [p.id, p]))
        set({
          items: get()
            .items.filter((i) => byId.has(i.id) && !byId.get(i.id).agotado)
            .map((i) => {
              const p = byId.get(i.id)
              return { ...i, nombre: p.nombre, material: p.material, precio: p.precio, imagen: p.imagen, stock: p.stock, qty: cap(i.qty, p.stock) }
            }),
        })
      },
    }),
    { name: 'cbm_cart_v1', storage: createJSONStorage(() => safeStorage), partialize: (s) => ({ items: s.items }) },
  ),
)

export const selectCount = (s) => s.items.reduce((n, i) => n + i.qty, 0)
export const selectTotal = (s) => s.items.reduce((n, i) => n + i.qty * i.precio, 0)
