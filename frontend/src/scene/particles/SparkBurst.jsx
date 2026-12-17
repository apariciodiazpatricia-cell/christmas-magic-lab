import { useEffect, useMemo } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { drainBursts } from '../../state/effectsBus'

const PARTICLES = 130
const LIFE = 1.5

const vertexShader = /* glsl */ `
  attribute vec3 aVel;
  attribute float aBirth;

  uniform float uTime;
  uniform float uScale;
  uniform float uSize;

  varying float vFade;

  void main() {
    float age = uTime - aBirth;
    if (age < 0.0 || age > ${LIFE.toFixed(2)}) {
      // Park the particle outside the clip volume.
      gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      gl_PointSize = 0.0;
      vFade = 0.0;
      return;
    }

    float t = age / ${LIFE.toFixed(2)};
    vFade = pow(1.0 - t, 1.7);

    vec3 p = position + aVel * age + vec3(0.0, -0.55, 0.0) * age * age;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);

    gl_PointSize = uSize * (1.0 - 0.45 * t) * uScale / max(0.05, -mv.z);
    gl_Position = projectionMatrix * mv;
  }
`

const fragmentShader = /* glsl */ `
  uniform vec3 uColor;

  varying float vFade;

  void main() {
    if (vFade <= 0.01) discard;
    vec2 offset = gl_PointCoord - 0.5;
    float alpha = smoothstep(0.5, 0.08, length(offset)) * vFade;
    if (alpha <= 0.01) discard;
    gl_FragColor = vec4(uColor, alpha);
  }
`

/**
 * Spark burst pool. Two instances alternate (even/odd burst ids) so two
 * surprises can overlap without cutting each other short. Bursts travel
 * entirely on the GPU: one attribute write per event, zero re-renders.
 */
export default function SparkBurst({ poolIndex = 0 }) {
  const { camera, gl } = useThree()

  const { geometry, positions, velocities, births } = useMemo(() => {
    const buffer = new THREE.BufferGeometry()
    const pos = new Float32Array(PARTICLES * 3)
    const vel = new Float32Array(PARTICLES * 3)
    const birth = new Float32Array(PARTICLES).fill(-999)
    buffer.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    buffer.setAttribute('aVel', new THREE.BufferAttribute(vel, 3))
    buffer.setAttribute('aBirth', new THREE.BufferAttribute(birth, 1))
    return {
      geometry: buffer,
      positions: pos,
      velocities: vel,
      births: birth,
    }
  }, [])

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader,
        fragmentShader,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uTime: { value: 0 },
          uScale: { value: 1200 },
          uSize: { value: 0.05 },
          uColor: { value: new THREE.Color('#ffd9a0') },
        },
      }),
    [],
  )

  useEffect(
    () => () => {
      geometry.dispose()
      material.dispose()
    },
    [geometry, material],
  )

  useFrame((state) => {
    const now = state.clock.elapsedTime
    material.uniforms.uTime.value = now
    material.uniforms.uScale.value =
      gl.domElement.height /
      (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2))

    const bursts = drainBursts(poolIndex)
    if (bursts.length === 0) return

    // The newest burst of this pool wins the pool.
    const burst = bursts[bursts.length - 1]
    material.uniforms.uColor.value.set(burst.color)

    for (let i = 0; i < PARTICLES; i += 1) {
      const offset = i * 3
      positions[offset] = burst.origin[0] + (Math.random() - 0.5) * 0.12
      positions[offset + 1] = burst.origin[1] + (Math.random() - 0.5) * 0.12
      positions[offset + 2] = burst.origin[2] + (Math.random() - 0.5) * 0.12

      // Outward, slightly upward bias for a celebratory feel.
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      const speed = 0.5 + Math.random() * 1.1
      velocities[offset] = Math.sin(phi) * Math.cos(theta) * speed
      velocities[offset + 1] = Math.abs(Math.cos(phi)) * speed * 0.9
      velocities[offset + 2] = Math.sin(phi) * Math.sin(theta) * speed

      births[i] = now + i * 0.012
    }

    geometry.attributes.position.needsUpdate = true
    geometry.attributes.aVel.needsUpdate = true
    geometry.attributes.aBirth.needsUpdate = true
  })

  return (
    <points
      geometry={geometry}
      material={material}
      frustumCulled={false}
      renderOrder={5}
    />
  )
}
