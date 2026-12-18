import { motion } from 'framer-motion'
import ActionButton from '../../atoms/ActionButton/ActionButton'
import Icon from '../../atoms/Icon/Icon'
import { intro } from '../../../config/copy'
import './IntroOverlay.css'

const container = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.16, delayChildren: 0.25 },
  },
  exit: {
    transition: { staggerChildren: 0.05, staggerDirection: -1 },
  },
}

const item = {
  hidden: { opacity: 0, y: 26 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.9, ease: [0.22, 0.61, 0.36, 1] },
  },
  exit: { opacity: 0, y: -14, transition: { duration: 0.45 } },
}

export function IntroOverlay({ onStart }) {
  return (
    <motion.div
      className="xmas-overlay xmas-overlay--passive xmas-intro"
      variants={container}
      initial="hidden"
      animate="show"
      exit="exit"
    >
      <div className="xmas-intro__content">
        <motion.p className="xmas-kicker" variants={item}>
          {intro.kicker}
        </motion.p>

        <h1 className="xmas-display xmas-intro__phrase">
          <motion.span className="xmas-intro__line" variants={item}>
            {intro.phraseTop}
          </motion.span>
          <motion.span
            className="xmas-intro__line xmas-intro__line--accent"
            variants={item}
          >
            {intro.phraseBottom}
          </motion.span>
        </h1>

        <motion.div
          className="xmas-ornament"
          variants={item}
          aria-hidden="true"
        >
          <span className="xmas-ornament__gem" />
        </motion.div>

        <motion.p className="xmas-intro__subtitle" variants={item}>
          {intro.subtitle}
        </motion.p>

        <motion.div className="xmas-intro__actions" variants={item}>
          <ActionButton onClick={onStart} icon={<Icon name="glow" size={16} />}>
            {intro.cta}
          </ActionButton>
          <p className="xmas-intro__sound-note">{intro.soundNote}</p>
        </motion.div>

        <motion.p className="xmas-intro__note" variants={item}>
          {intro.note}
        </motion.p>

        <motion.p className="xmas-intro__hint" variants={item}>
          {intro.hint}
        </motion.p>

        <motion.p className="xmas-intro__creator" variants={item}>
          {intro.creator}
        </motion.p>
      </div>
    </motion.div>
  )
}

export default IntroOverlay
