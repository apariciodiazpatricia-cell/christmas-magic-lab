import { finale } from '../config/copy'

export async function shareExperience() {
  const url = window.location.href
  const payload = {
    title: 'Christmas Magic Lab — Feliz Navidad',
    text: 'Este año cumplí un sueño… y no lo hice sola.',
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
      if (error?.name === 'AbortError') return 'cancelled'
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
