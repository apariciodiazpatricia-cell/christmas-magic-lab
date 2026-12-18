import { Environment, Lightformer } from '@react-three/drei'

export default function EnvironmentStudio({ resolution = 128 }) {
  return (
    <Environment resolution={resolution} frames={1} background={false}>
      <Lightformer
        form="rect"
        intensity={1.4}
        color="#bcd4ff"
        position={[0, 2.5, -7]}
        scale={[10, 6, 1]}
      />

      <Lightformer
        form="rect"
        intensity={2.6}
        color="#ffe3bd"
        position={[7, 4, 1]}
        rotation={[0, -Math.PI / 2, 0]}
        scale={[7, 3.4, 1]}
      />

      <Lightformer
        form="rect"
        intensity={1.6}
        color="#9fc4ff"
        position={[-7, 3, 0.5]}
        rotation={[0, Math.PI / 2, 0]}
        scale={[6, 3, 1]}
      />

      <Lightformer
        form="circle"
        intensity={1.8}
        color="#fff6e6"
        position={[0, 8, 0]}
        rotation={[Math.PI / 2, 0, 0]}
        scale={[6, 6, 1]}
      />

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
