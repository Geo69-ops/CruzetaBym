import { useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { useUI } from '../../store/ui'
import { ACT, scrollState, smoothstep } from './journey'
import LogoModel from './LogoModel'

const { damp } = THREE.MathUtils

/**
 * Logo 3D de la marca en el eje de la espiral: aparece al entrar en la hélice,
 * gira despacio entre las piezas y queda al centro de la rotonda.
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
    const c = smoothstep(ACT.helixEnd, ACT.ringDone, p)
    const focused = !!useUI.getState().focusedId && c > 0.5
    alpha.current = damp(alpha.current, entry * (focused ? 0 : 1), 5, dt)
    g.visible = alpha.current > 0.01
    if (!g.visible) return

    const t = state.clock.elapsedTime
    // En la hélice flota en el eje; en la rotonda se posa en el centro del anillo
    const yHelix = Math.sin(t * 0.6) * 0.06
    const yRing = L.floorY + (L.portrait ? 1.35 : 1.45) + Math.sin(t * 0.8) * 0.04
    g.position.set(0, yHelix + (yRing - yHelix) * c, 0)
    g.scale.setScalar(s * (0.9 + 0.1 * entry) * (1 + 0.2 * c))
    if (spin.current) spin.current.rotation.y = reduced ? 0.4 : t * 0.5
    for (const m of mats.current) if (m) m.opacity = alpha.current
  })

  return (
    <group ref={group} visible={false}>
      <LogoModel ref={spin} registerMaterial={(i, m) => { mats.current[i] = m }} />
    </group>
  )
}
