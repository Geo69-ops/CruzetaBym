import { TRUST } from '../config/store'
import { NeedleMark } from './HowToBuy'

// Franja de confianza, al estilo de las marcas artesanales de referencia
export default function TrustBar() {
  return (
    <ul className="mt-10 grid gap-3 md:mt-14 md:grid-cols-2 md:gap-5">
      {TRUST.map((t) => (
        <li key={t.title} className="flex items-start gap-4 rounded-panel border border-gold/20 bg-surface p-5">
          <NeedleMark className="h-10 w-4 flex-none text-gold-dark" />
          <div>
            <p className="font-display text-[19px] text-ink">{t.title}</p>
            <p className="mt-1 max-w-[34ch] text-[13.5px] leading-[1.6] text-ink-60">{t.text}</p>
          </div>
        </li>
      ))}
    </ul>
  )
}
