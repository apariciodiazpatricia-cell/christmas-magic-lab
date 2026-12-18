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

function EffectDriver() {
  useFrame((_, delta) => {
    decayEffects(Math.min(delta, 0.1), sceneConfig.timings.stormDecay)
  })
  return null
}

function AutoClearKeeper() {
  const gl = useThree((state) => state.gl)
  useFrame(() => {
    gl.autoClear = true
  }, -50)
  return null
}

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
