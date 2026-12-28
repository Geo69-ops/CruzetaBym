import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { Float, Sparkles } from '@react-three/drei'
import LogoModel from './LogoModel'
import ReliefPiece from './ReliefPiece'
import SafeBoundary from './SafeBoundary'
import { loadFrame, loadSlide, RATIO } from './photos'
import { toDirectImageUrl } from '../../utils/drive'

// =============================================================
//  Celular: una pieza protagonista al centro y, a los lados, la
//  anterior y la siguiente. La cruz dorada queda al fondo.
//  `swipe.current.drag` = cuántas piezas lleva arrastradas el dedo.
// =============================================================
const { damp, smoothstep } = THREE.MathUtils
const CROSS_Z = -3
const SIDE_Z = -0.7
const SIDE_SCALE = 0.8
const DEPTH = 0.05 // grosor de la pieza (en alturas)

const vertex = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`
const photoFragment = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uMap; uniform vec4 uCrop; uniform float uShade; uniform float uAlpha; uniform float uLight; uniform float uSheen;
  void main() {
    vec2 q = abs(vUv - 0.5) * vec2(0.8, 1.0) - vec2(0.4, 0.5) + 0.035;
    float edge = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - 0.035;
    float alpha = (1.0 - smoothstep(-0.003, 0.0, edge)) * uAlpha;
    vec3 photo = texture2D(uMap, vUv * uCrop.xy + uCrop.zw).rgb;
    // Pieza con modelo 3D: la foto se vuelve luz detrás del objeto
    float d = length((vUv - vec2(0.5, 0.45)) * vec2(0.8, 1.0));
    vec3 col = mix(photo, mix(vec3(1.0, 0.93, 0.80), vec3(0.34, 0.26, 0.14), smoothstep(0.05, 0.75, d)), uLight);
    // Reflejo de vidrio que cruza la foto cuando la pieza gira
    float band = smoothstep(0.16, 0.0, abs(vUv.x + vUv.y * 0.35 - 0.67 - uSheen));
    col = col * uShade + vec3(1.0, 0.92, 0.75) * band * 0.10 * uShade;
    gl_FragColor = vec4(col, alpha);
    #include <colorspace_fragment>
  }
`
const glowFragment = /* glsl */ `
  precision highp float;
  varying vec2 vUv; uniform vec3 uTint;
  void main() { float a = pow(max(0.0, 1.0 - length(vUv - 0.5) * 2.0), 2.0) * 0.55; gl_FragColor = vec4(uTint * a, a); }
`

// Placa con esquinas redondeadas: el canto dorado le da cuerpo a la foto
function plateGeometry() {
  const w = RATIO / 2 + 0.007, h = 0.507, r = 0.045
  const s = new THREE.Shape()
  s.moveTo(-w + r, -h); s.lineTo(w - r, -h); s.absarc(w - r, -h + r, r, -Math.PI / 2, 0)
  s.lineTo(w, h - r); s.absarc(w - r, h - r, r, 0, Math.PI / 2)
  s.lineTo(-w + r, h); s.absarc(-w + r, h - r, r, Math.PI / 2, Math.PI)
  s.lineTo(-w, -h + r); s.absarc(-w + r, -h + r, r, Math.PI, Math.PI * 1.5)
  const g = new THREE.ExtrudeGeometry(s, { depth: DEPTH, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 2, curveSegments: 10 })
  g.translate(0, 0, -DEPTH - 0.006)
  return g
}

function Card({ product, plate, nodes, slot, has3d, onTap }) {
  const mat = useMemo(() => {
    const blank = new THREE.DataTexture(new Uint8Array([44, 40, 32, 255]), 1, 1)
    blank.colorSpace = THREE.SRGBColorSpace
    blank.needsUpdate = true
    return new THREE.ShaderMaterial({
      vertexShader: vertex, fragmentShader: photoFragment, transparent: true, depthWrite: false, toneMapped: false,
      uniforms: { uMap: { value: blank }, uCrop: { value: new THREE.Vector4(1, 1, 0, 0) }, uShade: { value: 1 }, uAlpha: { value: 1 }, uLight: { value: 0 }, uSheen: { value: 0 } },
    })
  }, [])
  useEffect(() => () => mat.dispose(), [mat])

  useEffect(() => {
    let alive = true
    // 640 px: lo que mide la pieza en pantalla con densidad 2
    const url = product.imagen ? toDirectImageUrl(product.imagen, 640) : ''
    const slide = url ? loadSlide(url) : Promise.reject(new Error('sin foto'))
    slide.catch(() => loadFrame(url, product.categoria).then((f) => ({ map: f.map, crop: new THREE.Vector4(1, 1, 0, 0) }))).then((s) => {
      if (!alive) return
      mat.uniforms.uMap.value = s.map
      mat.uniforms.uCrop.value = s.crop
    })
    return () => { alive = false }
  }, [product.imagen, product.categoria, mat])

  const node = useRef({ mat, slot, has3d })
  node.current.mat = mat; node.current.slot = slot; node.current.has3d = has3d
  useEffect(() => {
    const all = nodes.current, mine = node.current
    all.add(mine)
    return () => { all.delete(mine) }
  }, [nodes])

  return (
    <group ref={(g) => { node.current.group = g }} visible={false} onClick={(e) => { e.stopPropagation(); if (e.delta <= 10) onTap(slot) }}>
      <mesh geometry={plate}>
        <meshStandardMaterial ref={(m) => { node.current.plate = m }} color="#D2A94A" metalness={0.9} roughness={0.28} transparent />
      </mesh>
      <mesh material={mat} renderOrder={2}><planeGeometry args={[RATIO, 1]} /></mesh>
    </group>
  )
}

export default function Carousel({ L, pieces, index, reduced, swipe, star, onSelect, onOpen }) {
  const n = pieces.length
  const view = useThree((s) => s.viewport)
  const plate = useMemo(plateGeometry, [])
  useEffect(() => () => plate.dispose(), [plate])
  const nodes = useRef(new Set())
  const pos = useRef(index) // posición continua, sin límite: el carrusel no tiene fin
  const [center, setCenter] = useState(index)
  const cross = useRef()
  const holo = useRef()
  const glow = useMemo(() => new THREE.ShaderMaterial({
    vertexShader: vertex, fragmentShader: glowFragment, uniforms: { uTint: { value: new THREE.Color('#E9C56A') } },
    transparent: true, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending,
  }), [])
  useEffect(() => () => glow.dispose(), [glow])
  const goal = useRef(new THREE.Color('#E9C56A'))

  const { x, y, w, h } = L.screen
  const camZ = view.distance || 11.2
  const persp = camZ / (camZ - SIDE_Z)
  // Separación: la vecina empieza después del borde de la protagonista
  const gap = (w / 2 + w * 0.045 + (w * SIDE_SCALE * persp) / 2) / persp

  const product = pieces[index]
  useEffect(() => {
    if (!product) return
    let alive = true
    loadFrame(product.imagen ? toDirectImageUrl(product.imagen, 640) : '', product.categoria).then((f) => { if (alive) goal.current.copy(f.tint) })
    return () => { alive = false }
  }, [product])

  useFrame((s, raw) => {
    const dt = Math.min(raw, 1 / 20)
    const sw = swipe.current
    // Destino por el camino más corto; con el dedo puesto, la pieza lo sigue
    let d = index - pos.current
    d -= Math.round(d / n) * n
    if (sw.active) {
      if (sw.from == null) sw.from = pos.current
      pos.current = sw.from + sw.drag
    } else {
      sw.from = null
      pos.current = reduced ? pos.current + d : damp(pos.current, pos.current + d, 7, dt)
    }
    const near = Math.round(pos.current)
    if (near !== center) setCenter(near)

    const t = reduced ? 0 : s.clock.elapsedTime
    for (const node of nodes.current) {
      if (!node.group) continue
      const k = node.slot - pos.current
      const a = Math.abs(k)
      const alpha = 1 - smoothstep(a, 1.1, 1.5)
      node.group.visible = alpha > 0.01
      if (!node.group.visible) continue
      const e = Math.min(a, 1)
      const side = Math.sign(k)
      node.group.position.set(x + k * gap, y + (1 - e) * Math.sin(t * 0.9) * 0.025, SIDE_Z * e)
      node.group.rotation.set(0, -side * 0.34 * e + (1 - e) * Math.sin(t * 0.55) * 0.09, 0)
      node.group.scale.setScalar(h * (1 - (1 - SIDE_SCALE) * e))
      const shade = 1 - 0.55 * e
      const u = node.mat.uniforms
      u.uShade.value = shade
      u.uAlpha.value = alpha
      u.uLight.value = node.has3d ? 1 - smoothstep(a, 0.15, 0.6) : 0
      u.uSheen.value = node.group.rotation.y * 5
      if (node.plate) { node.plate.opacity = alpha; node.plate.color.setRGB(0.65 * shade, 0.4 * shade, 0.07 * shade) }
      if (node.has3d && holo.current) {
        holo.current.position.set(node.group.position.x, node.group.position.y, 0.4)
        holo.current.scale.setScalar(Math.max(0.001, 1 - smoothstep(a, 0.05, 0.55)))
        holo.current.rotation.y = reduced ? 0 : Math.sin(t * 0.5) * 0.4
      }
    }
    if (cross.current) cross.current.rotation.y = reduced ? 0.25 : Math.sin(t * 0.35) * 0.3
    glow.uniforms.uTint.value.lerp(goal.current, 1 - Math.exp(-3 * dt))
  })

  // Solo existen la activa y sus vecinas (dos de margen para precargar)
  const slots = []
  const reach = Math.min(2, Math.floor((n - 1) / 2) || (n > 1 ? 1 : 0))
  for (let i = center - reach; i <= center + reach; i++) slots.push(i)
  const at = (slot) => ((slot % n) + n) % n
  const starShown = star >= 0 && slots.some((i) => at(i) === star)
  const back = (camZ - CROSS_Z) / camZ
  const crossH = L.cross.h * back
  const s3 = (w * 0.92) / 1.3

  return (
    <>
      <group position={[x * back, L.cross.y * back, CROSS_Z]} scale={crossH / 2.3}><LogoModel ref={cross} tone="oro" /></group>
      <mesh position={[x, y, -1.8]} scale={[w * 2.6, h * 1.7, 1]} material={glow} renderOrder={0}><planeGeometry /></mesh>
      {slots.map((slot) => (
        <Card
          key={slot} slot={slot} product={pieces[at(slot)]} plate={plate} nodes={nodes} has3d={at(slot) === star}
          onTap={(i) => (at(i) === index ? onOpen() : onSelect(pieces[at(i)].id))}
        />
      ))}
      {starShown && (
        <group ref={holo} scale={0.001}>
          <Float enabled={!reduced} speed={1.3} rotationIntensity={0.1} floatIntensity={0.25} floatingRange={[-0.04, 0.04]}>
            <group scale={s3} position-y={-0.42 * s3}>
              <SafeBoundary fallback={null}><Suspense fallback={null}><ReliefPiece relief={pieces[star].model} /></Suspense></SafeBoundary>
            </group>
          </Float>
        </group>
      )}
      <Sparkles position={[x, y, 0.5]} count={26} scale={[w * 1.3, h * 1.1, 0.8]} size={1.8} speed={reduced ? 0 : 0.25} opacity={0.6} color="#F3DFA6" />
    </>
  )
}
