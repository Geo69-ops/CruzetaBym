import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { Sparkles } from '@react-three/drei'
import StudioEnvironment from './StudioEnvironment'
import HeroPiece from './HeroPiece'
import SilkBackdrop from './SilkBackdrop'
import CardNode, { curvedPlane } from './CardNode'
import BrandEmblem from './BrandEmblem'
import { useUI } from '../../store/ui'
import { goToCatalog } from '../../utils/goToCatalog'
import {
  ACT, CARD_W, CARD_H, cardPose, clamp01, layoutFor, phaseOf,
  readScrollTarget, scrollState, smoothstep,
} from './journey'

const { damp } = THREE.MathUtils

/* -------------------- Portada -> espiral de fondo -------------------- */
export default function Scene({ pieces, hero, reduced }) {
  const { size, camera, scene } = useThree()
  const aspect = size.width / size.height
  const n = pieces.length
  const L = useMemo(() => layoutFor(aspect), [aspect])

  const cards = useRef([])
  const heroRef = useRef()
  const spiralRef = useRef()

  const st = useRef({
    lastCss: -1, phase: null, spin: 0,
    look: new THREE.Vector3(0, 0, 0), pose: { x: 0, y: 0, z: 0, theta: 0 },
  }).current

  // Geometrías compartidas por todas las tarjetas (liberadas al desmontar)
  const geo = useMemo(() => ({
    photo: curvedPlane(CARD_W, CARD_H, 0.1),
    frame: curvedPlane(CARD_W + 0.05, CARD_H + 0.05, 0.1),
  }), [])
  useEffect(() => () => { geo.photo.dispose(); geo.frame.dispose() }, [geo])

  const register = (i, key, obj) => {
    if (!cards.current[i]) cards.current[i] = {}
    cards.current[i][key] = obj
  }
  useEffect(() => { cards.current.length = n }, [n])

  useEffect(() => {
    camera.fov = L.fov
    camera.near = 0.1
    camera.far = 60
    camera.updateProjectionMatrix()
  }, [camera, L.fov])

  // Posición base de la pieza héroe: tercio derecho en desktop, mitad superior en vertical
  const heroBase = useMemo(() => {
    const camZ = L.helixR + L.helixDist
    if (L.portrait) return { x: 0, y: 0.17, z: 0.5, s: 0.84 }
    const z = 0.9
    const visW = 2 * Math.tan(THREE.MathUtils.degToRad(L.fov / 2)) * (camZ - z) * aspect
    return { x: visW * 0.19, y: -0.78, z, s: 1.45 }
  }, [L, aspect])

  // Tocar la pieza de portada lleva a su tarjeta en el catálogo
  const select = (id) => goToCatalog(id)

  /* ---------- Bucle principal: todo se escribe en refs, cero re-renders ---------- */
  useFrame((state, rawDt) => {
    const dt = Math.min(rawDt, 1 / 20)
    const ui = useUI.getState()

    // 1) Scroll amortiguado
    const prev = scrollState.progress
    const p = damp(prev, readScrollTarget(), reduced ? 14 : 5, dt)
    scrollState.progress = p
    scrollState.velocity = damp(scrollState.velocity, (p - prev) / Math.max(dt, 1e-4), 6, dt)

    if (scrollState.heroEl && Math.abs(p - st.lastCss) > 0.0004) {
      scrollState.heroEl.style.setProperty('--p', p.toFixed(4))
      st.lastCss = p
    }

    // 2) Tramos
    const heroOut = smoothstep(0.05, ACT.heroEnd + 0.06, p)
    const entry = smoothstep(0.03, ACT.catalog, p)
    const h = clamp01((p - ACT.heroEnd) / (1 - ACT.heroEnd))
    const phase = phaseOf(p)
    if (phase !== st.phase) { st.phase = phase; ui.setPhase(phase) }
    // Vida propia: la espiral se mece aunque no haya scroll
    if (!reduced) st.spin = Math.sin(state.clock.elapsedTime * 0.16) * (L.portrait ? 0.22 : 0.35)

    // 3) Cámara
    // En celular el "puntero" es el último toque: mover la cámara con él saca las tarjetas de la pantalla
    const sway = !reduced && !L.portrait
    const cx = (sway ? state.pointer.x : 0) * 0.22
    const cy = 0.35 + (sway ? state.pointer.y : 0) * 0.12
    const cl = reduced ? 14 : 6
    state.camera.position.x = damp(state.camera.position.x, cx, cl, dt)
    state.camera.position.y = damp(state.camera.position.y, cy, cl, dt)
    state.camera.position.z = damp(state.camera.position.z, L.helixR + L.helixDist, cl, dt)
    st.look.y = damp(st.look.y, 0.02, cl, dt)
    state.camera.lookAt(st.look)

    // Niebla relativa a la cámara: profundidad de campo barata
    if (scene.fog) {
      const d = state.camera.position.length()
      scene.fog.near = d * 1.05
      scene.fog.far = d + 14
    }

    // 4) Pieza de portada
    if (heroRef.current) {
      const g = heroRef.current
      g.visible = heroOut < 0.995
      g.position.set(heroBase.x, heroBase.y + heroOut * 3.6, heroBase.z - heroOut * 1.4)
      g.scale.setScalar(heroBase.s * (1 - heroOut * 0.3))
    }

    // 5) Tarjetas de la espiral
    // En computador entra por la derecha (deja libre el título) y se centra al llegar a las piezas
    if (spiralRef.current) {
      spiralRef.current.position.x = L.portrait ? 0 : heroBase.x * 1.15 * (1 - smoothstep(ACT.catalog + 0.02, ACT.catalog + 0.2, p))
    }
    const cam = state.camera.position
    const vel = reduced ? 0 : THREE.MathUtils.clamp(scrollState.velocity, -0.6, 0.6)
    for (let i = 0; i < n; i++) {
      const node = cards.current[i]
      if (!node?.group) continue
      const pose = cardPose(i, n, h, entry, st.spin, L, st.pose)
      const y = pose.y
      const aY = 1 - smoothstep(2.2, 3.9, Math.abs(y))
      const alpha = entry * aY
      node.group.visible = alpha > 0.01
      if (!node.group.visible) continue

      node.group.position.set(pose.x, y, pose.z)
      const toCam = Math.atan2(cam.x - pose.x, cam.z - pose.z)
      const yaw = toCam + 0.32 * Math.sin(pose.theta)
      const pitch = Math.atan2(y - cam.y, Math.hypot(cam.x - pose.x, cam.z - pose.z)) * 0.55 + vel * 0.45
      node.group.rotation.set(pitch, yaw, -vel * 0.22, 'YXZ')

      // Punto focal frontal (Z máximo, y≈0 en la hélice)
      const front = Math.pow(Math.max(0, Math.cos(pose.theta)), 6) * Math.exp(-(y * y) / 0.5)
      node.group.scale.setScalar(L.cardScale * (1 + front * 0.05))
      if (node.photo) node.photo.opacity = alpha
      if (node.frame) {
        node.frame.opacity = alpha
        node.frame.emissiveIntensity = 0.04 + front * 0.75
      }
    }
  })

  return (
    <>
      <color attach="background" args={['#FAF7F0']} />
      <fog attach="fog" args={['#F6F0E4', 9, 22]} />
      <SilkBackdrop reduced={reduced} scrollRef={scrollState} />
      <ambientLight intensity={0.85} />
      <directionalLight position={[4, 6, 5]} intensity={1.6} color="#FFF6E2" />
      <directionalLight position={[-5, 2, -4]} intensity={0.7} color="#F2D98C" />
      <StudioEnvironment />
      {/* Brillantina dorada en el aire */}
      <Sparkles count={L.portrait ? 70 : 120} scale={[14, 9, 14]} size={L.portrait ? 2.6 : 2.2} speed={reduced ? 0 : 0.22} opacity={0.75} color="#C9A23A" noise={0.6} />
      <Sparkles count={L.portrait ? 30 : 50} scale={[8, 6, 8]} size={4} speed={reduced ? 0 : 0.12} opacity={0.5} color="#F3E3B0" />

      {hero && <HeroPiece ref={heroRef} product={hero} reduced={reduced} onSelect={select} />}

      <group ref={spiralRef}>
        {pieces.map((p, i) => (
          <CardNode key={p.id} product={p} index={i} geo={geo} register={register} />
        ))}
        {/* Logo de la marca en el eje de la espiral */}
        <BrandEmblem L={L} reduced={reduced} />
      </group>
    </>
  )
}
