import { stripAccents } from '../utils/format'

// Muestra aproximada para nombres de color comunes; si no se reconoce, solo va el nombre.
const SWATCH = {
  rojo: '#B3261E', vino: '#6E1F2B', rosa: '#E8A9B8', fucsia: '#C2185B', morado: '#6A3D8F', lila: '#B9A3D4',
  azul: '#2F4F8F', celeste: '#9CC3E6', turquesa: '#2BA3A0', verde: '#3F7D4E', menta: '#A8D5BA',
  amarillo: '#E8C547', naranja: '#E07B39', dorado: 'linear-gradient(135deg,#F4E3A1,#C9A23A 55%,#8F6B1C)',
  plata: 'linear-gradient(135deg,#FAFAFA,#BFC3C7 55%,#83888D)', plateado: 'linear-gradient(135deg,#FAFAFA,#BFC3C7 55%,#83888D)',
  negro: '#1A1816', blanco: '#FFFFFF', beige: '#E3D3B8', nude: '#DDBFA3', camel: '#B98A57', cafe: '#6B4A33',
  marron: '#6B4A33', gris: '#9A9A9A', perla: '#F1ECE2', transparente: 'linear-gradient(135deg,#ffffff,#e8eef2)',
}
export const swatchFor = (name) => SWATCH[stripAccents(String(name).toLowerCase()).split(/\s+/)[0]]

export default function ColorChips({ colores, value, onChange, size = 'md', label = true }) {
  if (!colores?.length) return null
  const sm = size === 'sm'
  return (
    <div>
      {label && (
        <p className="eyebrow mb-2">
          Color <span className="normal-case tracking-normal text-ink-50">· sujeto a disponibilidad</span>
        </p>
      )}
      <div role="radiogroup" aria-label="Color" className="flex flex-wrap gap-1.5">
        {colores.map((c) => {
          const on = value === c
          const sw = swatchFor(c)
          return (
            <button
              key={c}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => onChange(on ? '' : c)}
              className={`flex items-center gap-1.5 rounded-full border transition-colors ${sm ? 'px-2 py-0.5 text-[11.5px]' : 'px-3 py-1.5 text-[13px]'} ${on ? 'border-ink bg-ink text-ivory' : 'border-line text-ink-70 hover:border-gold'}`}
            >
              {sw && <span aria-hidden className={`${sm ? 'h-2.5 w-2.5' : 'h-3.5 w-3.5'} rounded-full ring-1 ring-ink/15`} style={{ background: sw }} />}
              {c}
            </button>
          )
        })}
      </div>
    </div>
  )
}
