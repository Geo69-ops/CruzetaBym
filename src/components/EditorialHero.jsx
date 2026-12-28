import { motion } from 'framer-motion'
import { useUI } from '../store/ui'
import SafeImg from './SafeImg'

const EASE = [0.23, 1, 0.32, 1]

function Copy({ interactive = true, compact = false }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease: EASE, delay: 0.1 }}
      className="max-w-[640px]"
    >
      <span className="eyebrow">Hecho a mano en Colombia</span>
      <h1 className={`leading-[1.05] tracking-tighter ${compact ? 'mt-3 text-[clamp(31px,6vw,84px)] md:mt-5' : 'mt-5 text-[clamp(42px,6.6vw,96px)]'}`}>
        Accesorios con <em className="accent pr-[.06em]">alma</em>, en edición limitada.
      </h1>
      <p className={`mt-6 max-w-[46ch] text-[15.5px] leading-[1.7] text-ink-60 md:text-[16.5px] ${compact ? 'hidden md:block' : ''}`}>
        Bolsos, mochilas, collares, pulseras y straps creados pieza por pieza en nuestro taller.
      </p>
      <div className={`${compact ? 'mt-5 md:mt-9' : 'mt-9'} flex flex-wrap gap-3 ${interactive ? 'pointer-events-auto' : 'pointer-events-none'}`}>
        <a href="#catalogo" className="btn btn-solid"><span>Ver productos</span></a>
        <a href="#instagram" className="btn btn-ghost"><span>Lo nuevo</span></a>
      </div>
    </motion.div>
  )
}

/**
 * Hero editorial. Composición asimétrica: texto a la izquierda en el tercio inferior,
 * la escultura 3D respira al centro/derecha.
 * - immersive: capa sobre el Canvas 3D (se desvanece con --p, sin re-renders).
 * - estático: vista Catálogo o dispositivos sin WebGL (fotografías reales a la derecha).
 */
export default function EditorialHero({ products, immersive = false }) {
  const phase = useUI((s) => s.phase)

  if (immersive) {
    return (
      <div className="hero-fade absolute inset-0 z-10">
        {/* Velo de contraste (WCAG AA) */}
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(0deg,transparent_0%,rgba(250,247,240,.8)_14%,rgba(250,247,240,.7)_34%,transparent_50%)] md:bg-[linear-gradient(90deg,rgba(250,247,240,.9)_0%,rgba(250,247,240,.5)_36%,transparent_60%)] md:[mask-image:linear-gradient(0deg,transparent,#000_22%)]" aria-hidden="true" />
        <div className="wrap relative flex h-full flex-col justify-end pb-10 md:pb-[9svh]">
          <Copy compact interactive={phase === 'hero'} />
        </div>
      </div>
    )
  }

  const pics = products.filter((p) => p.imagen).sort((a, b) => b.destacado - a.destacado).slice(0, 2)
  return (
    <section className="relative flex min-h-[100dvh] items-end overflow-hidden bg-ivory pb-[12dvh] pt-36">
      <div className="wrap grid items-end gap-14 md:grid-cols-[1.1fr_.9fr]">
        <Copy />
        <div className="relative mx-auto aspect-[4/5] w-full max-w-[420px]">
          {pics[0] && (
            <div className="absolute inset-[0_14%_12%_0] overflow-hidden rounded-panel bg-surface ring-1 ring-gold/25">
              <SafeImg src={pics[0].imagen} alt={pics[0].nombre} label={pics[0].categoria} className="h-full w-full object-cover" />
            </div>
          )}
          {pics[1] && (
            <div className="absolute bottom-[-8%] left-[32%] right-[-6%] top-[24%] overflow-hidden rounded-panel bg-surface shadow-[0_30px_80px_-30px_rgba(90,68,24,.45)] ring-1 ring-gold/25">
              <SafeImg src={pics[1].imagen} alt={pics[1].nombre} label={pics[1].categoria} className="h-full w-full object-cover" />
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
