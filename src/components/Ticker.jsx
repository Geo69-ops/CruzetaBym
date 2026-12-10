import { TICKER_PHRASES } from '../config/store'

export default function Ticker() {
  const items = [...TICKER_PHRASES, ...TICKER_PHRASES, ...TICKER_PHRASES, ...TICKER_PHRASES]
  return (
    <div className="ticker relative z-10 overflow-hidden border-y border-line bg-surface py-6" aria-label={TICKER_PHRASES.join(' · ')}>
      <div className="ticker-track flex w-max" aria-hidden="true">
        {items.map((t, i) => (
          <span key={i} className="flex items-center gap-10 whitespace-nowrap px-10 font-display text-[clamp(22px,3vw,34px)] italic tracking-tight text-bone-70">
            {t}
            <span className="text-[10px] not-italic text-brass">◆</span>
          </span>
        ))}
      </div>
    </div>
  )
}
