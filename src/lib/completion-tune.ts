import { getSpeechMuted } from '@/lib/speech-preferences'

const NOTES = [523.25, 659.25, 783.99, 1046.5]

/** Plays a tiny ascending chime without loading an audio asset. */
export function playCompletionTune(): void {
  if (typeof window === 'undefined' || getSpeechMuted() || !window.AudioContext) return

  try {
    const audioContext = new AudioContext()
    const start = audioContext.currentTime + 0.02

    NOTES.forEach((frequency, index) => {
      const noteStart = start + index * 0.09
      const noteEnd = noteStart + 0.2
      const oscillator = audioContext.createOscillator()
      const gain = audioContext.createGain()

      oscillator.type = index === NOTES.length - 1 ? 'triangle' : 'sine'
      oscillator.frequency.setValueAtTime(frequency, noteStart)
      gain.gain.setValueAtTime(0.0001, noteStart)
      gain.gain.exponentialRampToValueAtTime(0.075, noteStart + 0.015)
      gain.gain.exponentialRampToValueAtTime(0.0001, noteEnd)

      oscillator.connect(gain)
      gain.connect(audioContext.destination)
      oscillator.start(noteStart)
      oscillator.stop(noteEnd)
    })

    if (audioContext.state === 'suspended') {
      void audioContext.resume().catch(() => undefined)
    }

    window.setTimeout(() => {
      void audioContext.close().catch(() => undefined)
    }, 650)
  } catch {
    // Audio support or autoplay permission can vary by browser. The finish
    // screen must remain fully usable when a tune cannot be played.
  }
}
