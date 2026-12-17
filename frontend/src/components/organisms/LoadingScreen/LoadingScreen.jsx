import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import BrandMark from '../../atoms/BrandMark/BrandMark'
import { loading } from '../../../config/copy'
import { sceneConfig } from '../../../config/experienceConfig'
import { pickRandom } from '../../../utils/random'
import './LoadingScreen.css'

/**
 * Cinematic loading gate.
 * Progress creeps while the scene boots, only completing once the WebGL
 * canvas reported ready AND the minimum elegant display time elapsed.
 */
export function LoadingScreen({ ready, onFinish }) {
  const [progress, setProgress] = useState(0)
  // Rotating status line: a different one on every visit.
  const [phrase] = useState(() => pickRandom(loading.phrases))
  const startRef = useRef(0)
  const finishedRef = useRef(false)

  useEffect(() => {
    startRef.current = performance.now()
  }, [])

  useEffect(() => {
    let frame = 0
    let finishTimer = 0
    let value = 0

    const step = () => {
      const elapsed = performance.now() - startRef.current
      const canFinish = ready && elapsed >= sceneConfig.timings.minLoaderTime
      const creep = Math.min(
        0.78,
        (elapsed / sceneConfig.timings.minLoaderTime) * 0.78,
      )
      const target = canFinish ? 1 : creep

      value += (target - value) * 0.07
      if (target === 1 && value > 0.994) value = 1
      setProgress(value)

      if (value === 1) {
        if (!finishedRef.current) {
          finishedRef.current = true
          finishTimer = window.setTimeout(() => onFinish(), 380)
        }
        return
      }
      frame = requestAnimationFrame(step)
    }

    frame = requestAnimationFrame(step)
    return () => {
      cancelAnimationFrame(frame)
      window.clearTimeout(finishTimer)
    }
  }, [ready, onFinish])

  const percent = Math.round(progress * 100)

  return (
    <motion.div
      className="xmas-loader"
      initial={{ opacity: 1 }}
      exit={{
        opacity: 0,
        transition: { duration: 0.9, ease: [0.22, 0.61, 0.36, 1] },
      }}
      role="status"
      aria-live="polite"
      aria-label={phrase}
    >
      <span className="xmas-loader__halo" aria-hidden="true" />
      <div className="xmas-loader__core">
        <BrandMark size="large" />
        <div
          className="xmas-loader__bar"
          role="progressbar"
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <span
            className="xmas-loader__fill"
            style={{ width: `${percent}%` }}
          />
        </div>
        <div className="xmas-loader__meta">
          <p className="xmas-loader__status">{phrase}</p>
          <p className="xmas-loader__percent">{percent}%</p>
        </div>
      </div>
    </motion.div>
  )
}

export default LoadingScreen
