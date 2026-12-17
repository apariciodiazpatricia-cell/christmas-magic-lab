import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { secretById } from '../../../config/copy'
import { emitBurst, effectsBus } from '../../../state/effectsBus'
import useInteractiveObject from '../../../hooks/useInteractiveObject'
import { approach } from '../../../utils/math'

/** Node positions: main line plus a branch — a tiny commit graph. */
const NODES = [
  { position: [0, 0, 0], color: '#ffd166', emissive: 1.3 },
  { position: [0.3, 0.05, 0.03], color: '#00b894', emissive: 1.3 },
  { position: [0.56, 0.3, 0.06], color: '#4a90e2', emissive: 1.2 },
  { position: [0.86, 0.34, 0.03], color: '#a78bfa', emissive: 1.2 },
]

const EDGES = [
  [0, 1],
  [1, 2],
  [2, 3],
]

const UP = new THREE.Vector3(0, 1, 0)

/** Builds a cylinder transform that connects two local points. */
function segmentTransform(from, to) {
  const start = new THREE.Vector3(...from)
  const end = new THREE.Vector3(...to)
  const direction = new THREE.Vector3().subVectors(end, start)
  const length = direction.length()
  const midpoint = new THREE.Vector3()
    .addVectors(start, end)
    .multiplyScalar(0.5)
  const quaternion = new THREE.Quaternion().setFromUnitVectors(
    UP,
    direction.clone().normalize(),
  )
  return {
    position: midpoint.toArray(),
    quaternion: quaternion.toArray(),
    length,
  }
}

/**
 * Fourth secret: a floating git commit graph. Nodes bob gently;
 * clicking pulses the whole branch and sprays sparks.
 */
export default function GitConstellation({ position }) {
  const spikeRef = useRef(0)
  const groupRef = useRef(null)
  const nodeRefs = useRef([])
  const nodeMaterials = useRef([])

  const { hovered, handlers } = useInteractiveObject(
    secretById.git,
    (event) => {
      spikeRef.current = 1
      emitBurst(event.point, '#9fc4ff')
    },
  )

  const edges = useMemo(
    () =>
      EDGES.map(([from, to]) => ({
        from,
        to,
        transform: segmentTransform(NODES[from].position, NODES[to].position),
      })),
    [],
  )

  useFrame((state, delta) => {
    const time = state.clock.elapsedTime
    spikeRef.current = Math.max(0, spikeRef.current - delta * 1.4)
    const entrance = 0.35 + 0.65 * effectsBus.entrance

    // Gentle independent bob per node.
    nodeRefs.current.forEach((node, index) => {
      if (!node) return
      node.position.y =
        NODES[index].position[1] + Math.sin(time * 1.3 + index * 1.7) * 0.03
    })

    // Emissive pulse, amplified right after a click.
    nodeMaterials.current.forEach((material, index) => {
      if (!material) return
      material.emissiveIntensity =
        (NODES[index].emissive +
          Math.sin(time * 2.4) * 0.25 +
          spikeRef.current * 1.6) *
        entrance
    })

    if (groupRef.current) {
      const target = hovered ? 1.07 : 1
      const scale = approach(groupRef.current.scale.x, target, 10, delta)
      groupRef.current.scale.setScalar(scale)
    }
  })

  return (
    <group ref={groupRef} position={position} {...handlers}>
      {/* Commit nodes */}
      {NODES.map((node, index) => (
        <mesh
          key={index}
          ref={(element) => {
            nodeRefs.current[index] = element
          }}
          position={node.position}
          castShadow
        >
          <sphereGeometry args={[0.05, 18, 18]} />
          <meshStandardMaterial
            ref={(element) => {
              nodeMaterials.current[index] = element
            }}
            color={node.color}
            emissive={node.color}
            emissiveIntensity={node.emissive}
            metalness={0.35}
            roughness={0.3}
          />
        </mesh>
      ))}

      {/* Edges between commits */}
      {edges.map((edge) => (
        <mesh
          key={`${edge.from}-${edge.to}`}
          position={edge.transform.position}
          quaternion={edge.transform.quaternion}
        >
          <cylinderGeometry args={[0.012, 0.012, edge.transform.length, 8]} />
          <meshStandardMaterial
            color="#31456b"
            metalness={0.5}
            roughness={0.5}
            emissive="#4a90e2"
            emissiveIntensity={0.2}
          />
        </mesh>
      ))}
    </group>
  )
}
