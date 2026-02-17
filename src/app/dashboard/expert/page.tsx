import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { redirect } from "next/navigation";

// Force dynamic rendering to prevent stale data
export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function ExpertDashboard() {
    const session = await auth();

    if (session?.user?.role !== "EXPERT") {
        redirect("/dashboard");
    }

    const pendingArtifacts = await prisma.artifact.findMany({
        where: {
            status: "PENDING_VERIFICATION",
        },
        include: {
            owner: { select: { name: true, email: true } },
            images: true,
        },
        orderBy: { createdAt: "desc" },
    });

    const myReviewedArtifacts = await prisma.artifact.findMany({
        where: {
            OR: [
                { status: "VERIFIED" },
                { status: "REJECTED" }
            ],
            certificate: {
                verifierId: session.user.id,
            },
        },
        include: {
            certificate: true,
            owner: { select: { name: true } },
        },
        orderBy: { updatedAt: "desc" },
        take: 10,
    });

    return (
        <div className="container" style={{ paddingTop: '2rem', paddingBottom: '2rem' }}>
            {/* Header */}
            <div style={{ marginBottom: '2rem' }}>
                <h1 className="heading-xl" style={{ marginBottom: '0.5rem' }}>Expert Dashboard</h1>
                <p className="text-text-secondary text-sm">Review and verify artifact authenticity</p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4" style={{ marginBottom: '2rem' }}>
                <div className="stat-card">
                    <p className="stat-card-label">Pending Review</p>
                    <p className="stat-card-value text-status-warning">{pendingArtifacts.length}</p>
                </div>
                <div className="stat-card">
                    <p className="stat-card-label">Verified</p>
                    <p className="stat-card-value text-status-success">
                        {myReviewedArtifacts.filter(a => a.status === 'VERIFIED').length}
                    </p>
                </div>
                <div className="stat-card">
                    <p className="stat-card-label">Rejected</p>
                    <p className="stat-card-value text-status-error">
                        {myReviewedArtifacts.filter(a => a.status === 'REJECTED').length}
                    </p>
                </div>
                <div className="stat-card">
                    <p className="stat-card-label">Total Reviewed</p>
                    <p className="stat-card-value">{myReviewedArtifacts.length}</p>
                </div>
            </div>

            {/* Pending Verification Section */}
            <section style={{ marginBottom: '2rem' }}>
                <h2 className="section-title" style={{ marginBottom: '1rem' }}>Pending Verification</h2>

                {pendingArtifacts.length === 0 ? (
                    <div className="card text-center" style={{ padding: '3rem 1rem' }}>
                        <p className="text-text-secondary">No artifacts pending verification</p>
                    </div>
                ) : (
                    <div className="card">
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>Artifact</th>
                                    <th>Owner</th>
                                    <th>Submitted</th>
                                    <th>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {pendingArtifacts.map((artifact) => (
                                    <tr key={artifact.id}>
                                        <td>
                                            <div className="font-semibold text-text-primary">{artifact.title}</div>
                                            <div className="text-xs text-text-secondary">
                                                {artifact.creator} {artifact.year && `• ${artifact.year}`}
                                            </div>
                                        </td>
                                        <td className="text-text-secondary text-sm">
                                            {artifact.owner.name || artifact.owner.email}
                                        </td>
                                        <td className="text-text-secondary text-sm">
                                            {new Date(artifact.createdAt).toLocaleDateString()}
                                        </td>
                                        <td>
                                            <Link
                                                href={`/dashboard/expert/review/${artifact.id}`}
                                                className="btn-primary"
                                                style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}
                                            >
                                                Review
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>

            {/* Recent Reviews */}
            <section>
                <h2 className="section-title" style={{ marginBottom: '1rem' }}>Recent Reviews</h2>

                {myReviewedArtifacts.length === 0 ? (
                    <div className="card text-center" style={{ padding: '3rem 1rem' }}>
                        <p className="text-text-secondary">No reviews yet</p>
                    </div>
                ) : (
                    <div className="card">
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>Artifact</th>
                                    <th>Grade</th>
                                    <th>Authenticity</th>
                                    <th>Status</th>
                                    <th>Date</th>
                                </tr>
                            </thead>
                            <tbody>
                                {myReviewedArtifacts.map((artifact) => (
                                    <tr key={artifact.id}>
                                        <td>
                                            <div className="font-semibold text-text-primary">{artifact.title}</div>
                                            <div className="text-xs text-text-secondary">
                                                {artifact.owner.name}
                                            </div>
                                        </td>
                                        <td className="text-accent-gold font-bold text-mono">
                                            {artifact.certificate?.qualityGrade || 'N/A'}
                                        </td>
                                        <td className="text-status-success font-semibold">
                                            {artifact.certificate?.authenticityScore || 'N/A'}
                                        </td>
                                        <td>
                                            {artifact.status === 'VERIFIED' ? (
                                                <span className="badge badge-success">Verified</span>
                                            ) : (
                                                <span className="badge badge-error">Rejected</span>
                                            )}
                                        </td>
                                        <td className="text-text-secondary text-sm">
                                            {new Date(artifact.updatedAt).toLocaleDateString()}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>
        </div>
    );
}
