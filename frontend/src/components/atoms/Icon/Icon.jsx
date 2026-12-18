/**
 * Inline SVG icon set — zero network requests, crisp at any size.
 * Stroke-based line art keeps the premium, editorial look of the UI.
 */
const glyphs = {
  snow: (
    <>
      <path d="M12 3v18" />
      <path d="M4.2 7.5l15.6 9" />
      <path d="M4.2 16.5l15.6-9" />
      <path d="M9.5 4.8L12 3l2.5 1.8" />
      <path d="M9.5 19.2L12 21l2.5-1.8" />
    </>
  ),
  rotate: (
    <>
      <path d="M20.5 12a8.5 8.5 0 1 1-2.5-6" />
      <path d="M20.5 3.5v5h-5" />
    </>
  ),
  glow: (
    <>
      <path d="M12 4l1.7 4.6L18.3 10l-4.6 1.7L12 16.3l-1.7-4.6L5.7 10l4.6-1.4z" />
      <path d="M18.5 16.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z" />
    </>
  ),
  shake: (
    <>
      <rect x="8" y="3" width="8" height="18" rx="2.2" />
      <path d="M4.5 8.5v7" />
      <path d="M19.5 8.5v7" />
      <path d="M2.4 10.5v3" />
      <path d="M21.6 10.5v3" />
    </>
  ),
  message: (
    <>
      <rect x="3" y="5.5" width="18" height="13" rx="2.4" />
      <path d="M3.6 7.4l8.4 5.6 8.4-5.6" />
    </>
  ),
  link: (
    <>
      <path d="M9.2 14.8l5.6-5.6" />
      <path d="M10.6 6.6l1.7-1.7a4.1 4.1 0 0 1 5.8 5.8l-1.7 1.7" />
      <path d="M13.4 17.4l-1.7 1.7a4.1 4.1 0 0 1-5.8-5.8l1.7-1.7" />
    </>
  ),
  star: (
    <>
      <path d="M12 3.6l2.35 5.05 5.55.72-4.08 3.86 1.08 5.47L12 16.06l-4.9 2.64 1.08-5.47L4.1 9.37l5.55-.72z" />
    </>
  ),
  restart: (
    <>
      <path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1" />
      <path d="M3.5 4v5h5" />
    </>
  ),
  arrowRight: (
    <>
      <path d="M4.5 12h14" />
      <path d="M13 6.2L18.8 12 13 17.8" />
    </>
  ),
  compass: (
    <>
      <circle cx="12" cy="12" r="8.6" />
      <path d="M14.9 9.1l-1.7 4.1-4.1 1.7 1.7-4.1z" />
    </>
  ),
  music: (
    <>
      <path d="M9 18V5l10-2v13" />
      <circle cx="7" cy="18" r="2" />
      <circle cx="17" cy="16" r="2" />
    </>
  ),
}

export function Icon({ name, size = 18, className }) {
  const glyph = glyphs[name]
  if (!glyph) return null

  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {glyph}
    </svg>
  )
}

export default Icon
