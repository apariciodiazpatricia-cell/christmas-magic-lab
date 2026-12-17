import ActionButton from '../../atoms/ActionButton/ActionButton'
import BrandMark from '../../atoms/BrandMark/BrandMark'
import { fallback } from '../../../config/copy'
import './WebGLFallback.css'

/** Deterministic snowflakes for the CSS-only fallback scene. */
const FLAKES = Array.from({ length: 22 }, (_, index) => ({
  left: `${(index * 37 + 11) % 100}%`,
  size: 3 + (index % 4) * 2,
  delay: (index % 9) * 1.4,
  duration: 9 + (index % 6) * 2.4,
  opacity: 0.35 + (index % 5) * 0.13,
}))

/**
 * Graceful degradation: no WebGL (or a lost context) still renders a
 * complete, elegant greeting — message included — instead of a blank page.
 */
export function WebGLFallback({ contextLost = false }) {
  return (
    <div className="xmas-fallback">
      <div className="xmas-fallback__glow" aria-hidden="true" />
      <div className="xmas-fallback__snow" aria-hidden="true">
        {FLAKES.map((flake, index) => (
          <span
            key={index}
            className="xmas-fallback__flake"
            style={{
              left: flake.left,
              width: flake.size,
              height: flake.size,
              animationDelay: `${flake.delay}s`,
              animationDuration: `${flake.duration}s`,
              opacity: flake.opacity,
            }}
          />
        ))}
      </div>

      <main className="xmas-fallback__content">
        <BrandMark size="large" />

        <p className="xmas-kicker">
          {contextLost ? 'La magia se interrumpió' : fallback.title}
        </p>

        <h1 className="xmas-display xmas-fallback__title">
          {fallback.greeting}
        </h1>

        <p className="xmas-fallback__body">
          {contextLost ? fallback.contextLost : fallback.body}
        </p>

        <blockquote className="xmas-display xmas-fallback__lead">
          «{fallback.messageLead}»
        </blockquote>

        <ul className="xmas-fallback__thanks">
          {fallback.messageThanks.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>

        <p className="xmas-fallback__signature">{fallback.signature}</p>

        <ActionButton variant="ghost" onClick={() => window.location.reload()}>
          {fallback.reload}
        </ActionButton>
      </main>
    </div>
  )
}

export default WebGLFallback
