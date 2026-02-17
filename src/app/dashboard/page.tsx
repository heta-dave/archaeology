import { auth } from "@/auth"
import { redirect } from "next/navigation"

export default async function DashboardPage() {
    const session = await auth()

    if (!session?.user) {
        redirect('/login')
    }

    const role = session.user.role

    switch (role) {
        case 'SELLER':
            redirect('/dashboard/seller')
        case 'EXPERT':
            redirect('/dashboard/expert')
        case 'INSURER':
            redirect('/dashboard/insurer')
        case 'BIDDER':
            redirect('/dashboard/bidder')
        case 'PUBLIC':
            // Public might just see the main gallery or a profile
            // For now, let's redirect to gallery or show a basic profile
            return (
                <div className="container">
                    <h1>Public Dashboard</h1>
                    <p>Welcome, Viewer. Explore the archives.</p>
                </div>
            )
        default:
            return (
                <div className="container">
                    <h1>Unauthorized Role</h1>
                    <p>Please contact administration.</p>
                </div>
            )
    }
}
