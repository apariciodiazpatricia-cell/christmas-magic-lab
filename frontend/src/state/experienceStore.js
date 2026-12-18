import { useSyncExternalStore } from 'react'

/**
 * Tiny external store (no extra dependency) shared by the DOM interface
 * and the 3D scene. State identity changes only on `setState`, which keeps
 * `useSyncExternalStore` snapshots stable and safe for React 19.
 */

const listeners = new Set()

const prefersReducedMotion =
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

let toastSeq = 0

let state = {
  /** 'loading' | 'intro' | 'explore' | 'message' | 'final' */
  phase: 'loading',
  /** ids of the discoverable secrets already found */
  discovered: [],
  /** transient UI notes: { id, kicker, text } */
  toasts: [],
  toggles: {
    snow: true,
    // Respect the reduced-motion preference out of the box.
    autoRotate: !prefersReducedMotion,
    glow: true,
    // Music starts only after the first user gesture (autoplay policy).
    music: false,
  },
  contextLost: false,
}

function setState(patch) {
  state = { ...state, ...(typeof patch === 'function' ? patch(state) : patch) }
  listeners.forEach((listener) => listener())
}

function subscribe(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function getSnapshot() {
  return state
}

export function useExperience() {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
}

/** Non-reactive read for imperative code (timers, FX callbacks). */
export function getExperienceState() {
  return state
}

export const experienceActions = {
  setPhase(phase) {
    setState({ phase })
  },

  /** loading → intro: the loader finished and the globe entrance begins. */
  finishLoading() {
    setState({ phase: 'intro' })
  },

  /**
   * Registers a discovered secret. Returns true when it was new, so the
   * caller can decide whether to show a toast (re-clicks just replay FX).
   */
  discoverSecret(id) {
    if (state.discovered.includes(id)) return false
    setState((current) => ({ discovered: [...current.discovered, id] }))
    return true
  },

  pushToast({ kicker, text }) {
    const id = ++toastSeq
    setState((current) => ({
      // Never stack more than three notes at once.
      toasts: [...current.toasts.slice(-2), { id, kicker, text }],
    }))
    return id
  },

  removeToast(id) {
    setState((current) => ({
      toasts: current.toasts.filter((toast) => toast.id !== id),
    }))
  },

  toggleEffect(key) {
    setState((current) => ({
      toggles: { ...current.toggles, [key]: !current.toggles[key] },
    }))
  },

  setMusicEnabled(music) {
    setState((current) => ({
      toggles: { ...current.toggles, music },
    }))
  },

  resetExperience() {
    // Keep the user's music preference across restarts.
    setState((current) => ({
      phase: 'intro',
      discovered: [],
      toasts: [],
      toggles: { ...current.toggles },
    }))
  },

  setContextLost(contextLost) {
    setState({ contextLost })
  },
}
