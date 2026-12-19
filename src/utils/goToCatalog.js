import { useUI } from '../store/ui'
import { scrollPad, scrollToEl } from '../components/ScrollFx'

// El showroom es la vitrina: al tocar una pieza bajamos a su tarjeta del catálogo,
// donde están los botones de compra, y la resaltamos un momento.
export function goToCatalog(id) {
  const ui = useUI.getState()
  ui.setFocused(null)
  const find = () => document.querySelector(`[data-product="${CSS.escape(id)}"]`)
  // Si la categoría activa oculta la pieza, se vuelve a "Todos"
  if (!find()) { ui.setQuery(''); ui.setCategory('Todos') }
  requestAnimationFrame(() => requestAnimationFrame(() => {
    const el = find() || document.getElementById('catalogo')
    if (!el) return
    // La tarjeta queda a ~18% del alto de pantalla, siempre por debajo del navbar
    scrollToEl(el, { extra: Math.max(0, Math.round(window.innerHeight * 0.18) - scrollPad()), duration: 1.6 })
    if (el.dataset.product) {
      el.classList.remove('card-flash')
      void el.offsetWidth
      el.classList.add('card-flash')
      setTimeout(() => el.classList.remove('card-flash'), 3200)
    }
  }))
}
