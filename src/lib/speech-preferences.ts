const SPEECH_MUTED_KEY = 'sproutlix:speech-muted';
const SPEECH_MUTE_EVENT = 'sproutlix:speech-mute-change';

export function getSpeechMuted(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.sessionStorage.getItem(SPEECH_MUTED_KEY) === 'true';
  } catch {
    return false;
  }
}

export function setSpeechMuted(muted: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(SPEECH_MUTED_KEY, String(muted));
  } catch {
    // Speech still works when storage is unavailable; the setting simply
    // cannot persist between game pages.
  }
  if (muted && 'speechSynthesis' in window) window.speechSynthesis.cancel();
  window.dispatchEvent(new Event(SPEECH_MUTE_EVENT));
}

export function subscribeToSpeechMuted(callback: () => void): () => void {
  if (typeof window === 'undefined') return () => undefined;
  window.addEventListener(SPEECH_MUTE_EVENT, callback);
  return () => window.removeEventListener(SPEECH_MUTE_EVENT, callback);
}

