// Medidas de la sala en píxeles: las comparten el lienzo 3D y la ficha en HTML.
export const WIDE = 900
const CARD = 186 // alto de la ficha en celular: nombre, botones y controles

export function stageLayout(W, H) {
  if (W >= WIDE) {
    const h = Math.min(H * 0.66, W * 0.36)
    return {
      wide: true,
      screen: { x: W * 0.5, y: H * 0.5 + 14, h },
      reel: { x: W * 0.5 - Math.min(W * 0.33, 470), y: H * 0.5 + 14, r: Math.min(W * 0.075, 96), card: H * 0.19, span: H * 0.82 },
    }
  }
  // Celular: barra arriba y ficha abajo; una sola pieza al centro (70-78 % del ancho)
  const top = W < 768 ? 124 : 96
  const free = H - top - CARD
  const h = Math.min(free - 8, (W * 0.76) / 0.8)
  // La cruz dorada sobresale por arriba: el espacio libre queda sobre la pieza
  const y = top + (free - h) * 0.72 + h / 2
  const crossH = y + h / 2 - 12 - (top + 6) // termina detrás de la pieza, no asoma por debajo
  return {
    wide: false,
    screen: { x: W / 2, y, h },
    cross: { y: top + 6 + crossH / 2, h: crossH },
  }
}
