import { useEffect, useMemo } from 'react'
import { useProducts } from './hooks/useProducts'
import { useEtapas } from './hooks/useEtapas'
import { useUI } from './store/ui'
import { useCart } from './store/cart'
import { hasWebGL } from './utils/webgl'
import Navbar from './components/Navbar'
import EditorialHero from './components/EditorialHero'
import Stage from './components/Stage'
import Ticker from './components/Ticker'
import Catalog from './components/Catalog'
import Instagram from './components/Instagram'
import About from './components/About'
import HowToBuy from './components/HowToBuy'
import Collections from './components/Collections'
import { Figures, Seals } from './components/HandMade'
import Intro from './components/Intro'
import Closing from './components/Closing'
import Footer from './components/Footer'
import Muse from './components/Muse'
import Reels from './components/Reels'
import { ScrollProgress, scrollToEl, useSmoothScroll } from './components/ScrollFx'
import CartDrawer from './components/CartDrawer'
import ProductDetail from './components/ProductDetail'
import Toast from './components/Toast'
import WhatsAppFab from './components/WhatsAppFab'
import SafeBoundary from './components/three/SafeBoundary'
import { flushLeads } from './services/leads'

// Si WebGL falla en tiempo de ejecución, cae a la vista Catálogo sin romper la tienda.
function WebGLFailed() {
  const setView = useUI((s) => s.setView)
  useEffect(() => { setView('grid') }, [setView])
  return null
}

let deepLinkDone = false

export default function App() {
  const { products, status } = useProducts()
  const view = useUI((s) => s.view)
  const setView = useUI((s) => s.setView)
  const sync = useCart((s) => s.sync)
  const webgl = useMemo(hasWebGL, [])
  const immersive = view === 'showroom' && webgl
  const etapa = useEtapas(7)
  useSmoothScroll()

  useEffect(() => { if (!webgl) setView('grid') }, [webgl, setView])
  // Al abrir la tienda y al volver de WhatsApp: reintenta lo que no alcanzó a registrarse
  useEffect(() => {
    const retry = () => { if (document.visibilityState === 'visible') flushLeads() }
    retry()
    document.addEventListener('visibilitychange', retry)
    return () => document.removeEventListener('visibilitychange', retry)
  }, [])
  useEffect(() => { if (status === 'ready') sync(products) }, [status, products, sync])
  // Llegar con #catalogo (menú de las páginas de cada pieza): la sección aún no existía cuando el navegador la buscó
  useEffect(() => {
    if (etapa < 7 || status !== 'ready' || !/^#[\w-]+$/.test(window.location.hash)) return
    const t = setTimeout(() => { const el = document.getElementById(window.location.hash.slice(1)); if (el) scrollToEl(el, { immediate: true }) }, 80)
    return () => clearTimeout(t)
  }, [etapa, status])
  // Enlace directo a una pieza (?p=CBM-XXX, usado por las fotos del pedido)
  const openDetail = useUI((s) => s.openDetail)
  useEffect(() => {
    if (status !== 'ready' || deepLinkDone) return
    const id = new URLSearchParams(window.location.search).get('p')
    if (id && products.some((p) => p.id === id)) { deepLinkDone = true; openDetail(id) }
  }, [status, products, openDetail])

  return (
    <>
      <Intro />
      <ScrollProgress />
      <Navbar canShowroom={webgl} />
      <main>
        {/* Orden pedido: 3D · videos · colecciones · Instagram · catálogo · lo demás */}
        {immersive
          ? <SafeBoundary fallback={<WebGLFailed />}><Stage products={products} /></SafeBoundary>
          : <EditorialHero products={products} />}
        {etapa > 0 && <Reels products={products} />}
        {etapa > 1 && <><Collections products={products} /><Instagram /></>}
        {etapa > 2 && <Catalog products={products} status={status} />}
        {etapa > 3 && <><Ticker /><Muse /></>}
        {etapa > 4 && <><HowToBuy /><Figures products={products} /></>}
        {etapa > 5 && <><Seals /><About /><Closing /></>}
      </main>
      {etapa > 6 && <Footer />}
      <CartDrawer />
      <ProductDetail products={products} />
      <Toast />
      {etapa > 5 && <WhatsAppFab />}
    </>
  )
}
