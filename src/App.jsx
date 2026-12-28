import { lazy, Suspense, useEffect, useMemo } from 'react'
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

// Lienzo 3D persistente (chunk aparte: three.js no bloquea el primer pintado)
const Showroom = lazy(() => import('./components/three/Showroom'))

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
      {immersive && (
        <SafeBoundary fallback={<WebGLFailed />}>
          <Suspense fallback={null}>
            <Showroom products={products} />
          </Suspense>
        </SafeBoundary>
      )}
      <main>
        {/* El catálogo es la pieza central: portada corta y la espiral 3D gira detrás de las piezas */}
        {immersive
          ? <Stage products={products}><Catalog products={products} status={status} immersive /></Stage>
          : <><EditorialHero products={products} /><Catalog products={products} status={status} /></>}
        <Ticker />
        <Reels products={products} />
        <Collections products={products} />
        <Muse />
        <HowToBuy />
        <Figures products={products} />
        <Seals />
        <About />
        <Instagram />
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
