// La tipografía se descarga sin frenar el primer dibujo: llega como media="print" y aquí se activa.
export function activarFuentes() {
  const l = document.getElementById('fuentes')
  if (!l) return
  const activar = () => { l.media = 'all' }
  if (l.sheet) activar()
  else { l.addEventListener('load', activar, { once: true }); setTimeout(activar, 3000) }
}
