import { useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { palette } from '../config/palette'

const vertexShader = /* glsl */ `
  varying vec3 vDir;

  void main() {
    vDir = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const fragmentShader = /* glsl */ `
  uniform float uTime;
  uniform vec3 uZenith;
  uniform vec3 uHorizon;
  uniform vec3 uGlowEmerald;
  uniform vec3 uGlowBlue;
  uniform vec3 uGlowWarm;
  varying vec3 vDir;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  void main() {
    vec3 dir = normalize(vDir);
    float height = dir.y * 0.5 + 0.5;

    // Night gradient: deep horizon rising into near-black zenith.
    vec3 color = mix(uHorizon, uZenith, smoothstep(0.3, 0.98, height));

    // Three soft aurora pools (emerald, blue, warm gold behind the globe).
    float emerald = pow(max(dot(dir, vec3(-0.62, 0.3, -0.72)), 0.0), 5.0);
    float blue = pow(max(dot(dir, vec3(0.66, 0.2, -0.72)), 0.0), 6.0);
    float warm = pow(max(dot(dir, vec3(0.04, -0.12, -0.99)), 0.0), 7.0);

    float breathe = 0.85 + 0.15 * sin(uTime * 0.24);
    // Fade every aurora into the horizon so the sky meets the fogged
    // floor without a visible seam.
    float horizonFade = smoothstep(0.0, 0.3, dir.y);
    color += uGlowEmerald * emerald * 0.6 * breathe * horizonFade;
    color += uGlowBlue * blue * 0.55 * (1.85 - breathe) * horizonFade;
    color += uGlowWarm * warm * 0.5 * horizonFade;

    // Subtle darkening toward the zenith keeps focus low on the scene.
    color *= 1.0 - 0.32 * smoothstep(0.55, 1.0, height);

    // Dither kills gradient banding on large screens.
    color += (hash(dir.xy * 512.0) - 0.5) * 0.012;

    gl_FragColor = vec4(color, 1.0);
  }
`

/**
 * Gradient night sky with breathing auroras. Rendered as an inverted
 * sphere so the whole scene (glass included) has something rich to
 * refract and reflect — with zero external textures.
 */
export default function SkyDome({ reducedMotion = false }) {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader,
        fragmentShader,
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        uniforms: {
          uTime: { value: 0 },
          uZenith: { value: new THREE.Color('#02040a') },
          uHorizon: { value: new THREE.Color('#0a1428') },
          uGlowEmerald: { value: new THREE.Color(palette.emerald) },
          uGlowBlue: { value: new THREE.Color('#2a5fa8') },
          uGlowWarm: { value: new THREE.Color('#8a6a3f') },
        },
      }),
    [],
  )

  useFrame((state) => {
    material.uniforms.uTime.value = reducedMotion ? 0 : state.clock.elapsedTime
  })

  return (
    <mesh material={material} renderOrder={-10} frustumCulled={false}>
      <sphereGeometry args={[46, 32, 24]} />
    </mesh>
  )
}
