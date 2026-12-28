import { useMemo, useState } from 'react'
import { CATEGORIES } from '../config/store'
import { useUI, filterByCategory } from '../store/ui'
import ProductCard from './ProductCard'
import { ScrollWords } from './ScrollFx'
import TrustBar from './TrustBar'
import TypeTitle from './TypeTitle'

const norm = (s) => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
const SORTS = { destacados: 'Destacados', asc: 'Precio: menor a mayor', desc: 'Precio: mayor a menor' }

export default function Catalog({ products, status, immersive = false }) {
  const category = useUI((s) => s.category)
  const setCategory = useUI((s) => s.setCategory)
  const query = useUI((s) => s.query)
  const setQuery = useUI((s) => s.setQuery)
  const [sort, setSort] = useState('destacados')
  const list = useMemo(() => {
    const q = norm(query.trim())
    let out = filterByCategory(products, category)
    if (q) out = out.filter((p) => norm([p.nombre, p.categoria, p.material, p.descripcion, p.id].join(' ')).includes(q))
    const price = (p, dir) => (p.precio ? p.precio : dir === 'asc' ? Infinity : -Infinity)
    if (sort === 'asc') out = [...out].sort((a, b) => price(a, 'asc') - price(b, 'asc'))
    else if (sort === 'desc') out = [...out].sort((a, b) => price(b, 'desc') - price(a, 'desc'))
    else out = [...out].sort((a, b) => Number(!!b.destacado) - Number(!!a.destacado))
    return out
  }, [products, category, query, sort])

  return (
    <section id="catalogo" className={`relative z-10 luxe-bg ${immersive ? '-mt-7 rounded-t-[28px] pb-20 pt-9 md:pb-28 md:pt-16' : 'py-20 md:py-28'}`}>
      <div className="wrap">
        <div className="mb-7 flex flex-col gap-6 md:mb-10 md:flex-row md:items-end md:justify-between">
          <div className="max-w-[620px]">
            <span className="eyebrow">Colección</span>
            <TypeTitle className="mt-4 text-[clamp(34px,4.6vw,60px)]" parts={['Piezas ', ['únicas'], ', hechas a mano']} />
            <ScrollWords
              className="mt-4 max-w-[46ch] font-display text-[17px] leading-[1.5] text-ink md:text-[22px]"
              text="Bolsos, mochilas y alta bisutería en cristal de Murano. Cada pieza se produce en pocas unidades: cuando se agota, no vuelve igual."
            />
          </div>
          <div className="no-scrollbar glass hidden max-w-full gap-0.5 self-start overflow-x-auto rounded-full p-1 md:flex md:self-auto" role="tablist" aria-label="Filtrar por categoría">
            {CATEGORIES.map((c) => (
              <button key={c} role="tab" aria-selected={category === c} onClick={() => setCategory(c)} className={`chip ${category === c ? 'chip-active' : ''}`}>
                {c}
              </button>
            ))}
          </div>
        </div>

        {/* Búsqueda y orden */}
        <div className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <label className="glass flex h-11 w-full items-center gap-2 rounded-full px-4 sm:max-w-[340px]">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6" className="flex-none text-ink-50" aria-hidden="true"><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4 4" /></svg>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="¿Qué estás buscando?"
              aria-label="Buscar en el catálogo"
              className="w-full bg-transparent text-[16px] text-ink md:text-[14px] outline-none placeholder:text-ink-50"
            />
          </label>
          <div className="flex items-center justify-between gap-3 sm:justify-end">
            <span className="num text-[12px] text-ink-50">{list.length} {list.length === 1 ? 'pieza' : 'piezas'}</span>
            <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Ordenar piezas" className="glass h-11 rounded-full px-4 text-[16px] text-ink md:text-[13px] outline-none">
              {Object.entries(SORTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>
        </div>

        {status === 'loading' && !products.length ? (
          <div className="grid grid-cols-2 gap-x-3 gap-y-5 md:gap-y-7 md:grid-cols-3 md:gap-x-5 lg:grid-cols-4 lg:gap-x-6">
            {Array.from({ length: 8 }).map((_, i) => <div key={i} className="aspect-[4/5] animate-pulse rounded-panel bg-surface" />)}
          </div>
        ) : list.length ? (
          <div className="grid grid-cols-2 gap-x-3 gap-y-5 md:gap-y-7 md:grid-cols-3 md:gap-x-5 lg:grid-cols-4 lg:gap-x-6">
            {list.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
          </div>
        ) : (
          <div className="py-16 text-center">
            <p className="font-display text-xl italic text-ink-50">
              {query ? `No encontramos piezas para "${query}".` : `Pronto nuevas piezas en ${category}.`}
            </p>
            {query && <button onClick={() => setQuery('')} className="btn btn-ghost btn-sm mt-5">Ver todas las piezas</button>}
          </div>
        )}
        <TrustBar />
      </div>
    </section>
  )
}
