import * as THREE from 'three'
import { MeshReflectorMaterial } from '@react-three/drei'

/**
 * Dark stage floor: a wide disc that fades into the fog, optionally a
 * real planar reflection (high tier only) so the globe glows on the ground,
 * plus a faint golden pool of light under the pedestal.
 */
export default function FloorStage({ shadows = false, reflector = false }) {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow={shadows}>
        <circleGeometry args={[46, 72]} />
        {reflector ? (
          <MeshReflectorMaterial
            blur={[360, 90]}
            resolution={512}
            mixBlur={1.1}
            mixStrength={16}
            roughness={0.85}
            depthScale={1.05}
            minDepthThreshold={0.35}
            maxDepthThreshold={1.3}
            color="#060b16"
            metalness={0.55}
            mirror={0.32}
          />
        ) : (
          <meshStandardMaterial
            color="#060b16"
            roughness={0.62}
            metalness={0.4}
            envMapIntensity={0.5}
          />
        )}
      </mesh>

      {/* Warm halo where the pedestal meets the floor. */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]}>
        <circleGeometry args={[3.6, 48]} />
        <meshBasicMaterial
          color="#ffd9a0"
          transparent
          opacity={0.05}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  )
}
