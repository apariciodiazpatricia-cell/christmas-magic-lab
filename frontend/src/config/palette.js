/**
 * Brand and scene palette.
 * Consumed by the WebGL scene and mirrored as CSS custom properties in
 * src/styles/index.css so both layers always tell the same color story.
 */
export const palette = {
  nightInk: '#04060e',
  midnight: '#070d1c',
  horizon: '#0a1224',
  snow: '#f4f7fb',
  snowShadow: '#cfd9e8',
  champagne: '#ffd9a0',
  gold: '#ffd166',
  emerald: '#0e7a5f',
  emeraldGlow: '#00b894',
  coral: '#ff6b6b',
  blue: '#4a90e2',
  lavender: '#a78bfa',
}

/**
 * Christmas tree bulbs borrow the brand accents so the scene feels
 * festive without ever going childish.
 */
export const treeBulbColors = [
  palette.gold,
  palette.champagne,
  palette.coral,
  palette.blue,
  palette.lavender,
]
