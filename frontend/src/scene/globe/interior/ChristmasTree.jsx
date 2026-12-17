import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { treeBulbColors } from '../../../config/palette'
import { secretById } from '../../../config/copy'
import {
  emitBurst,
  effectsBus,
  triggerLightFrenzy,
} from '../../../state/effectsBus'
import useInteractiveObject from '../../../hooks/useInteractiveObject'
import { approach } from '../../../utils/math'
import { createRandom } from '../../../utils/random'

/** Stacked cone tiers (radius, height, base height above the trunk). */
const TIERS = [
  { radius: 0.46, height: 0.56, base: 0.16 },
  { radius: 0.35, height: 0.48, base: 0.45 },
  { radius: 0.26, height: 0.42, base: 0.72 },
  { radius: 0.17, height: 0.34, base: 1.0 },
]

const TIER_COLORS = ['#0d5b45', '#0f6a4f', '#117a5b', '#0e5f48']

const bulbVertexShader = /* glsl */ `
  attribute vec3 aColor;
  attribute vec3 aData; // x: phase, y: twinkle speed, z: world size

  uniform float uTime;
  uniform float uFrenzy;
  uniform float uScale;
  uniform float uEntrance;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float twinkle = 0.55 + 0.45 * sin(uTime * (aData.y + uFrenzy * 7.0) + aData.x);
    vColor = aColor;
    vAlpha = twinkle * uEntrance * (1.0 + uFrenzy * 0.7);

    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = aData.z * (1.0 + uFrenzy * 0.5) * uScale / max(0.05, -mv.z);
    gl_Position = projectionMatrix * mv;
  }
`

const bulbFragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec2 offset = gl_PointCoord - 0.5;
    float alpha = smoothstep(0.5, 0.06, length(offset)) * vAlpha;
    if (alpha <= 0.01) discard;
    gl_FragColor = vec4(vColor, alpha);
  }
`

/**
 * The Christmas tree: four emerald cone tiers, a trunk and a swarm of
 * twinkling bulbs (one GPU draw call). Clicking it is a secret: the
 * lights go into a frenzy and sparks fly.
 */
export default function ChristmasTree({ position, bulbs = 44 }) {
  const { hovered, handlers } = useInteractiveObject(
    secretById.tree,
    (event) => {
      triggerLightFrenzy()
      emitBurst(event.point, '#ffd9a0')
    },
  )

  const groupRef = useRef(null)
  const tierRefs = useRef([])

  const bulbData = useMemo(() => {
    const random = createRandom(31415 + bulbs)
    const positions = new Float32Array(bulbs * 3)
    const colors = new Float32Array(bulbs * 3)
    const data = new Float32Array(bulbs * 3)
    const color = new THREE.Color()

    for (let i = 0; i < bulbs; i += 1) {
      const tier = TIERS[Math.floor(random() * TIERS.length)]
      const t = random() * 0.9
      const y = tier.base + t * tier.height + 0.03
      const ring = tier.radius * (1 - t) + 0.03
      const angle = random() * Math.PI * 2

      positions[i * 3] = Math.cos(angle) * ring
      positions[i * 3 + 1] = y
      positions[i * 3 + 2] = Math.sin(angle) * ring

      color.set(treeBulbColors[i % treeBulbColors.length])
      colors[i * 3] = color.r
      colors[i * 3 + 1] = color.g
      colors[i * 3 + 2] = color.b

      data[i * 3] = random() * Math.PI * 2
      data[i * 3 + 1] = 1.4 + random() * 2.6
      data[i * 3 + 2] = 0.03 + random() * 0.02
    }

    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geometry.setAttribute('aColor', new THREE.BufferAttribute(colors, 3))
    geometry.setAttribute('aData', new THREE.BufferAttribute(data, 3))
    return geometry
  }, [bulbs])

  const bulbMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: bulbVertexShader,
        fragmentShader: bulbFragmentShader,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uTime: { value: 0 },
          uFrenzy: { value: 0 },
          uScale: { value: 1200 },
          uEntrance: { value: 0 },
        },
      }),
    [],
  )

  useFrame((state, delta) => {
    const uniforms = bulbMaterial.uniforms
    uniforms.uTime.value = state.clock.elapsedTime
    uniforms.uFrenzy.value = effectsBus.lightFrenzy
    uniforms.uEntrance.value = effectsBus.entrance
    uniforms.uScale.value =
      state.gl.domElement.height /
      (2 * Math.tan(THREE.MathUtils.degToRad(state.camera.fov) / 2))

    // Hover feedback: a confident, damped scale-up.
    if (groupRef.current) {
      const target = hovered ? 1.045 : 1
      const next = approach(groupRef.current.scale.x, target, 10, delta)
      groupRef.current.scale.setScalar(next)
    }

    // Tiers pick up a faint inner glow while hovered.
    for (const material of tierRefs.current) {
      if (!material) continue
      material.emissiveIntensity = approach(
        material.emissiveIntensity,
        hovered ? 0.35 : 0.08,
        8,
        delta,
      )
    }
  })

  return (
    <group ref={groupRef} position={position} {...handlers}>
      {/* Trunk */}
      <mesh position={[0, 0.1, 0]} castShadow>
        <cylinderGeometry args={[0.05, 0.065, 0.2, 12]} />
        <meshStandardMaterial color="#3d2b1f" roughness={0.85} />
      </mesh>

      {/* Foliage tiers */}
      {TIERS.map((tier, index) => (
        <mesh
          key={tier.base}
          position={[0, tier.base + tier.height / 2, 0]}
          castShadow
        >
          <coneGeometry args={[tier.radius, tier.height, 36, 1]} />
          <meshStandardMaterial
            ref={(element) => {
              tierRefs.current[index] = element
            }}
            color={TIER_COLORS[index]}
            roughness={0.78}
            metalness={0.04}
            emissive="#0e7a5f"
            emissiveIntensity={0.08}
          />
        </mesh>
      ))}

      {/* Twinkling bulbs (single draw call) */}
      <points
        geometry={bulbData}
        material={bulbMaterial}
        frustumCulled={false}
        raycast={() => null}
      />
    </group>
  )
}
