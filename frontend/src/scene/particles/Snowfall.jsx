import { useEffect, useMemo } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { effectsBus } from '../../state/effectsBus'
import { createRandom } from '../../utils/random'

const vertexShader = /* glsl */ `
  attribute vec3 aData; // x: fall speed, y: phase, z: world size

  uniform float uTime;
  uniform float uStorm;
  uniform float uScale;
  uniform float uTop;
  uniform float uRange;
  uniform float uMaxRadius;
  uniform float uSway;

  varying float vAlpha;

  void main() {
    vec3 p = position;

    // Endless fall, wrapped inside the volume.
    float speed = aData.x * (1.0 + uStorm * 3.4);
    p.y = uTop - mod((uTop - p.y) + uTime * speed, uRange);

    // Lateral sway; storms push the flakes sideways.
    float sway = sin(uTime * (0.7 + aData.y) + aData.y * 9.0) * (uSway + uStorm * 0.32);
    float drift = cos(uTime * 0.55 + aData.y * 6.0) * (uSway * 0.8 + uStorm * 0.26);
    p.x += sway;
    p.z += drift;

    #ifdef SPHERICAL_BOUNDS
      // Keep every flake strictly inside the glass sphere.
      float radius = length(p);
      float maxR = sqrt(max(0.0, uMaxRadius * uMaxRadius - p.y * p.y));
      if (radius > maxR) p *= maxR / max(radius, 0.0001);
    #endif

    // Soft fade-in as flakes reappear at the top of the volume.
    vAlpha = smoothstep(uTop, uTop - 0.7, p.y);

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    float size = aData.z * (1.0 + uStorm * 0.35);
    // Cap near-camera flakes so foreground bokeh stays elegant.
    gl_PointSize = min(size * uScale / max(0.05, -mv.z), 30.0);
    gl_Position = projectionMatrix * mv;
  }
`

const fragmentShader = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;

  varying float vAlpha;

  void main() {
    vec2 offset = gl_PointCoord - 0.5;
    float alpha = smoothstep(0.5, 0.12, length(offset));
    if (alpha <= 0.01 || vAlpha <= 0.01) discard;
    gl_FragColor = vec4(uColor, alpha * vAlpha * uOpacity);
  }
`

/**
 * One GPU-driven snowfall system.
 *  - variant "inner": swirling flakes constrained to the glass sphere.
 *    Normal blending keeps the dense volume readable — additive stacking
 *    in the HDR buffer would wash the miniature world out.
 *  - variant "outer": ambient snow across the whole stage
 * The storm uniform (shakes) multiplies speed, sway and size.
 */
export default function Snowfall({
  variant = 'outer',
  count = 800,
  active = true,
  reducedMotion = false,
}) {
  const { camera, gl } = useThree()
  const inner = variant === 'inner'

  const geometry = useMemo(() => {
    const random = createRandom(inner ? 14159 : 27182)
    const positions = new Float32Array(count * 3)
    const data = new Float32Array(count * 3)

    for (let i = 0; i < count; i += 1) {
      if (inner) {
        // Uniform distribution inside a sphere of radius 1.45.
        const radius = 1.45 * Math.cbrt(random())
        const theta = random() * Math.PI * 2
        const phi = Math.acos(2 * random() - 1)
        positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta)
        positions[i * 3 + 1] = radius * Math.cos(phi)
        positions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta)
        data[i * 3] = 0.14 + random() * 0.3
        data[i * 3 + 1] = random() * Math.PI * 2
        data[i * 3 + 2] = 0.013 + random() * 0.024
      } else {
        positions[i * 3] = (random() * 2 - 1) * 12
        positions[i * 3 + 1] = -2 + random() * 12
        positions[i * 3 + 2] = -7 + random() * 14
        data[i * 3] = 0.3 + random() * 0.55
        data[i * 3 + 1] = random() * Math.PI * 2
        data[i * 3 + 2] = 0.035 + random() * 0.07
      }
    }

    const buffer = new THREE.BufferGeometry()
    buffer.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    buffer.setAttribute('aData', new THREE.BufferAttribute(data, 3))
    return buffer
  }, [count, inner])

  const material = useMemo(() => {
    const shader = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
      defines: inner ? { SPHERICAL_BOUNDS: '' } : undefined,
      uniforms: {
        uTime: { value: 0 },
        uStorm: { value: 0 },
        uScale: { value: 1200 },
        uTop: { value: inner ? 1.45 : 10 },
        uRange: { value: inner ? 2.9 : 12 },
        uMaxRadius: { value: inner ? 1.5 : 1000 },
        uSway: { value: inner ? 0.05 : 0.13 },
        uColor: { value: new THREE.Color(inner ? '#d7e3fb' : '#eef4ff') },
        uOpacity: { value: inner ? 0.72 : 0.75 },
      },
    })
    return shader
  }, [inner])

  useEffect(
    () => () => {
      geometry.dispose()
      material.dispose()
    },
    [geometry, material],
  )

  useFrame((state) => {
    const time = state.clock.elapsedTime
    material.uniforms.uTime.value = reducedMotion ? time * 0.18 : time
    material.uniforms.uStorm.value = effectsBus.storm
    // Perspective-consistent point size, DPR already baked into the buffer.
    material.uniforms.uScale.value =
      gl.domElement.height /
      (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2))
  })

  return (
    <points
      geometry={geometry}
      material={material}
      visible={active}
      frustumCulled={false}
    />
  )
}
