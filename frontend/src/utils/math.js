/**
 * Small math helpers shared across particles and animations.
 * Kept dependency-free on purpose: three.js provides its own utilities
 * inside the scene, these are for generic easing and jitter.
 */

export const clamp = (value, min, max) => Math.min(max, Math.max(min, value))

export const lerp = (a, b, t) => a + (b - a) * t

export const rand = (min, max) => min + Math.random() * (max - min)

export const randInt = (min, max) => Math.floor(rand(min, max + 1))

export const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3)

export const easeInOutCubic = (t) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2

/** Gentle overshoot — gives entrances a confident, physical settle. */
export const easeOutBack = (t) => {
  const c1 = 1.70158
  const c3 = c1 + 1
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2)
}

/** Exponential smoothing that stays frame-rate independent. */
export const damp = (current, target, lambda, delta) =>
  lerp(current, target, 1 - Math.exp(-lambda * delta))

/** Frame-rate independent tween towards a target with a hard snap. */
export const approach = (current, target, lambda, delta, epsilon = 0.0005) => {
  const next = damp(current, target, lambda, delta)
  return Math.abs(next - target) < epsilon ? target : next
}
