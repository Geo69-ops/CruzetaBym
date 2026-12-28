import { useEffect, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { PerformanceMonitor } from '@react-three/drei'
import Projection from './Projection'
import { useIsMobile } from '../../hooks/useMedia'

// Lienzo de la sala de proyección. Se detiene cuando no está a la vista.
export default function Showroom({ running, ...props }) {
  const mobile = useIsMobile()
  const top = mobile ? 1.75 : 2
  const [dpr, setDpr] = useState(top)
  useEffect(() => setDpr(top), [top])
  return (
    <Canvas
      dpr={[1, dpr]}
      frameloop={running ? 'always' : 'never'}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      camera={{ position: [0, 0, 11.2], fov: 30, near: 0.1, far: 40 }}
      style={{ position: 'absolute', inset: 0, touchAction: 'pan-y' }}
      aria-hidden="true"
    >
      <PerformanceMonitor onDecline={() => setDpr(1.25)} />
      <Projection {...props} />
    </Canvas>
  )
}
