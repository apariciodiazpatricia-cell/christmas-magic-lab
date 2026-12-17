import { useCallback } from 'react'
import { secrets } from '../config/copy'
import { sceneConfig } from '../config/experienceConfig'
import { experienceActions, getExperienceState } from '../state/experienceStore'

/**
 * Single entry point for the "discover a secret" interaction:
 * registers the id, shows its toast once, and opens the thank-you
 * message automatically when the last secret is found.
 * Re-clicking an already discovered object only replays its visual FX.
 */
export function useDiscoverSecret() {
  return useCallback((secret) => {
    const isNew = experienceActions.discoverSecret(secret.id)

    if (isNew) {
      const { discovered } = getExperienceState()
      experienceActions.pushToast({
        kicker: `Secreto ${discovered.length}/${secrets.length} · ${secret.label}`,
        text: secret.message,
      })

      if (discovered.length === secrets.length) {
        window.setTimeout(() => {
          if (getExperienceState().phase === 'explore') {
            experienceActions.setPhase('message')
          }
        }, sceneConfig.timings.messageDelayAfterLastSecret)
      }
    }

    return isNew
  }, [])
}
