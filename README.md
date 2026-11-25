This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

### Bulk generation architecture

Bulk game creation currently runs inside the `/api/bulk-generate` request. It
uses a small, bounded worker pool to generate up to three games concurrently,
then returns the collected successes and failures when the batch is complete.
The limit keeps normal batches responsive without allowing Gemini retries to
create an unbounded request spike.

As usage grows, reconsider this synchronous request model. Move bulk generation
to an event-driven job queue with durable jobs, bounded background workers,
retry and idempotency controls, persisted progress, and client-side status
polling or push updates. This will prevent large batches from depending on a
single HTTP request and will make model traffic easier to rate-limit across
multiple users.

### Database migration

Before running this version, apply the SQL in
`supabase/migrations/202609270001_add_game_age_and_play_count.sql` in the
Supabase SQL editor (or run `supabase db push` if this project is linked with
the Supabase CLI). It adds:

- nullable `games.target_age` (`smallint`, ages 3–18),
- `games.play_count` (`bigint`, default `0`, never negative),
- an index for public-game age searches, and
- an atomic `increment_game_play_count` function available to anonymous and
  authenticated players.

The migration deliberately does not add an anonymous UPDATE RLS policy. Game
owners continue to use the existing owner-only UPDATE policy; the
`SECURITY DEFINER` function exposes only the single counter increment needed by
the public play page.

Also apply the checked-in migrations in timestamp order. In particular,
`20261004000000_add_game_completions.sql` adds anonymous, deduplicated game
completion recording and the aggregate fields used by the parent follow-up
prompt. Completion sessions contain only a random per-tab UUID—no child
identity, answers, or game content.

`20261006000000_add_practice_sessions.sql` adds temporary, ordered practice
sessions that group existing games behind one expiring share link. The
database stores only the parent-owned session manifest. A child's completion
progress stays in that child's browser and is not written to the database.

`20261011000000_add_practice_session_revocation.sql` adds the parent dashboard
listing and secure link revocation. The listing reports only session metadata,
game count, and expiration status; it does not report child progress.

`20261120000000_remove_practice_session_game_limit.sql` removes the former
practice-session game cap and allows a session to contain one or more games.
It also widens the ordering column so a complete bulk-created batch can be
kept in its original order.

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

### Public site URL

`NEXT_PUBLIC_SITE_URL` is optional. Set it only after connecting a custom
domain. Until then, Sproutlix automatically uses Vercel's stable production
URL for canonical links, social previews, `robots.txt`, structured data, and
`sitemap.xml`. Local development falls back to `http://localhost:3000`.

### WhatsApp support

Set `WHATSAPP_SUPPORT_NUMBER` in the ignored root `.env.local` for local
development or in your hosting project's environment variables for deployment.
Use the full international phone number with its country code, digits only
and without the local dialing prefix. Restart the dev server or redeploy after
setting it. The About page shows a WhatsApp support button when the variable
is set to a valid number format. The support number is visible in the public
WhatsApp link.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
