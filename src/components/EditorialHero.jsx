import { motion } from 'framer-motion'
import { ArrowDown } from './icons'
import SafeImg from './SafeImg'

// Hero estático (vista Catálogo o dispositivos sin WebGL)
export default function EditorialHero({ products }) {
  const pics = products.filter((p) => p.imagen).sort((a, b) => b.destacado - a.destacado).slice(0, 2)
  return (
    <section className="bg-cream2 pb-16 pt-36 md:pb-20 md:pt-40">
      <div className="wrap grid items-center gap-12 md:grid-cols-[1.05fr_.95fr]">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}>
          <span className="eyebrow">Hecho a mano en Colombia</span>
          <h1 className="mt-4 text-[clamp(38px,5.2vw,68px)] leading-[1.04]">
            Accesorios con <em className="accent">alma</em>, en edición limitada.
          </h1>
          <p className="mt-5 max-w-[46ch] text-[16px] leading-[1.7] text-ink-70">
            Bolsos, mochilas, collares, pulseras y straps creados pieza por pieza en nuestro taller.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#catalogo" className="btn btn-solid"><span>Ver productos</span></a>
            <a href="#instagram" className="btn btn-ghost"><span>Lo nuevo</span></a>
          </div>
        </motion.div>
        <div className="relative mx-auto aspect-[4/5] w-full max-w-[420px]">
          {pics[0] && (
            <div className="group absolute inset-[0_14%_12%_0] overflow-hidden rounded-sub bg-line">
              <SafeImg src={pics[0].imagen} alt={pics[0].nombre} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
            </div>
          )}
          {pics[1] && (
            <div className="group absolute bottom-[-8%] left-[32%] right-[-6%] top-[24%] overflow-hidden rounded-sub border-[6px] border-cream bg-line">
              <SafeImg src={pics[1].imagen} alt={pics[1].nombre} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
            </div>
          )}
        </div>
      </div>
      <div className="wrap mt-16 flex justify-center">
        <a href="#catalogo" className="flex items-center gap-2 text-[12px] uppercase tracking-[.18em] text-ink-70 hover:text-ink">
          Catálogo <ArrowDown />
        </a>
      </div>
    </section>
  )
}
