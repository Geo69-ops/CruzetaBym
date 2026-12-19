import { useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Sparkles } from '@react-three/drei'
import StudioEnvironment from './StudioEnvironment'
import LogoModel from './LogoModel'

function Spinning({ reduced }) {
  const ref = useRef()
  useFrame((s, dt) => {
    if (!ref.current || reduced) return
    ref.current.rotation.y += Math.min(dt, 1 / 20) * 0.6
    ref.current.position.y = Math.sin(s.clock.elapsedTime * 0.8) * 0.04
  })
  return <LogoModel ref={ref} rotation-y={0.4} />
}

// Logo 3D aislado (cierre de la página): fondo transparente, latón con brillantina
export default function LogoStage({ reduced = false, active = true }) {
  return (
    <Canvas
      dpr={[1, 2]}
      frameloop={active ? 'always' : 'never'}
      gl={{ alpha: true, antialias: true }}
      camera={{ position: [0, 0, 4.4], fov: 34 }}
      style={{ background: 'transparent' }}
    >
      <ambientLight intensity={0.8} />
      <directionalLight position={[3, 5, 4]} intensity={1.5} color="#FFF6E2" />
      <directionalLight position={[-4, 1, -3]} intensity={0.6} color="#F2D98C" />
      <StudioEnvironment />
      <Sparkles count={40} scale={[3, 3, 2]} size={2.4} speed={reduced ? 0 : 0.2} opacity={0.7} color="#C9A23A" />
      <Spinning reduced={reduced} />
    </Canvas>
  )
}
