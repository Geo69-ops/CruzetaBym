// ¿La tienda está embebida (Google Sites u otro iframe)?
export const IS_EMBEDDED = (() => {
  try { return window.self !== window.top } catch { return true }
})()

// localStorage puede lanzar error dentro de iframes con terceros bloqueados
// (Safari, modo privado, sandbox): este almacenamiento nunca rompe la tienda.
const memory = new Map()
export const safeStorage = {
  getItem: (k) => { try { return window.localStorage.getItem(k) } catch { return memory.get(k) ?? null } },
  setItem: (k, v) => { try { window.localStorage.setItem(k, v) } catch { memory.set(k, v) } },
  removeItem: (k) => { try { window.localStorage.removeItem(k) } catch { memory.delete(k) } },
}
