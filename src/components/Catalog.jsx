import { useMemo } from 'react'
import { CATEGORIES } from '../config/store'
import { useUI, filterByCategory } from '../store/ui'
import ProductCard from './ProductCard'

export default function Catalog({ products, status }) {
  const category = useUI((s) => s.category)
  const setCategory = useUI((s) => s.setCategory)
  const list = useMemo(() => filterByCategory(products, category), [products, category])

  return (
    <section id="catalogo" className="scroll-mt-28 py-20 md:py-28">
      <div className="wrap">
        <div className="mx-auto mb-10 max-w-[640px] text-center">
          <span className="eyebrow">Colección</span>
          <h2 className="mt-3 text-[clamp(28px,3.6vw,42px)]">
            Piezas <em className="accent">únicas</em>, hechas a mano
          </h2>
          <p className="mt-4 text-[15.5px] leading-[1.7] text-ink-70">
            Cada pieza se produce en pocas unidades. Cuando se agota, no vuelve igual.
          </p>
        </div>

        <div className="no-scrollbar mb-10 flex justify-start gap-1.5 overflow-x-auto md:justify-center">
          {CATEGORIES.map((c) => (
            <button key={c} onClick={() => setCategory(c)} className={`chip ${category === c ? 'chip-active' : ''}`}>
              {c}
            </button>
          ))}
        </div>

        {status === 'loading' && !products.length ? (
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
            {Array.from({ length: 8 }).map((_, i) => <div key={i} className="aspect-[4/5] animate-pulse rounded-sub bg-cream2" />)}
          </div>
        ) : list.length ? (
          <div className="grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
            {list.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
          </div>
        ) : (
          <p className="py-16 text-center font-serif text-xl italic text-ink-40">Pronto nuevas piezas en {category}.</p>
        )}
      </div>
    </section>
  )
}
