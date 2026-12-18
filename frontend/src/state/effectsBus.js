export const effectsBus = {
  storm: 0,

  entrance: 0,

  lightFrenzy: 0,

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
