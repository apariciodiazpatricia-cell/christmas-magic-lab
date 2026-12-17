import { useCallback, useEffect, useState } from 'react'
import { useDiscoverSecret } from './useDiscoverSecret'
import { hasPointerDragged } from '../state/pointerTracker'

/**
 * Shared behaviour for every clickable object inside the globe:
 * - click (only when it was a click, not a camera drag) → visual FX + discovery
 * - hover → pointer cursor + `hovered` flag for local visual feedback
 */
export function useInteractiveObject(secret, onActivate) {
  const [hovered, setHovered] = useState(false)
  const discover = useDiscoverSecret()

  // Never leave a pointer cursor behind if the object unmounts while hovered.
  useEffect(
    () => () => {
      document.body.style.cursor = ''
    },
    [],
  )

  const onClick = useCallback(
    (event) => {
      event.stopPropagation()
      if (hasPointerDragged()) return
      onActivate?.(event)
      discover(secret)
    },
    [discover, onActivate, secret],
  )

  const onPointerOver = useCallback((event) => {
    event.stopPropagation()
    if (hasPointerDragged()) return
    setHovered(true)
    document.body.style.cursor = 'pointer'
  }, [])

  const onPointerOut = useCallback(() => {
    setHovered(false)
    document.body.style.cursor = ''
  }, [])

  return {
    hovered,
    handlers: { onClick, onPointerOver, onPointerOut },
  }
}

export default useInteractiveObject
