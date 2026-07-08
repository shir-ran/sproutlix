import { createClient } from '@/lib/supabase/server';
import { redirect, notFound } from 'next/navigation';
import EditGameForm from '../../../../components/EditGameForm';

export default async function EditGamePage({
  params,
}: {
  params: { id: string };
}) {
  const supabase = await createClient();

  // Auth check
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/');

  // Fetch the game — must belong to this user
  const { data: game, error } = await supabase
    .from('games')
    .select('*')
    .eq('id', params.id)
    .eq('user_id', user.id)
    .single();

  console.log('EDIT PAGE DEBUG', {
    userId: user.id,
    gameId: params.id,
    game,
    error,
  });

  if (error || !game) notFound();

  return (
    <main
      id="edit-game-page"
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #f0fdf4 0%, #e0f2fe 100%)',
        padding: '2rem 1rem',
      }}
    >
      <div
        id="edit-game-container"
        style={{
          maxWidth: '720px',
          margin: '0 auto',
          background: '#ffffff',
          borderRadius: '16px',
          boxShadow: '0 4px 24px rgba(0,0,0,0.08)',
          padding: '2rem',
        }}
      >
        <h1
          id="edit-game-title"
          style={{
            fontSize: '1.75rem',
            fontWeight: '700',
            color: '#15803d',
            marginBottom: '0.25rem',
          }}
        >
          Edit Game
        </h1>
        <p style={{ color: '#6b7280', marginBottom: '2rem', fontSize: '0.95rem' }}>
          Changes are saved directly to the database. No AI is used.
        </p>

        <EditGameForm game={game} />
      </div>
    </main>
  );
}