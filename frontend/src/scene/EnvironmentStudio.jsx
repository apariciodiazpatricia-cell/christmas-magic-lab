import { Environment, Lightformer } from '@react-three/drei'

/**
 * Procedural studio reflections.
 * Instead of downloading an HDR map (external resource that could
 * disappear), the environment is rendered once from four lightformers:
 * warm strip on the right, cool panel on the left, soft ceiling and a
 * back panel — this is what gives the glass and the metal their life.
 */
export default function EnvironmentStudio({ resolution = 128 }) {
  return (
    <Environment resolution={resolution} frames={1} background={false}>
      {/* Back panel (faces +z, i.e. the globe) */}
      <Lightformer
        form="rect"
        intensity={1.4}
        color="#bcd4ff"
        position={[0, 2.5, -7]}
        scale={[10, 6, 1]}
      />

      {/* Warm strip on the right (rotated to face the centre) */}
      <Lightformer
        form="rect"
        intensity={2.6}
        color="#ffe3bd"
        position={[7, 4, 1]}
        rotation={[0, -Math.PI / 2, 0]}
        scale={[7, 3.4, 1]}
      />

      {/* Cool panel on the left */}
      <Lightformer
        form="rect"
        intensity={1.6}
        color="#9fc4ff"
        position={[-7, 3, 0.5]}
        rotation={[0, Math.PI / 2, 0]}
        scale={[6, 3, 1]}
      />

      {/* Soft ceiling */}
      <Lightformer
        form="circle"
        intensity={1.8}
        color="#fff6e6"
        position={[0, 8, 0]}
        rotation={[Math.PI / 2, 0, 0]}
        scale={[6, 6, 1]}
      />

      {/* Faint emerald accent from below-front for a touch of magic */}
      <Lightformer
        form="ring"
        intensity={0.9}
        color="#0e7a5f"
        position={[0, -3, 4]}
        rotation={[-Math.PI / 2, 0, 0]}
        scale={[6, 6, 1]}
      />
    </Environment>
  )
}
