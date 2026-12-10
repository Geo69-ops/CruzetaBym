import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { Float, PresentationControls, useCursor } from '@react-three/drei'
import ShadowBlob from './ShadowBlob'
import { easing } from 'maath'
import { ProductObject } from './pieces'
import StudioEnvironment from './StudioEnvironment'
import { SHOWROOM } from '../../config/store'

export const PEDESTAL_H = 0.9
const TAU = Math.PI * 2
const STONE = '#E2D9C8'

export const ringRadius = (n) => (n <= 3 ? 2.3 : n <= 5 ? 2.8 : 3.3)

/* -------------------- Arquitectura: galería boutique -------------------- */
function Room({ radius }) {
  const niches = useMemo(() => Array.from({ length: 9 }, (_, i) => -Math.PI / 2 + (i / 8) * Math.PI), [])
  return (
    <group>
      {/* Piso */}
      <mesh rotation-x={-Math.PI / 2} position-y={-0.001}>
        <circleGeometry args={[18, 64]} />
        <meshStandardMaterial color="#EFEBE3" roughness={1} />
      </mesh>
      {/* Plataforma circular */}
      <mesh position-y={0.04}>
        <cylinderGeometry args={[radius + 0.95, radius + 1.0, 0.08, 96]} />
        <meshStandardMaterial color={STONE} roughness={0.9} />
      </mesh>
      <mesh position-y={0.081} rotation-x={-Math.PI / 2}>
        <ringGeometry args={[radius + 0.9, radius + 0.93, 128]} />
        <meshStandardMaterial color="#C9A227" metalness={1} roughness={0.35} />
      </mesh>
      {/* Muro curvo */}
      <mesh position={[0, 4, 0]}>
        <cylinderGeometry args={[11, 11, 8, 96, 1, true]} />
        <meshStandardMaterial color="#F3F1EC" roughness={1} side={THREE.BackSide} />
      </mesh>
      {/* Nichos arqueados */}
      {niches.map((a, i) => (
        <group key={i} rotation-y={a + Math.PI} >
          <group position={[0, 0, 10.9]} rotation-y={Math.PI}>
            <mesh position-y={2.1}>
              <planeGeometry args={[1.6, 4.2]} />
              <meshStandardMaterial color="#ECE7DD" roughness={1} />
            </mesh>
            <mesh position-y={4.2}>
              <circleGeometry args={[0.8, 48, 0, Math.PI]} />
              <meshStandardMaterial color="#ECE7DD" roughness={1} />
            </mesh>
          </group>
        </group>
      ))}
    </group>
  )
}

function Pedestal() {
  return (
    <group>
      <ShadowBlob size={1.9} opacity={0.9} />
      <mesh position-y={PEDESTAL_H / 2}>
        <cylinderGeometry args={[0.5, 0.56, PEDESTAL_H, 64]} />
        <meshStandardMaterial color={STONE} roughness={0.85} />
      </mesh>
      <mesh position-y={PEDESTAL_H} rotation-x={Math.PI / 2}>
        <torusGeometry args={[0.5, 0.008, 12, 96]} />
        <meshStandardMaterial color="#C9A227" metalness={1} roughness={0.3} />
      </mesh>
    </group>
  )
}

/* -------------------- Estación: pedestal + pieza -------------------- */
function Station({ product, angle, radius, focused, onSelect, reduced }) {
  const [hovered, setHovered] = useState(false)
  const scaleRef = useRef()
  useCursor(hovered && !focused)

  useFrame((_, dt) => {
    const s = focused ? 1.06 : hovered ? 1.05 : 1
    easing.damp3(scaleRef.current.scale, [s, s, s], 0.25, dt)
  })

  return (
    <group rotation-y={angle}>
      <group position={[0, 0.08, radius]}>
        <Pedestal />
        <ShadowBlob size={0.9} opacity={0.5} y={PEDESTAL_H + 0.003} />
        <group
          ref={scaleRef}
          position-y={PEDESTAL_H + 0.02}
          onClick={(e) => { e.stopPropagation(); onSelect() }}
          onPointerOver={(e) => { e.stopPropagation(); setHovered(true) }}
          onPointerOut={() => setHovered(false)}
        >
          <PresentationControls
            enabled={focused}
            global={focused}
            cursor={focused}
            snap
            speed={1.4}
            polar={[-0.25, 0.35]}
            azimuth={[-Math.PI, Math.PI]}
            config={{ mass: 1, tension: 170, friction: 26 }}
          >
            <Float enabled={!reduced} speed={1.4} rotationIntensity={0.2} floatIntensity={0.35} floatingRange={[0, 0.07]}>
              <ProductObject product={product} />
            </Float>
          </PresentationControls>
        </group>
      </group>
    </group>
  )
}

/* -------------------- Vitrina giratoria -------------------- */
function Ring({ pieces, focusedIndex, onSelect, reduced }) {
  const group = useRef()
  const target = useRef(0)
  const n = pieces.length
  const step = TAU / Math.max(n, 1)
  const radius = ringRadius(n)

  useEffect(() => {
    if (focusedIndex < 0) return
    const desired = -focusedIndex * step
    const cur = target.current
    const d = ((((desired - cur) % TAU) + TAU * 1.5) % TAU) - Math.PI
    target.current = cur + d
  }, [focusedIndex, step])

  useFrame((_, dt) => {
    if (focusedIndex < 0 && SHOWROOM.autoRotate && !reduced) target.current -= dt * 0.07
    easing.damp(group.current.rotation, 'y', target.current, reduced ? 0.01 : 0.6, dt)
  })

  return (
    <group ref={group}>
      {pieces.map((p, i) => (
        <Station key={p.id} product={p} angle={i * step} radius={radius}
          focused={i === focusedIndex} onSelect={() => onSelect(p.id)} reduced={reduced} />
      ))}
    </group>
  )
}

/* -------------------- Cámara con zoom/paneo suave -------------------- */
function CameraRig({ radius, focused, reduced }) {
  const { camera, size, pointer } = useThree()
  const look = useRef(new THREE.Vector3(0, 0.9, 0))
  const portrait = size.width / size.height < 0.85

  useEffect(() => {
    camera.fov = portrait ? 44 : 36
    camera.updateProjectionMatrix()
  }, [camera, portrait])

  useFrame((_, dt) => {
    const t = reduced ? 0.01 : 0.7
    let pos, tgt
    if (focused) {
      pos = portrait ? [0, 1.9, radius + 4.6] : [0, 1.7, radius + 3.4]
      tgt = portrait ? [0, 0.75, radius] : [0.7, 1.4, radius]
    } else {
      const px = reduced ? 0 : pointer.x * 0.5
      const py = reduced ? 0 : pointer.y * 0.25
      pos = portrait ? [px, 2.6 + py, radius + 8.2] : [px, 2.3 + py, radius + 6]
      tgt = [0, 0.95, 0]
    }
    easing.damp3(camera.position, pos, t, dt)
    easing.damp3(look.current, tgt, t, dt)
    camera.lookAt(look.current)
  })
  return null
}

export default function Scene({ pieces, focusedId, onSelect, reduced }) {
  const focusedIndex = pieces.findIndex((p) => p.id === focusedId)
  const radius = ringRadius(pieces.length)
  return (
    <>
      <color attach="background" args={['#F3F1EC']} />
      <fog attach="fog" args={['#F3F1EC', 9, 24]} />
      <hemisphereLight args={['#FFFFFF', '#D9CFBD', 0.75]} />
      <ambientLight intensity={0.35} />
      <directionalLight position={[5, 7, 4]} intensity={1.6} color="#FFF4E0" />
      <spotLight position={[0, 6, radius + 2]} angle={0.45} penumbra={0.9} intensity={18} color="#FFF1D6" />
      <StudioEnvironment />
      <Room radius={radius} />
      <Ring pieces={pieces} focusedIndex={focusedIndex} onSelect={onSelect} reduced={reduced} />
      <CameraRig radius={radius} focused={focusedIndex >= 0} reduced={reduced} />
    </>
  )
}
