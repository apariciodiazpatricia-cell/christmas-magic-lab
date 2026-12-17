import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { secretById } from '../../../config/copy'
import {
  emitBurst,
  effectsBus,
  triggerLightFrenzy,
} from '../../../state/effectsBus'
import useInteractiveObject from '../../../hooks/useInteractiveObject'
import { approach } from '../../../utils/math'

/** Five-point star outline, extruded with a soft bevel. */
function createStarGeometry() {
  const shape = new THREE.Shape()
  const points = 5
  const outer = 0.15
  const inner = 0.065

  for (let i = 0; i < points * 2; i += 1) {
    const radius = i % 2 === 0 ? outer : inner
    const angle = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2
    const x = Math.cos(angle) * radius
    const y = Math.sin(angle) * radius
    if (i === 0) shape.moveTo(x, y)
    else shape.lineTo(x, y)
  }
  shape.closePath()

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 0.045,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.012,
    bevelSegments: 2,
  })
  geometry.center()
  return geometry
}

/**
 * The tree topper — first discoverable secret. Pulsing golden light,
 * slow rotation, and a satisfying pop when clicked.
 */
export default function TreeStar({ position }) {
  const spikeRef = useRef(0)
  const meshRef = useRef(null)

  const { hovered, handlers } = useInteractiveObject(
    secretById.star,
    (event) => {
      triggerLightFrenzy()
      emitBurst(event.point, '#ffd9a0')
      spikeRef.current = 1
    },
  )

  const geometry = useMemo(() => createStarGeometry(), [])
  const material = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#f7cd7e',
        metalness: 0.95,
        roughness: 0.25,
        emissive: new THREE.Color('#ffd9a0'),
        emissiveIntensity: 0.7,
      }),
    [],
  )

  useFrame((state, delta) => {
    const time = state.clock.elapsedTime
    spikeRef.current = Math.max(0, spikeRef.current - delta * 1.6)

    const pulse =
      0.75 +
      Math.sin(time * 1.8) * 0.25 +
      effectsBus.lightFrenzy * 1.1 +
      spikeRef.current * 1.6
    // ×2 lifts the star into the bloom's linear threshold so it halos.
    material.emissiveIntensity = pulse * 2 * effectsBus.entrance

    if (meshRef.current) {
      meshRef.current.rotation.y = time * 0.5
      const target = hovered ? 1.16 : 1
      const scale = approach(meshRef.current.scale.x, target, 10, delta)
      meshRef.current.scale.setScalar(scale)
    }
  })

  return (
    <mesh
      ref={meshRef}
      position={position}
      rotation={[-0.08, 0, 0.06]}
      geometry={geometry}
      material={material}
      castShadow
      {...handlers}
    />
  )
}
