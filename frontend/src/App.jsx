import { useCallback, useState } from 'react'
import { AnimatePresence, MotionConfig } from 'framer-motion'
import LoadingScreen from './components/organisms/LoadingScreen/LoadingScreen'
import IntroOverlay from './components/organisms/IntroOverlay/IntroOverlay'
import HudPanel from './components/organisms/HudPanel/HudPanel'
import MessageOverlay from './components/organisms/MessageOverlay/MessageOverlay'
import FinalOverlay from './components/organisms/FinalOverlay/FinalOverlay'
import ToastStack from './components/organisms/ToastStack/ToastStack'
import WebGLFallback from './components/organisms/WebGLFallback/WebGLFallback'
import ExperienceCanvas from './scene/ExperienceCanvas'
import {
  useDeviceTier,
  usePrefersReducedMotion,
  useWebGLSupport,
} from './hooks/useDeviceTier'
import { useDeviceShake } from './hooks/useDeviceShake'
import { experienceActions, useExperience } from './state/experienceStore'
import { triggerStorm } from './state/effectsBus'
import { musicService } from './services/musicService'
import { hud } from './config/copy'

/**
 * Application shell.
 * Owns the phase machine (loading → intro → explore → message → final),
 * the WebGL support check and every DOM layer over the 3D canvas.
 */
export default function App() {
  const supported = useWebGLSupport()
  const reducedMotion = usePrefersReducedMotion()
  const tier = useDeviceTier()
  const { phase, contextLost } = useExperience()
  const [canvasReady, setCanvasReady] = useState(false)

  const handleCanvasReady = useCallback(() => setCanvasReady(true), [])
  const handleFinishLoading = useCallback(
    () => experienceActions.finishLoading(),
    [],
  )
  const handleStart = useCallback(() => {
    // Start the music on this user gesture (autoplay policy requires it).
    experienceActions.setMusicEnabled(true)
    musicService.play()
    experienceActions.setPhase('explore')
  }, [])
  const handleShake = useCallback(() => triggerStorm(1.1), [])

  const handleToggleMusic = useCallback(() => {
    const next = !musicService.isEnabled()
    if (next) {
      musicService.play()
    } else {
      musicService.stop()
    }
    experienceActions.setMusicEnabled(next)
  }, [])

  const { permission, requestPermission } = useDeviceShake(handleShake)

  const handleRequestMotion = useCallback(async () => {
    const result = await requestPermission()
    if (result === 'granted') {
      experienceActions.pushToast({
        kicker: 'Movimiento',
        text: hud.labels.motionGranted,
      })
    } else if (result === 'denied') {
      experienceActions.pushToast({
        kicker: 'Movimiento',
        text: hud.labels.motionDenied,
      })
    } else {
      experienceActions.pushToast({
        kicker: 'Movimiento',
        text: hud.labels.motionUnsupported,
      })
    }
  }, [requestPermission])

  if (!supported || contextLost) {
    return <WebGLFallback contextLost={contextLost} />
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="xmas-app">
        <div className="xmas-app__canvas">
          <ExperienceCanvas
            tier={tier}
            reducedMotion={reducedMotion}
            phase={phase}
            onReady={handleCanvasReady}
          />
        </div>

        <AnimatePresence>
          {phase === 'loading' ? (
            <LoadingScreen ready={canvasReady} onFinish={handleFinishLoading} />
          ) : null}
        </AnimatePresence>

        <AnimatePresence>
          {phase === 'intro' ? <IntroOverlay onStart={handleStart} /> : null}
        </AnimatePresence>

        <AnimatePresence>
          {phase === 'explore' ? (
            <HudPanel
              onShake={handleShake}
              onReadMessage={() => experienceActions.setPhase('message')}
              motionPermission={permission}
              onRequestMotion={handleRequestMotion}
              onToggleMusic={handleToggleMusic}
            />
          ) : null}
        </AnimatePresence>

        <AnimatePresence>
          {phase === 'message' ? (
            <MessageOverlay
              onFinish={() => experienceActions.setPhase('final')}
              onBack={() => experienceActions.setPhase('explore')}
            />
          ) : null}
        </AnimatePresence>

        <AnimatePresence>
          {phase === 'final' ? (
            <FinalOverlay
              onRestart={() => experienceActions.resetExperience()}
              onExplore={() => experienceActions.setPhase('explore')}
            />
          ) : null}
        </AnimatePresence>

        <ToastStack />

        <p className="sr-only">
          Escena 3D interactiva: una bola de nieve de cristal con un árbol
          navideño iluminado, regalos, nieve cayendo y detalles de programación.
          Puedes explorarla con los controles de la interfaz o leer directamente
          el mensaje de agradecimiento.
        </p>
      </div>
    </MotionConfig>
  )
}
