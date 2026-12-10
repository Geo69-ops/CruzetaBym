import { Environment, Lightformer } from '@react-three/drei'
import { SHOWROOM } from '../../config/store'

// Iluminación de estudio sin descargar HDR (0 dependencias externas).
export default function StudioEnvironment() {
  if (SHOWROOM.envPreset) return <Environment preset={SHOWROOM.envPreset} environmentIntensity={0.8} />
  return (
    <Environment resolution={256} frames={1}>
      <color attach="background" args={['#F3F1EC']} />
      <Lightformer form="rect" intensity={2.2} color="#FFF6E6" position={[0, 6, 2]} rotation-x={Math.PI / 2} scale={[10, 4, 1]} />
      <Lightformer form="rect" intensity={1.4} color="#FFFFFF" position={[-6, 2, 3]} rotation-y={Math.PI / 2} scale={[6, 3, 1]} />
      <Lightformer form="rect" intensity={1.1} color="#F7E7C1" position={[6, 2, 3]} rotation-y={-Math.PI / 2} scale={[6, 3, 1]} />
      <Lightformer form="ring" intensity={1.6} color="#FFFFFF" position={[0, 2, 8]} scale={3} />
    </Environment>
  )
}
