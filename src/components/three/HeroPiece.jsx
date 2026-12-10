import { forwardRef, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { Float, useCursor } from '@react-three/drei'
import * as THREE from 'three'
import ShadowBlob from './ShadowBlob'
import { ProductObject } from './pieces'
import { interaction } from './journey'

const damp = THREE.MathUtils.damp

// Acto I: la pieza destacada flota sobre un pedestal de grafito con micro-paralaje al puntero.
const HeroPiece = forwardRef(function HeroPiece({ product, reduced, onSelect }, ref) {
  const tilt = useRef()
  const spin = useRef()
  const [hovered, setHovered] = useState(false)
  useCursor(hovered)

  useFrame((state, dt) => {
    if (!tilt.current) return
    const px = reduced ? 0 : state.pointer.x
    const py = reduced ? 0 : state.pointer.y
    // Física amortiguada (lambda 4): peso de cámara de cine
    tilt.current.rotation.y = damp(tilt.current.rotation.y, px * 0.45, 4, dt)
    tilt.current.rotation.x = damp(tilt.current.rotation.x, -py * 0.14, 4, dt)
    if (!reduced && spin.current) spin.current.rotation.y += dt * 0.12
  })

  return (
    <group ref={ref}>
      {/* Pedestal */}
      <ShadowBlob size={2.2} opacity={0.9} y={-0.002} />
      <mesh position-y={-0.06}>
        <cylinderGeometry args={[0.68, 0.72, 0.12, 96]} />
        <meshStandardMaterial color="#141417" metalness={0.6} roughness={0.32} envMapIntensity={1.2} />
      </mesh>
      <mesh position-y={0.001} rotation-x={Math.PI / 2}>
        <torusGeometry args={[0.68, 0.006, 12, 128]} />
        <meshStandardMaterial color="#C9A227" metalness={1} roughness={0.22} emissive="#C9A227" emissiveIntensity={0.35} />
      </mesh>

      <group
        ref={tilt}
        onClick={(e) => {
          e.stopPropagation()
          if (e.delta > 8 || interaction.moved > 8) return
          onSelect?.(product.id)
        }}
        onPointerOver={(e) => { e.stopPropagation(); setHovered(true) }}
        onPointerOut={() => setHovered(false)}
      >
        <Float enabled={!reduced} speed={1.2} rotationIntensity={0.18} floatIntensity={0.4} floatingRange={[0.02, 0.1]}>
          <group ref={spin} position-y={0.04}>
            <ProductObject product={product} />
          </group>
        </Float>
      </group>
    </group>
  )
})

export default HeroPiece
