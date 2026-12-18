import {
  EffectComposer,
  Bloom,
  Vignette,
  Noise,
  ToneMapping,
} from '@react-three/postprocessing'
import { BlendFunction } from 'postprocessing'

export default function PostEffects({ enabled = true, glow = true }) {
  if (!enabled) return null

  return (
    <EffectComposer multisampling={0}>
      <ToneMapping />
      {glow ? (
        <Bloom
          intensity={0.5}
          luminanceThreshold={1.6}
          luminanceSmoothing={0.5}
          mipmapBlur
          radius={0.72}
        />
      ) : null}
      <Vignette offset={0.2} darkness={0.6} />
      <Noise
        opacity={0.028}
        premultiply
        blendFunction={BlendFunction.OVERLAY}
      />
    </EffectComposer>
  )
}
