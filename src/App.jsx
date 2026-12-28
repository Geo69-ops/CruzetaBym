import { useEffect, useMemo } from 'react'
import { useProducts } from './hooks/useProducts'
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
import { ScrollProgress, useSmoothScroll } from './components/ScrollFx'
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
        <Reels products={products} />
        <Collections products={products} />
        <Instagram />
        <Catalog products={products} status={status} />
        <Ticker />
        <Muse />
        <HowToBuy />
        <Figures products={products} />
        <Seals />
        <About />
        <Closing />
      </main>
      <Footer />
      <CartDrawer />
      <ProductDetail products={products} />
      <Toast />
      <WhatsAppFab />
    </>
  )
}
