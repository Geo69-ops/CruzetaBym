import { useEffect, useState } from 'react'

// Monta la página por partes: la portada primero y el resto cuadro a cuadro.
// Montarla de un golpe congelaba los celulares lentos varios segundos.
// Con un enlace directo (#catalogo, ?p=) o al volver atrás se monta completa, para llegar al punto exacto.
const DE_UNA = (() => {
  try {
    const nav = performance.getEntriesByType('navigation')[0]?.type
    return !!location.hash || new URLSearchParams(location.search).has('p') || nav === 'back_forward' || nav === 'reload'
  } catch { return true }
})()

export function useEtapas(total) {
  const [n, setN] = useState(DE_UNA ? total : 0)
  useEffect(() => {
    if (n >= total) return
    // Un cuadro dibujado entre parte y parte: la página responde al dedo mientras termina de montarse
    let t = 0
    const r = requestAnimationFrame(() => { t = setTimeout(() => setN((x) => x + 1), 0) })
    const seguro = setTimeout(() => setN((x) => x + 1), 500) // pestaña en segundo plano: no hay cuadros
    return () => { cancelAnimationFrame(r); clearTimeout(t); clearTimeout(seguro) }
  }, [n, total])
  return n
}
