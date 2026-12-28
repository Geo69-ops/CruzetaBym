import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { BRAND } from '../config/store'
import { toDirectImageUrl } from '../utils/drive'
import SafeImg from './SafeImg'
import { NeedleMark } from './HowToBuy'

// Fotos de producto que flotan alrededor del texto de bienvenida (solo productos)
// Computador: flotan alrededor del texto. Celular: van en una fila sobre el título (PhotoRow)
const PHOTOS = [
  { id: '1skovkPFNDeM6OsRmLFUBwUyAhMrWLN6U', alt: 'Mochila Gemma', cls: 'left-[4%] top-[12%] w-[19%]', from: 120, to: -160, rot: -6 },
  { id: '1x2yMokmKgiwXN36cKW7R1Wkzt7WJ5p3j', alt: 'Collar Tália', cls: 'right-[5%] top-[8%] w-[17%]', from: 200, to: -260, rot: 5 },
  { id: '16SblkMKmxEKlX9HPwwq3YX0Re5PcRhmo', alt: 'Bolso Vianne Petit', cls: 'bottom-[6%] left-[13%] w-[15%]', from: 260, to: -120, rot: 4 },
  { id: '1sbMO_c-Xfrt-pCT6E4mFR7i9w6z-gEJa', alt: 'Pulsera Gratia', cls: 'bottom-[4%] right-[12%] w-[16%]', from: 180, to: -220, rot: -4 },
]

function useIsMobile() {
  const q = '(max-width: 767px)'
  const [m, setM] = useState(() => typeof window !== 'undefined' && window.matchMedia(q).matches)
  useEffect(() => {
    const mq = window.matchMedia(q)
    const on = () => setM(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return m
}

function Floating({ p, progress }) {
  const y = useTransform(progress, [0, 1], [p.from, p.to])
  const rotate = useTransform(progress, [0, 1], [p.rot, -p.rot * 0.5])
  const opacity = useTransform(progress, [0, 0.12, 0.88, 1], [0, 1, 1, 0.4])
  return (
    <motion.div style={{ y, rotate, opacity }} className={`absolute ${p.cls}`}>
      <div className="bevel rounded-panel p-[3px] shadow-[0_30px_60px_-30px_rgba(90,68,24,.45)]">
        <SafeImg src={toDirectImageUrl(`https://drive.google.com/file/d/${p.id}/view`, 640)} alt={p.alt} loading="lazy" className="aspect-[4/5] w-full rounded-[15px] object-cover" />
      </div>
    </motion.div>
  )
}

// Celular: las cuatro fotos en una fila sobre el título (no flotan sobre el texto ni salen de la pantalla)
function PhotoRow({ progress }) {
  return (
    <div className="mb-5 flex items-end justify-center gap-2.5" aria-hidden="true">
      {PHOTOS.map((p, i) => <RowPhoto key={p.id} p={p} i={i} progress={progress} />)}
    </div>
  )
}
function RowPhoto({ p, i, progress }) {
  const y = useTransform(progress, [0, 1], [i % 2 ? 10 : -6, i % 2 ? -6 : 10])
  const opacity = useTransform(progress, [0, 0.1], [0, 1])
  return (
    <motion.div style={{ y, opacity, rotate: p.rot * 0.6 }} className="w-[21%] max-w-[92px]">
      <div className="bevel rounded-[14px] p-[2px] shadow-[0_18px_36px_-22px_rgba(90,68,24,.5)]">
        <SafeImg src={toDirectImageUrl(`https://drive.google.com/file/d/${p.id}/view`, 640)} alt="" loading="lazy" className="aspect-[4/5] w-full rounded-[12px] object-cover" />
      </div>
    </motion.div>
  )
}

function Line({ text, progress, range }) {
  const opacity = useTransform(progress, range, [0.12, 1])
  const y = useTransform(progress, range, [10, 0])
  return <motion.span style={{ opacity, y }} className="block">{text}</motion.span>
}

// Bienvenida "Cruzeta muse" (catálogo PDF): escena fijada que se lee con el scroll
export default function Muse() {
  const ref = useRef(null)
  const reduced = useReducedMotion()
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const scale = useTransform(p, [0, 0.35], [0.82, 1])
  const tracking = useTransform(p, [0, 0.35], ['0.32em', '0.14em'])
  const lines = BRAND.welcome
  const mobile = useIsMobile()

  return (
    <section ref={ref} id="bienvenida" className="relative z-10 h-[260svh] bg-ivory" aria-label="Bienvenida">
      <div className="luxe-bg sticky top-0 flex h-[100svh] items-center justify-center overflow-hidden">
        {!reduced && !mobile && PHOTOS.map((ph) => <Floating key={ph.id} p={ph} progress={p} />)}
        <div className="relative mx-auto max-w-[560px] px-6 pt-14 text-center md:px-7 md:pt-0">
          {mobile && <PhotoRow progress={p} />}
          <motion.p style={reduced ? undefined : { letterSpacing: tracking }} className="font-display text-[13px] font-medium uppercase text-ink md:text-[15px]">
            Bienvenida
          </motion.p>
          <motion.h2 style={reduced ? undefined : { scale }} className="mt-1 font-script text-[clamp(54px,15vw,128px)] font-normal leading-[1] tracking-normal">
            <span className="accent not-italic">Cruzeta muse</span>
          </motion.h2>
          <p className="mt-4 font-display text-[16px] leading-[1.55] text-ink-70 md:mt-6 md:text-[20px] md:leading-[1.6]">
            <span className="sr-only">{lines.join(' ')}</span>
            <span aria-hidden="true">
              {lines.map((t, i) => (
                reduced ? <span key={i} className="block">{t}</span>
                  : <Line key={i} text={t} progress={p} range={[0.25 + i * 0.13, 0.36 + i * 0.13]} />
              ))}
            </span>
          </p>
          <NeedleMark className="mx-auto mt-5 h-12 w-5 text-gold-dark md:mt-7 md:h-16 md:w-6" />
        </div>
      </div>
    </section>
  )
}
