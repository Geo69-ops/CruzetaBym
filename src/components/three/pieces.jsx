import { Suspense, useLayoutEffect, useMemo } from 'react'
import * as THREE from 'three'
import { useThree } from '@react-three/fiber'
import { RoundedBox, useGLTF, useTexture } from '@react-three/drei'
import SafeBoundary from './SafeBoundary'
import ReliefPiece from './ReliefPiece'

// Todas las piezas se normalizan a ~1.1 u de alto, apoyadas en y=0.
const BRASS = { color: '#C9A227', metalness: 1, roughness: 0.28, envMapIntensity: 1.2 }
const LEATHER = { roughness: 0.62, metalness: 0 }

/* -------------------- Placeholders estilizados -------------------- */
function Bag() {
  return (
    <group>
      <RoundedBox args={[0.92, 0.64, 0.32]} radius={0.07} smoothness={5} position={[0, 0.34, 0]}>
        <meshStandardMaterial color="#B5895B" {...LEATHER} />
      </RoundedBox>
      <RoundedBox args={[0.94, 0.28, 0.34]} radius={0.06} smoothness={5} position={[0, 0.55, 0.004]}>
        <meshStandardMaterial color="#9E7449" {...LEATHER} />
      </RoundedBox>
      <mesh position={[0, 0.66, 0]}>
        <torusGeometry args={[0.27, 0.022, 16, 64, Math.PI]} />
        <meshStandardMaterial color="#7E5A37" {...LEATHER} />
      </mesh>
      <mesh position={[0, 0.44, 0.176]} rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.045, 0.045, 0.02, 32]} />
        <meshStandardMaterial {...BRASS} />
      </mesh>
    </group>
  )
}

function Backpack() {
  return (
    <group>
      <RoundedBox args={[0.72, 0.92, 0.36]} radius={0.12} smoothness={5} position={[0, 0.47, 0]}>
        <meshStandardMaterial color="#C9B79C" {...LEATHER} />
      </RoundedBox>
      <RoundedBox args={[0.52, 0.36, 0.12]} radius={0.05} smoothness={4} position={[0, 0.32, 0.21]}>
        <meshStandardMaterial color="#B19C7E" {...LEATHER} />
      </RoundedBox>
      <mesh position={[0, 0.52, 0.272]}>
        <boxGeometry args={[0.46, 0.012, 0.01]} />
        <meshStandardMaterial {...BRASS} />
      </mesh>
      <mesh position={[0, 0.93, 0]}>
        <torusGeometry args={[0.1, 0.018, 12, 48, Math.PI]} />
        <meshStandardMaterial color="#8A7458" {...LEATHER} />
      </mesh>
    </group>
  )
}

function Necklace() {
  const chain = useMemo(() => {
    const pts = []
    for (let i = 0; i <= 64; i++) {
      const t = (i / 64) * Math.PI * 2
      pts.push(new THREE.Vector3(Math.sin(t) * 0.34, -Math.cos(t) * 0.42 - Math.pow(Math.cos(t / 2), 8) * 0.06, 0))
    }
    return new THREE.CatmullRomCurve3(pts, true)
  }, [])
  return (
    <group position={[0, 0.62, 0]} rotation-x={-0.12}>
      <mesh>
        <tubeGeometry args={[chain, 160, 0.011, 8, true]} />
        <meshStandardMaterial {...BRASS} />
      </mesh>
      <mesh position={[0, -0.52, 0.01]}>
        <icosahedronGeometry args={[0.075, 1]} />
        <meshStandardMaterial {...BRASS} roughness={0.18} flatShading />
      </mesh>
    </group>
  )
}

function Bracelet() {
  const beads = useMemo(() => Array.from({ length: 14 }, (_, i) => (i / 14) * Math.PI * 2), [])
  return (
    <group position={[0, 0.34, 0]} rotation={[1.15, 0, 0.18]}>
      <mesh>
        <torusGeometry args={[0.27, 0.026, 24, 96]} />
        <meshStandardMaterial {...BRASS} />
      </mesh>
      <group position-z={0.075} rotation-z={0.3}>
        <mesh>
          <torusGeometry args={[0.28, 0.022, 20, 96]} />
          <meshStandardMaterial color="#6E4B2E" {...LEATHER} />
        </mesh>
        {beads.map((a, i) => (
          <mesh key={i} position={[Math.cos(a) * 0.28, Math.sin(a) * 0.28, 0]}>
            <sphereGeometry args={[i % 7 === 0 ? 0.042 : 0.03, 20, 16]} />
            <meshStandardMaterial {...(i % 7 === 0 ? BRASS : { color: '#7A5434', roughness: 0.5 })} />
          </mesh>
        ))}
      </group>
    </group>
  )
}

function Strap() {
  const curve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.42, 0.95, 0), new THREE.Vector3(-0.18, 0.55, 0.12), new THREE.Vector3(0.22, 0.62, -0.1),
        new THREE.Vector3(0.35, 0.3, 0.08), new THREE.Vector3(0.05, 0.1, 0),
      ]),
    [],
  )
  return (
    <group>
      <mesh scale={[1, 1, 1]}>
        <tubeGeometry args={[curve, 120, 0.035, 10, false]} />
        <meshStandardMaterial color="#A3392F" {...LEATHER} />
      </mesh>
      {[curve.getPoint(0), curve.getPoint(1)].map((p, i) => (
        <mesh key={i} position={p} rotation-y={Math.PI / 2}>
          <torusGeometry args={[0.06, 0.012, 12, 40]} />
          <meshStandardMaterial {...BRASS} />
        </mesh>
      ))}
    </group>
  )
}

const KINDS = { bolso: Bag, mochila: Backpack, collar: Necklace, pulsera: Bracelet, strap: Strap }
export function Placeholder({ kind = 'bolso' }) {
  const C = KINDS[kind] || Bag
  return <C />
}

/* -------------------- Modelo .glb (Draco) -------------------- */
export function GLBModel({ url, size = 1.1 }) {
  const { scene } = useGLTF(url, true) // true = decoder Draco (CDN gstatic)
  const obj = useMemo(() => {
    const s = scene.clone(true)
    const box = new THREE.Box3().setFromObject(s)
    const dim = box.getSize(new THREE.Vector3())
    const k = size / Math.max(dim.x, dim.y, dim.z, 1e-3)
    const c = box.getCenter(new THREE.Vector3())
    s.scale.setScalar(k)
    s.position.set(-c.x * k, -box.min.y * k, -c.z * k)
    s.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false } })
    const g = new THREE.Group()
    g.add(s)
    return g
  }, [scene, size])
  return <primitive object={obj} />
}

/* -------------------- Marco editorial con fotografía -------------------- */
const FW = 0.8
const FH = 1.0
export function PhotoFrame({ url }) {
  const tex = useTexture(url)
  const maxAniso = useThree((s) => s.gl.capabilities.getMaxAnisotropy())
  useLayoutEffect(() => {
    tex.colorSpace = THREE.SRGBColorSpace
    tex.anisotropy = Math.min(16, maxAniso)
    const img = tex.image
    if (img?.width) {
      const ia = img.width / img.height
      const fa = FW / FH
      if (ia > fa) { tex.repeat.set(fa / ia, 1); tex.offset.set((1 - fa / ia) / 2, 0) }
      else { tex.repeat.set(1, ia / fa); tex.offset.set(0, (1 - ia / fa) / 2) }
    }
    tex.needsUpdate = true
  }, [tex, maxAniso])
  return (
    <group position={[0, FH / 2 + 0.1, 0]} rotation-x={-0.04}>
      <mesh position-z={-0.035}>
        <boxGeometry args={[FW + 0.12, FH + 0.12, 0.03]} />
        <meshStandardMaterial {...BRASS} roughness={0.35} />
      </mesh>
      <mesh position-z={-0.012}>
        <boxGeometry args={[FW + 0.07, FH + 0.07, 0.03]} />
        <meshStandardMaterial color="#FBF7EE" roughness={0.6} />
      </mesh>
      <mesh position-z={0.005}>
        <planeGeometry args={[FW, FH]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
    </group>
  )
}

/* -------------------- Selector con fallback inteligente -------------------- */
// .glb  →  placeholder:tipo  →  foto en marco  →  geometría por categoría
export function ProductObject({ product }) {
  const fallback = <Placeholder kind={product.kind} />
  let content
  if (product.model?.type === 'glb') content = <GLBModel url={product.model.url} />
  else if (product.model?.type === 'relief') content = <ReliefPiece relief={product.model} />
  else if (product.model?.type === 'placeholder') content = <Placeholder kind={product.model.kind} />
  else if (product.imagen) content = <PhotoFrame url={product.imagen} />
  else content = fallback

  return (
    <SafeBoundary fallback={fallback} resetKey={`${product.id}-${product.model?.url}-${product.imagen}`}>
      <Suspense fallback={fallback}>{content}</Suspense>
    </SafeBoundary>
  )
}
