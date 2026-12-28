// =============================================================
//  Coreografía espacial: portada -> espiral de fondo del catálogo
//  Matemática pura + estado mutable de scroll (fuera de React).
// =============================================================
// Sin importar three: el overlay DOM (Stage) usa este módulo y three.js debe quedarse en el chunk diferido.

// Progreso 0..1 del recorrido. La portada ocupa el primer tramo; el resto es el catálogo.
export const ACT = {
  heroEnd: 0.18,    // la pieza de portada ya salió y la espiral está entrando
  catalog: 0.26,    // el catálogo llega arriba: la espiral ya es fondo
}

// Tarjeta 4:5
export const CARD_W = 1.15
export const CARD_H = 1.44

export const clamp01 = (x) => Math.min(1, Math.max(0, x))
export const smoothstep = (a, b, x) => {
  const t = clamp01((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}

// Estado de scroll compartido. Se muta en useFrame, nunca dispara renders.
export const scrollState = {
  stageEl: null,   // contenedor portada + catálogo: define el recorrido
  heroEl: null,    // portada: recibe la variable CSS --p
  top: 0,
  height: 0,
  heroH: 1,
  progress: 0,     // progreso amortiguado (lo que ve la cámara)
  velocity: 0,     // velocidad amortiguada (inclinación de tarjetas)
}

export function measureStage() {
  const el = scrollState.stageEl
  if (!el) return
  scrollState.top = el.getBoundingClientRect().top + window.scrollY
  scrollState.height = el.offsetHeight
  scrollState.heroH = scrollState.heroEl?.offsetHeight || 1
}

// Lectura directa del documento: sin listeners, sin layout forzado.
// La portada avanza rápido (es corta); el catálogo reparte el resto de la espiral.
export function readScrollTarget() {
  const y = window.scrollY - scrollState.top
  const { heroH, height } = scrollState
  if (y <= heroH) return clamp01(y / heroH) * ACT.catalog
  const rest = Math.max(1, height - heroH - window.innerHeight)
  return ACT.catalog + clamp01((y - heroH) / rest) * (1 - ACT.catalog)
}

export const phaseOf = (p) => (p < ACT.heroEnd ? 'hero' : 'helix')

// Parámetros de encuadre según el viewport (evita cortes en móvil vertical)
export function layoutFor(aspect) {
  const portrait = aspect < 0.8
  const cardScale = portrait ? 0.74 : 1
  const cw = CARD_W * cardScale
  const ch = CARD_H * cardScale
  const fov = portrait ? 46 : 34
  const tanV = Math.tan((fov / 2) * (Math.PI / 180))
  const tanH = tanV * aspect

  // Celular: radio y giro menores para que las tarjetas laterales no se salgan de la pantalla
  const helixR = portrait ? 0.7 : 2.35
  const dTheta = portrait ? 0.3 : 0.82

  // Hélice: la tarjeta frontal ocupa ~48% del alto y nunca excede el ancho
  // (en celular, ~58% del ancho: todas las tarjetas visibles caben completas)
  const helixDist = portrait
    ? Math.max(ch / (1.05 * tanV), cw / (0.58 * 2 * tanH))
    : Math.max(ch / (0.96 * tanV), (cw * 1.25) / (2 * tanH))
  return {
    portrait, cardScale, cw, ch, fov, helixR, helixDist,
    dTheta,                       // separación angular entre tarjetas
    vStep: portrait ? 1.2 : 0.98, // separación vertical
  }
}

/**
 * Pose de la tarjeta i (escribe en `out`).
 * h: progreso de la espiral 0..1, entry: entrada desde la portada 0..1, spin: giro lento de fondo
 */
export function cardPose(i, n, h, entry, spin, L, out) {
  const k = i - h * (n - 1)
  // θ = iΔθ + scroll·rotTotal   |   Y = -(i·paso) + scroll·recorrido
  const theta = L.dTheta * k + spin
  out.theta = theta
  out.x = L.helixR * Math.sin(theta)
  out.z = L.helixR * Math.cos(theta)
  out.y = -L.vStep * k - (1 - entry) * 3.4
  return out
}
