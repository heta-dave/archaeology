import { auth } from '@/auth'
import { redirect } from 'next/navigation'
import Link from 'next/link'

export default async function Home() {
  const session = await auth()

  if (session?.user) {
    redirect('/dashboard')
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4">
      <div className="card max-w-2xl w-full text-center space-y-8">
        <div>
          <h1 className="text-5xl font-bold mb-4">Preservation Asset System</h1>
          <p className="text-text-secondary text-lg">
            A museum-quality platform for artifact authentication, insurance, and auctions
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-8">
          <Link href="/auction" className="btn-primary">
            Browse Live Auctions
          </Link>
          <Link href="/login" className="px-6 py-3 border border-border-medium rounded-sm hover:bg-bg-secondary transition-colors">
            Sign In
          </Link>
        </div>

        <div className="pt-8 border-t border-border-medium text-sm text-text-secondary">
          <p>New to the platform?</p>
          <Link href="/register" className="text-accent-gold hover:text-accent-gold-hover font-medium">
            Create an Account
          </Link>
        </div>
      </div>
    </div>
  )
}
