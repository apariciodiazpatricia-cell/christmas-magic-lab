/**
 * Pointer bookkeeping shared by the canvas and the DOM overlays.
 * Lets us tell a click apart from a camera drag before reacting to it.
 */

const tracker = { downX: 0, downY: 0, moved: false }

const DRAG_THRESHOLD = 8

function onPointerDown(event) {
  tracker.downX = event.clientX
  tracker.downY = event.clientY
  tracker.moved = false
}

function onPointerMove(event) {
  if (tracker.moved) return
  const dx = event.clientX - tracker.downX
  const dy = event.clientY - tracker.downY
  if (Math.hypot(dx, dy) > DRAG_THRESHOLD) tracker.moved = true
}

export function bindPointerTracking(element) {
  element.addEventListener('pointerdown', onPointerDown)
  element.addEventListener('pointermove', onPointerMove)

  return () => {
    element.removeEventListener('pointerdown', onPointerDown)
    element.removeEventListener('pointermove', onPointerMove)
  }
}

/** True when the last press turned into a drag (camera movement). */
export function hasPointerDragged() {
  return tracker.moved
}
