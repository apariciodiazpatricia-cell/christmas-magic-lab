import { Sparkles } from '@react-three/drei'

/**
 * Ambient golden/blue motes drifting around the globe —
 * drei's Sparkles are a single cheap draw call per layer.
 */
export default function MagicDust({ count = 40 }) {
  return (
    <group>
      <Sparkles
        count={count}
        scale={[9.5, 6.5, 8]}
        position={[0, 2.6, 0]}
        size={2.4}
        speed={0.22}
        opacity={0.45}
        color="#ffd9a0"
        noise={0.4}
      />
      <Sparkles
        count={Math.max(8, Math.round(count * 0.45))}
        scale={[6.5, 5, 6]}
        position={[0, 2.2, 0]}
        size={1.7}
        speed={0.14}
        opacity={0.3}
        color="#9fc4ff"
        noise={0.3}
      />
    </group>
  )
}
