/**
 * Deterministic pseudo-random generator (mulberry32).
 * The same seed always yields the same sequence, so particle geometry is
 * stable across reloads and remounts (reproducible framing) while the
 * render phase stays pure — Math.random() is not allowed during render.
 */
export function createRandom(seed = 20251224) {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/**
 * Picks one random item from a list (Math.random on purpose: unlike the
 * seeded generator above, rotating copy SHOULD differ on every visit).
 */
export function pickRandom(items) {
  return items[Math.floor(Math.random() * items.length)]
}
