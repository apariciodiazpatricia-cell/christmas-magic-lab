import { useEffect } from 'react'
import { motion } from 'framer-motion'
import BrandMark from '../../atoms/BrandMark/BrandMark'
import Icon from '../../atoms/Icon/Icon'
import ToggleChip from '../../atoms/ToggleChip/ToggleChip'
import { greetings, hud, intro, secrets } from '../../../config/copy'
import { pickRandom } from '../../../utils/random'
import {
  experienceActions,
  useExperience,
} from '../../../state/experienceStore'
import './HudPanel.css'

const layer = {
  hidden: { opacity: 0, y: -12 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: [0.22, 0.61, 0.36, 1], delay: 0.15 },
  },
  exit: { opacity: 0, y: 8, transition: { duration: 0.4 } },
}

/**
 * Scene 2 — persistent HUD: brand, secret counter, effect toggles and
 * the path to the message. Bars are click-through so dragging the camera
 * over empty areas still works.
 */
export function HudPanel({
  onShake,
  onReadMessage,
  motionPermission,
  onRequestMotion,
  onToggleMusic,
}) {
  const { discovered, toggles } = useExperience()
  const total = secrets.length
  const complete = discovered.length === total

  // Random seasonal greetings while exploring: a different one every few
  // seconds, so there is always something new to read. Timers are cleared
  // on unmount (leak-free, also when the phase changes quickly).
  useEffect(() => {
    const timers = []
    const schedule = (delay) => {
      timers.push(
        window.setTimeout(() => {
          experienceActions.pushToast({
            kicker: 'Felices fiestas',
            text: pickRandom(greetings),
          })
          schedule(38000 + Math.random() * 24000)
        }, delay),
      )
    }
    schedule(6500)
    return () => timers.forEach((timer) => window.clearTimeout(timer))
  }, [])

  return (
    <motion.div
      className="xmas-hud"
      variants={layer}
      initial="hidden"
      animate="show"
      exit="exit"
    >
      <header className="xmas-hud__top">
        <BrandMark />
        <div
          className="xmas-hud__counter"
          aria-label={`${hud.counterLabel}: ${discovered.length} de ${total} descubiertos`}
        >
          <Icon name="star" size={14} />
          <span>{hud.counterLabel}</span>
          <strong>{hud.counterOf(discovered.length, total)}</strong>
        </div>
      </header>

      <p className="xmas-hud__hint" aria-hidden="true">
        {intro.hint}
      </p>

      <footer className="xmas-hud__bottom">
        <div
          className="xmas-hud__actions"
          role="group"
          aria-label="Controles de la experiencia"
        >
          <button type="button" className="xmas-hud__action" onClick={onShake}>
            <Icon name="shake" size={15} />
            <span>{hud.actions.shake}</span>
          </button>

          {motionPermission === 'granted' ||
          motionPermission === 'needsPermission' ? (
            <button
              type="button"
              className="xmas-hud__action"
              onClick={onRequestMotion}
            >
              <Icon name="shake" size={15} />
              <span>{hud.actions.motion}</span>
            </button>
          ) : null}

          <ToggleChip
            icon={<Icon name="snow" size={15} />}
            label={hud.actions.snow}
            active={toggles.snow}
            onClick={() => experienceActions.toggleEffect('snow')}
          />
          <ToggleChip
            icon={<Icon name="rotate" size={15} />}
            label={hud.actions.rotate}
            active={toggles.autoRotate}
            onClick={() => experienceActions.toggleEffect('autoRotate')}
          />
          <ToggleChip
            icon={<Icon name="glow" size={15} />}
            label={hud.actions.glow}
            active={toggles.glow}
            onClick={() => experienceActions.toggleEffect('glow')}
          />
          <ToggleChip
            icon={<Icon name="music" size={15} />}
            label={hud.actions.music}
            active={toggles.music}
            onClick={onToggleMusic}
          />

          <button
            type="button"
            className={`xmas-hud__message${complete ? ' xmas-hud__message--pulse' : ''}`}
            onClick={onReadMessage}
          >
            <Icon name="message" size={15} />
            <span>{hud.actions.message}</span>
          </button>
        </div>
      </footer>
    </motion.div>
  )
}

export default HudPanel
