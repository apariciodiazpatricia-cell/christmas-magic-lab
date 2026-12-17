import { useState } from 'react'
import { motion } from 'framer-motion'
import ActionButton from '../../atoms/ActionButton/ActionButton'
import Icon from '../../atoms/Icon/Icon'
import { finale, intro } from '../../../config/copy'
import { pickRandom } from '../../../utils/random'
import { experienceActions } from '../../../state/experienceStore'
import {
  shareExperience,
  shareResultCopy,
} from '../../../services/shareService'
import './FinalOverlay.css'

/** Hand-placed golden motes — deterministic, no random re-renders. */
const DUST = [
  { left: '8%', top: '22%', size: 5, delay: 0, duration: 7.5 },
  { left: '18%', top: '68%', size: 3, delay: 1.4, duration: 9 },
  { left: '27%', top: '12%', size: 4, delay: 2.8, duration: 8.2 },
  { left: '36%', top: '78%', size: 6, delay: 0.7, duration: 10 },
  { left: '46%', top: '30%', size: 3, delay: 3.4, duration: 7 },
  { left: '58%', top: '84%', size: 4, delay: 1.9, duration: 9.4 },
  { left: '66%', top: '16%', size: 5, delay: 4.2, duration: 8.6 },
  { left: '74%', top: '58%', size: 3, delay: 0.4, duration: 7.8 },
  { left: '84%', top: '34%', size: 6, delay: 2.2, duration: 10.5 },
  { left: '92%', top: '72%', size: 4, delay: 3.8, duration: 8 },
]

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.18, delayChildren: 0.35 } },
  exit: { transition: { staggerChildren: 0.06, staggerDirection: -1 } },
}

const item = {
  hidden: { opacity: 0, y: 30 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 1, ease: [0.22, 0.61, 0.36, 1] },
  },
  exit: { opacity: 0, y: -12, transition: { duration: 0.45 } },
}

/**
 * Scene 4 — the final greeting: the headline moment of the experience,
 * with a working share/copy-link action so it can travel by URL.
 */
export function FinalOverlay({ onRestart, onExplore }) {
  // Every visit gets a different wish + dedication from the pools.
  const [wish] = useState(() => pickRandom(finale.wishes))
  const [dedication] = useState(() => pickRandom(finale.dedications))

  const handleShare = async () => {
    const result = await shareExperience()
    if (result === 'copied') {
      experienceActions.pushToast({
        kicker: 'Compartir',
        text: shareResultCopy.copied,
      })
    } else if (result === 'shared') {
      experienceActions.pushToast({
        kicker: 'Compartir',
        text: shareResultCopy.shared,
      })
    } else if (result === 'error') {
      experienceActions.pushToast({
        kicker: 'Compartir',
        text: shareResultCopy.error,
      })
    }
  }

  return (
    <motion.div
      className="xmas-overlay xmas-overlay__scrim xmas-final"
      variants={container}
      initial="hidden"
      animate="show"
      exit="exit"
      role="dialog"
      aria-modal="true"
      aria-label={finale.title}
    >
      <div className="xmas-final__dust" aria-hidden="true">
        {DUST.map((mote, index) => (
          <span
            key={index}
            className="xmas-final__mote"
            style={{
              left: mote.left,
              top: mote.top,
              width: mote.size,
              height: mote.size,
              animationDelay: `${mote.delay}s`,
              animationDuration: `${mote.duration}s`,
            }}
          />
        ))}
      </div>

      <div className="xmas-final__content">
        <motion.p className="xmas-kicker" variants={item}>
          {intro.kicker}
        </motion.p>

        <h1 className="xmas-display xmas-final__title">
          <motion.span className="xmas-final__word" variants={item}>
            Feliz
          </motion.span>
          <motion.span
            className="xmas-final__word xmas-final__word--accent"
            variants={item}
          >
            Navidad
          </motion.span>
        </h1>

        <motion.div
          className="xmas-ornament"
          variants={item}
          aria-hidden="true"
        >
          <span className="xmas-ornament__gem" />
        </motion.div>

        <motion.p className="xmas-final__wish" variants={item}>
          {wish}
        </motion.p>

        <motion.p className="xmas-final__dedication" variants={item}>
          {dedication}
        </motion.p>

        <motion.p className="xmas-final__signature" variants={item}>
          {finale.signature}
        </motion.p>

        <motion.p className="xmas-final__postscript" variants={item}>
          {finale.postscript}
        </motion.p>

        <motion.div className="xmas-final__actions" variants={item}>
          <ActionButton
            onClick={handleShare}
            icon={<Icon name="link" size={16} />}
          >
            {finale.share}
          </ActionButton>
          <ActionButton
            variant="ghost"
            onClick={onRestart}
            icon={<Icon name="restart" size={16} />}
          >
            {finale.restart}
          </ActionButton>
          <ActionButton
            variant="quiet"
            onClick={onExplore}
            icon={<Icon name="compass" size={16} />}
          >
            {finale.explore}
          </ActionButton>
        </motion.div>
      </div>
    </motion.div>
  )
}

export default FinalOverlay
