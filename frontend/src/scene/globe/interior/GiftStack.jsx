import { useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { secretById } from '../../../config/copy'
import { emitBurst } from '../../../state/effectsBus'
import useInteractiveObject from '../../../hooks/useInteractiveObject'
import { approach } from '../../../utils/math'

const GOLD = '#ffd166'

/**
 * One gift: box, crossed ribbons, a small bow and a hinged lid that
 * pops open (and closes again) when clicked. Events bubble from the
 * children up to the group, so the whole present is tappable.
 */
function Gift({ position, rotation = 0, size, color }) {
  const [open, setOpen] = useState(false)
  const { hovered, handlers } = useInteractiveObject(
    secretById.gifts,
    (event) => {
      setOpen((value) => !value)
      emitBurst(event.point, GOLD)
    },
  )

  const groupRef = useRef(null)
  const pivotRef = useRef(null)
  const [width, height, depth] = size
  const boxTop = height / 2

  useFrame((state, delta) => {
    if (pivotRef.current) {
      const target = open ? -1.15 : 0
      pivotRef.current.rotation.x = approach(
        pivotRef.current.rotation.x,
        target,
        9,
        delta,
      )
    }

    if (groupRef.current) {
      // Hover scale + a lively lift while the lid is open.
      const scaleTarget = hovered ? 1.06 : 1
      const scale = approach(groupRef.current.scale.x, scaleTarget, 10, delta)
      groupRef.current.scale.setScalar(scale)

      const liftTarget = position[1] + (open ? 0.022 : 0)
      groupRef.current.position.y = approach(
        groupRef.current.position.y,
        liftTarget,
        8,
        delta,
      )

      const wobbleTarget = open
        ? Math.sin(state.clock.elapsedTime * 2.2) * 0.03
        : 0
      groupRef.current.rotation.z = approach(
        groupRef.current.rotation.z,
        wobbleTarget,
        8,
        delta,
      )
    }
  })

  return (
    <group
      ref={groupRef}
      position={position}
      rotation={[0, rotation, 0]}
      {...handlers}
    >
      {/* Box */}
      <mesh castShadow>
        <boxGeometry args={[width, height, depth]} />
        <meshStandardMaterial color={color} roughness={0.55} metalness={0.12} />
      </mesh>

      {/* Ribbons around the box */}
      <mesh>
        <boxGeometry args={[width * 0.18, height * 1.01, depth * 1.012]} />
        <meshStandardMaterial color={GOLD} metalness={0.7} roughness={0.3} />
      </mesh>
      <mesh>
        <boxGeometry args={[width * 1.012, height * 1.01, depth * 0.18]} />
        <meshStandardMaterial color={GOLD} metalness={0.7} roughness={0.3} />
      </mesh>

      {/* Lid, hinged at the back edge */}
      <group ref={pivotRef} position={[0, boxTop, -depth / 2]}>
        <group position={[0, 0.03, depth / 2]}>
          <mesh castShadow>
            <boxGeometry args={[width * 1.08, 0.055, depth * 1.08]} />
            <meshStandardMaterial
              color={color}
              roughness={0.5}
              metalness={0.15}
            />
          </mesh>
          <mesh position={[0, 0.034, 0]}>
            <boxGeometry args={[width * 1.085, 0.014, depth * 0.2]} />
            <meshStandardMaterial
              color={GOLD}
              metalness={0.7}
              roughness={0.3}
            />
          </mesh>
          <mesh position={[0, 0.034, 0]}>
            <boxGeometry args={[width * 0.2, 0.014, depth * 1.085]} />
            <meshStandardMaterial
              color={GOLD}
              metalness={0.7}
              roughness={0.3}
            />
          </mesh>

          {/* Bow loops */}
          <mesh position={[-0.035, 0.058, 0]} rotation={[Math.PI / 2, 0, 0.5]}>
            <torusGeometry args={[0.03, 0.011, 8, 18]} />
            <meshStandardMaterial
              color={GOLD}
              metalness={0.75}
              roughness={0.28}
            />
          </mesh>
          <mesh position={[0.035, 0.058, 0]} rotation={[Math.PI / 2, 0, -0.5]}>
            <torusGeometry args={[0.03, 0.011, 8, 18]} />
            <meshStandardMaterial
              color={GOLD}
              metalness={0.75}
              roughness={0.28}
            />
          </mesh>
        </group>
      </group>
    </group>
  )
}

/**
 * Three presents in front of the tree — the second secret.
 * Each one opens independently; the first click also unlocks the toast.
 */
export default function GiftStack() {
  return (
    <group>
      <Gift
        position={[-0.52, -0.336, 0.48]}
        rotation={-0.3}
        size={[0.26, 0.26, 0.26]}
        color="#1d3a6b"
      />
      <Gift
        position={[0.05, -0.333, 0.62]}
        rotation={0.2}
        size={[0.22, 0.22, 0.22]}
        color="#0e5b45"
      />
      <Gift
        position={[0.5, -0.356, 0.42]}
        rotation={-0.55}
        size={[0.19, 0.19, 0.19]}
        color="#2b2f52"
      />
    </group>
  )
}
