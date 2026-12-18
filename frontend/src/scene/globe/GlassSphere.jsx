import { useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { MeshTransmissionMaterial } from '@react-three/drei'
import * as THREE from 'three'
import { effectsBus } from '../../state/effectsBus'

const rimVertexShader = `
  varying vec3 vNormal;
  varying vec3 vView;

  void main() {
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vNormal = normalize(mat3(modelMatrix) * normal);
    vView = normalize(cameraPosition - worldPosition.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`

const rimFragmentShader = `
  uniform vec3 uColor;
  uniform float uIntensity;
  uniform float uStorm;

  varying vec3 vNormal;
  varying vec3 vView;

  void main() {
    float fresnel = pow(1.0 - abs(dot(normalize(vNormal), normalize(vView))), 3.0);
    float alpha = fresnel * (uIntensity + uStorm * 0.35);
    if (alpha <= 0.01) discard;
    gl_FragColor = vec4(uColor * (0.55 + fresnel), alpha);
  }
`

function RimGlow({ radius }) {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: rimVertexShader,
        fragmentShader: rimFragmentShader,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uColor: { value: new THREE.Color('#bcd6ff') },
          uIntensity: { value: 0 },
          uStorm: { value: 0 },
        },
      }),
    [],
  )

  useFrame(() => {
    material.uniforms.uIntensity.value = 0.14 + effectsBus.entrance * 0.42
    material.uniforms.uStorm.value = effectsBus.storm
  })

  return (
    <mesh material={material} raycast={() => null} frustumCulled={false}>
      <sphereGeometry args={[radius * 1.004, 64, 48]} />
    </mesh>
  )
}

export default function GlassSphere({ radius, transmission }) {
  return (
    <group>
      <mesh raycast={() => null}>
        <sphereGeometry args={[radius, 64, 64]} />
        <MeshTransmissionMaterial
          transmissionSampler
          transmission={1}
          thickness={0.14}

          roughness={0.075}
          ior={1.22}
          chromaticAberration={0.04}
          anisotropicBlur={0.055}
          distortion={0}
          distortionScale={0.2}
          temporalDistortion={0.03}
          samples={transmission.samples}
          color="#ffffff"
          attenuationColor="#bcd8ff"
          attenuationDistance={7}
          clearcoat={1}
          clearcoatRoughness={0.15}
          envMapIntensity={1.1}

          depthWrite={false}
        />
      </mesh>
      <RimGlow radius={radius} />
    </group>
  )
}
