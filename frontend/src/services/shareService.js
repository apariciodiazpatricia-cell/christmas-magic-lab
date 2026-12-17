import { finale } from '../config/copy'

/**
 * Sharing helpers.
 * Uses the Web Share API when available (native sheet on mobile) and
 * falls back to copying the URL to the clipboard. Returns a result key
 * so the caller can show the matching toast — no silent failures.
 */
export async function shareExperience() {
  const url = window.location.href
  const payload = {
    title: 'Christmas Magic Lab — Feliz Navidad',
    text: 'Hay cosas que no se pueden programar… pero sí agradecer.',
    url,
  }

  if (
    typeof navigator !== 'undefined' &&
    typeof navigator.share === 'function'
  ) {
    try {
      await navigator.share(payload)
      return 'shared'
    } catch (error) {
      // User closing the native sheet is not an error worth reporting.
      if (error?.name === 'AbortError') return 'cancelled'
      // Anything else (permissions, unsupported url) → try clipboard below.
    }
  }

  try {
    await navigator.clipboard.writeText(url)
    return 'copied'
  } catch {
    return 'error'
  }
}

export const shareResultCopy = finale.toasts
