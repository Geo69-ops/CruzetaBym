import { forwardRef, useMemo } from 'react'
import * as THREE from 'three'

// Sombra de contacto "horneada": textura radial, costo ~0 y estable en cualquier GPU.
let cached
function getTexture() {
  if (cached) return cached
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const g = c.getContext('2d')
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  grd.addColorStop(0, 'rgba(92,70,32,0.55)')
  grd.addColorStop(0.45, 'rgba(92,70,32,0.22)')
  grd.addColorStop(1, 'rgba(92,70,32,0)')
  g.fillStyle = grd
  g.fillRect(0, 0, 128, 128)
  cached = new THREE.CanvasTexture(c)
  return cached
}

const ShadowBlob = forwardRef(function ShadowBlob({ size = 1, opacity = 1, y = 0.002 }, ref) {
  const map = useMemo(getTexture, [])
  return (
    <mesh rotation-x={-Math.PI / 2} position-y={y} renderOrder={1}>
      <planeGeometry args={[size, size]} />
      <meshBasicMaterial ref={ref} map={map} transparent opacity={opacity} depthWrite={false} toneMapped={false} />
    </mesh>
  )
})

export default ShadowBlob
