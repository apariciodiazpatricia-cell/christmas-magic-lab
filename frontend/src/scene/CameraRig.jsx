import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import { sceneConfig } from '../config/experienceConfig'
import { easeInOutCubic, easeOutCubic, lerp } from '../utils/math'
import { effectsBus } from '../state/effectsBus'

const GLOBE_CENTER = new THREE.Vector3(...sceneConfig.globe.center)
const BASE_TARGET = new THREE.Vector3(...sceneConfig.camera.target)

/**
 * Cinematic camera:
 *  - loading/intro: slow orbital drift while the globe materialises
 *    (framed off-centre so the copy and the sphere never fight)
 *  - explore: a single eased push-in transition, then damped OrbitControls
 *  - message/final: controls stay put behind the overlays
 * The same component re-centres the framing when returning to the intro.
 */
export default function CameraRig({ phase, reducedMotion, autoRotate }) {
  const controlsRef = useRef(null)
  const { camera, size } = useThree()
  const modeRef = useRef('drift')
  const transitionRef = useRef({
    progress: 0,
    fromPos: new THREE.Vector3(),
    fromTarget: new THREE.Vector3(),
    toPos: new THREE.Vector3(),
    toTarget: new THREE.Vector3(),
  })

  const isDriftPhase = phase === 'loading' || phase === 'intro'
  const portrait = size.width / size.height < 0.85

  // Portrait screens need a wider field of view to keep the globe framed.
  useEffect(() => {
    camera.fov = portrait
      ? sceneConfig.camera.portraitFov
      : sceneConfig.camera.fov
    camera.updateProjectionMatrix()
  }, [camera, portrait])

  const introTarget = useRef(new THREE.Vector3())

  // Phase changes drive the mode machine (refs only — React state stays
  // out of the camera pipeline; see useFrame for the controls hand-off).
  useEffect(() => {
    const transition = transitionRef.current

    if (isDriftPhase) {
      if (modeRef.current !== 'drift') {
        // Back to the intro framing (restart): eased flight home.
        transition.progress = 0
        transition.fromPos.copy(camera.position)
        transition.fromTarget.copy(
          controlsRef.current ? controlsRef.current.target : BASE_TARGET,
        )
        introTarget.current.copy(computeIntroTarget(portrait))
        transition.toTarget.copy(introTarget.current)
        transition.toPos.copy(
          computeDriftPosition(introTarget.current, 1, 0, reducedMotion),
        )
        modeRef.current = 'transitionToIntro'
      }
      return
    }

    if (modeRef.current === 'drift') {
      transition.progress = 0
      transition.fromPos.copy(camera.position)
      transition.fromTarget.copy(introTarget.current)
      transition.toTarget.copy(BASE_TARGET)

      // Continue from the current angles, pushing in for the reveal.
      const offset = new THREE.Vector3().subVectors(
        camera.position,
        GLOBE_CENTER,
      )
      const spherical = new THREE.Spherical().setFromVector3(offset)
      spherical.radius = Math.max(
        sceneConfig.camera.minDistance + 0.4,
        spherical.radius - 1.7,
      )
      spherical.phi = THREE.MathUtils.clamp(
        spherical.phi,
        sceneConfig.camera.minPolarAngle,
        sceneConfig.camera.maxPolarAngle,
      )
      spherical.theta += 0.12
      transition.toPos.setFromSpherical(spherical).add(GLOBE_CENTER)

      modeRef.current = 'transitionToOrbit'
    }
    // Any other transition (message → explore, final → …) keeps the orbit.
  }, [phase, isDriftPhase, camera, portrait, reducedMotion])

  useFrame((state, delta) => {
    const mode = modeRef.current
    const controls = controlsRef.current

    if (mode === 'drift') {
      const t = state.clock.elapsedTime
      const entrance = easeOutCubic(effectsBus.entrance)
      const target = computeIntroTarget(portrait)
      introTarget.current.copy(target)
      const position = computeDriftPosition(target, entrance, t, reducedMotion)
      camera.position.copy(position)
      camera.lookAt(target)
      if (controls) {
        // Park the controls (three's update() respects `enabled`), but keep
        // their target glued to the cinematic framing so the hand-off is
        // seamless: enabling from here is a no-op for the camera.
        controls.enabled = false
        controls.target.copy(target)
      }
      return
    }

    if (mode === 'transitionToOrbit' || mode === 'transitionToIntro') {
      const transition = transitionRef.current
      const duration = mode === 'transitionToOrbit' ? 1.7 : 1.35
      transition.progress = Math.min(1, transition.progress + delta / duration)
      const eased = easeInOutCubic(transition.progress)

      camera.position.lerpVectors(transition.fromPos, transition.toPos, eased)
      const target = new THREE.Vector3().lerpVectors(
        transition.fromTarget,
        transition.toTarget,
        eased,
      )
      camera.lookAt(target)

      if (controls) {
        controls.enabled = false
        controls.target.copy(target)
      }

      if (transition.progress >= 1) {
        if (mode === 'transitionToOrbit') {
          // Hand over to OrbitControls: target already matches, so the
          // first update() reads our exact final position. No snap.
          modeRef.current = 'orbit'
          if (controls) controls.enabled = true
        } else {
          modeRef.current = 'drift'
        }
      }
      return
    }

    // mode === 'orbit': OrbitControls owns the camera from here.
    if (controls) controls.enabled = true
  }, -1)

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enablePan={false}
      enableDamping
      dampingFactor={0.06}
      rotateSpeed={0.55}
      zoomSpeed={0.7}
      minDistance={sceneConfig.camera.minDistance}
      maxDistance={sceneConfig.camera.maxDistance}
      minPolarAngle={sceneConfig.camera.minPolarAngle}
      maxPolarAngle={sceneConfig.camera.maxPolarAngle}
      target={sceneConfig.camera.target}
      autoRotate={autoRotate && phase === 'explore' && !reducedMotion}
      autoRotateSpeed={sceneConfig.camera.autoRotateSpeed}
    />
  )
}

/** Where the camera looks during the intro (globe pushed off-centre). */
function computeIntroTarget(portrait) {
  if (portrait) return new THREE.Vector3(0, 0.95, 0)
  // Negative x: looking left of the globe pushes the sphere to the right
  // half of the screen, clearing the copy column on the left.
  return new THREE.Vector3(-2.1, 1.7, 0)
}

/** Slow orbital drift around the globe while the intro is on screen. */
function computeDriftPosition(target, entrance, time, reducedMotion) {
  const angle = reducedMotion ? 0 : Math.sin(time * 0.11) * 0.17
  const radius = lerp(11.6, 9.4, entrance)
  const height =
    target.y + (reducedMotion ? 0.45 : 0.62 + Math.sin(time * 0.08) * 0.16)

  const position = new THREE.Vector3()
  position.x = GLOBE_CENTER.x + Math.sin(angle) * radius
  position.z = GLOBE_CENTER.z + Math.cos(angle) * radius
  position.y = height
  return position
}
