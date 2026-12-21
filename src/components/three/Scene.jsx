import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { Sparkles } from '@react-three/drei'
import StudioEnvironment from './StudioEnvironment'
import ShadowBlob from './ShadowBlob'
import HeroPiece from './HeroPiece'
import SilkBackdrop from './SilkBackdrop'
import CardNode, { curvedPlane } from './CardNode'
import BrandEmblem from './BrandEmblem'
import { useUI } from '../../store/ui'
import { SHOWROOM } from '../../config/store'
import { goToCatalog } from '../../utils/goToCatalog'
import {
  ACT, CARD_W, CARD_H, TAU, cardPose, clamp01, interaction, layoutFor, lerp, phaseOf,
  readScrollTarget, scrollState, smoothstep, wrapAngle,
} from './journey'

const { damp } = THREE.MathUtils
const now = () => performance.now() / 1000

/* -------------------- Rotonda: piso, anillos y pedestal principal -------------------- */
function Rotunda({ L, groupRef, matsRef }) {
  matsRef.current = [] // se re-registran en cada commit
  const reg = (m) => { if (m && !matsRef.current.includes(m)) matsRef.current.push(m) }
  return (
    <group ref={groupRef} position-y={L.floorY} visible={false}>
      <mesh rotation-x={-Math.PI / 2}>
        <circleGeometry args={[L.ringR + 2.4, 96]} />
        <meshStandardMaterial ref={reg} color="#F1EADB" metalness={0.15} roughness={0.55} transparent />
      </mesh>
      {[[L.ringR + 1.0, 0.012], [L.ringR - 0.95, 0.006]].map(([r, w], i) => (
        <mesh key={i} rotation-x={-Math.PI / 2} position-y={0.003}>
          <ringGeometry args={[r, r + w, 192]} />
          <meshStandardMaterial ref={reg} color="#C9A227" metalness={1} roughness={0.25} emissive="#C9A227" emissiveIntensity={0.25} transparent />
        </mesh>
      ))}
      {/* Pedestal principal en la posición frontal */}
      <group position-z={L.ringR}>
        <ShadowBlob size={1.6 * L.cardScale} opacity={0.9} y={0.004} />
        <mesh position-y={0.05}>
          <cylinderGeometry args={[0.62 * L.cardScale, 0.66 * L.cardScale, 0.1, 96]} />
          <meshStandardMaterial ref={reg} color="#F7F1E4" metalness={0.1} roughness={0.45} transparent />
        </mesh>
        <mesh position-y={0.101} rotation-x={Math.PI / 2}>
          <torusGeometry args={[0.62 * L.cardScale, 0.006, 12, 128]} />
          <meshStandardMaterial ref={reg} color="#C9A227" metalness={1} roughness={0.2} emissive="#C9A227" emissiveIntensity={0.5} transparent />
        </mesh>
      </group>
    </group>
  )
}

/* -------------------- Coreografía: Hero -> Hélice -> Rotonda -------------------- */
export default function Scene({ pieces, hero, reduced }) {
  const { size, camera, gl, scene } = useThree()
  const aspect = size.width / size.height
  const n = pieces.length
  const L = useMemo(() => layoutFor(n, aspect), [n, aspect])

  const cards = useRef([])
  const heroRef = useRef()
  const rotundaRef = useRef()
  const rotundaMats = useRef([])
  const sizeRef = useRef(size)
  sizeRef.current = size

  const st = useRef({
    ringRot: 0, ringVel: 0, lastX: 0, lastT: 0, lastInteract: -10,
    focusT: 0, lastCss: -1, readout: -1, phase: null, activeId: undefined,
    look: new THREE.Vector3(0, 0, 0), pose: { x: 0, y: 0, z: 0, theta: 0 },
    pos: new THREE.Vector3(), tgt: new THREE.Vector3(),
  }).current

  // Geometrías compartidas por todas las tarjetas (liberadas al desmontar)
  const geo = useMemo(() => ({
    photo: curvedPlane(CARD_W, CARD_H, 0.1),
    frame: curvedPlane(CARD_W + 0.05, CARD_H + 0.05, 0.1),
  }), [])
  useEffect(() => () => { geo.photo.dispose(); geo.frame.dispose() }, [geo])

  const register = (i, key, obj) => {
    if (!cards.current[i]) cards.current[i] = { lift: 0 }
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
    if (L.portrait) return { x: 0, y: -0.02, z: 0.5, s: 1.05 }
    const z = 0.9
    const visW = 2 * Math.tan(THREE.MathUtils.degToRad(L.fov / 2)) * (camZ - z) * aspect
    return { x: visW * 0.19, y: -0.78, z, s: 1.45 }
  }, [L, aspect])

  /* ---------- Arrastre con momentum (solo en la rotonda) ---------- */
  useEffect(() => {
    const el = gl.domElement
    const down = (e) => {
      if (useUI.getState().phase !== 'rotunda') return
      interaction.dragging = true
      interaction.moved = 0
      st.lastX = e.clientX
      st.lastT = performance.now()
      st.ringVel = 0
    }
    const move = (e) => {
      if (!interaction.dragging) return
      const t = performance.now()
      const dx = e.clientX - st.lastX
      const d = (dx / sizeRef.current.width) * Math.PI * 1.1
      st.ringRot += d
      st.ringVel = d / Math.max(0.008, (t - st.lastT) / 1000)
      st.lastX = e.clientX
      st.lastT = t
      st.lastInteract = now()
      interaction.moved += Math.abs(dx)
      if (interaction.moved > 8 && useUI.getState().focusedId) useUI.getState().setFocused(null)
    }
    const up = () => {
      if (!interaction.dragging) return
      interaction.dragging = false
      if (performance.now() - st.lastT > 90) st.ringVel = 0 // soltó quieto: sin inercia
      st.ringVel = THREE.MathUtils.clamp(st.ringVel, -6, 6)
      st.lastInteract = now()
      // el clic sintético llega después del pointerup: limpiar en el siguiente tick
      setTimeout(() => { interaction.moved = 0 }, 0)
    }
    el.addEventListener('pointerdown', down)
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    return () => {
      el.removeEventListener('pointerdown', down)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
    }
  }, [gl, st])

  const select = (id) => {
    const ui = useUI.getState()
    st.lastInteract = now()
    // Vitrina: tocar una pieza lleva a su tarjeta en el catálogo
    goToCatalog(id)
  }

  /* ---------- Bucle principal: todo se escribe en refs, cero re-renders ---------- */
  useFrame((state, rawDt) => {
    const dt = Math.min(rawDt, 1 / 20)
    const ui = useUI.getState()

    // 1) Scroll amortiguado
    const prev = scrollState.progress
    const p = damp(prev, readScrollTarget(), reduced ? 14 : 5, dt)
    scrollState.progress = p
    scrollState.velocity = damp(scrollState.velocity, (p - prev) / Math.max(dt, 1e-4), 6, dt)

    if (scrollState.frameEl && Math.abs(p - st.lastCss) > 0.0004) {
      scrollState.frameEl.style.setProperty('--p', p.toFixed(4))
      st.lastCss = p
    }
    const pct = Math.round(p * 100)
    if (scrollState.readoutEl && pct !== st.readout) {
      scrollState.readoutEl.textContent = String(pct).padStart(3, '0')
      st.readout = pct
    }

    // 2) Actos
    const heroOut = smoothstep(0.05, ACT.heroEnd + 0.06, p)
    const entry = smoothstep(0.07, ACT.heroEnd + 0.08, p)
    const h = clamp01((p - ACT.heroEnd) / (ACT.helixEnd - ACT.heroEnd))
    const c = smoothstep(ACT.helixEnd, ACT.ringDone, p)
    const phase = phaseOf(p)
    if (phase !== st.phase) { st.phase = phase; ui.setPhase(phase) }

    // 3) Dinámica de la rotonda
    const focusIdx = phase === 'rotunda' && ui.focusedId ? pieces.findIndex((x) => x.id === ui.focusedId) : -1
    if (c < 0.001) {
      st.ringRot = wrapAngle(st.ringRot)
      st.ringVel = 0
    } else if (focusIdx >= 0 && !interaction.dragging) {
      const desired = -((focusIdx - (n - 1)) * TAU) / n
      const delta = wrapAngle(desired - st.ringRot)
      st.ringRot = damp(st.ringRot, st.ringRot + delta, reduced ? 14 : 4.5, dt)
      st.ringVel = 0
      st.lastInteract = now()
    } else if (!interaction.dragging) {
      st.ringRot += st.ringVel * dt
      st.ringVel *= Math.exp(-3.2 * dt) // fricción
      const idle = now() - st.lastInteract > 2.5
      if (phase === 'rotunda' && SHOWROOM.autoRotate && !reduced && idle && Math.abs(st.ringVel) < 0.05) {
        st.ringRot -= dt * 0.085
      }
    }

    // 4) Cámara: hélice -> rotonda -> foco
    st.focusT = damp(st.focusT, focusIdx >= 0 ? 1 : 0, reduced ? 14 : 4, dt)
    // En celular el "puntero" es el último toque: mover la cámara con él saca las tarjetas de la pantalla
    const sway = !reduced && !L.portrait
    const px = sway ? state.pointer.x : 0
    const py = sway ? state.pointer.y : 0
    const hz = L.helixR + L.helixDist
    const ry = L.portrait ? 0.75 + L.ringR * 0.18 : L.ringR * 0.5 + 0.9
    let cx = 0
    let cy = lerp(0.35, ry, c)
    let cz = lerp(hz, L.ringDist, c)
    let lx = 0
    let ly = lerp(0.02, L.portrait ? 0.1 : 0.3, c)
    let lz = 0
    if (st.focusT > 0.001) {
      const f = st.focusT
      const fz = L.ringR + L.helixDist * (L.portrait ? 1.08 : 0.95)
      cx = lerp(cx, 0, f); cy = lerp(cy, L.portrait ? 0.25 : 0.42, f); cz = lerp(cz, fz, f)
      lx = lerp(lx, L.portrait ? 0 : 0.62, f)
      ly = lerp(ly, L.portrait ? -0.62 : 0.06, f)
      lz = lerp(lz, L.ringR, f)
    }
    cx += px * 0.22 * (1 - st.focusT * 0.6)
    cy += py * 0.12
    const cl = reduced ? 14 : 6
    st.pos.set(cx, cy, cz)
    st.tgt.set(lx, ly, lz)
    state.camera.position.x = damp(state.camera.position.x, st.pos.x, cl, dt)
    state.camera.position.y = damp(state.camera.position.y, st.pos.y, cl, dt)
    state.camera.position.z = damp(state.camera.position.z, st.pos.z, cl, dt)
    st.look.x = damp(st.look.x, st.tgt.x, cl, dt)
    st.look.y = damp(st.look.y, st.tgt.y, cl, dt)
    st.look.z = damp(st.look.z, st.tgt.z, cl, dt)
    state.camera.lookAt(st.look)

    // Niebla relativa a la cámara: profundidad de campo barata
    if (scene.fog) {
      const d = state.camera.position.length()
      scene.fog.near = d * 1.05
      scene.fog.far = d + 14
    }

    // 5) Pieza héroe (Acto I)
    if (heroRef.current) {
      const g = heroRef.current
      g.visible = heroOut < 0.995
      g.position.set(heroBase.x, heroBase.y + heroOut * 3.6, heroBase.z - heroOut * 1.4)
      g.scale.setScalar(heroBase.s * (1 - heroOut * 0.3))
    }

    // 6) Rotonda (Acto III)
    if (rotundaRef.current) {
      rotundaRef.current.visible = c > 0.01
      for (const m of rotundaMats.current) m.opacity = c
    }

    // 7) Tarjetas: hélice paramétrica que converge en anillo
    const cam = state.camera.position
    const vel = reduced ? 0 : THREE.MathUtils.clamp(scrollState.velocity, -0.6, 0.6)
    let best = -1
    let bestF = 0
    for (let i = 0; i < n; i++) {
      const node = cards.current[i]
      if (!node?.group) continue
      const pose = cardPose(i, n, h, c, entry, st.ringRot, L, st.pose)
      node.lift = damp(node.lift, i === focusIdx ? 1 : 0, 5, dt)
      const y = pose.y + node.lift * 0.14

      const aY = 1 - smoothstep(2.2, 3.9, Math.abs(y))
      const alpha = entry * lerp(aY, 1, c)
      node.group.visible = alpha > 0.01
      if (!node.group.visible) continue

      node.group.position.set(pose.x, y, pose.z)
      const toCam = Math.atan2(cam.x - pose.x, cam.z - pose.z)
      const yaw = toCam + 0.32 * Math.sin(pose.theta) * (1 - 0.5 * c)
      const pitch = Math.atan2(y - cam.y, Math.hypot(cam.x - pose.x, cam.z - pose.z)) * 0.55 + vel * 0.45 * (1 - c)
      node.group.rotation.set(pitch, yaw, -vel * 0.22 * (1 - c), 'YXZ')

      // Punto focal frontal (Z máximo, y≈0 en la hélice)
      const front = Math.pow(Math.max(0, Math.cos(pose.theta)), 6) * Math.exp((-(y * y) / 0.5) * (1 - c))
      node.group.scale.setScalar(L.cardScale * (1 + front * 0.05 + node.lift * 0.1))
      if (node.photo) node.photo.opacity = alpha
      if (node.frame) {
        node.frame.opacity = alpha
        node.frame.emissiveIntensity = 0.04 + front * 0.75 + node.lift * 0.35
      }
      if (front > bestF) { bestF = front; best = i }
    }

    const active = phase === 'helix' && bestF > 0.55 && best >= 0 ? pieces[best].id : null
    if (active !== st.activeId) { st.activeId = active; ui.setActive(active) }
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

      {pieces.map((p, i) => (
        <CardNode key={p.id} product={p} index={i} geo={geo} register={register} onSelect={select} />
      ))}

      {/* Logo de la marca en el eje de la espiral */}
      <BrandEmblem L={L} reduced={reduced} />

      <Rotunda key={`${L.ringR}-${L.cardScale}`} L={L} groupRef={rotundaRef} matsRef={rotundaMats} />
    </>
  )
}
