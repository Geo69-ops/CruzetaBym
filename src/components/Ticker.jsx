import { TICKER_PHRASES } from '../config/store'

export default function Ticker() {
  const items = [...TICKER_PHRASES, ...TICKER_PHRASES, ...TICKER_PHRASES, ...TICKER_PHRASES]
  return (
    <div className="ticker overflow-hidden border-y border-line bg-cream py-5" aria-label={TICKER_PHRASES.join(' · ')}>
      <div className="ticker-track flex w-max" aria-hidden="true">
        {items.map((t, i) => (
          <span key={i} className="flex items-center gap-8 whitespace-nowrap px-8 font-serif text-[clamp(20px,3vw,30px)] italic">
            {t}
            <span className="text-[11px] not-italic text-brass">◆</span>
          </span>
        ))}
      </div>
    </div>
  )
}
