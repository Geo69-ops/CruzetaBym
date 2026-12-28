import { useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { ACT, scrollState, smoothstep } from './journey'
import LogoModel from './LogoModel'

const { damp } = THREE.MathUtils

/**
 * Logo 3D de la marca en el eje de la espiral: aparece al entrar en la hélice,
 * gira despacio entre las piezas y acompaña todo el catálogo.
 * Es un objeto aparte: no altera la coreografía de las tarjetas.
 */
export default function BrandEmblem({ L, reduced }) {
  const group = useRef()
  const spin = useRef()
  const mats = useRef([])
  const alpha = useRef(0)
  const s = L.portrait ? 0.8 : 1

  useFrame((state, rawDt) => {
    const dt = Math.min(rawDt, 1 / 20)
    const g = group.current
    if (!g) return
    const p = scrollState.progress
    const entry = smoothstep(ACT.heroEnd - 0.02, ACT.heroEnd + 0.1, p)
    alpha.current = damp(alpha.current, entry, 5, dt)
    g.visible = alpha.current > 0.01
    if (!g.visible) return

    const t = state.clock.elapsedTime
    g.position.set(0, Math.sin(t * 0.6) * 0.06, 0)
    g.scale.setScalar(s * (0.9 + 0.1 * entry))
    if (spin.current) spin.current.rotation.y = reduced ? 0.4 : t * 0.5
    for (const m of mats.current) if (m) m.opacity = alpha.current
  })

  return (
    <group ref={group} visible={false}>
      <LogoModel ref={spin} registerMaterial={(i, m) => { mats.current[i] = m }} />
    </group>
  )
}
