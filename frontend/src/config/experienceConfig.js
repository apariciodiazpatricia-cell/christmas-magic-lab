/**
 * Single source of truth for scene metrics, camera framing, timings
 * and per-device quality presets.
 */

/**
 * Quality tiers are picked by `useDeviceTier` and consumed everywhere
 * that costs performance: pixel ratio, shadows, particle counts,
 * transmission samples and post-processing.
 */
export const qualityPresets = {
  high: {
    dpr: [1, 2],
    antialias: true,
    shadows: true,
    reflector: true,
    // `samples` drives drei's shader taps; resolution/backside are gone —
    // transmissionSampler hands the buffer to three.js, which renders the
    // opaque scene at full viewport aspect (no square-buffer artifacts).
    transmission: { samples: 6 },
    innerSnow: 1500,
    outerSnow: 2600,
    bulbs: 54,
    dust: 56,
    environmentResolution: 256,
    bloom: true,
  },
  medium: {
    dpr: [1, 1.6],
    antialias: false,
    shadows: false,
    reflector: false,
    transmission: { samples: 4 },
    innerSnow: 850,
    outerSnow: 1500,
    bulbs: 44,
    dust: 36,
    environmentResolution: 128,
    bloom: true,
  },
  low: {
    dpr: 1,
    antialias: false,
    shadows: false,
    reflector: false,
    transmission: { samples: 2 },
    innerSnow: 420,
    outerSnow: 750,
    bulbs: 34,
    dust: 22,
    environmentResolution: 96,
    bloom: false,
  },
}

export const sceneConfig = {
  camera: {
    position: [0, 2.15, 9.2],
    target: [0, 1.75, 0],
    fov: 34,
    minDistance: 4.4,
    maxDistance: 12.5,
    minPolarAngle: 0.6,
    maxPolarAngle: 1.78,
    autoRotateSpeed: 0.35,
    // Portrait screens need a wider field of view to keep the globe framed.
    portraitFov: 46,
  },
  globe: {
    radius: 1.6,
    center: [0, 1.85, 0],
    // Inner radius available for the miniature world (glass thickness margin).
    innerRadius: 1.47,
  },
  fog: {
    color: '#070d1c',
    density: 0.03,
  },
  timings: {
    minLoaderTime: 1500,
    entranceDuration: 2.4,
    toastDuration: 3800,
    messageDelayAfterLastSecret: 1500,
    stormDecay: 2.2,
  },
}
