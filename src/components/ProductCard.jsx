import { motion } from 'framer-motion'
import { useUI } from '../store/ui'
import { useCart } from '../store/cart'
import { formatCOP } from '../utils/format'
import { CubeIcon } from './icons'
import SafeImg from './SafeImg'

export function Badge({ product, className = '' }) {
  if (!product.etiqueta) return null
  const sold = product.agotado
  return (
    <span
      className={`rounded-full px-2.5 py-1 font-mono text-[10px] uppercase tracking-[.14em] ${
        sold ? 'bg-bone text-obsidian' : 'border border-brass/40 bg-black/40 text-brass-light'
      } ${className}`}
    >
      {product.etiqueta}
    </span>
  )
}

export default function ProductCard({ product, index = 0 }) {
  const openDetail = useUI((s) => s.openDetail)
  const showToast = useUI((s) => s.showToast)
  const add = useCart((s) => s.add)
  const has3D = product.model?.type === 'glb' || product.model?.type === 'placeholder'

  const onAdd = () => showToast(add(product) ? `${product.nombre} agregado al carrito` : 'Sin más unidades disponibles')

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.6, delay: (index % 4) * 0.05, ease: [0.23, 1, 0.32, 1] }}
      className="group flex flex-col"
    >
      <button
        onClick={() => openDetail(product.id)}
        className="relative block aspect-[4/5] overflow-hidden rounded-panel bg-surface text-left ring-1 ring-white/[.08]"
        aria-label={`Ver ${product.nombre}`}
      >
        <SafeImg
          src={product.imagen} alt={product.nombre} label={product.categoria} loading="lazy" decoding="async"
          className={`h-full w-full object-cover text-2xl transition-transform duration-700 ease-out-quart [@media(hover:hover)]:group-hover:scale-[1.04] ${product.agotado ? 'grayscale-[.6]' : ''}`}
        />
        <div className="absolute left-3 top-3 flex gap-1.5"><Badge product={product} /></div>
        {has3D && (
          <span className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-black/50 px-2 py-1 font-mono text-[10px] uppercase tracking-[.14em] text-bone-70 backdrop-blur-md">
            <CubeIcon width="12" height="12" /> 3D
          </span>
        )}
      </button>
      <div className="mt-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-mono text-[10.5px] uppercase tracking-[.16em] text-zinc-500">{product.categoria}</p>
          <h3 className="mt-1 text-[20px] leading-tight">{product.nombre}</h3>
        </div>
        <p className="num whitespace-nowrap pt-4 text-[13.5px] text-bone">{formatCOP(product.precio)}</p>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <button onClick={() => openDetail(product.id)} className="btn btn-ghost btn-sm">Ver detalle</button>
        <button onClick={onAdd} disabled={product.agotado} className="btn btn-solid btn-sm">{product.agotado ? 'Agotado' : 'Agregar'}</button>
      </div>
    </motion.article>
  )
}
