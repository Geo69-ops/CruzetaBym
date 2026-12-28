import { useEffect } from 'react'
import { POLICY_VERSION } from '../config/store'
import { prepareTurnstile } from '../services/turnstile'

const field = (bad) => `w-full rounded-ui border bg-surface px-3 py-2.5 text-[16px] text-ink outline-none md:text-[14px] focus:border-gold ${bad ? 'border-[#A23B2A]' : 'border-line'}`
const Err = ({ id, children }) => (children ? <p id={id} role="alert" className="mt-1 text-[12.5px] text-[#A23B2A]">{children}</p> : null)

/** Datos de quien pide: van antes de "Enviar por WhatsApp" */
export default function OrderForm({ value, errors, onChange }) {
  const set = (k) => (e) => onChange({ ...value, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })
  useEffect(prepareTurnstile, [])
  const policy = `${import.meta.env.BASE_URL}politica-de-datos.html`
  return (
    <fieldset className="py-5" data-order-form>
      <legend className="float-left mb-3 w-full font-display text-[20px] tracking-tight">Tus datos</legend>
      <div className="clear-both">
        <label htmlFor="pedido-nombre" className="mb-1 block text-[13px] text-ink-60">Nombre</label>
        <input id="pedido-nombre" name="name" autoComplete="name" maxLength={80} value={value.nombre} onChange={set('nombre')}
          aria-invalid={!!errors.nombre} aria-describedby={errors.nombre ? 'err-nombre' : undefined} className={field(errors.nombre)} />
        <Err id="err-nombre">{errors.nombre}</Err>
      </div>
      <div className="mt-3">
        <label htmlFor="pedido-celular" className="mb-1 block text-[13px] text-ink-60">Celular</label>
        <div className="flex gap-2">
          <input aria-label="Indicativo del país" name="indicativo" type="tel" inputMode="tel" autoComplete="off" maxLength={5} value={value.indicativo} onChange={set('indicativo')}
            className={`${field(false)} !w-[72px] flex-none text-center`} />
          <input id="pedido-celular" name="tel" type="tel" inputMode="numeric" autoComplete="tel" maxLength={20} placeholder="300 123 4567" value={value.celular} onChange={set('celular')}
            aria-invalid={!!errors.celular} aria-describedby={errors.celular ? 'err-celular' : undefined} className={`${field(errors.celular)} min-w-0 flex-1`} />
        </div>
        <Err id="err-celular">{errors.celular}</Err>
      </div>
      {/* Campo trampa para robots: una persona no lo ve */}
      <div aria-hidden="true" className="absolute h-0 w-0 overflow-hidden opacity-0">
        <input name="sitio_web" tabIndex={-1} autoComplete="off" value={value.trampa} onChange={set('trampa')} />
      </div>
      <label className="mt-3 flex cursor-pointer items-start gap-3 py-1.5 text-[13px] leading-[1.5] text-ink-60">
        <input id="pedido-autoriza" type="checkbox" checked={value.autoriza} onChange={set('autoriza')} aria-invalid={!!errors.autoriza} aria-describedby={errors.autoriza ? 'err-autoriza' : undefined}
          className="mt-0.5 h-5 w-5 flex-none accent-[#866619]" />
        <span>
          Autorizo el tratamiento de mis datos para gestionar mi pedido y contactarme.{' '}
          <a href={policy} target="_blank" rel="noopener" className="text-gold-dark underline underline-offset-2" data-version={POLICY_VERSION}>Política de datos</a>
        </span>
      </label>
      <Err id="err-autoriza">{errors.autoriza}</Err>
    </fieldset>
  )
}
