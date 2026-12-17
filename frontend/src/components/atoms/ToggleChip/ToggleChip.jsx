import './ToggleChip.css'

/**
 * Glass pill toggle used for the in-scene effects
 * (snow, auto-rotation, glow). Reports its state via aria-pressed.
 */
export function ToggleChip({
  icon,
  label,
  active = true,
  onClick,
  className = '',
}) {
  const classes = ['xmas-chip', active ? 'xmas-chip--active' : '', className]
    .filter(Boolean)
    .join(' ')

  return (
    <button
      type="button"
      className={classes}
      aria-pressed={active}
      onClick={onClick}
    >
      {icon ? <span className="xmas-chip__icon">{icon}</span> : null}
      <span className="xmas-chip__label">{label}</span>
      <span className="xmas-chip__dot" aria-hidden="true" />
    </button>
  )
}

export default ToggleChip
