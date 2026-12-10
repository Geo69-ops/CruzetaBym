import { Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import { Float, PresentationControls } from '@react-three/drei'
import ShadowBlob from './ShadowBlob'
import { ProductObject } from './pieces'
import StudioEnvironment from './StudioEnvironment'
import { useReducedMotion } from '../../hooks/useMedia'

// Visor 3D del modal de detalle
export default function ModelViewer({ product }) {
  const reduced = useReducedMotion()
  return (
    <Canvas dpr={[1, 1.75]} camera={{ position: [0, 0.35, 3.1], fov: 34 }} className="!absolute inset-0 touch-none">
      <color attach="background" args={['#F3F1EC']} />
      <ambientLight intensity={0.5} />
      <directionalLight position={[3, 5, 4]} intensity={1.1} color="#FFF4E0" />
      <StudioEnvironment />
      <Suspense fallback={null}>
        <PresentationControls global snap={false} cursor speed={1.5} polar={[-0.4, 0.5]} azimuth={[-Infinity, Infinity]}>
          <Float enabled={!reduced} speed={1.3} rotationIntensity={0.15} floatIntensity={0.3} floatingRange={[0, 0.05]}>
            <group position-y={-0.6}>
              <ProductObject product={product} />
            </group>
          </Float>
        </PresentationControls>
      </Suspense>
      <group position-y={-0.62}><ShadowBlob size={1.6} opacity={0.8} /></group>
    </Canvas>
  )
}
