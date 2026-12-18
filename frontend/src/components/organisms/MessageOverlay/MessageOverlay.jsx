import { motion } from 'framer-motion'
import ActionButton from '../../atoms/ActionButton/ActionButton'
import Icon from '../../atoms/Icon/Icon'
import { message } from '../../../config/copy'
import './MessageOverlay.css'

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.14, delayChildren: 0.3 } },
  exit: { transition: { staggerChildren: 0.06, staggerDirection: -1 } },
}

const item = {
  hidden: { opacity: 0, y: 24 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.85, ease: [0.22, 0.61, 0.36, 1] },
  },
  exit: { opacity: 0, y: -10, transition: { duration: 0.4 } },
}

export function MessageOverlay({ onFinish, onBack }) {
  return (
    <motion.div
      className="xmas-overlay xmas-overlay__scrim xmas-message"
      variants={container}
      initial="hidden"
      animate="show"
      exit="exit"
      role="dialog"
      aria-modal="true"
      aria-label="Mensaje de agradecimiento"
    >
      <article className="xmas-message__card">
        <motion.p className="xmas-kicker" variants={item}>
          {message.kicker}
        </motion.p>

        <motion.blockquote
          className="xmas-display xmas-message__lead"
          variants={item}
        >
          «{message.lead}»
        </motion.blockquote>

        <motion.div
          className="xmas-ornament"
          variants={item}
          aria-hidden="true"
        >
          <span className="xmas-ornament__gem" />
        </motion.div>

        <ul className="xmas-message__thanks">
          {message.thanks.map((line) => (
            <motion.li key={line} variants={item}>
              {line}
            </motion.li>
          ))}
        </ul>

        <motion.p className="xmas-message__sign" variants={item}>
          — {message.signature}
        </motion.p>

        <motion.p className="xmas-message__hint" variants={item}>
          {message.hint}
        </motion.p>

        <motion.div className="xmas-message__actions" variants={item}>
          <ActionButton
            onClick={onFinish}
            icon={<Icon name="arrowRight" size={16} />}
          >
            {message.cta}
          </ActionButton>
          <ActionButton variant="quiet" onClick={onBack}>
            {message.back}
          </ActionButton>
        </motion.div>
      </article>
    </motion.div>
  )
}

export default MessageOverlay
