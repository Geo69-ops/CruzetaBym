import { useUI } from '../store/ui'
import { lenis } from '../components/ScrollFx'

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
    const offset = -Math.round(window.innerHeight * 0.18)
    if (lenis) lenis.scrollTo(el, { offset, duration: 1.6 })
    else window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + offset, behavior: 'smooth' })
    if (el.dataset.product) {
      el.classList.remove('card-flash')
      void el.offsetWidth
      el.classList.add('card-flash')
      setTimeout(() => el.classList.remove('card-flash'), 3200)
    }
  }))
}
