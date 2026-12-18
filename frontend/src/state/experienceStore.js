import { useSyncExternalStore } from 'react'

const listeners = new Set()

const prefersReducedMotion =
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

let toastSeq = 0

let state = {
  phase: 'loading',

  discovered: [],

  toasts: [],
  toggles: {
    snow: true,

    autoRotate: !prefersReducedMotion,
    glow: true,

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

export function getExperienceState() {
  return state
}

export const experienceActions = {
  setPhase(phase) {
    setState({ phase })
  },

  finishLoading() {
    setState({ phase: 'intro' })
  },

  discoverSecret(id) {
    if (state.discovered.includes(id)) return false
    setState((current) => ({ discovered: [...current.discovered, id] }))
    return true
  },

  pushToast({ kicker, text }) {
    const id = ++toastSeq
    setState((current) => ({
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
