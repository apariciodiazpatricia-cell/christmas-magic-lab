/**
 * Soft ambient Christmas music (Web Audio API, no external audio files).
 *
 * A tiny music-box melody plays only after a user gesture (browser
 * autoplay policy). The tone is intentionally gentle: sine bells with a
 * slow attack/decay, low master volume and a light echo. Everything is
 * disposed on stop() so there are no leaks.
 */

const NOTE_FREQUENCIES = {
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  G4: 392.0,
  A4: 440.0,
  B4: 493.88,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99,
  A5: 880.0,
  B5: 987.77,
  C6: 1046.5,
  REST: 0,
}

// A slow, gentle music-box melody (3/4 feel, ~72 BPM).
// [note, beats] — rests give the melody room to breathe.
const MELODY = [
  ['E5', 1],
  ['G5', 1],
  ['C6', 2],
  ['G5', 1],
  ['E5', 1],
  ['G5', 2],
  ['REST', 1],
  ['D5', 1],
  ['F5', 1],
  ['A5', 2],
  ['F5', 1],
  ['D5', 1],
  ['F5', 2],
  ['REST', 1],
  ['C5', 1],
  ['E5', 1],
  ['G5', 2],
  ['E5', 1],
  ['C5', 1],
  ['E5', 2],
  ['REST', 1],
  ['D5', 1],
  ['F5', 1],
  ['G5', 2],
  ['B4', 1],
  ['D5', 1],
  ['C5', 3],
  ['REST', 1],
  ['G4', 1],
  ['C5', 1],
  ['E5', 2],
  ['D5', 1],
  ['C5', 1],
  ['A4', 2],
  ['REST', 1],
  ['A4', 1],
  ['C5', 1],
  ['F5', 2],
  ['E5', 1],
  ['D5', 1],
  ['G5', 2],
  ['REST', 1],
  ['E5', 1],
  ['G5', 1],
  ['C6', 2],
  ['A5', 1],
  ['F5', 1],
  ['G5', 2],
  ['REST', 1],
  ['F5', 1],
  ['D5', 1],
  ['B4', 2],
  ['D5', 1],
  ['B4', 1],
  ['C5', 3],
  ['REST', 3],
]

const BPM = 72
const BEAT_SECONDS = 60 / BPM
const LOOKAHEAD_MS = 25
const SCHEDULE_AHEAD = 0.2

let audioContext = null
let masterGain = null
let delayNode = null
let feedbackGain = null
let intervalId = null
let nextNoteTime = 0
let noteIndex = 0
let playing = false
let enabled = false

function ensureContext() {
  if (audioContext) return audioContext
  const Ctx = window.AudioContext || window.webkitAudioContext
  if (!Ctx) return null
  audioContext = new Ctx()

  masterGain = audioContext.createGain()
  masterGain.gain.value = 0.11

  // Soft echo to give the bells some space.
  delayNode = audioContext.createDelay(1.0)
  delayNode.delayTime.value = 0.32
  feedbackGain = audioContext.createGain()
  feedbackGain.gain.value = 0.22

  const delayFilter = audioContext.createBiquadFilter()
  delayFilter.type = 'lowpass'
  delayFilter.frequency.value = 2200

  masterGain.connect(audioContext.destination)
  masterGain.connect(delayNode)
  delayNode.connect(delayFilter)
  delayFilter.connect(feedbackGain)
  feedbackGain.connect(delayNode)
  feedbackGain.connect(audioContext.destination)

  return audioContext
}

function scheduleNote(note, startTime, durationBeats) {
  const frequency = NOTE_FREQUENCIES[note] ?? 0
  const duration = durationBeats * BEAT_SECONDS
  if (!frequency || !audioContext || !masterGain) {
    return duration
  }

  // Main bell tone.
  const osc = audioContext.createOscillator()
  const gain = audioContext.createGain()
  osc.type = 'sine'
  osc.frequency.setValueAtTime(frequency, startTime)

  // A quiet overtone for a music-box shimmer.
  const overtone = audioContext.createOscillator()
  const overtoneGain = audioContext.createGain()
  overtone.type = 'triangle'
  overtone.frequency.setValueAtTime(frequency * 2, startTime)

  const attack = 0.015
  const release = Math.min(duration * 1.6, 1.8)
  const peak = 0.55
  gain.gain.setValueAtTime(0.0001, startTime)
  gain.gain.exponentialRampToValueAtTime(peak, startTime + attack)
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + release)

  overtoneGain.gain.setValueAtTime(0.0001, startTime)
  overtoneGain.gain.exponentialRampToValueAtTime(
    peak * 0.12,
    startTime + attack,
  )
  overtoneGain.gain.exponentialRampToValueAtTime(
    0.0001,
    startTime + release * 0.7,
  )

  osc.connect(gain)
  overtone.connect(overtoneGain)
  gain.connect(masterGain)
  overtoneGain.connect(masterGain)

  osc.start(startTime)
  overtone.start(startTime)
  osc.stop(startTime + release + 0.05)
  overtone.stop(startTime + release + 0.05)

  return duration
}

function scheduler() {
  if (!audioContext || !playing) return
  while (nextNoteTime < audioContext.currentTime + SCHEDULE_AHEAD) {
    const [note, beats] = MELODY[noteIndex]
    const duration = scheduleNote(note, nextNoteTime, beats)
    nextNoteTime += duration
    noteIndex = (noteIndex + 1) % MELODY.length
  }
}

async function play() {
  if (playing) return
  const context = ensureContext()
  if (!context) return
  if (context.state === 'suspended') {
    try {
      await context.resume()
    } catch {
      return
    }
  }
  playing = true
  enabled = true
  nextNoteTime = context.currentTime + 0.05
  intervalId = window.setInterval(scheduler, LOOKAHEAD_MS)
}

function pause() {
  if (!playing) return
  playing = false
  if (intervalId !== null) {
    window.clearInterval(intervalId)
    intervalId = null
  }
  if (audioContext && audioContext.state === 'running') {
    // Suspend to fully silence and save CPU.
    audioContext.suspend().catch(() => {})
  }
}

function stop() {
  enabled = false
  pause()
}

function toggle() {
  if (enabled) {
    stop()
    return false
  }
  play()
  return true
}

function isEnabled() {
  return enabled
}

// Pause when the tab is hidden, resume when it returns (if enabled).
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (!audioContext) return
    if (document.hidden) {
      if (playing) {
        playing = false
        if (intervalId !== null) {
          window.clearInterval(intervalId)
          intervalId = null
        }
        audioContext.suspend().catch(() => {})
      }
    } else if (enabled && !playing) {
      // Resume only if the user had music enabled.
      audioContext
        .resume()
        .then(() => {
          if (!enabled) return
          playing = true
          nextNoteTime = audioContext.currentTime + 0.05
          intervalId = window.setInterval(scheduler, LOOKAHEAD_MS)
        })
        .catch(() => {})
    }
  })
}

export const musicService = {
  play,
  pause,
  stop,
  toggle,
  isEnabled,
}
