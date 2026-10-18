'use client';

import { useCallback, useEffect, useRef } from 'react';
import { getSpeechLocale } from '@/lib/learning-languages';
import { getSpeechMuted } from '@/lib/speech-preferences';

export function useSpeech(language: string) {
  const speechLocale = getSpeechLocale(language);
  const activeUtterance = useRef<SpeechSynthesisUtterance | null>(null);

  const speak = useCallback((text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window) || !text.trim() || getSpeechMuted()) return;

    const synth = window.speechSynthesis;
    synth.cancel();

    const utterance = new SpeechSynthesisUtterance(text.trim());
    utterance.lang = speechLocale;
    utterance.rate = 0.9;

    const normalizedLocale = speechLocale.toLowerCase();
    const baseLanguage = normalizedLocale.split('-')[0];
    const voices = synth.getVoices();
    const matchingVoice = voices.find((voice) => voice.lang.toLowerCase() === normalizedLocale)
      ?? voices.find((voice) => voice.lang.toLowerCase().split('-')[0] === baseLanguage);
    if (matchingVoice) utterance.voice = matchingVoice;

    activeUtterance.current = utterance;
    const clearActiveUtterance = () => {
      if (activeUtterance.current === utterance) activeUtterance.current = null;
    };
    utterance.onend = clearActiveUtterance;
    utterance.onerror = clearActiveUtterance;
    synth.speak(utterance);
  }, [speechLocale]);

  useEffect(() => () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    activeUtterance.current = null;
  }, []);

  return { speak };
}
