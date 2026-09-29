'use client';

import { useRouter } from 'next/navigation';
import type { AppLocale } from '@/lib/site-language';

type Props = {
  gameId: string;
  locale?: AppLocale;
};

export default function EditGameButton({ gameId, locale = 'en' }: Props) {
  const router = useRouter();

  return (
    <button
      id={`edit-game-btn-${gameId}`}
      onClick={() => router.push(`/dashboard/edit/${gameId}?lang=${locale}`)}
      style={{
        background: '#f59e0b',
        color: '#ffffff',
        border: 'none',
        borderRadius: '8px',
        padding: '0.4rem 0.9rem',
        fontWeight: '600',
        fontSize: '0.85rem',
        cursor: 'pointer',
      }}
    >
      ✏️ {locale === 'he' ? 'עריכה' : 'Edit'}
    </button>
  );
}
