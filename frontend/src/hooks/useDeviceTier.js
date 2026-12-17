import { useEffect, useState } from 'react'

/**
 * Classifies the device into a quality tier ('high' | 'medium' | 'low')
 * using signals that correlate with real GPU headroom. The tier drives
 * particle counts, transmission samples, shadows and post-processing.
 */
export function useDeviceTier() {
  const [tier] = useState(() => {
    if (typeof window === 'undefined') return 'medium'

    const coarsePointer = window.matchMedia('(pointer: coarse)').matches
    const memory = navigator.deviceMemory ?? 4
    const cores = navigator.hardwareConcurrency ?? 4
    const pixels =
      window.innerWidth * window.innerHeight * (window.devicePixelRatio || 1)

    let score = 0
    if (!coarsePointer) score += 2
    if (memory >= 8) score += 2
    else if (memory >= 4) score += 1
    if (cores >= 8) score += 2
    else if (cores >= 4) score += 1
    if (pixels > 4_000_000) score -= 1

    if (score >= 4) return 'high'
    if (score >= 2) return 'medium'
    return 'low'
  })

  return tier
}

/** Reactive `prefers-reduced-motion` media query. */
export function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(() => {
    if (
      typeof window === 'undefined' ||
      typeof window.matchMedia !== 'function'
    )
      return false
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  })

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return undefined
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = (event) => setReduced(event.matches)
    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
  }, [])

  return reduced
}

/** True when the browser can create a WebGL2 context at all. */
export function useWebGLSupport() {
  const [supported] = useState(() => {
    if (typeof window === 'undefined') return false
    try {
      const canvas = document.createElement('canvas')
      const gl = canvas.getContext('webgl2')
      if (!gl) return false
      gl.getExtension('WEBGL_lose_context')?.loseContext()
      return true
    } catch {
      return false
    }
  })

  return supported
}
