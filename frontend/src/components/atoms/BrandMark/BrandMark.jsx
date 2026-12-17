import Icon from '../Icon/Icon'
import './BrandMark.css'

/**
 * Minimal wordmark used in the HUD and the loading screen.
 */
export function BrandMark({ size = 'normal' }) {
  return (
    <div className={`xmas-brand xmas-brand--${size}`}>
      <span className="xmas-brand__gem" aria-hidden="true">
        <Icon name="star" size={size === 'large' ? 26 : 16} />
      </span>
      <div className="xmas-brand__text">
        <p className="xmas-brand__name">
          Christmas <span>Magic Lab</span>
        </p>
        {size === 'large' ? (
          <p className="xmas-brand__tag">Una felicitación construida en 3D</p>
        ) : null}
      </div>
    </div>
  )
}

export default BrandMark
