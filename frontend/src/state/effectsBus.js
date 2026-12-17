/**
 * Mutable, per-frame effects bus.
 * Values that change every frame (storm intensity, entrance progress,
 * queued particle bursts) live here instead of React state to avoid
 * re-rendering the component tree at 60 fps.
 */

export const effectsBus = {
  /** 0..1+ snowstorm intensity; decays over time after each shake */
  storm: 0,
  /** 0..1 globe entrance progress (spectacular reveal on load) */
  entrance: 0,
  /** 0..1 extra frenzy on the tree lights after a click */
  lightFrenzy: 0,
  /** pending particle bursts: { origin: [x, y, z], color, id } */
  burstQueue: [],
  burstSeq: 0,
}

export function triggerStorm(strength = 1) {
  effectsBus.storm = Math.max(effectsBus.storm, strength)
}

export function triggerLightFrenzy() {
  effectsBus.lightFrenzy = 1
}

export function emitBurst(origin, color) {
  effectsBus.burstQueue.push({
    origin: Array.isArray(origin) ? origin : [origin.x, origin.y, origin.z],
    color,
    id: ++effectsBus.burstSeq,
  })
}

/** Consumers take bursts assigned to their pool (even/odd alternation). */
export function drainBursts(poolIndex) {
  if (effectsBus.burstQueue.length === 0) return []
  const taken = []
  const remaining = []
  for (const burst of effectsBus.burstQueue) {
    if (burst.id % 2 === poolIndex) taken.push(burst)
    else remaining.push(burst)
  }
  effectsBus.burstQueue = remaining
  return taken
}

export function decayEffects(delta, stormLambda) {
  const decay = (value) => Math.max(0, value - value * stormLambda * delta)
  effectsBus.storm = decay(effectsBus.storm)
  effectsBus.lightFrenzy = decay(effectsBus.lightFrenzy)
}
