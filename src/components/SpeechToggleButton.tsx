'use client';

import { useSyncExternalStore } from 'react';
import type { AppLocale } from '@/lib/site-language';
import { getSpeechMuted, setSpeechMuted, subscribeToSpeechMuted } from '@/lib/speech-preferences';

export default function SpeechToggleButton({ locale = 'en' }: { locale?: AppLocale }) {
  const muted = useSyncExternalStore(subscribeToSpeechMuted, getSpeechMuted, () => false);
  const label = muted
    ? (locale === 'he' ? 'הפעלת שמע' : 'Turn sound on')
    : (locale === 'he' ? 'השתקת שמע' : 'Mute sound');

  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={muted}
      onClick={() => setSpeechMuted(!muted)}
      className="flex h-11 w-11 shrink-0 touch-manipulation items-center justify-center rounded-xl bg-sky-100 text-xl transition hover:bg-sky-200 active:scale-95"
    >
      <span aria-hidden="true">{muted ? '🔇' : '🔊'}</span>
    </button>
  );
}

