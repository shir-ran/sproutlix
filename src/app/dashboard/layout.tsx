import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import SignOutButton from '@/components/SignOutButton'
import Link from 'next/link'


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
    <div className="min-h-screen bg-gray-50">
      {/* Top Navigation */}
      <nav className="bg-white border-b border-gray-200 px-4 sm:px-6 py-3">
        <div className="max-w-4xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <Link href="/dashboard" className="text-lg font-bold text-green-600">🌱 Sproutlix</Link>
          <div className="flex flex-wrap items-center justify-end gap-x-4 gap-y-2">
            <Link href="/guide?lang=en" className="text-sm font-medium text-gray-600 hover:text-green-700 hover:underline">
              Guide
            </Link>
            <Link href="/about?lang=en" className="text-sm font-medium text-gray-600 hover:text-green-700 hover:underline">
              About
            </Link>
            <span className="max-w-40 truncate text-sm text-gray-500">{user.email}</span>
            <SignOutButton />
          </div>
        </div>
      </nav>

      {/* Page Content */}
      <main className="max-w-4xl mx-auto px-6 py-8">
        {children}
      </main>
    </div>
  )
}
