import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { sceneConfig } from '../../../config/experienceConfig'
import {
  experienceActions,
  useExperience,
} from '../../../state/experienceStore'
import './ToastStack.css'

/**
 * One note; owns its own dismissal timer so nothing leaks.
 */
function ToastItem({ toast }) {
  useEffect(() => {
    const timer = window.setTimeout(
      () => experienceActions.removeToast(toast.id),
      sceneConfig.timings.toastDuration,
    )
    return () => window.clearTimeout(timer)
  }, [toast.id])

  return (
    <motion.li
      className="xmas-toast"
      layout
      initial={{ opacity: 0, y: 24, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -12, scale: 0.98, transition: { duration: 0.35 } }}
      transition={{ duration: 0.55, ease: [0.22, 0.61, 0.36, 1] }}
    >
      <p className="xmas-toast__kicker">{toast.kicker}</p>
      <p className="xmas-toast__text">{toast.text}</p>
    </motion.li>
  )
}

/**
 * Transient secret notes, stacked above the HUD, announced politely.
 */
export function ToastStack() {
  const { toasts } = useExperience()

  return (
    <div className="xmas-toasts" aria-live="polite" aria-atomic="false">
      <ul className="xmas-toasts__list">
        <AnimatePresence initial={false}>
          {toasts.map((toast) => (
            <ToastItem key={toast.id} toast={toast} />
          ))}
        </AnimatePresence>
      </ul>
    </div>
  )
}

export default ToastStack
