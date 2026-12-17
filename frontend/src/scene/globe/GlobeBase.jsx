import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { palette } from '../../config/palette'
import { effectsBus } from '../../state/effectsBus'

/** Elegant tapered profile for the pedestal (radius, height). */
const PROFILE = [
  [0.001, 0],
  [0.98, 0],
  [1.06, 0.02],
  [1.1, 0.06],
  [1.12, 0.1],
  [1.07, 0.2],
  [0.99, 0.33],
  [0.95, 0.44],
  [0.92, 0.52],
  [0.86, 0.575],
  [0.75, 0.6],
  [0.5, 0.615],
  [0.001, 0.62],
]

const techVertexShader = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const techFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uIntensity;
  uniform vec3 uColor;

  varying vec2 vUv;

  void main() {
    // Rotating dashes: a quiet "circuit" heartbeat.
    float dash = step(0.55, fract(vUv.x * 64.0 - uTime * 0.28));
    float pulse = 0.45 + 0.55 * sin(uTime * 1.6 + vUv.x * 31.4);
    float alpha = dash * uIntensity * (0.35 + 0.65 * pulse);
    if (alpha <= 0.01) discard;
    gl_FragColor = vec4(uColor * (0.6 + pulse * 0.6), alpha);
  }
`

/**
 * Pedestal: dark brushed metal, champagne gold seam, an animated
 * dashed "tech" ring and a row of status LEDs that borrow the brand
 * palette. Sits exactly at world floor level (group is offset by the
 * globe centre height).
 */
export default function GlobeBase({ offset }) {
  const latheGeometry = useMemo(() => {
    const points = PROFILE.map(
      ([radius, height]) => new THREE.Vector2(radius, height),
    )
    return new THREE.LatheGeometry(points, 96)
  }, [])

  const techMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: techVertexShader,
        fragmentShader: techFragmentShader,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uTime: { value: 0 },
          uIntensity: { value: 0 },
          uColor: { value: new THREE.Color(palette.emeraldGlow) },
        },
      }),
    [],
  )

  const ledRefs = useRef([])

  useFrame((state) => {
    const entrance = effectsBus.entrance
    techMaterial.uniforms.uTime.value = state.clock.elapsedTime
    techMaterial.uniforms.uIntensity.value =
      entrance * (1 + effectsBus.storm * 0.8)
    for (const led of ledRefs.current) {
      if (led) led.material.opacity = entrance
    }
  })

  const ledColors = [
    palette.emeraldGlow,
    palette.gold,
    palette.coral,
    palette.blue,
    palette.lavender,
  ]
  const ledAngles = [-0.3, -0.15, 0, 0.15, 0.3]

  return (
    <group position={[0, -offset, 0]}>
      <mesh geometry={latheGeometry} castShadow>
        <meshStandardMaterial
          color="#0b101c"
          metalness={0.8}
          roughness={0.38}
          envMapIntensity={1.2}
        />
      </mesh>

      {/* Champagne seam */}
      <mesh position={[0, 0.09, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.112, 0.014, 10, 128]} />
        <meshStandardMaterial
          color="#f3c976"
          metalness={1}
          roughness={0.22}
          emissive="#ffd166"
          emissiveIntensity={0.35}
        />
      </mesh>

      {/* Animated tech ring */}
      <mesh
        position={[0, 0.5, 0]}
        rotation={[Math.PI / 2, 0, 0]}
        material={techMaterial}
      >
        <torusGeometry args={[0.938, 0.008, 8, 180]} />
      </mesh>

      {/* Status LEDs */}
      {ledAngles.map((angle, index) => {
        const radius = 1.09
        return (
          <mesh
            key={angle}
            ref={(element) => {
              ledRefs.current[index] = element
            }}
            position={[
              Math.sin(angle) * radius,
              0.17,
              Math.cos(angle) * radius,
            ]}
          >
            <sphereGeometry args={[0.017, 12, 12]} />
            <meshBasicMaterial
              color={ledColors[index]}
              transparent
              opacity={0}
              toneMapped={false}
            />
          </mesh>
        )
      })}
    </group>
  )
}
