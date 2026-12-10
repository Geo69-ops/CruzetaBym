import { useState } from 'react'

// Imagen con fallback editorial si el enlace falla (permisos de Drive, 404)
export default function SafeImg({ src, alt, label, className = '', ...rest }) {
  const [failed, setFailed] = useState(false)
  if (!src || failed) {
    return (
      <div className={`flex items-center justify-center bg-cream2 font-serif italic text-ink-40 ${className}`} role="img" aria-label={alt}>
        {label ?? ''}
      </div>
    )
  }
  return <img src={src} alt={alt} onError={() => setFailed(true)} className={className} {...rest} />
}
