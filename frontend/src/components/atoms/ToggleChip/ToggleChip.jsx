import './ToggleChip.css'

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
