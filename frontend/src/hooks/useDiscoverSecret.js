import { useCallback } from 'react'
import { secrets } from '../config/copy'
import { sceneConfig } from '../config/experienceConfig'
import { experienceActions, getExperienceState } from '../state/experienceStore'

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
