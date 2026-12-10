import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { useThree } from '@react-three/fiber'
import { useCursor } from '@react-three/drei'
import { toDirectImageUrl } from '../../utils/drive'
import { CARD_W, CARD_H, interaction } from './journey'

// Plano 4:5 con curvatura cilíndrica sutil (bordes hacia el espectador)
export function curvedPlane(w, h, bend = 0.1, seg = 24) {
  const g = new THREE.PlaneGeometry(w, h, seg, 1)
  const pos = g.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i)
    pos.setZ(i, bend * x * x)
  }
  g.computeVertexNormals()
  return g
}

// Recorte tipo object-fit: cover
function coverCrop(tex) {
  const img = tex.image
  if (!img?.width) return
  const ia = img.width / img.height
  const fa = CARD_W / CARD_H
  if (ia > fa) { tex.repeat.set(fa / ia, 1); tex.offset.set((1 - fa / ia) / 2, 0) }
  else { tex.repeat.set(1, ia / fa); tex.offset.set(0, (1 - ia / fa) / 2) }
}

// Equivalente 3D de <SafeImg>: si la foto real no carga, rótulo editorial de la categoría.
function labelTexture(label = '') {
  const c = document.createElement('canvas')
  c.width = 512
  c.height = 640
  const g = c.getContext('2d')
  g.fillStyle = '#F2ECDF'
  g.fillRect(0, 0, 512, 640)
  g.fillStyle = 'rgba(30,27,22,0.45)'
  g.font = 'italic 44px Fraunces, Georgia, serif'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillText(label, 256, 320)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

// Caché de fotos del showroom: al cambiar de filtro las tarjetas se desmontan, pero sus
// texturas se conservan (son pocas). Volver a un filtro es instantáneo, sin re-descargar
// ni re-decodificar, y una descarga fallida se reintenta antes de mostrar el rótulo.
const texCache = new Map() // url -> Promise<THREE.Texture>

function loadTexture(url, gl) {
  if (texCache.has(url)) return texCache.get(url)
  const attempt = (n) => new Promise((resolve, reject) => {
    const loader = new THREE.TextureLoader()
    loader.setCrossOrigin('anonymous')
    loader.load(url, resolve, undefined, (err) => (n > 0 ? setTimeout(() => attempt(n - 1).then(resolve, reject), 1200) : reject(err)))
  })
  const p = attempt(2).then((t) => {
    t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy())
    t.generateMipmaps = true
    t.minFilter = THREE.LinearMipmapLinearFilter
    coverCrop(t)
    t.needsUpdate = true
    return t
  })
  p.catch(() => texCache.delete(url)) // permite reintentar en el próximo montaje
  texCache.set(url, p)
  return p
}

function useCardTexture(url, label) {
  const gl = useThree((s) => s.gl)
  const [tex, setTex] = useState(null)
  useEffect(() => {
    let alive = true
    let fallbackTex = null
    const fallback = () => { fallbackTex = labelTexture(label); if (alive) setTex(fallbackTex) }
    if (!url) { fallback(); return () => { alive = false; fallbackTex?.dispose() } }
    loadTexture(url, gl).then((t) => { if (alive) setTex(t) }, () => { if (alive) fallback() })
    return () => { alive = false; fallbackTex?.dispose() }
  }, [url, label, gl])
  return tex
}

/**
 * Nodo de producto: tarjeta curva con la fotografía real + marco metálico especular.
 * La pose la escribe el controlador de Scene en cada frame (sin re-renders).
 */
export default function CardNode({ product, index, geo, register, onSelect }) {
  const photoMat = useRef(null)
  const url = product.imagen ? toDirectImageUrl(product.imagen, typeof window !== 'undefined' && window.innerWidth < 768 ? 820 : 1200) : ''
  const tex = useCardTexture(url, product.categoria)
  // El shader se compiló sin mapa mientras cargaba: forzar recompilación al llegar la foto
  useEffect(() => { if (photoMat.current) photoMat.current.needsUpdate = true }, [tex])
  const [hovered, setHovered] = useState(false)
  useCursor(hovered)

  return (
    <group
      ref={(g) => register(index, 'group', g)}
      onClick={(e) => {
        e.stopPropagation()
        if (e.delta > 8 || interaction.moved > 8) return
        onSelect(product.id)
      }}
      onPointerOver={(e) => { e.stopPropagation(); setHovered(true) }}
      onPointerOut={() => setHovered(false)}
    >
      {/* Marco: latón oscurecido que se enciende al pasar por el punto focal */}
      <mesh geometry={geo.frame} position-z={-0.012}>
        <meshStandardMaterial
          ref={(m) => register(index, 'frame', m)}
          color="#C9A23A"
          metalness={1}
          roughness={0.24}
          emissive="#E9D08A"
          emissiveIntensity={0.05}
          envMapIntensity={1.6}
          transparent
        />
      </mesh>
      <mesh geometry={geo.photo}>
        <meshBasicMaterial
          ref={(m) => { photoMat.current = m; register(index, 'photo', m) }}
          map={tex}
          color={tex ? '#ffffff' : '#F2ECDF'}
          toneMapped={false}
          transparent
        />
      </mesh>
    </group>
  )
}
