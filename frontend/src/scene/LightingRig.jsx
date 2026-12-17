import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { effectsBus } from '../state/effectsBus'

/**
 * Exterior lighting: a warm champagne key, a cool blue fill and a rim.
 * Intensities ramp with the globe entrance so the reveal feels staged.
 * (Physically-based units: spot/point intensities are in candela.)
 */
export default function LightingRig({ shadows = false }) {
  const keyRef = useRef(null)
  const rimRef = useRef(null)

  useFrame(() => {
    const entrance = 0.2 + 0.8 * effectsBus.entrance
    if (keyRef.current) keyRef.current.intensity = 340 * entrance
    if (rimRef.current) rimRef.current.intensity = 70 * entrance
  })

  return (
    <>
      <ambientLight intensity={0.3} color="#8ea6d8" />

      <spotLight
        ref={keyRef}
        position={[5.5, 7.5, 4.5]}
        angle={0.6}
        penumbra={0.9}
        decay={2}
        distance={44}
        intensity={340}
        color="#ffd9a0"
        castShadow={shadows}
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
      />

      {/* Cool fill from the left keeps the glass edges crisp. */}
      <directionalLight
        position={[-6.5, 4, -2.5]}
        intensity={0.6}
        color="#4a90e2"
      />

      {/* Rim behind the globe separates it from the night sky. */}
      <pointLight
        ref={rimRef}
        position={[-1.6, 3.4, -5.4]}
        intensity={70}
        distance={17}
        decay={2}
        color="#4a90e2"
      />
    </>
  )
}
