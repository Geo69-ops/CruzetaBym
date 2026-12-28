import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { Float, Sparkles, useCursor } from '@react-three/drei'
import StudioEnvironment from './StudioEnvironment'
import LogoModel from './LogoModel'
import ReliefPiece from './ReliefPiece'
import Carousel from './Carousel'
import SafeBoundary from './SafeBoundary'
import { loadFrame, loadSlide, RATIO } from './photos'
import { toDirectImageUrl } from '../../utils/drive'
import { stageLayout } from '../../utils/stageLayout'

// =============================================================
//  Sala de proyección: la espiral es el rollo de película y el haz
//  de luz enfoca la pieza elegida en la pantalla.
// =============================================================
const { damp } = THREE.MathUtils
const VIEW_H = 6 // alto visible en unidades 3D
const FOV = 30
const CAM_Z = VIEW_H / 2 / Math.tan(THREE.MathUtils.degToRad(FOV / 2))
const FOCUS = 1.25 // segundos que tarda en enfocarse una pieza

const uvVertex = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`

const screenFragment = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uA; uniform sampler2D uB;
  uniform vec4 uCropA; uniform vec4 uCropB;
  uniform float uT; uniform float uLightA; uniform float uLightB; uniform float uMirror;
  uniform vec3 uTint;

  vec3 slide(sampler2D t, vec4 c, float light, vec2 uv) {
    vec3 photo = texture2D(t, uv * c.xy + c.zw).rgb;
    // Pieza con modelo 3D: la pantalla queda como luz pura detrás del objeto
    float d = length((uv - vec2(0.5, 0.45)) * vec2(0.8, 1.0));
    vec3 glow = mix(vec3(1.0, 0.93, 0.80), uTint * 0.45, smoothstep(0.05, 0.75, d));
    return mix(photo, glow, light);
  }

  // Desenfoque óptico: 20 muestras en espiral dentro de un disco
  vec3 soft(sampler2D t, vec4 c, float light, vec2 uv, float radius) {
    vec3 sum = vec3(0.0);
    for (int i = 0; i < 20; i++) {
      float k = float(i);
      vec2 o = vec2(cos(k * 2.39996), sin(k * 2.39996)) * sqrt((k + 0.5) / 20.0) * radius;
      sum += slide(t, c, light, clamp(uv + o * vec2(1.25, 1.0), 0.002, 0.998));
    }
    return sum / 20.0;
  }

  void main() {
    // Esquinas redondeadas
    vec2 q = abs(vUv - 0.5) * vec2(0.8, 1.0) - vec2(0.4, 0.5) + 0.03;
    float edge = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - 0.03;
    float alpha = 1.0 - smoothstep(-0.003, 0.001, edge);

    // Enfoque de proyector: la anterior se desenfoca, pasa un destello y la nueva queda nítida
    vec3 col;
    if (uT >= 1.0) {
      col = slide(uB, uCropB, uLightB, vUv);
    } else {
      float away = smoothstep(0.0, 0.55, uT);
      float focus = smoothstep(0.30, 1.0, uT);
      vec2 zoomA = (vUv - 0.5) * (1.0 - 0.04 * away) + 0.5;
      vec2 zoomB = (vUv - 0.5) * (0.94 + 0.06 * focus) + 0.5;
      vec3 before = soft(uA, uCropA, uLightA, zoomA, 0.055 * away);
      vec3 after = soft(uB, uCropB, uLightB, zoomB, 0.055 * (1.0 - focus));
      col = mix(before, after, smoothstep(0.22, 0.62, uT));
      float flash = smoothstep(0.08, 0.42, uT) * (1.0 - smoothstep(0.42, 0.85, uT));
      col += vec3(1.0, 0.86, 0.60) * flash * 0.14 * (1.0 - 0.6 * vUv.x);
    }

    // Reflejo en el piso
    alpha *= mix(1.0, 0.20 * smoothstep(0.42, 0.0, vUv.y), uMirror);
    gl_FragColor = vec4(col, alpha);
    #include <colorspace_fragment>
  }
`

const beamVertex = /* glsl */ `
  attribute float along; varying float vD; varying vec3 vP;
  void main() { vD = along; vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`
const beamFragment = /* glsl */ `
  precision highp float;
  varying float vD; varying vec3 vP; uniform vec3 uTint; uniform float uTime; uniform float uPower;
  void main() {
    float dust = 0.82 + 0.18 * sin(vP.x * 5.0 - uTime * 0.7 + sin(vP.y * 4.0 + uTime * 0.4) * 1.6);
    float a = mix(0.55, 0.10, pow(vD, 0.7)) * dust * uPower;
    gl_FragColor = vec4(uTint * a, a);
  }
`
const glowFragment = /* glsl */ `
  precision highp float;
  varying vec2 vUv; uniform vec3 uTint; uniform float uPower;
  void main() {
    float a = pow(max(0.0, 1.0 - length(vUv - 0.5) * 2.0), 2.2) * uPower;
    gl_FragColor = vec4(uTint * a, a);
  }
`
const additive = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false }

/* -------------------- Medidas: de píxeles de pantalla a unidades 3D -------------------- */
function useLayout() {
  const size = useThree((s) => s.size)
  return useMemo(() => {
    const px = stageLayout(size.width, size.height)
    const u = VIEW_H / size.height
    const X = (x) => (x - size.width / 2) * u
    const Y = (y) => (size.height / 2 - y) * u
    return {
      wide: px.wide,
      screen: { x: X(px.screen.x), y: Y(px.screen.y), h: px.screen.h * u, w: px.screen.h * RATIO * u },
      reel: px.reel && { x: X(px.reel.x), y: Y(px.reel.y), r: px.reel.r * u, card: px.reel.card * u, span: px.reel.span * u },
      cross: px.cross && { y: Y(px.cross.y), h: px.cross.h * u },
    }
  }, [size.width, size.height])
}

/* -------------------- Un cuadro del rollo -------------------- */
function Frame({ product, index, register, onSelect }) {
  const [map, setMap] = useState(null)
  const [hover, setHover] = useState(false)
  useCursor(hover)
  useEffect(() => {
    let alive = true
    loadFrame(product.imagen ? toDirectImageUrl(product.imagen, 640) : '', product.categoria).then((f) => alive && setMap(f.map))
    return () => { alive = false }
  }, [product.imagen, product.categoria])
  return (
    <group
      ref={(g) => register(index, 'group', g)}
      onClick={(e) => { e.stopPropagation(); if (e.delta <= 8) onSelect(product.id) }}
      onPointerOver={(e) => { e.stopPropagation(); setHover(true) }}
      onPointerOut={() => setHover(false)}
    >
      <mesh position-z={-0.004}>
        <planeGeometry args={[RATIO + 0.07, 1.07]} />
        <meshBasicMaterial ref={(m) => register(index, 'edge', m)} color="#D9BC6E" transparent toneMapped={false} />
      </mesh>
      <mesh>
        <planeGeometry args={[RATIO, 1]} />
        <meshBasicMaterial key={map ? 'foto' : 'vacio'} ref={(m) => register(index, 'photo', m)} map={map} color={map ? '#fff' : '#2C2820'} transparent toneMapped={false} />
      </mesh>
    </group>
  )
}

/* -------------------- Rollo en espiral alrededor del logo -------------------- */
function Reel({ L, pieces, index, reduced, onSelect }) {
  const nodes = useRef([])
  const logo = useRef()
  const pos = useRef(index)
  const n = pieces.length
  const register = (i, k, o) => { (nodes.current[i] ||= {})[k] = o }
  const { r, card, span } = L.reel

  useFrame((s, raw) => {
    const dt = Math.min(raw, 1 / 20)
    // Rollo sin fin: gira por el camino más corto
    let d = index - pos.current
    if (n) d -= Math.round(d / n) * n
    pos.current = damp(pos.current, pos.current + d, reduced ? 30 : 4.2, dt)
    const breathe = reduced ? 0 : Math.sin(s.clock.elapsedTime * 0.5) * 0.05
    for (let i = 0; i < n; i++) {
      const node = nodes.current[i]
      if (!node?.group) continue
      let k = i - pos.current
      k -= Math.round(k / n) * n
      const y = -k * card * 0.66
      const alpha = 1 - THREE.MathUtils.smoothstep(Math.abs(y), span * 0.30, span * 0.5)
      node.group.visible = alpha > 0.02
      if (!node.group.visible) continue
      const a = k * 0.95 + breathe
      const front = Math.exp(-k * k * 3)
      node.group.position.set(Math.sin(a) * r, y, Math.cos(a) * r)
      node.group.rotation.set(0, Math.sin(a) * 0.7, k ? -0.05 : 0)
      node.group.scale.setScalar(card * (0.9 + front * 0.2))
      const light = (0.5 + 0.5 * front) * (0.65 + 0.35 * Math.cos(a))
      if (node.photo) { node.photo.opacity = alpha; if (node.photo.map) node.photo.color.setScalar(Math.max(0.16, light)) }
      if (node.edge) node.edge.opacity = alpha * (0.18 + 0.82 * front)
    }
    if (logo.current) logo.current.rotation.y = reduced ? 0.4 : s.clock.elapsedTime * 0.45
  })

  return (
    <group position={[L.reel.x, L.reel.y, 0]}>
      <group scale={(span * 0.62) / 2.3}><LogoModel ref={logo} tone="oro" /></group>
      {pieces.map((p, i) => <Frame key={p.id} product={p} index={i} register={register} onSelect={onSelect} />)}
    </group>
  )
}

/* -------------------- Pantalla + haz de luz + reflejo -------------------- */
function Screen({ L, product, has3d, reduced, onOpen }) {
  const { x, y, w, h } = L.screen
  const [hover, setHover] = useState(false)
  useCursor(hover)
  const holo = useRef()
  const goal = useRef(new THREE.Color('#E9C56A'))
  const t = useRef({ v: 1, power: 0 })

  const m = useMemo(() => {
    const blank = new THREE.DataTexture(new Uint8Array([22, 19, 15, 255]), 1, 1)
    blank.colorSpace = THREE.SRGBColorSpace
    blank.needsUpdate = true
    const tint = { value: new THREE.Color('#E9C56A') }
    const u = {
      uA: { value: blank }, uB: { value: blank },
      uCropA: { value: new THREE.Vector4(1, 1, 0, 0) }, uCropB: { value: new THREE.Vector4(1, 1, 0, 0) },
      uT: { value: 1 }, uLightA: { value: 0 }, uLightB: { value: 0 }, uTint: tint,
    }
    const power = { value: 0 }
    const time = { value: 0 }
    const screen = (mirror) => new THREE.ShaderMaterial({
      vertexShader: uvVertex, fragmentShader: screenFragment, uniforms: { ...u, uMirror: { value: mirror } },
      transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide,
    })
    return {
      u, tint, power, time, blank, front: screen(0), mirror: screen(1),
      beam: new THREE.ShaderMaterial({ vertexShader: beamVertex, fragmentShader: beamFragment, uniforms: { uTint: tint, uTime: time, uPower: power }, ...additive }),
      glow: new THREE.ShaderMaterial({ vertexShader: uvVertex, fragmentShader: glowFragment, uniforms: { uTint: tint, uPower: power }, ...additive }),
    }
  }, [])
  useEffect(() => () => { [m.front, m.mirror, m.beam, m.glow, m.blank].forEach((o) => o.dispose()) }, [m])

  // Haz: pirámide de luz desde el cuadro activo hasta las cuatro esquinas
  const beam = useMemo(() => {
    const a = [L.reel.x + L.reel.card * 0.46, L.reel.y, L.reel.r - 0.02]
    const c = [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([i, j]) => [x + (i * w) / 2, y + (j * h) / 2, 0])
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(c.flatMap((p, i) => [...a, ...p, ...c[(i + 1) % 4]]), 3))
    g.setAttribute('along', new THREE.Float32BufferAttribute(c.flatMap(() => [0, 1, 1]), 1))
    return g
  }, [L, x, y, w, h])
  useEffect(() => () => beam.dispose(), [beam])

  // Cambio de pieza: la anterior se desenfoca y la nueva entra en foco
  const id = product?.id
  useEffect(() => {
    if (!product) return
    let alive = true
    const small = product.imagen ? toDirectImageUrl(product.imagen, 640) : ''
    loadFrame(small, product.categoria).then((f) => { if (alive) goal.current.copy(f.tint) })
    const slide = small
      ? loadSlide(toDirectImageUrl(product.imagen, 1200))
      : Promise.reject(new Error('sin foto'))
    slide.catch(() => loadFrame(small, product.categoria).then((f) => ({ map: f.map, crop: new THREE.Vector4(1, 1, 0, 0) }))).then((s) => {
      if (!alive) return
      const { u } = m
      u.uA.value = u.uB.value; u.uCropA.value = u.uCropB.value; u.uLightA.value = u.uLightB.value
      u.uB.value = s.map; u.uCropB.value = s.crop; u.uLightB.value = has3d ? 1 : 0
      t.current.v = reduced ? 1 : 0
    })
    return () => { alive = false }
  }, [id]) // eslint-disable-line react-hooks/exhaustive-deps

  useFrame((s, raw) => {
    const dt = Math.min(raw, 1 / 20)
    const k = t.current
    k.v = Math.min(1, k.v + dt / FOCUS)
    k.power = damp(k.power, 1, 1.6, dt)
    m.u.uT.value = k.v
    m.time.value = reduced ? 0 : s.clock.elapsedTime
    // Mientras enfoca, el haz brilla más
    m.power.value = k.power * (1 + Math.sin(Math.min(1, k.v) * Math.PI) * 0.4)
    m.tint.value.lerp(goal.current, 1 - Math.exp(-3 * dt))
    if (holo.current) {
      const g = THREE.MathUtils.smoothstep(k.v, 0.35, 1)
      holo.current.scale.setScalar(Math.max(0.001, g))
      if (!reduced) holo.current.rotation.y = Math.sin(s.clock.elapsedTime * 0.5) * 0.55
    }
  })

  const floor = y - h / 2 - 0.07
  const s3 = (w * 0.86) / 1.3
  return (
    <>
      <mesh geometry={beam} material={m.beam} renderOrder={1} />
      <mesh position={[x, y, -0.6]} scale={[w * 2.7, h * 1.9, 1]} material={m.glow} renderOrder={0}><planeGeometry /></mesh>
      <mesh
        position={[x, y, 0]} scale={[w, h, 1]} material={m.front} renderOrder={2}
        onClick={(e) => { e.stopPropagation(); if (e.delta <= 8) onOpen() }}
        onPointerOver={() => setHover(true)} onPointerOut={() => setHover(false)}
      ><planeGeometry /></mesh>
      <mesh position={[x, floor - h / 2 - 0.02, 0]} scale={[w, -h, 1]} material={m.mirror} renderOrder={2}><planeGeometry /></mesh>
      {has3d && (
        <group key={id} ref={holo} position={[x, y, 0.45]} scale={0.001}>
          <Float enabled={!reduced} speed={1.3} rotationIntensity={0.12} floatIntensity={0.3} floatingRange={[-0.05, 0.05]}>
            <group scale={s3} position-y={-0.42 * s3}><SafeBoundary fallback={null}><Suspense fallback={null}><ReliefPiece relief={product.model} /></Suspense></SafeBoundary></group>
          </Float>
        </group>
      )}
    </>
  )
}

export default function Projection({ pieces, index, reduced, swipe, onSelect, onOpen }) {
  const L = useLayout()
  const camera = useThree((s) => s.camera)
  const room = useRef()
  useEffect(() => {
    camera.fov = FOV
    camera.position.set(0, 0, CAM_Z)
    camera.lookAt(0, 0, 0)
    camera.updateProjectionMatrix()
  }, [camera])

  // La sala se inclina apenas con el puntero (solo computador)
  useFrame((s, raw) => {
    if (!room.current) return
    const dt = Math.min(raw, 1 / 20)
    const on = !reduced
    room.current.rotation.y = damp(room.current.rotation.y, on ? s.pointer.x * 0.05 : 0, 3, dt)
    room.current.rotation.x = damp(room.current.rotation.x, on ? -s.pointer.y * 0.03 : 0, 3, dt)
  })

  // Solo la pieza de portada sale de la pantalla en 3D; las demás muestran su foto real
  const star = pieces.findIndex((p) => p.destacado && p.model?.type === 'relief')
  if (!L.wide) {
    return (
      <>
        <ambientLight intensity={0.9} />
        <directionalLight position={[3, 4, 6]} intensity={1.7} color="#FFF6E2" />
        <StudioEnvironment />
        <Carousel L={L} pieces={pieces} index={index} reduced={reduced} swipe={swipe} star={star} onSelect={onSelect} onOpen={onOpen} />
      </>
    )
  }
  const mid = (L.reel.x + L.screen.x) / 2
  return (
    <>
      <ambientLight intensity={0.9} />
      <directionalLight position={[3, 4, 6]} intensity={1.7} color="#FFF6E2" />
      <StudioEnvironment />
      <group ref={room}>
        <Reel L={L} pieces={pieces} index={index} reduced={reduced} onSelect={onSelect} />
        <Screen L={L} product={pieces[index]} has3d={index === star} reduced={reduced} onOpen={onOpen} />
        {/* Polvo dorado flotando en la luz */}
        <Sparkles position={[mid, L.screen.y, 0.3]} count={70} scale={[L.screen.x - L.reel.x, L.screen.h * 0.8, 1]} size={2.2} speed={reduced ? 0 : 0.25} opacity={0.7} color="#F3DFA6" />
      </group>
    </>
  )
}
