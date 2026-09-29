import { redirect } from 'next/navigation'
import { Suspense } from 'react'
import { createClient } from '@/lib/supabase/server'
import DashboardShell from '@/components/DashboardShell'


export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  return (
    <Suspense fallback={<div className="min-h-screen bg-gray-50" />}>
      <DashboardShell email={user.email}>{children}</DashboardShell>
    </Suspense>
  )
}
