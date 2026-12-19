import { safeStorage } from '../utils/embed'
import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'

const cap = (qty, stock) => (stock == null ? qty : Math.min(qty, stock))

// Una línea por producto + color: la misma pieza en dos colores son dos líneas.
export const lineKey = (id, color = '') => `${id}|${color}`

// Letras pedidas en un llavero: cada letra (o número) cuenta como una unidad.
export const countLetters = (s = '') => (String(s).match(/[\p{L}\p{N}]/gu) || []).length

// Qué le falta a una línea para poder pedirla
export const lineIssue = (it) => {
  if (it.colores?.length && !it.color) return 'color'
  if (it.letras && !countLetters(it.letrasTexto)) return 'letras'
  return null
}

const snapshot = (p) => ({
  id: p.id, nombre: p.nombre, categoria: p.categoria, material: p.material, precio: p.precio,
  imagen: p.imagen, stock: p.stock, colores: p.colores || [], letras: !!p.letras,
})

export const useCart = create(
  persist(
    (set, get) => ({
      items: [],
      add: (p, qty = 1, opts = {}) => {
        if (p.agotado) return false
        const color = opts.color || ''
        const key = lineKey(p.id, color)
        const items = get().items
        const found = items.find((i) => i.key === key)
        if (found) {
          const next = cap(found.qty + qty, p.stock)
          if (next === found.qty) return false
          set({ items: items.map((i) => (i.key === key ? { ...i, qty: next } : i)) })
        } else {
          set({ items: [...items, { ...snapshot(p), key, color, letrasTexto: '', qty: cap(qty, p.stock) }] })
        }
        return true
      },
      inc: (key) => set({ items: get().items.map((i) => (i.key === key ? { ...i, qty: cap(i.qty + 1, i.stock) } : i)) }),
      dec: (key) => set({ items: get().items.map((i) => (i.key === key ? { ...i, qty: Math.max(1, i.qty - 1) } : i)) }),
      remove: (key) => set({ items: get().items.filter((i) => i.key !== key) }),
      setLetras: (key, letrasTexto) => set({ items: get().items.map((i) => (i.key === key ? { ...i, letrasTexto } : i)) }),
      // Cambiar el color de una línea; si ya existe esa combinación, se fusionan
      setColor: (key, color) => {
        const items = get().items
        const it = items.find((i) => i.key === key)
        if (!it) return
        const nextKey = lineKey(it.id, color)
        const twin = items.find((i) => i.key === nextKey && i !== it)
        if (twin) {
          set({ items: items.filter((i) => i !== it).map((i) => (i === twin ? { ...i, qty: cap(i.qty + it.qty, i.stock) } : i)) })
        } else {
          set({ items: items.map((i) => (i === it ? { ...i, color, key: nextKey } : i)) })
        }
      },
      clear: () => set({ items: [] }),
      // Sincroniza precio/stock/colores con el catálogo vigente
      sync: (products) => {
        const byId = new Map(products.map((p) => [p.id, p]))
        set({
          items: get()
            .items.filter((i) => byId.has(i.id) && !byId.get(i.id).agotado)
            .map((i) => {
              const p = byId.get(i.id)
              const color = i.color && p.colores?.includes(i.color) ? i.color : ''
              return { ...i, ...snapshot(p), color, key: lineKey(i.id, color), letrasTexto: i.letrasTexto || '', qty: cap(i.qty, p.stock) }
            }),
        })
      },
    }),
    {
      name: 'cbm_cart_v1',
      version: 2,
      storage: createJSONStorage(() => safeStorage),
      partialize: (s) => ({ items: s.items }),
      // Carritos guardados antes de colores/letras: se les da clave de línea
      migrate: (state) => ({
        ...state,
        items: (state?.items || []).map((i) => ({ colores: [], letras: false, color: '', letrasTexto: '', ...i, key: i.key || lineKey(i.id, i.color || '') })),
      }),
    },
  ),
)

export const selectCount = (s) => s.items.reduce((n, i) => n + i.qty, 0)
export const selectTotal = (s) => s.items.reduce((n, i) => n + i.qty * i.precio, 0)
