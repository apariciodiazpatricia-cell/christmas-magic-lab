import './ActionButton.css'

/**
 * Primary / ghost pill button shared by every overlay.
 * Real <button> element with visible focus ring for keyboard users.
 */
export function ActionButton({
  children,
  variant = 'primary',
  icon,
  className = '',
  type = 'button',
  ...rest
}) {
  const classes = ['xmas-button', `xmas-button--${variant}`, className]
    .filter(Boolean)
    .join(' ')

  return (
    <button type={type} className={classes} {...rest}>
      {icon ? <span className="xmas-button__icon">{icon}</span> : null}
      <span className="xmas-button__label">{children}</span>
    </button>
  )
}

export default ActionButton
