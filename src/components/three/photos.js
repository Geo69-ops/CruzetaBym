import * as THREE from 'three'

export const RATIO = 4 / 5 // todas las fotos se muestran en 4:5

const loadImage = (url, tries = 2) => new Promise((resolve, reject) => {
  const img = new Image()
  img.crossOrigin = 'anonymous'
  img.onload = () => resolve(img)
  img.onerror = () => (tries > 0 ? setTimeout(() => loadImage(url, tries - 1).then(resolve, reject), 1200) : reject(new Error('foto')))
  img.src = url
})

// Recorte "cover" 4:5 -> [escala x, escala y, desfase x, desfase y] en UV
function cover(img) {
  const a = img.width / img.height
  return a > RATIO ? [RATIO / a, 1, (1 - RATIO / a) / 2, 0] : [1, a / RATIO, 0, (1 - a / RATIO) / 2]
}

// Color dominante de la foto: tiñe el haz de luz (se aviva para que no salga gris)
function tintOf(ctx, w, h) {
  const d = ctx.getImageData(0, 0, w, h).data
  let r = 0, g = 0, b = 0, sum = 0
  for (let i = 0; i < d.length; i += 64) {
    const max = Math.max(d[i], d[i + 1], d[i + 2]), min = Math.min(d[i], d[i + 1], d[i + 2])
    const k = 0.05 + (max - min) / 255
    r += d[i] * k; g += d[i + 1] * k; b += d[i + 2] * k; sum += k
  }
  const c = new THREE.Color().setRGB(r / sum / 255, g / sum / 255, b / sum / 255, THREE.SRGBColorSpace)
  const hsl = c.getHSL({})
  return c.setHSL(hsl.h, Math.min(0.75, hsl.s * 1.3), 0.6).lerp(new THREE.Color('#E9C56A'), 0.45)
}

function makeFrame(img, label) {
  const w = 256, h = 320
  const c = document.createElement('canvas')
  c.width = w; c.height = h
  const g = c.getContext('2d', { willReadFrequently: true })
  let tint = new THREE.Color('#E9C56A')
  if (img) {
    const [sx, sy, ox, oy] = cover(img)
    g.drawImage(img, ox * img.width, oy * img.height, sx * img.width, sy * img.height, 0, 0, w, h)
    try { tint = tintOf(g, w, h) } catch { /* foto externa sin permiso de lectura */ }
  } else {
    g.fillStyle = '#F2ECDF'; g.fillRect(0, 0, w, h)
    g.fillStyle = '#5F574B'; g.font = 'italic 26px Fraunces, Georgia, serif'
    g.textAlign = 'center'; g.fillText(label, w / 2, h / 2)
  }
  const map = new THREE.CanvasTexture(c)
  map.colorSpace = THREE.SRGBColorSpace
  return { map, tint }
}

// Cuadros del rollo: miniaturas de 256×320, livianas aunque estén todas las piezas
const frames = new Map()
export function loadFrame(url, label = '') {
  const key = url || `label:${label}`
  if (!frames.has(key)) {
    frames.set(key, (url ? loadImage(url) : Promise.reject(new Error('sin foto'))).then((i) => makeFrame(i, label), () => makeFrame(null, label)))
  }
  return frames.get(key)
}

// Fotos grandes de la pantalla: solo se conservan las últimas (memoria del celular)
const slides = new Map()
export function loadSlide(url) {
  if (slides.has(url)) {
    const p = slides.get(url)
    slides.delete(url); slides.set(url, p)
    return p
  }
  const p = loadImage(url).then((img) => {
    const map = new THREE.Texture(img)
    map.colorSpace = THREE.SRGBColorSpace
    map.minFilter = THREE.LinearFilter
    map.generateMipmaps = false
    map.needsUpdate = true
    return { map, crop: new THREE.Vector4(...cover(img)) }
  })
  p.catch(() => slides.delete(url))
  slides.set(url, p)
  if (slides.size > 6) {
    const [k, old] = slides.entries().next().value
    slides.delete(k)
    old.then((s) => s.map.dispose(), () => {})
  }
  return p
}
