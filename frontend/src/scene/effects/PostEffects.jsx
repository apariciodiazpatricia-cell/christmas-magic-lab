import {
  EffectComposer,
  Bloom,
  Vignette,
  Noise,
  ToneMapping,
} from '@react-three/postprocessing'
import { BlendFunction } from 'postprocessing'

/**
 * Cinematic finishing pass. The composer forces the renderer's own tone
 * mapping off while mounted, so ACES runs as an explicit effect here.
 * EffectPass sorts convolution effects first, so Bloom sees linear HDR:
 * its threshold is tuned to that domain (night snow ≈ 1.2, speculars ≥ 2).
 * Then a vignette concentrates attention and a whisper of film grain.
 * Toggled live from the HUD ("Brillo") and skipped on the low tier.
 */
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
