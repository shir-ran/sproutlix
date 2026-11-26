'use client';

import { useSyncExternalStore } from 'react';
import type { Locale } from '@/lib/site-language';
import { getSpeechMuted, setSpeechMuted, subscribeToSpeechMuted } from '@/lib/speech-preferences';

const soundLabels: Record<Locale, [string, string]> = {
  en: ['Mute sound', 'Turn sound on'],
  he: ['השתקת שמע', 'הפעלת שמע'],
  ru: ['Выключить звук', 'Включить звук'],
  ar: ['كتم الصوت', 'تشغيل الصوت'],
  fr: ['Couper le son', 'Activer le son'],
}

export default function SpeechToggleButton({ locale = 'en' }: { locale?: Locale }) {
  const muted = useSyncExternalStore(subscribeToSpeechMuted, getSpeechMuted, () => false);
  const label = soundLabels[locale][muted ? 1 : 0];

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

