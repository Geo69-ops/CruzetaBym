import { useEffect, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

// Fondo "seda marfil": degradado cálido con pliegues de luz dorada que fluyen muy lento
// y destellos puntuales. Una esfera invertida con shader propio (barato: 1 draw call).
const vertex = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const fragment = /* glsl */ `
  precision highp float;
  varying vec3 vDir;
  uniform float uTime;
  uniform float uScroll;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
  }
  float fbm(vec2 p) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; }
    return v;
  }

  void main() {
    vec3 d = normalize(vDir);
    float u = atan(d.x, d.z) / 6.2831853 + 0.5;
    float v = d.y * 0.5 + 0.5;

    // Marfil: más luminoso arriba, crema cálida abajo
    vec3 top = vec3(1.0, 0.992, 0.972);
    vec3 bottom = vec3(0.925, 0.886, 0.80);
    vec3 col = mix(bottom, top, smoothstep(0.15, 0.85, v));

    // Pliegues de seda: ondas deformadas por ruido, en oro pálido
    vec2 p = vec2(u * 6.0, v * 3.0 + uScroll * 1.5);
    float t = uTime * 0.035;
    float warp = fbm(p + vec2(t, -t * 0.6));
    float folds = sin((p.x + warp * 2.4) * 3.1 + p.y * 1.3 + t * 2.0);
    folds = smoothstep(0.55, 1.0, folds) * (0.5 + 0.5 * fbm(p * 1.7 - t));
    vec3 gold = vec3(0.86, 0.72, 0.42);
    col = mix(col, col * 0.94 + gold * 0.10, folds * 0.55);

    // Destellos (brillantina) muy dispersos
    vec2 g = vec2(u * 220.0, v * 110.0);
    float h = hash(floor(g));
    float tw = 0.5 + 0.5 * sin(uTime * (1.5 + h * 3.0) + h * 40.0);
    float spark = step(0.9965, h) * smoothstep(0.35, 0.0, length(fract(g) - 0.5)) * tw;
    col += vec3(1.0, 0.86, 0.5) * spark * 0.55;

    // Viñeta suave
    col *= 0.96 + 0.04 * smoothstep(0.0, 0.6, v);
    gl_FragColor = vec4(col, 1.0);
  }
`

export default function SilkBackdrop({ reduced, scrollRef }) {
  const mat = useMemo(
    () => new THREE.ShaderMaterial({
      vertexShader: vertex,
      fragmentShader: fragment,
      uniforms: { uTime: { value: 0 }, uScroll: { value: 0 } },
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      toneMapped: false,
    }),
    [],
  )
  const geo = useMemo(() => new THREE.SphereGeometry(40, 48, 24), [])
  useEffect(() => () => { mat.dispose(); geo.dispose() }, [mat, geo])

  useFrame((state, dt) => {
    if (!reduced) mat.uniforms.uTime.value += dt
    mat.uniforms.uScroll.value = scrollRef?.progress ?? 0
  })

  return <mesh geometry={geo} material={mat} renderOrder={-10} frustumCulled={false} />
}
