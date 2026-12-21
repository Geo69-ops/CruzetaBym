// =============================================================
//  Coreografía espacial: Hero -> Hélice -> Rotonda
//  Matemática pura + estado mutable de scroll (fuera de React).
// =============================================================
// Sin importar three: el overlay DOM (Stage) usa este módulo y three.js debe quedarse en el chunk diferido.

export const TAU = Math.PI * 2

// Actos (progreso de scroll 0..1 dentro del "stage")
export const ACT = {
  heroEnd: 0.18,    // Acto I
  helixEnd: 0.75,   // Acto II
  ringDone: 0.93,   // Acto III: rotonda totalmente ensamblada
}

// Tarjeta 4:5
export const CARD_W = 1.15
export const CARD_H = 1.44

export const clamp01 = (x) => Math.min(1, Math.max(0, x))
export const smoothstep = (a, b, x) => {
  const t = clamp01((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}
export const lerp = (a, b, t) => a + (b - a) * t

// Estado de scroll compartido. Se muta en useFrame, nunca dispara renders.
export const scrollState = {
  stageEl: null,   // <section> alta que define el recorrido
  frameEl: null,   // overlay sticky que recibe la variable CSS --p
  readoutEl: null, // contador monoespaciado del HUD
  top: 0,
  height: 0,
  progress: 0,     // progreso amortiguado (lo que ve la cámara)
  velocity: 0,     // velocidad amortiguada (skew de tarjetas)
}

// Interacción de arrastre en la rotonda (para distinguir clic de drag)
export const interaction = { dragging: false, moved: 0 }

export function measureStage() {
  const el = scrollState.stageEl
  if (!el) return
  scrollState.top = el.getBoundingClientRect().top + window.scrollY
  scrollState.height = el.offsetHeight
}

// Lectura directa del documento: sin listeners, sin layout forzado.
export function readScrollTarget() {
  const total = scrollState.height - window.innerHeight
  if (total <= 0) return 0
  return clamp01((window.scrollY - scrollState.top) / total)
}

export function phaseOf(p) {
  if (p < ACT.heroEnd) return 'hero'
  if (p < ACT.ringDone - 0.03) return 'helix'
  return 'rotunda'
}

// Parámetros de encuadre según el viewport (evita cortes en móvil vertical)
export function layoutFor(n, aspect) {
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
  const ringR = Math.max(portrait ? 1.35 : 2.6, (n * cw * 1.3) / TAU)

  // Hélice: la tarjeta frontal ocupa ~48% del alto y nunca excede el ancho
  // (en celular, ~58% del ancho: todas las tarjetas visibles caben completas)
  const helixDist = portrait
    ? Math.max(ch / (1.05 * tanV), cw / (0.58 * 2 * tanH))
    : Math.max(ch / (0.96 * tanV), (cw * 1.25) / (2 * tanH))
  // Rotonda: el anillo completo cabe en horizontal
  // Desktop: el anillo completo cabe. Móvil vertical: la pieza frontal ocupa ~62% del ancho
  // y las vecinas asoman a los lados (se descubren arrastrando).
  const ringDist = portrait
    ? ringR + cw / (0.62 * 2 * tanH)
    : Math.max(((ringR + cw * 0.62) / tanH) * 1.06, ringR + 3.2)

  return {
    portrait, cardScale, cw, ch, fov, helixR, ringR, helixDist, ringDist,
    dTheta,                       // separación angular entre tarjetas
    vStep: portrait ? 1.2 : 0.98, // separación vertical
    floorY: -ch / 2 - 0.22,
  }
}

const _wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a))
export const wrapAngle = _wrap

/**
 * Pose de la tarjeta i (escribe en `out`).
 * h: progreso de hélice 0..1, c: convergencia a rotonda 0..1, entry: entrada desde el Acto I 0..1
 */
export function cardPose(i, n, h, c, entry, ringRot, L, out) {
  const k = i - h * (n - 1)
  // Hélice: θ = iΔθ + scroll·rotTotal   |   Y = -(i·paso) + scroll·recorrido
  const thetaH = L.dTheta * k
  const yH = -L.vStep * k - (1 - entry) * 3.4
  // Rotonda: anillo plano, la última pieza de la hélice queda al frente
  const thetaR = ((i - (n - 1)) * TAU) / Math.max(n, 1) + ringRot

  const theta = lerp(thetaH, thetaR, c)
  const R = lerp(L.helixR, L.ringR, c)
  out.theta = theta
  out.x = R * Math.sin(theta)
  out.z = R * Math.cos(theta)
  out.y = lerp(yH, 0, c)
  return out
}
