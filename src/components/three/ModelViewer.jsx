import { Suspense, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Float, PresentationControls, Sparkles } from '@react-three/drei'
import ShadowBlob from './ShadowBlob'
import { ProductObject } from './pieces'
import StudioEnvironment from './StudioEnvironment'
import { useReducedMotion } from '../../hooks/useMedia'

// Giro continuo tipo vitrina (se suma al arrastre de PresentationControls)
function Turntable({ children, speed = 0.45, paused }) {
  const ref = useRef()
  useFrame((_, dt) => { if (!paused && ref.current) ref.current.rotation.y += dt * speed })
  return <group ref={ref}>{children}</group>
}

// Visor 3D del modal de detalle
export default function ModelViewer({ product }) {
  const reduced = useReducedMotion()
  return (
    <Canvas dpr={[1, 2]} camera={{ position: [0, 0.35, 3.1], fov: 34 }} className="!absolute inset-0 touch-none">
      <color attach="background" args={['#F2ECDF']} />
      <ambientLight intensity={0.75} />
      <directionalLight position={[3, 5, 4]} intensity={1.6} color="#FFF6E2" />
      <directionalLight position={[-4, 2, -3]} intensity={0.8} color="#F2D98C" />
      <Sparkles count={40} scale={[3, 2.2, 2]} size={2.4} speed={reduced ? 0 : 0.2} opacity={0.7} color="#C9A23A" />
      <StudioEnvironment />
      <Suspense fallback={null}>
        <PresentationControls global snap={false} cursor speed={1.5} polar={[-0.4, 0.5]} azimuth={[-Infinity, Infinity]}>
          <Float enabled={!reduced} speed={1.3} rotationIntensity={0.15} floatIntensity={0.3} floatingRange={[0, 0.05]}>
            <group position-y={-0.6}>
              <Turntable paused={reduced}><ProductObject product={product} /></Turntable>
            </group>
          </Float>
        </PresentationControls>
      </Suspense>
      <group position-y={-0.62}><ShadowBlob size={1.6} opacity={0.8} /></group>
    </Canvas>
  )
}
