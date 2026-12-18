import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

/**
 * A small stylized Santa on a sleigh that circles the snow globe when
 * the snowfall is turned off, plus a few gifts resting around the base.
 * Built from simple primitives (no external models) so it stays
 * lightweight and self-contained.
 */
export default function SantaSleigh({ active = false, reducedMotion = false }) {
  const rootRef = useRef(null)
  const sleighRef = useRef(null)
  const appearRef = useRef(0)
  const angleRef = useRef(0)

  // Gifts on the sleigh.
  const sleighGifts = useMemo(
    () => [
      {
        position: [-0.38, 0.28, 0.1],
        size: [0.22, 0.2, 0.2],
        color: '#2f8f6b',
        ribbon: '#ffd166',
      },
      {
        position: [-0.55, 0.24, -0.12],
        size: [0.18, 0.16, 0.18],
        color: '#c94b4b',
        ribbon: '#ffe7c2',
      },
      {
        position: [-0.2, 0.22, -0.18],
        size: [0.16, 0.14, 0.16],
        color: '#4a90e2',
        ribbon: '#ffd166',
      },
    ],
    [],
  )

  // Gifts placed around the crystal ball on the floor.
  const floorGifts = useMemo(
    () => [
      {
        position: [1.9, 0.14, 0.9],
        size: [0.34, 0.28, 0.3],
        color: '#c94b4b',
        ribbon: '#ffd166',
        rot: 0.4,
      },
      {
        position: [-1.85, 0.11, 0.8],
        size: [0.28, 0.22, 0.28],
        color: '#2f8f6b',
        ribbon: '#ffe7c2',
        rot: -0.3,
      },
      {
        position: [1.7, 0.1, -1.0],
        size: [0.26, 0.2, 0.26],
        color: '#4a90e2',
        ribbon: '#ffd166',
        rot: 0.8,
      },
      {
        position: [-1.6, 0.09, -1.1],
        size: [0.3, 0.18, 0.24],
        color: '#9b59b6',
        ribbon: '#ffe7c2',
        rot: -0.6,
      },
      {
        position: [0.2, 0.1, 2.05],
        size: [0.24, 0.2, 0.24],
        color: '#f0a35a',
        ribbon: '#fff1d6',
        rot: 0.2,
      },
    ],
    [],
  )

  useFrame((_, delta) => {
    const root = rootRef.current
    const sleigh = sleighRef.current
    if (!root || !sleigh) return

    // Smooth appear/disappear.
    const target = active ? 1 : 0
    appearRef.current = THREE.MathUtils.damp(
      appearRef.current,
      target,
      4,
      delta,
    )
    const t = appearRef.current
    root.visible = t > 0.01
    root.scale.setScalar(0.92 + t * 0.08)

    if (!active && t <= 0.01) return

    // Orbit around the globe center.
    const speed = reducedMotion ? 0.18 : 0.45
    angleRef.current += delta * speed
    const angle = angleRef.current
    const radius = 2.55
    const y = 1.95 + Math.sin(angle * 1.6) * 0.08
    sleigh.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius)

    // Face the direction of travel (tangent to the circle).
    const ahead = angle + 0.12
    const aheadY = 1.95 + Math.sin(ahead * 1.6) * 0.08
    sleigh.lookAt(Math.cos(ahead) * radius, aheadY, Math.sin(ahead) * radius)
    // lookAt points local -z toward target; our sleigh front is +x.
    sleigh.rotateY(-Math.PI / 2)
  })

  return (
    <group ref={rootRef} visible={false}>
      {/* Orbiting Santa sleigh */}
      <group ref={sleighRef}>
        {/* Sleigh body */}
        <mesh position={[0, 0, 0]} castShadow>
          <boxGeometry args={[0.95, 0.28, 0.55]} />
          <meshStandardMaterial
            color="#c43c3c"
            roughness={0.45}
            metalness={0.15}
          />
        </mesh>
        <mesh position={[0, 0.1, 0]}>
          <boxGeometry args={[0.82, 0.2, 0.44]} />
          <meshStandardMaterial
            color="#a92f2f"
            roughness={0.6}
            metalness={0.1}
          />
        </mesh>
        <mesh position={[0.52, 0.16, 0]} rotation={[0, 0, -0.5]}>
          <boxGeometry args={[0.26, 0.34, 0.52]} />
          <meshStandardMaterial
            color="#c43c3c"
            roughness={0.45}
            metalness={0.15}
          />
        </mesh>
        <mesh position={[0.68, 0.3, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.12, 0.035, 10, 18, Math.PI]} />
          <meshStandardMaterial
            color="#ffd166"
            roughness={0.3}
            metalness={0.6}
          />
        </mesh>

        {/* Gold trim */}
        <mesh position={[0, 0.18, 0.285]}>
          <boxGeometry args={[0.98, 0.05, 0.02]} />
          <meshStandardMaterial
            color="#ffd166"
            roughness={0.25}
            metalness={0.7}
            emissive="#ffcc66"
            emissiveIntensity={0.25}
          />
        </mesh>
        <mesh position={[0, 0.18, -0.285]}>
          <boxGeometry args={[0.98, 0.05, 0.02]} />
          <meshStandardMaterial
            color="#ffd166"
            roughness={0.25}
            metalness={0.7}
            emissive="#ffcc66"
            emissiveIntensity={0.25}
          />
        </mesh>

        {/* Runners */}
        {[-0.2, 0.2].map((z) => (
          <group key={z} position={[0, -0.22, z]}>
            <mesh rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.03, 0.03, 1.15, 10]} />
              <meshStandardMaterial
                color="#e6c97a"
                roughness={0.25}
                metalness={0.75}
              />
            </mesh>
            <mesh position={[0.6, 0.1, 0]} rotation={[0, 0, -0.7]}>
              <cylinderGeometry args={[0.028, 0.028, 0.28, 10]} />
              <meshStandardMaterial
                color="#e6c97a"
                roughness={0.25}
                metalness={0.75}
              />
            </mesh>
            <mesh position={[0, 0.08, 0]}>
              <boxGeometry args={[0.06, 0.18, 0.04]} />
              <meshStandardMaterial
                color="#d8b86a"
                roughness={0.35}
                metalness={0.6}
              />
            </mesh>
            <mesh position={[-0.38, 0.08, 0]}>
              <boxGeometry args={[0.06, 0.18, 0.04]} />
              <meshStandardMaterial
                color="#d8b86a"
                roughness={0.35}
                metalness={0.6}
              />
            </mesh>
          </group>
        ))}

        {/* Santa */}
        <mesh position={[0.12, 0.42, 0]} castShadow>
          <coneGeometry args={[0.24, 0.42, 16]} />
          <meshStandardMaterial color="#d94141" roughness={0.55} />
        </mesh>
        <mesh position={[0.12, 0.32, 0]}>
          <cylinderGeometry args={[0.2, 0.23, 0.07, 16]} />
          <meshStandardMaterial color="#2a1a12" roughness={0.7} />
        </mesh>
        <mesh position={[0.12, 0.32, 0.22]}>
          <boxGeometry args={[0.08, 0.07, 0.02]} />
          <meshStandardMaterial
            color="#ffd166"
            roughness={0.25}
            metalness={0.8}
          />
        </mesh>
        <mesh position={[0.12, 0.7, 0]} castShadow>
          <sphereGeometry args={[0.14, 16, 16]} />
          <meshStandardMaterial color="#f2c9a5" roughness={0.6} />
        </mesh>
        <mesh position={[0.14, 0.62, 0.1]}>
          <sphereGeometry args={[0.1, 14, 14]} />
          <meshStandardMaterial color="#f5f1ea" roughness={0.9} />
        </mesh>
        <mesh position={[0.14, 0.56, 0.06]}>
          <sphereGeometry args={[0.08, 12, 12]} />
          <meshStandardMaterial color="#f5f1ea" roughness={0.9} />
        </mesh>
        <mesh position={[0.16, 0.73, 0.13]}>
          <sphereGeometry args={[0.015, 8, 8]} />
          <meshStandardMaterial color="#2a1a12" />
        </mesh>
        <mesh position={[0.08, 0.73, 0.13]}>
          <sphereGeometry args={[0.015, 8, 8]} />
          <meshStandardMaterial color="#2a1a12" />
        </mesh>
        <mesh position={[0.12, 0.69, 0.145]}>
          <sphereGeometry args={[0.025, 10, 10]} />
          <meshStandardMaterial color="#e8a89a" roughness={0.6} />
        </mesh>
        <mesh position={[0.12, 0.86, -0.02]} rotation={[0.15, 0, 0]}>
          <coneGeometry args={[0.12, 0.32, 16]} />
          <meshStandardMaterial color="#d94141" roughness={0.55} />
        </mesh>
        <mesh position={[0.12, 0.78, 0]}>
          <torusGeometry args={[0.11, 0.045, 10, 18]} />
          <meshStandardMaterial color="#f5f1ea" roughness={0.9} />
        </mesh>
        <mesh position={[0.12, 1.02, -0.08]}>
          <sphereGeometry args={[0.05, 12, 12]} />
          <meshStandardMaterial color="#f5f1ea" roughness={0.9} />
        </mesh>
        <mesh position={[0.34, 0.5, 0.08]} rotation={[0.4, 0.2, -0.9]}>
          <capsuleGeometry args={[0.05, 0.22, 6, 10]} />
          <meshStandardMaterial color="#d94141" roughness={0.55} />
        </mesh>
        <mesh position={[0.46, 0.62, 0.16]}>
          <sphereGeometry args={[0.055, 10, 10]} />
          <meshStandardMaterial color="#f5f1ea" roughness={0.9} />
        </mesh>

        {/* Gift sack */}
        <mesh position={[-0.28, 0.38, 0]} castShadow>
          <sphereGeometry args={[0.26, 16, 16]} />
          <meshStandardMaterial color="#8b5a3c" roughness={0.85} />
        </mesh>
        <mesh position={[-0.28, 0.6, 0]}>
          <cylinderGeometry args={[0.07, 0.12, 0.12, 12]} />
          <meshStandardMaterial color="#8b5a3c" roughness={0.85} />
        </mesh>

        {/* Gifts on sleigh */}
        {sleighGifts.map((gift, index) => (
          <group key={index} position={gift.position}>
            <mesh castShadow>
              <boxGeometry args={gift.size} />
              <meshStandardMaterial
                color={gift.color}
                roughness={0.5}
                metalness={0.1}
              />
            </mesh>
            <mesh>
              <boxGeometry
                args={[
                  gift.size[0] + 0.01,
                  gift.size[1] + 0.01,
                  gift.size[2] * 0.18,
                ]}
              />
              <meshStandardMaterial
                color={gift.ribbon}
                roughness={0.3}
                metalness={0.4}
              />
            </mesh>
            <mesh>
              <boxGeometry
                args={[
                  gift.size[0] * 0.18,
                  gift.size[1] + 0.01,
                  gift.size[2] + 0.01,
                ]}
              />
              <meshStandardMaterial
                color={gift.ribbon}
                roughness={0.3}
                metalness={0.4}
              />
            </mesh>
          </group>
        ))}

        {/* Sparkles */}
        <mesh position={[0.75, 0.5, 0.1]}>
          <sphereGeometry args={[0.03, 8, 8]} />
          <meshStandardMaterial
            color="#ffe8a3"
            emissive="#ffd166"
            emissiveIntensity={2}
          />
        </mesh>
        <mesh position={[-0.7, 0.55, -0.15]}>
          <sphereGeometry args={[0.025, 8, 8]} />
          <meshStandardMaterial
            color="#ffe8a3"
            emissive="#ffd166"
            emissiveIntensity={2}
          />
        </mesh>
      </group>

      {/* Gifts around the crystal ball */}
      {floorGifts.map((gift, index) => (
        <group key={index} position={gift.position} rotation={[0, gift.rot, 0]}>
          <mesh castShadow>
            <boxGeometry args={gift.size} />
            <meshStandardMaterial
              color={gift.color}
              roughness={0.5}
              metalness={0.12}
            />
          </mesh>
          <mesh>
            <boxGeometry
              args={[
                gift.size[0] + 0.01,
                gift.size[1] + 0.01,
                gift.size[2] * 0.18,
              ]}
            />
            <meshStandardMaterial
              color={gift.ribbon}
              roughness={0.3}
              metalness={0.4}
            />
          </mesh>
          <mesh>
            <boxGeometry
              args={[
                gift.size[0] * 0.18,
                gift.size[1] + 0.01,
                gift.size[2] + 0.01,
              ]}
            />
            <meshStandardMaterial
              color={gift.ribbon}
              roughness={0.3}
              metalness={0.4}
            />
          </mesh>
        </group>
      ))}
    </group>
  )
}
