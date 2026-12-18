import { useCallback, useEffect, useState } from 'react'
import { useDiscoverSecret } from './useDiscoverSecret'
import { hasPointerDragged } from '../state/pointerTracker'

export function useInteractiveObject(secret, onActivate) {
  const [hovered, setHovered] = useState(false)
  const discover = useDiscoverSecret()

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
