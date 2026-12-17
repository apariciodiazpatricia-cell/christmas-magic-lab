import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { effectsBus } from '../../../state/effectsBus'

/**
 * A glowing bar between two 2D points (XY plane), with its own material.
 */
function Bar({ from, to }) {
  const dx = to[0] - from[0]
  const dy = to[1] - from[1]
  const length = Math.hypot(dx, dy)
  const angle = Math.atan2(dy, dx)

  return (
    <mesh
      position={[(from[0] + to[0]) / 2, (from[1] + to[1]) / 2, 0]}
      rotation={[0, 0, angle]}
    >
      <boxGeometry args={[length, 0.028, 0.028]} />
      <meshStandardMaterial
        color="#ffe7c2"
        emissive="#ffd9a0"
        emissiveIntensity={1.15}
        metalness={0.6}
        roughness={0.28}
      />
    </mesh>
  )
}

/**
 * Decorative floating "</>" built from glowing bars — a quiet nod to
 * the code behind the magic. Purely ambient: it bobs and slow-spins.
 */
export default function CodeBrackets({ position }) {
  const groupRef = useRef(null)

  useFrame((state, delta) => {
    if (!groupRef.current) return
    const time = state.clock.elapsedTime
    groupRef.current.position.y = position[1] + Math.sin(time * 0.8) * 0.035
    groupRef.current.rotation.y += delta * 0.3
    groupRef.current.rotation.x = -0.1 + Math.sin(time * 0.5) * 0.06
    // Scales in with the globe entrance.
    groupRef.current.scale.setScalar(0.6 + 0.4 * effectsBus.entrance)
  })

  return (
    <group ref={groupRef} position={position}>
      {/* < */}
      <Bar from={[0.045, 0.06]} to={[-0.03, 0]} />
      <Bar from={[-0.03, 0]} to={[0.045, -0.06]} />

      {/* / */}
      <Bar from={[-0.05, -0.06]} to={[0.05, 0.06]} />

      {/* > */}
      <Bar from={[0.145, 0.06]} to={[0.22, 0]} />
      <Bar from={[0.22, 0]} to={[0.145, -0.06]} />
    </group>
  )
}
