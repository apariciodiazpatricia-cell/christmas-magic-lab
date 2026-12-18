import { useCallback, useEffect, useRef, useState } from 'react'

export function useDeviceShake(onShake) {
  const [permission, setPermission] = useState(() => {
    if (
      typeof window === 'undefined' ||
      typeof DeviceMotionEvent === 'undefined'
    ) {
      return 'unsupported'
    }
    return typeof DeviceMotionEvent.requestPermission === 'function'
      ? 'needsPermission'
      : 'granted'
  })
  const [listening, setListening] = useState(false)
  const shakeRef = useRef(onShake)

  useEffect(() => {
    shakeRef.current = onShake
  }, [onShake])

  const requestPermission = useCallback(async () => {
    if (permission !== 'needsPermission') {
      if (permission === 'granted') setListening(true)
      return permission
    }
    try {
      const result = await DeviceMotionEvent.requestPermission()
      setPermission(result)
      if (result === 'granted') setListening(true)
      return result
    } catch {
      setPermission('denied')
      return 'denied'
    }
  }, [permission])

  useEffect(() => {
    if (!listening) return undefined

    let lastMagnitude = 9.81
    let lastShake = 0

    const handleMotion = (event) => {
      const { accelerationIncludingGravity: acceleration } = event
      if (!acceleration) return

      const magnitude = Math.hypot(
        acceleration.x ?? 0,
        acceleration.y ?? 0,
        acceleration.z ?? 0,
      )
      const delta = Math.abs(magnitude - lastMagnitude)
      lastMagnitude = magnitude

      const now = Date.now()
      if (delta > 6 && now - lastShake > 1000) {
        lastShake = now
        shakeRef.current?.()
      }
    }

    window.addEventListener('devicemotion', handleMotion)
    return () => window.removeEventListener('devicemotion', handleMotion)
  }, [listening])

  return { permission, listening, requestPermission }
}
