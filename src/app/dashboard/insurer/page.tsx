import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { redirect } from "next/navigation";
import { checkInsuranceExpirations } from "@/lib/reminders";

// Force dynamic rendering to prevent stale data
export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function InsurerDashboard() {
    const session = await auth();

    if (!session?.user) {
        redirect("/login");
    }

    // Trigger expiration check
    const expiringPolicies = await checkInsuranceExpirations();

    // Fetch verified artifacts
    const verifiedArtifacts = await prisma.artifact.findMany({
        where: {
            status: 'VERIFIED'
        },
        include: {
            certificate: true,
            policies: {
                where: {
                    status: 'ACTIVE'
                },
                orderBy: {
                    endDate: 'desc'
                },
                take: 1
            }
        },
        orderBy: {
            createdAt: 'desc'
        },
        take: 20
    });

    // Separate into insured and uninsured
    const uninsuredArtifacts = verifiedArtifacts.filter(a => a.policies.length === 0);

    // Filter for My Policies
    const myPoliciesArtifacts = await prisma.artifact.findMany({
        where: {
            policies: {
                some: {
                    insurerId: session.user.id,
                    status: 'ACTIVE'
                }
            }
        },
        include: {
            certificate: true,
            policies: {
                where: {
                    insurerId: session.user.id,
                    status: 'ACTIVE'
                },
                orderBy: {
                    endDate: 'desc'
                }
            }
        },
        orderBy: {
            createdAt: 'desc'
        }
    });

    const totalCoverage = myPoliciesArtifacts.reduce((sum, artifact) => {
        const policy = artifact.policies[0];
        return sum + (policy?.coverageAmount || 0);
    }, 0);

    return (
        <div className="container" style={{ paddingTop: '2rem', paddingBottom: '2rem' }}>
            {/* Header */}
            <div style={{ marginBottom: '2rem' }}>
                <h1 className="heading-xl" style={{ marginBottom: '0.5rem' }}>Insurance Dashboard</h1>
                <p className="text-text-secondary text-sm">Manage artifact insurance policies</p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4" style={{ marginBottom: '2rem' }}>
                <div className="stat-card">
                    <p className="stat-card-label">Active Policies</p>
                    <p className="stat-card-value text-accent-gold">{myPoliciesArtifacts.length}</p>
                </div>
                <div className="stat-card">
                    <p className="stat-card-label">Total Coverage</p>
                    <p className="stat-card-value text-mono" style={{ fontSize: '1.5rem' }}>
                        ${totalCoverage.toLocaleString()}
                    </p>
                </div>
                <div className="stat-card">
                    <p className="stat-card-label">Uninsured</p>
                    <p className="stat-card-value text-status-warning">{uninsuredArtifacts.length}</p>
                </div>
                <div className="stat-card">
                    <p className="stat-card-label">Expiring Soon</p>
                    <p className="stat-card-value text-status-error">{expiringPolicies.length}</p>
                </div>
            </div>

            {/* My Active Policies */}
            <section style={{ marginBottom: '2rem' }}>
                <h2 className="section-title" style={{ marginBottom: '1rem' }}>My Active Policies</h2>

                {myPoliciesArtifacts.length === 0 ? (
                    <div className="card text-center" style={{ padding: '3rem 1rem' }}>
                        <p className="text-text-secondary">No active policies</p>
                    </div>
                ) : (
                    <div className="card">
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>Artifact</th>
                                    <th>Coverage</th>
                                    <th>Premium</th>
                                    <th>Expires</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {myPoliciesArtifacts.map((artifact) => {
                                    const policy = artifact.policies[0];
                                    const daysUntilExpiry = policy ?
                                        Math.ceil((new Date(policy.endDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)) : 0;

                                    return (
                                        <tr key={artifact.id}>
                                            <td>
                                                <div className="font-semibold text-text-primary">{artifact.title}</div>
                                                <div className="text-xs text-text-secondary">
                                                    {artifact.creator}
                                                </div>
                                            </td>
                                            <td className="text-accent-gold font-bold text-mono">
                                                ${policy?.coverageAmount.toLocaleString()}
                                            </td>
                                            <td className="text-text-primary font-semibold text-mono">
                                                ${policy?.premium.toLocaleString()}
                                            </td>
                                            <td className="text-text-secondary text-sm">
                                                {policy ? new Date(policy.endDate).toLocaleDateString() : 'N/A'}
                                                {daysUntilExpiry <= 30 && daysUntilExpiry > 0 && (
                                                    <span className="text-status-warning text-xs block">
                                                        {daysUntilExpiry} days left
                                                    </span>
                                                )}
                                            </td>
                                            <td>
                                                <span className="badge badge-success">Active</span>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>

            {/* Uninsured Artifacts */}
            <section>
                <h2 className="section-title" style={{ marginBottom: '1rem' }}>Uninsured Artifacts</h2>

                {uninsuredArtifacts.length === 0 ? (
                    <div className="card text-center" style={{ padding: '3rem 1rem' }}>
                        <p className="text-text-secondary">All verified artifacts are insured</p>
                    </div>
                ) : (
                    <div className="card">
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>Artifact</th>
                                    <th>Grade</th>
                                    <th>Authenticity</th>
                                    <th>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {uninsuredArtifacts.slice(0, 10).map((artifact) => (
                                    <tr key={artifact.id}>
                                        <td>
                                            <div className="font-semibold text-text-primary">{artifact.title}</div>
                                            <div className="text-xs text-text-secondary">
                                                {artifact.creator} {artifact.year && `• ${artifact.year}`}
                                            </div>
                                        </td>
                                        <td className="text-accent-gold font-bold">
                                            {artifact.certificate?.qualityGrade || 'N/A'}
                                        </td>
                                        <td className="text-status-success font-semibold">
                                            {artifact.certificate?.authenticityScore || 'N/A'}
                                        </td>
                                        <td>
                                            <Link
                                                href={`/dashboard/insurer/underwrite/${artifact.id}`}
                                                className="btn-primary"
                                                style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}
                                            >
                                                Insure
                                            </Link>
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
