import { useMemo } from 'react'
import { CATEGORIES } from '../config/store'
import { useUI, filterByCategory } from '../store/ui'
import ProductCard from './ProductCard'
import { ScrollWords } from './ScrollFx'

export default function Catalog({ products, status }) {
  const category = useUI((s) => s.category)
  const setCategory = useUI((s) => s.setCategory)
  const list = useMemo(() => filterByCategory(products, category), [products, category])

  return (
    <section id="catalogo" className="luxe-bg relative z-10 scroll-mt-28 py-24 md:py-32">
      <div className="wrap">
        <div className="mb-12 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div className="max-w-[620px]">
            <span className="eyebrow">Colección</span>
            <h2 className="mt-4 text-[clamp(34px,4.6vw,60px)]">
              Piezas <em className="accent pr-[.06em]">únicas</em>, hechas a mano
            </h2>
            <ScrollWords
              className="mt-5 max-w-[46ch] font-display text-[19px] leading-[1.5] text-ink md:text-[22px]"
              text="Bolsos, mochilas y alta bisutería en cristal de Murano. Cada pieza se produce en pocas unidades: cuando se agota, no vuelve igual."
            />
          </div>
          <div className="no-scrollbar glass -mx-1 flex gap-0.5 self-start overflow-x-auto rounded-full p-1 md:self-auto" role="tablist" aria-label="Filtrar por categoría">
            {CATEGORIES.map((c) => (
              <button key={c} role="tab" aria-selected={category === c} onClick={() => setCategory(c)} className={`chip ${category === c ? 'chip-active' : ''}`}>
                {c}
              </button>
            ))}
          </div>
        </div>

        {status === 'loading' && !products.length ? (
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
            {Array.from({ length: 8 }).map((_, i) => <div key={i} className="aspect-[4/5] animate-pulse rounded-panel bg-surface" />)}
          </div>
        ) : list.length ? (
          <div className="grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
            {list.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
          </div>
        ) : (
          <p className="py-16 text-center font-display text-xl italic text-ink-50">Pronto nuevas piezas en {category}.</p>
        )}
      </div>
    </section>
  )
}
