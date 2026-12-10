import { useEffect, useLayoutEffect, useMemo } from 'react'
import * as THREE from 'three'
import { useThree } from '@react-three/fiber'
import { useTexture } from '@react-three/drei'

// ------------------------------------------------------------------
//  Relieve 3D a partir de la foto del producto.
//  Cada pieza tiene un recorte sin fondo (RGBA) y un mapa de volumen generado
//  desde su silueta (scripts/reliefs.py). Aquí se construye un cuerpo cerrado:
//  frente abombado + espalda simétrica que se unen en el contorno, con normales
//  calculadas del mapa de volumen para que la luz y el brillo dorado lo modelen.
// ------------------------------------------------------------------
const SEG_X = 112
const SEG_Y = 140

function reliefMaterial({ map, depth, sign, bulge, size, texel }) {
  const m = new THREE.MeshStandardMaterial({
    map,
    alphaTest: 0.5,
    roughness: sign > 0 ? 0.34 : 0.6,
    metalness: 0.12,
    envMapIntensity: sign > 0 ? 1.25 : 0.55,
    side: sign > 0 ? THREE.FrontSide : THREE.BackSide,
    color: sign > 0 ? '#ffffff' : '#cfc5b4', // la espalda, en sombra suave
  })
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, {
      uDepth: { value: depth },
      uBulge: { value: bulge },
      uSign: { value: sign },
      uSize: { value: size },
      uTexel: { value: texel },
    })
    sh.vertexShader = sh.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform sampler2D uDepth; uniform float uBulge; uniform float uSign; uniform vec2 uSize; uniform vec2 uTexel;
        float cbmDepth(vec2 p) { return texture2D(uDepth, p).r; }`,
      )
      .replace(
        '#include <beginnormal_vertex>',
        `float cbmD = cbmDepth(uv);
        float cbmDx = (cbmDepth(uv + vec2(uTexel.x, 0.0)) - cbmDepth(uv - vec2(uTexel.x, 0.0))) / (2.0 * uTexel.x * uSize.x);
        float cbmDy = (cbmDepth(uv + vec2(0.0, uTexel.y)) - cbmDepth(uv - vec2(0.0, uTexel.y))) / (2.0 * uTexel.y * uSize.y);
        // normal exterior de z = s·b·d(x,y); en BackSide three invierte la normal, así que se entrega volteada
        vec3 cbmOut = normalize(vec3(-uSign * uBulge * cbmDx, -uSign * uBulge * cbmDy, uSign));
        vec3 objectNormal = cbmOut * uSign;`,
      )
      .replace('#include <begin_vertex>', 'vec3 transformed = vec3(position.xy, uSign * uBulge * cbmD);')
  }
  m.customProgramCacheKey = () => `cbm-relief-${sign}`
  return m
}

export default function ReliefPiece({ relief, height: maxH = 1.1, maxW = 1.3, bulge = 0.16 }) {
  const height = Math.min(maxH, maxW / relief.aspect)
  const [map, depth] = useTexture([relief.color, relief.depth])
  const maxAniso = useThree((s) => s.gl.capabilities.getMaxAnisotropy())

  useLayoutEffect(() => {
    map.colorSpace = THREE.SRGBColorSpace
    map.anisotropy = Math.min(8, maxAniso)
    depth.colorSpace = THREE.NoColorSpace
    depth.generateMipmaps = false
    depth.minFilter = depth.magFilter = THREE.LinearFilter
    map.needsUpdate = depth.needsUpdate = true
  }, [map, depth, maxAniso])

  const w = height * relief.aspect
  const { geo, front, back } = useMemo(() => {
    const geo = new THREE.PlaneGeometry(w, height, SEG_X, SEG_Y)
    const common = {
      map,
      depth,
      bulge: bulge * Math.min(w, height),
      size: new THREE.Vector2(w, height),
      texel: new THREE.Vector2(1 / (depth.image?.width || 256), 1 / (depth.image?.height || 256)),
    }
    return { geo, front: reliefMaterial({ ...common, sign: 1 }), back: reliefMaterial({ ...common, sign: -1 }) }
  }, [map, depth, w, height, bulge])
  useEffect(() => () => { geo.dispose(); front.dispose(); back.dispose() }, [geo, front, back])

  return (
    <group position-y={height / 2}>
      <mesh geometry={geo} material={front} castShadow />
      <mesh geometry={geo} material={back} />
    </group>
  )
}
