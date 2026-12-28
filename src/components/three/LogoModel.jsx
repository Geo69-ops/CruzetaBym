import { forwardRef, useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { LOGO, LOGO_CENTER } from '../../config/logo'

// Escala: el logo mide ~2.3 unidades de alto, centrado en el origen
const K = 300
const P = (x, y, z = 0) => new THREE.Vector3((x - LOGO_CENTER.x) / K, -(y - LOGO_CENTER.y) / K, z)

// Ruta SVG simple (M + C cúbicas) -> curva 3D
function svgCurve(d) {
  const n = d.match(/-?\d+(\.\d+)?/g).map(Number)
  const path = new THREE.CurvePath()
  let [x, y] = [n[0], n[1]]
  for (let i = 2; i + 5 < n.length; i += 6) {
    const [x1, y1, x2, y2, x3, y3] = n.slice(i, i + 6)
    path.add(new THREE.CubicBezierCurve3(P(x, y), P(x1, y1), P(x2, y2), P(x3, y3)))
    x = x3; y = y3
  }
  return path
}

// El hilo rodea la aguja de verdad: por detrás arriba, por delante al cruzarla abajo
function threadCurve() {
  const flat = svgCurve(LOGO.thread)
  const pts = flat.getSpacedPoints(160).map((p, i, a) => {
    const s = i / (a.length - 1)
    p.z = 0.11 * Math.sin(s * Math.PI * 2.1 + 0.9)
    return p
  })
  return new THREE.CatmullRomCurve3(pts, false, 'centripetal')
}

function buildGeometries() {
  const { cross, needle } = LOGO
  const line = (a, b) => new THREE.LineCurve3(P(...a), P(...b))
  // Cuerpo de la aguja: perfil torneado que se afina hasta la punta
  const top = P(...needle.eyeBottom).y
  const tip = P(...needle.tip).y
  const prof = []
  for (let i = 0; i <= 24; i++) {
    const t = i / 24
    prof.push(new THREE.Vector2(0.05 * Math.pow(1 - t, 0.7) + 0.003, top + (tip - top) * t))
  }
  const body = new THREE.LatheGeometry(prof.reverse(), 32)
  return {
    v: new THREE.TubeGeometry(line(...cross.v), 8, 0.04, 16, false),
    h: new THREE.TubeGeometry(line(...cross.h), 8, 0.04, 16, false),
    eye: new THREE.TubeGeometry(svgCurve(LOGO.eye), 64, 0.03, 16, false),
    body,
    thread: new THREE.TubeGeometry(threadCurve(), 320, 0.026, 14, false),
    caps: new THREE.SphereGeometry(0.04, 16, 16),
  }
}

/**
 * Logo de la marca modelado en 3D: negro laca, sin fondo.
 * tone="oro": versión dorada para fondos oscuros, donde el negro no se vería.
 * `materialRef` recibe los materiales para animar su opacidad desde fuera.
 */
const LogoModel = forwardRef(function LogoModel({ registerMaterial, tone = 'negro', ...props }, ref) {
  const g = useMemo(buildGeometries, [])
  useEffect(() => () => Object.values(g).forEach((x) => x.dispose()), [g])
  const reg = (i) => (m) => registerMaterial?.(i, m)
  // Negro laca: poco metal y brillo controlado para que el volumen se lea con los reflejos
  const gold = { color: '#141210', metalness: 0.55, roughness: 0.22, envMapIntensity: 1.6, transparent: true }
  const oro = tone === 'oro'
  if (oro) Object.assign(gold, { color: '#D2A94A', metalness: 0.9, roughness: 0.25 })
  const { cross } = LOGO
  return (
    <group ref={ref} {...props}>
      <mesh geometry={g.v}><meshStandardMaterial ref={reg(0)} {...gold} /></mesh>
      <mesh geometry={g.h}><meshStandardMaterial ref={reg(1)} {...gold} /></mesh>
      {[cross.v[0], cross.v[1], cross.h[0], cross.h[1]].map((c, i) => (
        <mesh key={i} geometry={g.caps} position={P(...c)}><meshStandardMaterial ref={reg(2 + i)} {...gold} /></mesh>
      ))}
      <mesh geometry={g.eye}><meshStandardMaterial ref={reg(6)} {...gold} roughness={0.14} /></mesh>
      <mesh geometry={g.body}><meshStandardMaterial ref={reg(7)} {...gold} roughness={0.12} color={oro ? '#E2BE68' : '#1C1916'} /></mesh>
      <mesh geometry={g.thread}><meshStandardMaterial ref={reg(8)} {...gold} roughness={0.32} color={oro ? '#B8912F' : '#0E0D0B'} /></mesh>
    </group>
  )
})

export default LogoModel
