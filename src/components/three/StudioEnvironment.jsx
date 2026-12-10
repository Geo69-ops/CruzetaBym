import { Environment, Lightformer } from '@react-three/drei'
import { SHOWROOM } from '../../config/store'

// Estudio frío: softboxes rectangulares + aro especular. Sin descargar HDR.
export default function StudioEnvironment() {
  if (SHOWROOM.envPreset) return <Environment preset={SHOWROOM.envPreset} environmentIntensity={0.8} />
  return (
    <Environment resolution={256} frames={1}>
      <color attach="background" args={['#F4EEE2']} />
      {/* Softbox cenital */}
      <Lightformer form="rect" intensity={2.6} color="#FFF8EA" position={[0, 6, 1]} rotation-x={Math.PI / 2} scale={[10, 3, 1]} />
      {/* Strip laterales (cortes especulares en metal) */}
      <Lightformer form="rect" intensity={2.2} color="#FFFFFF" position={[-5, 1.5, 2]} rotation-y={Math.PI / 2} scale={[0.6, 6, 1]} />
      <Lightformer form="rect" intensity={1.4} color="#FFF1D2" position={[5, 1.5, 2]} rotation-y={-Math.PI / 2} scale={[0.6, 6, 1]} />
      {/* Calidez de latón, muy contenida */}
      <Lightformer form="rect" intensity={0.6} color="#F2D98C" position={[0, -2, 6]} scale={[8, 1, 1]} />
      <Lightformer form="ring" intensity={1.8} color="#FFFFFF" position={[0, 2, 8]} scale={2.5} />
    </Environment>
  )
}
