import { lazy, Suspense, useEffect, useMemo } from 'react'
import { useProducts } from './hooks/useProducts'
import { useUI } from './store/ui'
import { useCart } from './store/cart'
import { hasWebGL } from './utils/webgl'
import Navbar from './components/Navbar'
import EditorialHero from './components/EditorialHero'
import Ticker from './components/Ticker'
import Catalog from './components/Catalog'
import Instagram from './components/Instagram'
import Footer from './components/Footer'
import CartDrawer from './components/CartDrawer'
import ProductDetail from './components/ProductDetail'
import Toast from './components/Toast'

const Showroom = lazy(() => import('./components/three/Showroom'))

function ShowroomLoading() {
  return (
    <section className="flex h-[100dvh] items-center justify-center bg-cream2">
      <p className="font-serif text-lg italic text-ink-40">Preparando el showroom…</p>
    </section>
  )
}

export default function App() {
  const { products, status } = useProducts()
  const view = useUI((s) => s.view)
  const setView = useUI((s) => s.setView)
  const sync = useCart((s) => s.sync)
  const webgl = useMemo(hasWebGL, [])

  useEffect(() => { if (!webgl) setView('grid') }, [webgl, setView])
  useEffect(() => { if (status === 'ready') sync(products) }, [status, products, sync])

  return (
    <>
      <Navbar canShowroom={webgl} />
      <main>
        {view === 'showroom' && webgl ? (
          <Suspense fallback={<ShowroomLoading />}>
            <Showroom products={products} />
          </Suspense>
        ) : (
          <EditorialHero products={products} />
        )}
        <Ticker />
        <Catalog products={products} status={status} />
        <Instagram />
      </main>
      <Footer />
      <CartDrawer />
      <ProductDetail products={products} />
      <Toast />
    </>
  )
}
