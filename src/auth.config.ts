import type { NextAuthConfig } from "next-auth"

export const authConfig = {
    pages: {
        signIn: '/login',
    },
    callbacks: {
        authorized({ auth, request: { nextUrl } }) {
            const isLoggedIn = !!auth?.user
            const isOnDashboard = nextUrl.pathname.startsWith('/dashboard')
            const role = auth?.user?.role as string | undefined

            if (isOnDashboard) {
                if (!isLoggedIn) return false // Redirect to login

                // Role Check
                if (nextUrl.pathname.startsWith('/dashboard/seller') && role !== 'SELLER') {
                    return Response.redirect(new URL('/dashboard', nextUrl))
                }
                if (nextUrl.pathname.startsWith('/dashboard/expert') && role !== 'EXPERT') {
                    return Response.redirect(new URL('/dashboard', nextUrl))
                }
                if (nextUrl.pathname.startsWith('/dashboard/insurer') && role !== 'INSURER') {
                    return Response.redirect(new URL('/dashboard', nextUrl))
                }
                if (nextUrl.pathname.startsWith('/dashboard/bidder') && role !== 'BIDDER') {
                    return Response.redirect(new URL('/dashboard', nextUrl))
                }
                return true
            } else if (isLoggedIn && (nextUrl.pathname === '/login' || nextUrl.pathname === '/register')) {
                return Response.redirect(new URL('/dashboard', nextUrl))
            }
            return true
        },
        jwt({ token, user }) {
            if (user) {
                token.role = user.role;
                token.id = user.id;
            }
            return token;
        },
        session({ session, token }) {
            if (token && session.user) {
                session.user.role = token.role as string;
                session.user.id = token.id as string;
            }
            return session;
        },
    },
    providers: [],
} satisfies NextAuthConfig
