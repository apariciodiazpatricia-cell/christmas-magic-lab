import { Suspense, useCallback, useEffect, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { qualityPresets, sceneConfig } from '../config/experienceConfig'
import { bindPointerTracking, hasPointerDragged } from '../state/pointerTracker'
import { decayEffects, triggerStorm } from '../state/effectsBus'
import {
  experienceActions,
  getExperienceState,
  useExperience,
} from '../state/experienceStore'
import CameraRig from './CameraRig'
import LightingRig from './LightingRig'
import EnvironmentStudio from './EnvironmentStudio'
import SkyDome from './SkyDome'
import FloorStage from './FloorStage'
import SnowGlobe from './globe/SnowGlobe'
import SantaSleigh from './globe/SantaSleigh'
import Snowfall from './particles/Snowfall'
import MagicDust from './particles/MagicDust'
import SparkBurst from './particles/SparkBurst'
import PostEffects from './effects/PostEffects'

/** Single writer for the per-frame decay of transient effects. */
function EffectDriver() {
  useFrame((_, delta) => {
    decayEffects(Math.min(delta, 0.1), sceneConfig.timings.stormDecay)
  })
  return null
}

/**
 * The postprocessing composer forces `gl.autoClear = false` while it is
 * mounted, but drei's transmission buffers render through plain
 * `renderer.render()` calls that rely on autoClear — without it they
 * accumulate every frame and the globe fills with white trails.
 * Runs first in the frame (priority −50); fullscreen-quad passes are
 * unaffected by clearing since they cover every pixel anyway.
 */
function AutoClearKeeper() {
  const gl = useThree((state) => state.gl)
  useFrame(() => {
    gl.autoClear = true
  }, -50)
  return null
}

/**
 * Root of the 3D experience: quality-gated Canvas, scene composition,
 * pause-when-hidden, pointer bookkeeping and context-loss recovery.
 */
export default function ExperienceCanvas({
  tier,
  reducedMotion,
  phase,
  onReady,
}) {
  const preset = qualityPresets[tier]
  const { toggles } = useExperience()
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    const onVisibility = () => setPaused(document.hidden)
    document.addEventListener('visibilitychange', onVisibility)
    return () => document.removeEventListener('visibilitychange', onVisibility)
  }, [])

  const handleCreated = useCallback(
    ({ gl, scene }) => {
      gl.toneMapping = THREE.ACESFilmicToneMapping
      gl.toneMappingExposure = 1.0
      scene.fog = new THREE.FogExp2(
        sceneConfig.fog.color,
        sceneConfig.fog.density,
      )

      bindPointerTracking(gl.domElement)
      gl.domElement.addEventListener('webglcontextlost', (event) => {
        event.preventDefault()
        experienceActions.setContextLost(true)
      })

      onReady()
    },
    [onReady],
  )

  const handlePointerMissed = useCallback(() => {
    if (hasPointerDragged()) return
    if (getExperienceState().phase !== 'explore') return
    // An empty click anywhere in the scene shakes the globe.
    triggerStorm(1)
  }, [])

  return (
    <Canvas
      dpr={preset.dpr}
      frameloop={paused ? 'never' : 'always'}
      shadows={preset.shadows ? 'soft' : false}
      gl={{
        antialias: preset.antialias,
        powerPreference: 'high-performance',
        alpha: false,
        stencil: false,
      }}
      camera={{
        position: sceneConfig.camera.position,
        fov: sceneConfig.camera.fov,
        near: 0.1,
        far: 90,
      }}
      onCreated={handleCreated}
      onPointerMissed={handlePointerMissed}
    >
      <Suspense fallback={null}>
        <SkyDome reducedMotion={reducedMotion} />
        <LightingRig shadows={preset.shadows} />
        <EnvironmentStudio resolution={preset.environmentResolution} />
        <FloorStage shadows={preset.shadows} reflector={preset.reflector} />

        <SnowGlobe
          preset={preset}
          reducedMotion={reducedMotion}
          snowActive={toggles.snow}
          active={phase !== 'loading'}
        />

        {/* A playful Santa sleigh circles the globe when snow is turned off. */}
        <SantaSleigh
          active={!toggles.snow && phase !== 'loading' && phase !== 'intro'}
          reducedMotion={reducedMotion}
        />

        <Snowfall
          variant="outer"
          count={preset.outerSnow}
          active={toggles.snow}
          reducedMotion={reducedMotion}
        />

        <MagicDust count={preset.dust} />

        {/* Two alternating pools so burst FX can overlap. */}
        <SparkBurst poolIndex={0} />
        <SparkBurst poolIndex={1} />

        <EffectDriver />
        <AutoClearKeeper />

        <PostEffects enabled={preset.bloom} glow={toggles.glow} />

        <CameraRig
          phase={phase}
          reducedMotion={reducedMotion}
          autoRotate={toggles.autoRotate}
        />
      </Suspense>
    </Canvas>
  )
}
