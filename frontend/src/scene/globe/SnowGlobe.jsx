import { useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { sceneConfig } from '../../config/experienceConfig'
import { easeOutBack, easeOutCubic } from '../../utils/math'
import { effectsBus } from '../../state/effectsBus'
import GlassSphere from './GlassSphere'
import GlobeBase from './GlobeBase'
import InteriorWorld from './interior/InteriorWorld'
import Snowfall from '../particles/Snowfall'

const { radius, center } = sceneConfig.globe
const GLOBE_HEIGHT = center[1]

/**
 * The snow globe: entrance choreography (scale + spin + descent),
 * idle floating, shake wobble, interior world, inner snowfall,
 * the glass shell and its pedestal.
 *
 * This component is the single writer of `effectsBus.entrance`,
 * consumed by the lights, camera and emissive details.
 */
export default function SnowGlobe({
  preset,
  reducedMotion = false,
  snowActive = true,
  active = true,
}) {
  const groupRef = useRef(null)
  const timelineRef = useRef({ running: false, elapsed: 0, started: false })

  // Begin the reveal when the loading screen hands over to the intro.
  useEffect(() => {
    if (!active) return
    if (timelineRef.current.started) return
    timelineRef.current.started = true
    timelineRef.current.running = true
    timelineRef.current.elapsed = 0
    if (reducedMotion) {
      timelineRef.current.running = false
      timelineRef.current.elapsed = sceneConfig.timings.entranceDuration
      effectsBus.entrance = 1
    }
  }, [active, reducedMotion])

  useFrame((state, delta) => {
    const timeline = timelineRef.current

    if (timeline.running) {
      timeline.elapsed += delta
      const progress = Math.min(
        1,
        timeline.elapsed / sceneConfig.timings.entranceDuration,
      )
      effectsBus.entrance = easeOutCubic(progress)
      if (progress >= 1) timeline.running = false
    }

    const group = groupRef.current
    if (!group) return

    const entrance = effectsBus.entrance
    const eased = easeOutBack(entrance)
    const time = state.clock.elapsedTime

    // Scale-in with a subtle overshoot, plus a settling spin.
    const scale = 0.3 + 0.7 * eased
    group.scale.setScalar(scale)
    group.rotation.y = (1 - easeOutCubic(entrance)) * 1.35

    // Descent into place, then a gentle idle float.
    const bob =
      reducedMotion || entrance < 1 ? 0 : Math.sin(time * 0.65) * 0.035
    group.position.y = center[1] + (1 - easeOutCubic(entrance)) * 0.7 + bob

    // Shake wobble (storm) — decays automatically in the EffectDriver.
    const storm = effectsBus.storm
    if (storm > 0.001) {
      group.rotation.z = Math.sin(time * 26) * 0.05 * storm
      group.rotation.x = Math.cos(time * 23) * 0.035 * storm
    } else if (group.rotation.z !== 0) {
      group.rotation.z *= Math.exp(-10 * delta)
      group.rotation.x *= Math.exp(-10 * delta)
      if (Math.abs(group.rotation.z) < 0.0005) {
        group.rotation.z = 0
        group.rotation.x = 0
      }
    }
  })

  return (
    <group ref={groupRef} position={center}>
      {/* Warm light living inside the glass (ramps with the entrance). */}
      <InnerLight active={active} />

      <InteriorWorld preset={preset} />

      <Snowfall
        variant="inner"
        count={preset.innerSnow}
        active={snowActive}
        reducedMotion={reducedMotion}
      />

      <GlassSphere radius={radius} transmission={preset.transmission} />

      <GlobeBase offset={GLOBE_HEIGHT} />
    </group>
  )
}

function InnerLight({ active }) {
  const keyRef = useRef(null)
  const giftRef = useRef(null)

  useFrame(() => {
    const entrance = active ? effectsBus.entrance : 0
    if (keyRef.current) {
      keyRef.current.intensity = 4.2 * entrance
    }
    if (giftRef.current) {
      giftRef.current.intensity =
        2 * entrance * (1 + effectsBus.lightFrenzy * 1.4)
    }
  })

  return (
    <>
      <pointLight
        ref={keyRef}
        position={[0, 0.55, 0.1]}
        intensity={4.2}
        distance={6}
        decay={2}
        color="#ffd9a0"
      />
      {/* Small warm accent that lifts the gifts and the snow dome. */}
      <pointLight
        ref={giftRef}
        position={[0.35, -0.45, 0.55]}
        intensity={2}
        distance={3}
        decay={2}
        color="#ff9d86"
      />
    </>
  )
}
