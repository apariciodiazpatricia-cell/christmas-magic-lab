export default function SnowGround() {
  const RIM_RADIUS = 1.287
  const RIM_Y = -0.95
  const FLATTEN = 0.45

  return (
    <mesh
      position={[0, RIM_Y, 0]}
      scale={[1, FLATTEN, 1]}
      receiveShadow
      castShadow
    >
      <sphereGeometry
        args={[RIM_RADIUS, 56, 28, 0, Math.PI * 2, 0, Math.PI / 2]}
      />
      <meshStandardMaterial
        color="#c9d6ec"
        roughness={0.92}
        metalness={0}
        envMapIntensity={0.35}
      />
    </mesh>
  )
}
