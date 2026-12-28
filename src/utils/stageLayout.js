// Medidas de la sala en píxeles: las comparten el lienzo 3D y la ficha en HTML.
export const WIDE = 900

export function stageLayout(W, H) {
  if (W >= WIDE) {
    const h = Math.min(H * 0.66, W * 0.36)
    return {
      wide: true,
      screen: { x: W * 0.5, y: H * 0.5 + 14, h },
      reel: { x: W * 0.5 - Math.min(W * 0.33, 470), y: H * 0.5 + 14, r: Math.min(W * 0.075, 96), card: H * 0.19, span: H * 0.82 },
    }
  }
  // Celular: barra arriba, ficha abajo; rollo y pantalla comparten el centro
  const top = W < 768 ? 128 : 100
  const free = H - top - 200
  const h = Math.min(free, W * 0.76)
  const y = top + free / 2
  const w = h * 0.8
  const left = (W - w - 14) / 2
  return {
    wide: false,
    screen: { x: W - 18 - w / 2, y, h },
    reel: { x: Math.max(48, left * 0.5 + 24), y, r: 32, card: h * 0.25, span: h * 1.12 },
  }
}
