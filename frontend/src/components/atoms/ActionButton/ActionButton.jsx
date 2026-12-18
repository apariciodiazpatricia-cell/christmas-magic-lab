import './ActionButton.css'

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
