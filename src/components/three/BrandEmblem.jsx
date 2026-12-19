import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { useUI } from '../../store/ui'
import { ACT, scrollState, smoothstep } from './journey'

const { damp } = THREE.MathUtils

// Cruz de la marca, extruida con bisel (latón pulido)
function crossGeometry() {
  const a = 0.09 // medio grosor del brazo
  const L = 0.62 // medio largo
  const s = new THREE.Shape()
  s.moveTo(-a, L); s.lineTo(a, L); s.lineTo(a, a); s.lineTo(L, a); s.lineTo(L, -a); s.lineTo(a, -a)
  s.lineTo(a, -L); s.lineTo(-a, -L); s.lineTo(-a, -a); s.lineTo(-L, -a); s.lineTo(-L, a); s.lineTo(-a, a); s.lineTo(-a, L)
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: true, bevelThickness: 0.035, bevelSize: 0.03, bevelSegments: 4, curveSegments: 4 })
  g.center()
  return g
}

// Logotipo "CRUZETA by M" dibujado con las mismas fuentes del sitio
function useWordmark() {
  const [tex, setTex] = useState(null)
  useEffect(() => {
    let alive = true
    let t = null
    const draw = async () => {
      try {
        await Promise.all([document.fonts.load('400 120px Fraunces'), document.fonts.load('130px "Pinyon Script"')])
      } catch { /* sin fuentes web: serif del sistema */ }
      const c = document.createElement('canvas')
      c.width = 1024
      c.height = 320
      const g = c.getContext('2d')
      g.textAlign = 'center'
      g.textBaseline = 'alphabetic'
      // CRUZETA con interletrado amplio
      g.font = '400 118px Fraunces, Georgia, serif'
      if ('letterSpacing' in g) g.letterSpacing = '18px'
      g.fillStyle = '#1E1B16'
      g.fillText('CRUZETA', 512, 170)
      if ('letterSpacing' in g) g.letterSpacing = '0px'
      // by M en dorado
      const grad = g.createLinearGradient(380, 190, 660, 300)
      grad.addColorStop(0, '#866619')
      grad.addColorStop(0.5, '#D9BC6E')
      grad.addColorStop(1, '#9A7622')
      g.fillStyle = grad
      g.font = '120px "Pinyon Script", cursive'
      g.fillText('by M', 520, 285)
      t = new THREE.CanvasTexture(c)
      t.colorSpace = THREE.SRGBColorSpace
      t.anisotropy = 8
      if (alive) setTex(t)
      else t.dispose()
    }
    draw()
    return () => { alive = false; t?.dispose() }
  }, [])
  return tex
}

/**
 * Emblema de la marca en el eje de la espiral: aparece al entrar en la hélice,
 * gira despacio entre las piezas y queda al centro de la rotonda.
 * Es un objeto aparte: no altera la coreografía de las tarjetas.
 */
export default function BrandEmblem({ L, reduced }) {
  const group = useRef()
  const cross = useRef()
  const word = useRef()
  const mats = useRef([])
  const tex = useWordmark()
  const geo = useMemo(crossGeometry, [])
  useEffect(() => () => geo.dispose(), [geo])
  const s = L.portrait ? 0.78 : 1
  const alpha = useRef(0)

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
    const yRing = L.floorY + (L.portrait ? 1.5 : 1.55) * s + Math.sin(t * 0.8) * 0.04
    g.position.set(0, yHelix + (yRing - yHelix) * c, 0)
    g.scale.setScalar(s * (0.9 + 0.1 * entry) * (1 + 0.25 * c))
    if (cross.current && !reduced) cross.current.rotation.y = t * 0.55
    if (word.current) word.current.rotation.y = reduced ? 0 : Math.sin(t * 0.35) * 0.32
    for (const m of mats.current) if (m) m.opacity = alpha.current
  })

  const reg = (i) => (m) => { mats.current[i] = m }

  return (
    <group ref={group} visible={false}>
      <mesh ref={cross} geometry={geo} position-y={0.55}>
        <meshStandardMaterial ref={reg(0)} color="#C9A23A" metalness={1} roughness={0.18} emissive="#E9D08A" emissiveIntensity={0.12} envMapIntensity={1.8} transparent />
      </mesh>
      <mesh position-y={0.55}>
        <sphereGeometry args={[0.1, 32, 32]} />
        <meshStandardMaterial ref={reg(1)} color="#F3E3B0" metalness={1} roughness={0.1} emissive="#E9D08A" emissiveIntensity={0.35} transparent />
      </mesh>
      <group ref={word} position-y={-0.38}>
        {tex && (
          <>
            <mesh>
              <planeGeometry args={[2.3, 0.72]} />
              <meshBasicMaterial ref={reg(2)} map={tex} transparent toneMapped={false} depthWrite={false} />
            </mesh>
            {/* Reverso legible al girar */}
            <mesh rotation-y={Math.PI}>
              <planeGeometry args={[2.3, 0.72]} />
              <meshBasicMaterial ref={reg(3)} map={tex} transparent toneMapped={false} depthWrite={false} />
            </mesh>
          </>
        )}
      </group>
    </group>
  )
}
