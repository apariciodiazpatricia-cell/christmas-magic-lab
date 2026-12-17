import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { secretById } from '../../../config/copy'
import { emitBurst } from '../../../state/effectsBus'
import useInteractiveObject from '../../../hooks/useInteractiveObject'
import { approach } from '../../../utils/math'

const screenVertexShader = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const screenFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uFlash;

  varying vec2 vUv;

  float hash(float n) {
    return fract(sin(n) * 43758.5453123);
  }

  void main() {
    vec2 uv = vUv;

    // Scrolling pseudo-code rows (prompt + two coloured code bars).
    float rows = 9.0;
    float y = uv.y * rows - uTime * 0.5;
    float row = floor(y);
    float local = fract(y);
    float band = 1.0 - smoothstep(0.1, 0.26, abs(local - 0.5));

    float indent = hash(mod(row, 13.0)) * 0.2;
    float width1 = 0.16 + hash(mod(row, 17.0) + 5.0) * 0.34;
    float width2 = 0.08 + hash(mod(row, 11.0) + 9.0) * 0.18;

    float prompt = step(0.05, uv.x) * step(uv.x, 0.1) * band;
    float bar1 =
      step(0.13 + indent, uv.x) * step(uv.x, 0.13 + indent + width1) * band;
    float bar2 =
      step(0.16 + indent + width1, uv.x) *
      step(uv.x, 0.16 + indent + width1 + width2) *
      band;

    vec3 color = vec3(0.024, 0.043, 0.086);
    color += vec3(1.0, 0.78, 0.42) * prompt * 0.95;
    color += vec3(0.1, 0.85, 0.62) * bar1 * 0.8;
    color += vec3(0.42, 0.66, 1.0) * bar2 * 0.6;

    // Blinking caret at the end of the shortest line.
    float caretRow = step(abs(row - 4.0), 0.1);
    float caret =
      caretRow *
      step(0.3, fract(uTime * 1.6)) *
      step(0.36 + indent + width1, uv.x) *
      step(uv.x, 0.385 + indent + width1) *
      band;
    color += vec3(1.0, 0.85, 0.55) * caret;

    // Scanlines + edge falloff for a CRT-ish, premium screen.
    color *= 0.94 + 0.06 * sin(uv.y * 340.0);
    color *= 1.0 - 0.45 * pow(abs(uv.x - 0.5) * 2.0, 3.0);

    // Interaction flash.
    color = mix(color, vec3(1.0, 0.95, 0.85), uFlash * 0.55);

    gl_FragColor = vec4(color, 1.0);
  }
`

/**
 * A tiny floating terminal — the third secret. Its screen runs a real
 * shader that scrolls pseudo-code (no fonts, no textures): the
 * programming reference the brief asked for, rendered natively.
 */
export default function CodeTerminal({ position, rotation = [0, -0.3, 0] }) {
  const flashRef = useRef(0)
  const groupRef = useRef(null)

  const { hovered, handlers } = useInteractiveObject(
    secretById.terminal,
    (event) => {
      flashRef.current = 1
      emitBurst(event.point, '#7dffc4')
    },
  )

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: screenVertexShader,
        fragmentShader: screenFragmentShader,
        uniforms: {
          uTime: { value: 0 },
          uFlash: { value: 0 },
        },
      }),
    [],
  )

  useFrame((state, delta) => {
    material.uniforms.uTime.value = state.clock.elapsedTime
    flashRef.current = Math.max(0, flashRef.current - delta * 1.8)
    material.uniforms.uFlash.value = flashRef.current

    if (groupRef.current) {
      const target = hovered ? 1.06 : 1
      const scale = approach(groupRef.current.scale.x, target, 10, delta)
      groupRef.current.scale.setScalar(scale)
    }
  })

  return (
    <group ref={groupRef} position={position} rotation={rotation} {...handlers}>
      {/* Body */}
      <mesh castShadow>
        <boxGeometry args={[0.5, 0.36, 0.06]} />
        <meshStandardMaterial color="#0a0f1c" metalness={0.6} roughness={0.4} />
      </mesh>

      {/* Gold frame line */}
      <mesh position={[0, 0, 0.032]}>
        <planeGeometry args={[0.47, 0.32]} />
        <meshStandardMaterial
          color="#f3c976"
          metalness={0.9}
          roughness={0.3}
          emissive="#ffd166"
          emissiveIntensity={0.25}
        />
      </mesh>

      {/* Live screen */}
      <mesh position={[0, 0, 0.0345]} material={material}>
        <planeGeometry args={[0.44, 0.28]} />
      </mesh>

      {/* Stand */}
      <mesh position={[0, -0.23, -0.02]} castShadow>
        <boxGeometry args={[0.18, 0.1, 0.05]} />
        <meshStandardMaterial
          color="#0a0f1c"
          metalness={0.6}
          roughness={0.45}
        />
      </mesh>
    </group>
  )
}
