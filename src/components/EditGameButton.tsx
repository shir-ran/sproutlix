'use client';

import { useRouter } from 'next/navigation';

type Props = {
  gameId: string;
};

export default function EditGameButton({ gameId }: Props) {
  const router = useRouter();

  return (
    <button
      id={`edit-game-btn-${gameId}`}
      onClick={() => router.push(`/dashboard/edit/${gameId}`)}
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
      ✏️ Edit
    </button>
  );
}