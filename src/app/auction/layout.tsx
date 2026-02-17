import { auth, signOut } from "@/auth"
import Link from "next/link"

export default async function AuctionLayout({ children }: { children: React.ReactNode }) {
    const session = await auth()

    return (
        <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg-primary)' }}>
            <header style={{
                borderBottom: '1px solid var(--border-medium)',
                padding: '1rem 0',
                backgroundColor: 'var(--bg-secondary)'
            }}>
                <div className="container" style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    maxWidth: '80rem',
                    margin: '0 auto',
                    padding: '0 1rem'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
                        <Link href="/" style={{
                            fontSize: '1.25rem',
                            fontWeight: '600',
                            color: 'var(--accent-gold)',
                            textDecoration: 'none',
                            fontFamily: 'Playfair Display, Georgia, serif'
                        }}>
                            Preservation System
                        </Link>
                        <nav style={{ display: 'flex', gap: '1.5rem' }}>
                            <Link href="/auction" style={{
                                color: 'var(--text-secondary)',
                                textDecoration: 'none',
                                fontSize: '0.875rem',
                                transition: 'color 0.2s'
                            }}>
                                Auctions
                            </Link>
                            {session?.user && (
                                <Link href="/dashboard" style={{
                                    color: 'var(--text-secondary)',
                                    textDecoration: 'none',
                                    fontSize: '0.875rem',
                                    transition: 'color 0.2s'
                                }}>
                                    Dashboard
                                </Link>
                            )}
                        </nav>
                    </div>
                    <nav style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
                        {session?.user ? (
                            <>
                                <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                                    {session.user.name || session.user.email}
                                    <span style={{ opacity: 0.6, marginLeft: '0.5rem' }}>
                                        ({session.user.role})
                                    </span>
                                </span>
                                <form action={async () => {
                                    'use server'
                                    await signOut()
                                }}>
                                    <button className="btn-secondary" style={{
                                        padding: '0.5rem 1rem',
                                        fontSize: '0.875rem'
                                    }}>
                                        Sign Out
                                    </button>
                                </form>
                            </>
                        ) : (
                            <Link href="/login" className="btn-primary" style={{
                                padding: '0.5rem 1rem',
                                fontSize: '0.875rem'
                            }}>
                                Log In
                            </Link>
                        )}
                    </nav>
                </div>
            </header>
            <main>
                {children}
            </main>
        </div>
    )
}
